"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/** Uploads an avatar to ImageBB through the server. Falls back to a local data URL in demo mode. */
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
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
