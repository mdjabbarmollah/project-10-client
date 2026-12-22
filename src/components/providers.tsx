"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DonationRequest, Funding, RequestStatus, Role, User, UserStatus } from "@/lib/types";
import { PageSkeleton } from "./ui/skeleton";
import { ToastProvider } from "./ui/toast";

const TOKEN_KEY = "bb_token";

type Result = { ok: boolean; message?: string };

interface AppContextValue {
  hydrated: boolean;
  currentUser: User | null;
  users: User[];
  requests: DonationRequest[];
  fundings: Funding[];
  login: (email: string, password: string) => Promise<Result>;
  register: (data: Partial<User> & { password: string }) => Promise<Result>;
  logout: () => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  setUserRole: (id: string, role: Role) => void;
  setUserStatus: (id: string, status: UserStatus) => void;
  createRequest: (data: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt">) => Promise<Result>;
  updateRequest: (id: string, patch: Partial<DonationRequest>) => void;
  deleteRequest: (id: string) => void;
  setRequestStatus: (id: string, status: RequestStatus, donor?: User) => Promise<Result & { request?: DonationRequest }>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

const mapUser = (u: any): User => ({
  id: u.id ?? String(u._id), name: u.name ?? "", email: u.email ?? "", avatar: u.avatar,
  bloodGroup: u.bloodGroup ?? "O+", district: u.district ?? "Dhaka", upazila: u.upazila ?? "Dhanmondi",
  role: (u.role ?? "donor") as Role, status: (u.status ?? "active") as UserStatus,
});

const mapRequest = (r: any): DonationRequest => ({
  ...r,
  id: r.id ?? String(r._id),
  requesterId: String(r.requesterId ?? ""),
  createdAt: r.createdAt ?? new Date().toISOString(),
});

const mapFunding = (f: any): Funding => ({
  id: f.id ?? String(f._id),
  userId: String(f.userId ?? ""),
  userName: f.userName ?? "",
  amount: Number(f.amount ?? 0),
  currency: f.currency ?? "bdt",
  amountBdt: f.amountBdt ?? f.amount,
  date: String(f.createdAt ?? f.date ?? "").slice(0, 10),
  method: f.method ?? "stripe",
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const reload = useCallback(async (t: string, role: Role) => {
    const [reqs, funds, allUsers] = await Promise.allSettled([
      api<any>("/donations?all=true&limit=50", { token: t }),
      api<any>("/fundings", { token: t }),
      role === "admin" ? api<any>("/users", { token: t }) : Promise.resolve({ users: [] as any[] }),
    ]);
    if (reqs.status === "fulfilled") setRequests((reqs.value.requests ?? []).map(mapRequest));
    if (funds.status === "fulfilled") setFundings((funds.value.fundings ?? []).map(mapFunding));
    if (allUsers.status === "fulfilled") setUsers((allUsers.value.users ?? []).map(mapUser));
  }, []);

  const refresh = () => token ? reload(token, currentUser?.role ?? "donor") : Promise.resolve();

  useEffect(() => {
    (async () => {
      const saved = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
      if (saved) {
        setToken(saved);
        try {
          const me = await api<any>("/auth/me", { token: saved });
          const user = mapUser(me.user);
          setCurrentUser(user);
          await reload(saved, user.role);
        } catch {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
        }
      }
      setHydrated(true);
    })();
  }, [reload]);

  const login = async (email: string, password: string): Promise<Result> => {
    try {
      const data = await api<{ token: string; user: any }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      const user = mapUser(data.user);
      setCurrentUser(user);
      await reload(data.token, user.role);
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.message || "Unable to sign in." };
    }
  };

  const register = async (data: Partial<User> & { password: string }): Promise<Result> => {
    try {
      const res = await api<{ token: string; user: any }>("/auth/register", { method: "POST", body: JSON.stringify(data) });
      localStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      const user = mapUser(res.user);
      setCurrentUser(user);
      await reload(res.token, user.role);
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.message || "Unable to register." };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setCurrentUser(null);
    setUsers([]);
    setRequests([]);
    setFundings([]);
  };

  const updateUser = (id: string, patch: Partial<User>) => {
    api(`/users/${id}/profile`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify(patch) })
      .then(() => { setCurrentUser((u) => (u ? { ...u, ...patch } : u)); refresh(); })
      .catch(() => {});
  };

  const setUserRole = (id: string, role: Role) => {
    api(`/users/${id}/role`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify({ role }) }).then(refresh).catch(() => {});
  };

  const setUserStatus = (id: string, status: UserStatus) => {
    api(`/users/${id}/status`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify({ status }) }).then(refresh).catch(() => {});
  };

  const createRequest = async (data: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt">): Promise<Result> => {
    if (!currentUser) return { ok: false, message: "Please sign in first." };
    if (currentUser.status === "blocked") return { ok: false, message: "Your account is blocked. You cannot create a request." };
    try {
      await api("/donations", { method: "POST", token: token ?? undefined, body: JSON.stringify(data) });
      await refresh();
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.message || "Unable to create request." };
    }
  };

  const updateRequest = (id: string, patch: Partial<DonationRequest>) => {
    api(`/donations/${id}`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify(patch) }).then(refresh).catch(() => {});
  };

  const deleteRequest = (id: string) => {
    api(`/donations/${id}`, { method: "DELETE", token: token ?? undefined }).then(refresh).catch(() => {});
  };

  const setRequestStatus = async (id: string, status: RequestStatus, donor?: User): Promise<Result & { request?: DonationRequest }> => {
    try {
      const res = await api<{ success: boolean; request?: any; message?: string }>(`/donations/${id}/status`, {
        method: "PATCH",
        token: token ?? undefined,
        body: JSON.stringify({ status, donorId: donor?.id }),
      });
      await refresh();
      return { ok: true, request: res.request ? mapRequest(res.request) : undefined };
    } catch (error: any) {
      return { ok: false, message: error?.message || "Could not update the request. Please try again." };
    }
  };

  // Hold children until the session is restored: no private-route content or
  // redirect flash for signed-in users on reload, just a subtle skeleton.
  if (!hydrated) return <PageSkeleton />;

  return (
    <AppContext.Provider value={{ hydrated, currentUser, users, requests, fundings, login, register, logout, updateUser, setUserRole, setUserStatus, createRequest, updateRequest, deleteRequest, setRequestStatus }}>
      <ToastProvider>{children}</ToastProvider>
    </AppContext.Provider>
  );
}
