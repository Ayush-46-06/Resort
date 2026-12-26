import {
  hashSecret,
  requireAdmin,
  verifyHashedSecret,
} from "../../_lib/auth.js";
import {
  allowMethods,
  cleanText,
  getQuery,
  readJsonBody,
  sendJson,
} from "../../_lib/http.js";
import {
  deleteAdmin,
  findAdminById,
  getSetting,
  listAdmins,
  setSetting,
  updateAdmin,
} from "../../_lib/store.js";

function maskSecret(str) {
  const s = String(str || "");
  if (s.length <= 4) return "••••";
  return `${s.slice(0, 2)}${"•".repeat(Math.min(8, s.length - 4))}${s.slice(-2)}`;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "PATCH", "DELETE"])) return;
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const [admins, secretSetting] = await Promise.all([
        listAdmins(),
        getSetting("registration_secret"),
      ]);
      sendJson(res, 200, {
        ok: true,
        currentAdmin: {
          id: req.admin.sub,
          email: req.admin.email,
          name: req.admin.name,
        },
        admins,
        registrationSecret: secretSetting
          ? {
              configuredInDb: true,
              hint: secretSetting.hint || "••••••",
              updatedAt: secretSetting.updatedAt,
              updatedBy: secretSetting.updatedBy || "admin",
            }
          : {
              configuredInDb: false,
              hint: "Using .env default",
              updatedAt: null,
              updatedBy: null,
            },
      });
      return;
    }

    if (req.method === "DELETE") {
      const { id } = getQuery(req);
      const targetId = cleanText(id, 80);
      if (!targetId) {
        sendJson(res, 400, { ok: false, error: "Missing admin id." });
        return;
      }
      if (targetId === req.admin.sub) {
        sendJson(res, 400, { ok: false, error: "You cannot delete your own logged-in account." });
        return;
      }
      const deleted = await deleteAdmin(targetId);
      if (!deleted) {
        sendJson(res, 404, { ok: false, error: "Admin account not found." });
        return;
      }
      sendJson(res, 200, { ok: true, deletedId: targetId });
      return;
    }

    const body = await readJsonBody(req);
    if (!body) {
      sendJson(res, 400, { ok: false, error: "Invalid JSON payload." });
      return;
    }

    const currentAdmin = await findAdminById(req.admin.sub);
    if (!currentAdmin) {
      sendJson(res, 401, { ok: false, error: "Admin account no longer exists." });
      return;
    }

    const currentPassword = String(body.currentPassword || "");
    if (!verifyHashedSecret(currentPassword, currentAdmin.passwordHash)) {
      sendJson(res, 403, { ok: false, error: "Current password is incorrect." });
      return;
    }

    if (body.action === "update-secret") {
      const newSecretKey = String(body.newSecretKey || "").trim();
      if (newSecretKey.length < 6) {
        sendJson(res, 400, {
          ok: false,
          error: "New Secret Key must be at least 6 characters long.",
        });
        return;
      }
      const saved = await setSetting("registration_secret", {
        secretHash: hashSecret(newSecretKey),
        hint: maskSecret(newSecretKey),
        updatedBy: currentAdmin.email,
      });
      sendJson(res, 200, {
        ok: true,
        registrationSecret: {
          configuredInDb: true,
          hint: saved.hint,
          updatedAt: saved.updatedAt,
          updatedBy: saved.updatedBy,
        },
        message: "Registration Secret Key updated! Previous key is now invalid.",
      });
      return;
    }

    if (body.action === "change-password") {
      const newPassword = String(body.newPassword || "");
      if (newPassword.length < 8) {
        sendJson(res, 400, {
          ok: false,
          error: "New password must be at least 8 characters long.",
        });
        return;
      }
      await updateAdmin(currentAdmin.id, { passwordHash: hashSecret(newPassword) });
      sendJson(res, 200, { ok: true, message: "Your admin password has been updated!" });
      return;
    }

    sendJson(res, 400, { ok: false, error: "Unsupported security action." });
  } catch (err) {
    console.error("Admin security error:", err);
    sendJson(res, 500, { ok: false, error: "Security operation failed." });
  }
}
