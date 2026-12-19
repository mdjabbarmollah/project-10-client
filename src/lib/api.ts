"use client";

/**
 * Thin fetch wrapper for the Express API. Used when NEXT_PUBLIC_USE_DEMO=false.
 * All secrets stay on the server; only public env vars are referenced here.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function api<T>(path: string, options: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, ...init } = options;
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data as T;
}

export const apiEndpoints = {
  health: "/health",
  login: "/auth/login",
  register: "/auth/register",
  me: "/auth/me",
  publicRequests: "/donations/public",
  requests: "/donations",
  donors: "/users/search",
  users: "/users",
  stats: "/users/stats",
  fundings: "/fundings",
  aiChat: "/ai/chat",
  checkout: "/funding/create-checkout-session",
  verifyCheckout: "/funding/verify-session",
  funding: "/funding",
  uploadAvatar: "/upload/avatar",
};
