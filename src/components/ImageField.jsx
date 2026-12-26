import { useRef, useState } from "react";
import { api } from "../lib/api";

/**
 * Reusable Image Field allowing Admin to:
 *  1) Upload a photo straight from their computer to ImageKit (direct signed upload!)
 *  2) Paste any Image URL manually
 *  3) Pick from optional built-in resort preset photos
 */
export default function ImageField({
  label = "Image",
  required = false,
  value,
  onChange,
  folder = "/kalash-vatika",
  presets = [],
  placeholder = "/images/hero/royal-weddings.jpg or https://ik.imagekit.io/...",
  compact = false,
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setUploadError("");
    setUploadSuccess("");

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose a valid image file (JPG, PNG, WebP, etc.).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setUploadError("Image must be under 15 MB.");
      return;
    }

    setUploading(true);
    try {
      // 1. Get short-lived signed upload auth from our protected backend
      const auth = await api.adminGetImageKitAuth();

      // 2. Upload directly from browser -> ImageKit (no Vercel 4.5MB limit!)
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileName", file.name);
      formData.append("publicKey", auth.publicKey);
      formData.append("signature", auth.signature);
      formData.append("expire", String(auth.expire));
      formData.append("token", auth.token);
      formData.append("folder", folder);
      formData.append("useUniqueFileName", "true");

      const uploadResp = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResp.json().catch(() => ({}));
      if (!uploadResp.ok || !uploadData.url) {
        throw new Error(uploadData.message || "ImageKit upload failed.");
      }

      onChange(uploadData.url);
      setUploadSuccess("Uploaded to ImageKit!");
      setTimeout(() => setUploadSuccess(""), 3000);
    } catch (err) {
      setUploadError(err.message || "Could not upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="font-semibold text-[#2c1518]">
          {label} {required && "*"}
        </label>

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c9a45c] bg-gradient-to-r from-[#58111A] to-[#741824] px-3 py-1 font-['Montserrat',sans-serif] text-[10.5px] font-semibold text-[#f7df9d] shadow-sm transition-all hover:scale-[1.02] hover:brightness-110 disabled:opacity-60"
        >
          {uploading ? (
            <>
              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-[#f7df9d]/40 border-t-[#f7df9d]" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" />
              </svg>
              <span>Upload Photo</span>
            </>
          )}
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* URL input + live preview thumbnail */}
      <div className="flex items-center gap-2.5">
        {value && !compact && (
          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-[#decba7] bg-[#1a080b]">
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <input
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-[#decba7] bg-white px-3.5 py-2 font-['Montserrat',sans-serif] text-xs outline-none focus:border-[#c9a45c] focus:ring-2 focus:ring-[#d9b25f]/25"
        />
      </div>

      {uploadError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[10.5px] font-medium text-red-700">
          {uploadError}
        </p>
      )}
      {uploadSuccess && (
        <p className="text-[10.5px] font-semibold text-emerald-700">✓ {uploadSuccess}</p>
      )}

      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {presets.map((p) => (
            <button
              key={p.url}
              type="button"
              onClick={() => onChange(p.url)}
              className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                value === p.url
                  ? "border-[#58111A] bg-[#58111A] text-[#f3d89b]"
                  : "border-[#e0cea8] bg-white text-[#5c4245] hover:border-[#c9a45c]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
