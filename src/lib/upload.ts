"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/** Shrinks an image to a small square JPEG data URL so it fits safely in the profile record. */
async function toSmallDataUrl(file: File): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = raw;
    });
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return raw;
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return raw;
  }
}

/** Uploads an avatar to ImageBB through the server. Falls back to a small local data URL when ImageBB is unavailable. */
export async function uploadAvatar(file: File): Promise<string> {
  try {
    const res = await fetch(`${API_URL}/upload/avatar`, {
      method: "POST",
      headers: { "Content-Type": file.type || "image/jpeg" },
      body: await file.arrayBuffer(),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.url) return data.url;
    }
  } catch { /* offline / demo fallback */ }
  return toSmallDataUrl(file);
}
