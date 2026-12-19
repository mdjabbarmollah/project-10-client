"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { store } from "@/lib/demo-store";
import { DonationRequest, Funding, RequestStatus, Role, User, UserStatus } from "@/lib/types";
import { uid } from "@/lib/utils";
import { ToastProvider } from "./ui/toast";

const USE_DEMO = process.env.NEXT_PUBLIC_USE_DEMO !== "false";
const TOKEN_KEY = "bb_token";

type Result = { ok: boolean; message?: string };

interface AppContextValue {
  hydrated: boolean;
  currentUser: User | null;
  users: User[];
  requests: DonationRequest[];
  fundings: Funding[];
  login: (email: string, password: string) => Promise<Result>;
  loginAs: (userId: string) => void;
  register: (data: Partial<User> & { password: string }) => Promise<Result>;
  logout: () => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  setUserRole: (id: string, role: Role) => void;
  setUserStatus: (id: string, status: UserStatus) => void;
  createRequest: (data: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt">) => Promise<Result>;
  updateRequest: (id: string, patch: Partial<DonationRequest>) => void;
  deleteRequest: (id: string) => void;
  setRequestStatus: (id: string, status: RequestStatus, donor?: User) => Promise<boolean>;
  addFunding: (amount: number) => void;
  resetDemo: () => void;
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
  date: String(f.createdAt ?? f.date ?? "").slice(0, 10),
  method: f.method ?? "stripe",
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [session, setSession] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [remoteUser, setRemoteUser] = useState<User | null>(null);

  const currentUser = USE_DEMO ? users.find((u) => u.id === session) ?? null : remoteUser;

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

  useEffect(() => {
    if (USE_DEMO) {
      setUsers(store.getUsers());
      setRequests(store.getRequests());
      setFundings(store.getFundings());
      setSession(store.getSession());
      setHydrated(true);
      return;
    }
    (async () => {
      const saved = typeof window !== "undefined" ? window.localStorage.getItem(TOKEN_KEY) : null;
      if (!saved) { setHydrated(true); return; }
      setToken(saved);
      try {
        const me = await api<any>("/auth/me", { token: saved });
        const user = mapUser(me.user);
        setRemoteUser(user);
        await reload(saved, user.role);
      } catch {
        window.localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
      setHydrated(true);
    })();
  }, [reload]);

  // ---- demo helpers ----
  const persistUsers = (v: User[]) => { setUsers(v); store.setUsers(v); };
  const persistRequests = (v: DonationRequest[]) => { setRequests(v); store.setRequests(v); };
  const persistFundings = (v: Funding[]) => { setFundings(v); store.setFundings(v); };
  const refreshApi = () => token ? reload(token, currentUser?.role ?? "donor") : Promise.resolve();

  const login = async (email: string, password: string): Promise<Result> => {
    if (USE_DEMO) {
      const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) return { ok: false, message: "No account found with that email." };
      if (user.status === "blocked") return { ok: false, message: "This account is blocked. Please contact the community team." };
      setSession(user.id); store.setSession(user.id);
      return { ok: true };
    }
    try {
      const data = await api<{ token: string; user: any }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      window.localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      const user = mapUser(data.user);
      setRemoteUser(user);
      await reload(data.token, user.role);
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.message || "Unable to sign in." };
    }
  };

  const loginAs = (userId: string) => {
    if (!USE_DEMO) return;
    setSession(userId); store.setSession(userId);
  };

