"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { store } from "@/lib/demo-store";
import { DonationRequest, Funding, RequestStatus, Role, User, UserStatus } from "@/lib/types";
import { uid } from "@/lib/utils";
import { ToastProvider } from "./ui/toast";

type Result = { ok: boolean; message?: string };

interface AppContextValue {
  hydrated: boolean;
  currentUser: User | null;
  users: User[];
  requests: DonationRequest[];
  fundings: Funding[];
  login: (email: string, password: string) => Result;
  loginAs: (userId: string) => void;
  register: (data: Partial<User> & { password: string }) => Result;
  logout: () => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  setUserRole: (id: string, role: Role) => void;
  setUserStatus: (id: string, status: UserStatus) => void;
  createRequest: (data: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt">) => Result;
  updateRequest: (id: string, patch: Partial<DonationRequest>) => void;
  deleteRequest: (id: string) => void;
  setRequestStatus: (id: string, status: RequestStatus, donor?: User) => void;
  addFunding: (amount: number) => void;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [session, setSession] = useState<string | null>(null);

  useEffect(() => {
    setUsers(store.getUsers());
    setRequests(store.getRequests());
    setFundings(store.getFundings());
    setSession(store.getSession());
    setHydrated(true);
  }, []);

  const persistUsers = (v: User[]) => { setUsers(v); store.setUsers(v); };
  const persistRequests = (v: DonationRequest[]) => { setRequests(v); store.setRequests(v); };
  const persistFundings = (v: Funding[]) => { setFundings(v); store.setFundings(v); };

  const currentUser = users.find((u) => u.id === session) ?? null;

  const login = (email: string, _password: string): Result => {
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return { ok: false, message: "No account found with that email." };
    if (user.status === "blocked") return { ok: false, message: "This account is blocked. Please contact the community team." };
    setSession(user.id);
    store.setSession(user.id);
    return { ok: true };
  };

  const loginAs = (userId: string) => {
    setSession(userId);
    store.setSession(userId);
  };

  const register = (data: Partial<User> & { password: string }): Result => {
    if (users.some((u) => u.email.toLowerCase() === (data.email ?? "").trim().toLowerCase())) {
      return { ok: false, message: "An account with this email already exists." };
    }
    const user: User = {
      id: uid(),
      name: data.name ?? "",
      email: (data.email ?? "").trim(),
      avatar: data.avatar,
      bloodGroup: data.bloodGroup ?? "O+",
      district: data.district ?? "Dhaka",
      upazila: data.upazila ?? "Dhanmondi",
      role: "donor",
      status: "active",
      password: data.password,
    };
    persistUsers([...users, user]);
    setSession(user.id);
    store.setSession(user.id);
    return { ok: true };
  };

  const logout = () => { setSession(null); store.setSession(null); };

  const updateUser = (id: string, patch: Partial<User>) => persistUsers(users.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  const setUserRole = (id: string, role: Role) => updateUser(id, { role });
  const setUserStatus = (id: string, status: UserStatus) => updateUser(id, { status });

  const createRequest = (data: Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "createdAt">): Result => {
    if (!currentUser) return { ok: false, message: "Please sign in first." };
    if (currentUser.status === "blocked") return { ok: false, message: "Your account is blocked. You cannot create a request." };
    const request: DonationRequest = {
      ...data,
      id: uid(),
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      requesterEmail: currentUser.email,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    persistRequests([request, ...requests]);
    return { ok: true };
  };

  const updateRequest = (id: string, patch: Partial<DonationRequest>) =>
    persistRequests(requests.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const deleteRequest = (id: string) => persistRequests(requests.filter((r) => r.id !== id));

  const setRequestStatus = (id: string, status: RequestStatus, donor?: User) =>
    persistRequests(requests.map((r) => r.id === id ? {
      ...r,
      status,
      ...(status === "inprogress" && donor ? { donorId: donor.id, donorName: donor.name, donorEmail: donor.email } : {}),
    } : r));

  const addFunding = (amount: number) => {
    if (!currentUser) return;
    const funding: Funding = { id: uid(), userId: currentUser.id, userName: currentUser.name, amount, date: new Date().toISOString().slice(0, 10), method: "stripe" };
    persistFundings([funding, ...fundings]);
  };

  const resetDemo = () => {
    store.reset();
    setUsers(store.getUsers());
    setRequests(store.getRequests());
    setFundings(store.getFundings());
    setSession(null);
  };

  if (!hydrated) return <div className="min-h-screen bg-canvas" />;

  return (
    <AppContext.Provider value={{
      hydrated, currentUser, users, requests, fundings,
      login, loginAs, register, logout, updateUser, setUserRole, setUserStatus,
      createRequest, updateRequest, deleteRequest, setRequestStatus, addFunding, resetDemo,
    }}>
      <ToastProvider>{children}</ToastProvider>
    </AppContext.Provider>
  );
}
