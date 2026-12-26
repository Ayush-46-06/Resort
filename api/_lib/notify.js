// Dual Brevo (preferred) & Resend email notifications:
//  1) Customer confirmation email with full summary & 24-hour promise
//  2) Admin notification email with ALL submitted details + replyTo set to customer

function buildRoyalEmailHtml({ heading, intro, reference, lines = [], footerNote }) {
  return `
    <div style="margin:0;padding:24px 12px;background:#f7efe1;font-family:Arial,Helvetica,sans-serif;color:#2c1518;">
      <div style="max-width:600px;margin:0 auto;border:1px solid #d9b25f;border-radius:16px;overflow:hidden;background:#fffaf1;box-shadow:0 12px 32px rgba(88,17,26,0.12);">
        <div style="background:linear-gradient(135deg,#3d0a11,#58111A);color:#f3d89b;padding:26px 28px;text-align:center;">
          <p style="margin:0;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#f3d89b;">Kalash Vatika Resort • Gorakhpur</p>
          <h1 style="margin:10px 0 0;font-size:24px;line-height:1.25;color:#ffffff;font-weight:700;">${heading}</h1>
        </div>
        <div style="padding:26px 28px;">
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#4a3034;">${intro}</p>
          ${
            reference
              ? `<div style="margin:0 0 20px;padding:14px 18px;border:1px dashed #c9a45c;border-radius:12px;background:#fdf4e1;text-align:center;">
                   <span style="display:block;font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:#8a6530;font-weight:bold;">Reference ID</span>
                   <span style="display:block;margin-top:4px;font-size:22px;letter-spacing:0.14em;color:#58111A;font-weight:bold;">${reference}</span>
                 </div>`
              : ""
          }
          <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #ecdcc0;border-radius:10px;overflow:hidden;">
            <tbody>
              ${lines
                .map(
                  ([label, value], idx) => `
                  <tr style="background:${idx % 2 === 0 ? "#ffffff" : "#fbf6ec"};">
                    <td style="padding:10px 14px;font-weight:700;color:#58111A;border-bottom:1px solid #efe4cf;width:38%;vertical-align:top;">${label}</td>
                    <td style="padding:10px 14px;color:#2c1518;border-bottom:1px solid #efe4cf;vertical-align:top;">${String(
                      value ?? "—"
                    )}</td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
          ${
            footerNote
              ? `<p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#5c4245;">${footerNote}</p>`
              : ""
          }
          <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e6d6b8;font-size:12px;color:#6d5457;line-height:1.6;">
            <strong style="color:#58111A;">Kalash Vatika Resort</strong><br/>
            Lohajar, Khotta Bazar, Hata-Pipraich Road, Gorakhpur (U.P.)<br/>
            Phone / WhatsApp: <a href="tel:+917235830554" style="color:#8a6530;text-decoration:none;font-weight:bold;">+91 72358 30554</a><br/>
            Managing Director: Er. Swatantra Prakash Singh
          </div>
        </div>
      </div>
    </div>
  `;
}

async function sendSingleEmail({ to, toName, subject, html, replyTo }) {
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const brevoSenderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const brevoSenderName = process.env.BREVO_SENDER_NAME?.trim() || "Kalash Vatika Resort";

  if (brevoKey && brevoSenderEmail && to) {
    try {
      const payload = {
        sender: { name: brevoSenderName, email: brevoSenderEmail },
        to: [toName ? { email: to, name: toName } : { email: to }],
        subject,
        htmlContent: html,
      };
      if (replyTo) {
        payload.replyTo = { email: replyTo };
      }

      const resp = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const text = await resp.text().catch(() => "");
      if (!resp.ok) {
        console.error("[brevo-email-error]", resp.status, text);
      }
      return { sent: resp.ok, provider: "brevo", status: resp.status };
    } catch (err) {
      console.error("[brevo-email-exception]", err?.message);
      return { sent: false, provider: "brevo", error: err?.message || "Brevo email failed" };
    }
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.FROM_EMAIL?.trim() || "Kalash Vatika Resort <onboarding@resend.dev>";

  if (resendKey && to) {
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject,
          html,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });
      return { sent: resp.ok, provider: "resend", status: resp.status };
    } catch (err) {
      return { sent: false, provider: "resend", error: err?.message || "Resend email failed" };
    }
  }

  return { sent: false, skipped: true };
}

export async function sendAdminEmail({ subject, lines = [] }) {
  const adminTo =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.NOTIFY_EMAIL?.trim();
  if (!adminTo) return { sent: false, skipped: true };

  const html = buildRoyalEmailHtml({
    heading: subject,
    intro: "A new submission has been received on the Kalash Vatika Resort website.",
    lines,
  });
  return sendSingleEmail({ to: adminTo, subject, html });
}

export async function sendFormEmails({
  reference,
  customerEmail,
  customerName,
  customerSubject,
  customerHeading,
  customerIntro,
  customerFooterNote,
  adminSubject,
  lines = [],
}) {
  const adminTo =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.NOTIFY_EMAIL?.trim();

  const tasks = [];

  // 1. Customer confirmation email
  if (customerEmail) {
    const customerHtml = buildRoyalEmailHtml({
      heading: customerHeading,
      intro: customerIntro,
      reference,
      lines,
      footerNote: customerFooterNote,
    });
    tasks.push(
      sendSingleEmail({
        to: customerEmail,
        toName: customerName,
        subject: customerSubject,
        html: customerHtml,
        replyTo: adminTo || undefined,
      }).then((r) => ({ target: "customer", ...r }))
    );
  }

  // 2. Admin full-detail notification email
  if (adminTo) {
    const adminHtml = buildRoyalEmailHtml({
      heading: adminSubject,
      intro:
        "A guest just submitted a form on Kalash Vatika Resort. All submitted details are listed below — hit Reply to email the guest directly.",
      reference,
      lines,
    });
    tasks.push(
      sendSingleEmail({
        to: adminTo,
        toName: "Kalash Vatika Admin",
        subject: adminSubject,
        html: adminHtml,
        replyTo: customerEmail || undefined,
      }).then((r) => ({ target: "admin", ...r }))
    );
  }

  const results = await Promise.all(tasks);
  return {
    customer: results.find((r) => r.target === "customer") || { sent: false, skipped: true },
    admin: results.find((r) => r.target === "admin") || { sent: false, skipped: true },
  };
}

export async function sendAdminReplyEmail({ to, toName, subject, reference, message, lines = [] }) {
  const adminTo =
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.NOTIFY_EMAIL?.trim();

  const escapedBody = String(message || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\r?\n/g, "<br/>");

  const html = buildRoyalEmailHtml({
    heading: subject,
    intro: escapedBody,
    reference,
    lines,
  });

  return sendSingleEmail({
    to,
    toName,
    subject,
    html,
    replyTo: adminTo || undefined,
  });
}