  const register = async (data: Partial<User> & { password: string }): Promise<Result> => {
    if (USE_DEMO) {
      if (users.some((u) => u.email.toLowerCase() === (data.email ?? "").trim().toLowerCase())) return { ok: false, message: "An account with this email already exists." };
      const user: User = { id: uid(), name: data.name ?? "", email: (data.email ?? "").trim(), avatar: data.avatar, bloodGroup: data.bloodGroup ?? "O+", district: data.district ?? "Dhaka", upazila: data.upazila ?? "Dhanmondi", role: "donor", status: "active", password: data.password };
      persistUsers([...users, user]);
      setSession(user.id); store.setSession(user.id);
      return { ok: true };
    }
    try {
      const res = await api<{ token: string; user: any }>("/auth/register", { method: "POST", body: JSON.stringify(data) });
      window.localStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      const user = mapUser(res.user);
      setRemoteUser(user);
      await reload(res.token, user.role);
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.message || "Unable to register." };
    }
  };

  const logout = () => {
    if (USE_DEMO) { setSession(null); store.setSession(null); }
    else { window.localStorage.removeItem(TOKEN_KEY); setToken(null); setRemoteUser(null); }
  };

  const updateUser = (id: string, patch: Partial<User>) => {
    if (USE_DEMO) return persistUsers(users.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    api(`/users/${id}/profile`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify(patch) })
      .then(() => { setRemoteUser((u) => (u ? { ...u, ...patch } : u)); refreshApi(); })
      .catch(() => {});
  };

  const setUserRole = (id: string, role: Role) => {
    if (USE_DEMO) return updateUser(id, { role });
    api(`/users/${id}/role`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify({ role }) }).then(refreshApi).catch(() => {});
  };

  const setUserStatus = (id: string, status: UserStatus) => {
    if (USE_DEMO) return updateUser(id, { status });
    api(`/users/${id}/status`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify({ status }) }).then(refreshApi).catch(() => {});
  };

  const createRequest = async (data: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt">): Promise<Result> => {
    if (!currentUser) return { ok: false, message: "Please sign in first." };
    if (currentUser.status === "blocked") return { ok: false, message: "Your account is blocked. You cannot create a request." };
    if (USE_DEMO) {
      const request: DonationRequest = { ...data, id: uid(), requesterId: currentUser.id, requesterName: currentUser.name, requesterEmail: currentUser.email, status: "pending", createdAt: new Date().toISOString() };
      persistRequests([request, ...requests]);
      return { ok: true };
    }
    try {
      await api("/donations", { method: "POST", token: token ?? undefined, body: JSON.stringify(data) });
      await refreshApi();
      return { ok: true };
    } catch (error: any) {
      return { ok: false, message: error.message || "Unable to create request." };
    }
  };

  const updateRequest = (id: string, patch: Partial<DonationRequest>) => {
    if (USE_DEMO) return persistRequests(requests.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    api(`/donations/${id}`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify(patch) }).then(refreshApi).catch(() => {});
  };

  const deleteRequest = (id: string) => {
    if (USE_DEMO) return persistRequests(requests.filter((r) => r.id !== id));
    api(`/donations/${id}`, { method: "DELETE", token: token ?? undefined }).then(refreshApi).catch(() => {});
  };

  const setRequestStatus = async (id: string, status: RequestStatus, donor?: User): Promise<boolean> => {
    if (USE_DEMO) {
      persistRequests(requests.map((r) => r.id === id ? { ...r, status, ...(status === "inprogress" && donor ? { donorId: donor.id, donorName: donor.name, donorEmail: donor.email } : {}) } : r));
      return true;
    }
    try {
      await api(`/donations/${id}/status`, { method: "PATCH", token: token ?? undefined, body: JSON.stringify({ status, donorId: donor?.id }) });
      await refreshApi();
      return true;
    } catch {
      return false;
    }
  };

  const addFunding = (amount: number) => {
    if (!currentUser) return;
    if (USE_DEMO) return persistFundings([{ id: uid(), userId: currentUser.id, userName: currentUser.name, amount, date: new Date().toISOString().slice(0, 10), method: "stripe" }, ...fundings]);
    api("/fundings/demo", { method: "POST", token: token ?? undefined, body: JSON.stringify({ amount }) }).then(refreshApi).catch(() => {});
  };

  const resetDemo = () => {
    store.reset();
    setUsers(store.getUsers()); setRequests(store.getRequests()); setFundings(store.getFundings()); setSession(null);
  };

  if (!hydrated) return <div className="min-h-screen bg-canvas" />;

  return (
    <AppContext.Provider value={{ hydrated, currentUser, users, requests, fundings, login, loginAs, register, logout, updateUser, setUserRole, setUserStatus, createRequest, updateRequest, deleteRequest, setRequestStatus, addFunding, resetDemo }}>
      <ToastProvider>{children}</ToastProvider>
    </AppContext.Provider>
  );
}
