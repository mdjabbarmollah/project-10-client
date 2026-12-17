"use client";

import { MoreHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { BloodBadge, RoleBadge, UserStatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { User, UserStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AllUsersPage() {
  const { currentUser, users, setUserRole, setUserStatus, hydrated } = useApp();
  const { notify } = useToast();
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [menu, setMenu] = useState<string | null>(null);

  useEffect(() => { if (hydrated && !currentUser) router.replace("/login"); }, [hydrated, currentUser, router]);
  if (!currentUser) return <div className="min-h-screen bg-canvas" />;
  if (currentUser.role !== "admin") return <div className="min-h-screen bg-canvas p-10 text-sm text-muted">Admin access only.</div>;

  const filtered = filter === "all" ? users : users.filter((u) => u.status === filter);
  const pages = Math.max(1, Math.ceil(filtered.length / 5));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * 5, currentPage * 5);

  function act(user: User, label: string, fn: () => void) { fn(); setMenu(null); notify(`${user.name.split(" ")[0]} — ${label}`); }

  return (
    <DashboardShell breadcrumb="Community users" title="PEOPLE POWERING CHANGE">
      <h1 className="text-[34px] font-semibold tracking-[-0.035em]">Community users</h1>
      <p className="mt-2 text-[13px] text-muted">Manage roles and access for your blood donation community.</p>

      <div className="card mt-8 overflow-hidden">
        <div className="flex items-center gap-1 border-b border-line px-4 py-3">
          {(["all", "active", "blocked"] as const).map((f) => (
            <button key={f} onClick={() => { setFilter(f); setPage(1); }} className={cn("rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition", filter === f ? "bg-brand-50 text-brand-600" : "text-muted hover:bg-[#F8F4F2]")}>{f}</button>
          ))}
          <span className="ml-auto text-[11px] text-muted">{filtered.length} people</span>
        </div>
        {rows.length === 0 ? <EmptyState title="No users found" /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left">
              <thead><tr>
                <th className="table-head">Person</th><th className="table-head">Blood group</th><th className="table-head">Role</th><th className="table-head">Status</th><th className="table-head">Manage access</th>
              </tr></thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id} className="transition hover:bg-[#FDFAF9]">
                    <td className="table-cell"><div className="flex items-center gap-3"><Avatar name={u.name} src={u.avatar} size="sm" /><div><p className="text-[13px] font-semibold">{u.name}</p><p className="text-[11px] text-muted">{u.email}</p></div></div></td>
                    <td className="table-cell"><BloodBadge group={u.bloodGroup} /></td>
                    <td className="table-cell"><RoleBadge role={u.role} /></td>
                    <td className="table-cell"><UserStatusBadge status={u.status} /></td>
                    <td className="table-cell">
                      <div className="relative">
                        <button onClick={() => setMenu(menu === u.id ? null : u.id)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted hover:bg-brand-50 hover:text-brand-600"><MoreHorizontal size={15} /></button>
                        {menu === u.id && (
                          <div className="animate-pop absolute right-0 top-9 z-10 w-44 rounded-xl border border-line bg-surface p-1.5 shadow-pop">
                            {u.role !== "volunteer" && <button className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-brand-50" onClick={() => act(u, "is now a volunteer", () => setUserRole(u.id, "volunteer"))}>Make volunteer</button>}
                            {u.role !== "admin" && <button className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-brand-50" onClick={() => act(u, "is now an admin", () => setUserRole(u.id, "admin"))}>Make admin</button>}
                            {u.role !== "donor" && <button className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-brand-50" onClick={() => act(u, "is now a donor", () => setUserRole(u.id, "donor"))}>Make donor</button>}
                            <button className={cn("block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-brand-50", u.status === "blocked" ? "text-[#3F7A50]" : "text-[#B1453E]")}
                              onClick={() => act(u, u.status === "blocked" ? "unblocked" : "blocked", () => setUserStatus(u.id, u.status === "blocked" ? "active" : "blocked"))}>
                              {u.status === "blocked" ? "Unblock" : "Block"}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={currentPage} totalPages={pages} onChange={setPage} />
      </div>
    </DashboardShell>
  );
}
