"use client";

import {
  Ban,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplet,
  HeartHandshake,
  Lock,
  MoreHorizontal,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RoleGuard } from "@/components/features/role-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { Role, User, UserStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type OpenMenu = { id: string; top: number; left: number; above: boolean };
type StatusFilter = "all" | UserStatus;
type RoleFilter = "all" | Role;

const PAGE_SIZE = 5;
const MENU_WIDTH = 208;
const MENU_HEIGHT = 216;

function StyledRoleBadge({ role }: { role: Role }) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A0F2E] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
        <ShieldCheck size={12} strokeWidth={2.2} />
        Admin
      </span>
    );
  }
  if (role === "volunteer") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E4FF] bg-[#ECF3FF] px-3 py-1 text-[11px] font-semibold text-[#2563EB] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
        Volunteer
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F6D0D6] bg-[#FDECEF] px-3 py-1 text-[11px] font-semibold text-[#9F1239] dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
      <Droplet size={11} strokeWidth={2.2} />
      Donor
    </span>
  );
}

function StyledStatusBadge({ status }: { status: UserStatus }) {
  if (status === "blocked") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#F8CACA] bg-[#FEECEC] px-2.5 py-1 text-[11px] font-semibold text-[#C81E2B] dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
        <Ban size={11} strokeWidth={2.2} />
        Blocked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#C6EDD7] bg-[#E7F8EE] px-2.5 py-1 text-[11px] font-semibold text-[#15803D] dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
      Active
    </span>
  );
}

function avatarTone(role: Role) {
  if (role === "admin") {
    return "bg-[#F5EBD4] text-[#7A5410] ring-1 ring-[#E9D9B5] dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-500/30";
  }
  if (role === "volunteer") {
    return "bg-[#F5ECEA] text-[#5B4845] ring-1 ring-[#E9DAD6] dark:bg-slate-700/60 dark:text-slate-200 dark:ring-slate-600";
  }
  return "bg-[#F8ECEE] text-[#8E1237] ring-1 ring-[#EED5DA] dark:bg-rose-500/20 dark:text-rose-200 dark:ring-rose-500/30";
}

export default function AllUsersPage() {
  const { currentUser, users, setUserRole, setUserStatus } = useApp();
  const { notify } = useToast();

  const [filter, setFilter] = useState<StatusFilter>("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menu]);

  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [filterOpen]);

  const counts = useMemo(() => {
    let activeCount = 0;
    let blockedCount = 0;
    for (const u of users) {
      if (u.status === "blocked") blockedCount += 1;
      else activeCount += 1;
    }
    return { all: users.length, active: activeCount, blocked: blockedCount };
  }, [users]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((u) => {
      if (filter !== "all" && u.status !== filter) return false;
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (query) {
        const hay = `${u.name} ${u.email} ${u.role}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [users, filter, roleFilter, search]);

  if (!currentUser) return null;

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const rows = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const showingFrom = filtered.length === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(startIdx + PAGE_SIZE, filtered.length);
  const active = menu ? rows.find((u) => u.id === menu.id) ?? null : null;

  const hasExtraFilters = filter !== "all" || roleFilter !== "all" || search.trim().length > 0;

  function act(user: User, label: string, fn: () => void) {
    fn();
    setMenu(null);
    notify(`${user.name.split(" ")[0]} — ${label}`);
  }

  function toggleMenu(user: User, el: HTMLButtonElement) {
    if (menu?.id === user.id) {
      setMenu(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const above = window.innerHeight - rect.bottom < MENU_HEIGHT + 12;
    const left = Math.min(
      Math.max(8, rect.right - MENU_WIDTH),
      Math.max(8, window.innerWidth - MENU_WIDTH - 8)
    );
    setMenu({
      id: user.id,
      top: above ? Math.max(8, rect.top - MENU_HEIGHT - 6) : rect.bottom + 6,
      left,
      above,
    });
  }

  function resetAllFilters() {
    setFilter("all");
    setRoleFilter("all");
    setSearch("");
    setPage(1);
    setMenu(null);
  }

  const tabs: {
    key: StatusFilter;
    label: string;
    subtitle: string;
    count: number;
    icon: "all" | "active" | "blocked";
  }[] = [
    {
      key: "all",
      label: "All Users",
      subtitle: "All registered accounts",
      count: counts.all,
      icon: "all",
    },
    {
      key: "active",
      label: "Active Members",
      subtitle: "Active access",
      count: counts.active,
      icon: "active",
    },
    {
      key: "blocked",
      label: "Blocked",
      subtitle: "Restricted access",
      count: counts.blocked,
      icon: "blocked",
    },
  ];

  const roleOptions: { key: RoleFilter; label: string }[] = [
    { key: "all", label: "All roles" },
    { key: "donor", label: "Donor" },
    { key: "volunteer", label: "Volunteer" },
    { key: "admin", label: "Admin" },
  ];

  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell breadcrumb="Community users" title="PEOPLE POWERING CHANGE">
        <div className="mb-6">
          <h1 className="text-[30px] font-bold tracking-[-0.035em] text-[#1A1517] dark:text-ink sm:text-[34px]">
            All users
          </h1>
          <p className="mt-1.5 text-[13.5px] text-muted">
            Manage roles and access for your blood donation community.
          </p>
        </div>

        {/* Toolbar card: Segmented status tabs + Search + Role filter + Total pill */}
        <div className="rounded-2xl border border-[#EFE4E1] bg-surface p-3 shadow-[0_6px_24px_rgba(88,24,42,0.035)] dark:border-line sm:p-3.5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Segmented status filter tabs */}
            <div
              role="tablist"
              aria-label="Filter users by status"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[#F0E5E2] bg-[#FAF4F2] p-1 dark:border-line dark:bg-canvas"
            >
              {tabs.map((tab) => {
                const isSelected = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setFilter(tab.key);
                      setPage(1);
                      setMenu(null);
                    }}
                    className={cn(
                      "group flex items-center gap-2 rounded-lg px-3 py-1.5 text-left transition-all",
                      isSelected
                        ? "bg-gradient-to-r from-[#8E1237] to-[#6E0D2A] text-white shadow-[0_6px_16px_rgba(122,15,46,0.22)]"
                        : "text-[#2A2325] hover:bg-white/80 dark:text-ink dark:hover:bg-surface"
                    )}
                  >
                    <span className="flex shrink-0 items-center justify-center">
                      {tab.icon === "all" && (
                        <Users
                          size={14}
                          className={cn(
                            isSelected ? "text-white/90" : "text-[#7A6B6D] dark:text-muted"
                          )}
                        />
                      )}
                      {tab.icon === "active" && (
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full",
                            isSelected ? "bg-emerald-300" : "bg-emerald-500"
                          )}
                        />
                      )}
                      {tab.icon === "blocked" && (
                        <Lock
                          size={13}
                          className={cn(
                            isSelected ? "text-rose-200" : "text-[#8A5A60] dark:text-rose-300"
                          )}
                        />
                      )}
                    </span>

                    <span className="min-w-0 leading-tight">
                      <span className="block text-[12px] font-semibold whitespace-nowrap">
                        {tab.label}
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 hidden text-[10px] whitespace-nowrap sm:block",
                          isSelected ? "text-white/75" : "text-[#8D8082] dark:text-muted"
                        )}
                      >
                        {tab.subtitle}
                      </span>
                    </span>

                    <span
                      className={cn(
                        "ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums",
                        isSelected
                          ? "bg-white/20 text-white"
                          : tab.icon === "active"
                            ? "border border-[#C8EDD8] bg-[#E8F8EF] text-[#15803D] dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : tab.icon === "blocked"
                              ? "border border-[#F5D2D4] bg-[#FDEEEF] text-[#B4232E] dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                              : "bg-[#EAE2E0] text-[#5C4E50] dark:bg-surface dark:text-muted"
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search, Role filter dropdown & Total pill */}
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <div className="relative min-w-[180px] flex-1 xl:w-[230px] xl:flex-initial 2xl:w-[270px]">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A8E90]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                    setMenu(null);
                  }}
                  placeholder="Search users by name, email, or role..."
                  aria-label="Search users"
                  className="h-10 w-full rounded-xl border border-[#E9DFDD] bg-surface pl-9 pr-8 text-[12.5px] text-ink outline-none transition placeholder:text-[#9A8E90] focus:border-[#8E1237] focus:ring-4 focus:ring-[#8E1237]/10 dark:border-line"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-[#9A8E90] transition hover:bg-[#F5ECEA] hover:text-[#2A2325] dark:hover:bg-canvas"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="relative" ref={filterRef}>
                <button
                  type="button"
                  onClick={() => setFilterOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={filterOpen}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[12.5px] font-semibold transition",
                    roleFilter !== "all" || filterOpen
                      ? "border-[#8E1237]/40 bg-[#FDF2F4] text-[#7A0F2E] dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-200"
                      : "border-[#E9DFDD] bg-surface text-[#2D2527] hover:border-[#D9C9C5] hover:bg-[#FCF8F7] dark:border-line dark:text-ink dark:hover:bg-canvas"
                  )}
                >
                  <SlidersHorizontal size={13} />
                  <span>{roleFilter === "all" ? "Filter" : roleOptions.find((r) => r.key === roleFilter)?.label}</span>
                </button>

                {filterOpen && (
                  <div
                    role="menu"
                    aria-label="Filter by role"
                    className="animate-pop absolute right-0 top-[calc(100%+6px)] z-40 w-44 rounded-xl border border-[#ECE0DD] bg-surface p-1.5 shadow-pop dark:border-line"
                  >
                    <p className="px-2.5 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                      Filter by role
                    </p>
                    {roleOptions.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setRoleFilter(opt.key);
                          setPage(1);
                          setMenu(null);
                          setFilterOpen(false);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold transition",
                          roleFilter === opt.key
                            ? "bg-[#FDF2F4] text-[#7A0F2E] dark:bg-rose-500/15 dark:text-rose-200"
                            : "text-ink hover:bg-[#FAF5F4] dark:hover:bg-canvas"
                        )}
                      >
                        <span>{opt.label}</span>
                        {roleFilter === opt.key && <Check size={13} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#EBE0DD] bg-[#FAF5F3] px-3.5 text-[12px] font-medium text-[#5D4F52] dark:border-line dark:bg-canvas dark:text-muted">
                <Users size={13} className="text-[#8E1237] dark:text-rose-300" />
                <span>
                  Total: <strong className="font-bold text-[#1F181A] dark:text-ink">{filtered.length}</strong>{" "}
                  {filtered.length === 1 ? "user" : "users"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabular Users Card */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#EFE4E1] bg-surface shadow-[0_8px_28px_rgba(88,24,42,0.04)] dark:border-line">
          {rows.length === 0 ? (
            <div className="py-12">
              <EmptyState
                title="No users found"
                description={
                  hasExtraFilters
                    ? "Try adjusting your status tab, role filter, or search query."
                    : "Registered community members will appear here."
                }
                action={
                  hasExtraFilters ? (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="rounded-lg border border-[#E5D7D4] bg-surface px-4 py-2 text-xs font-semibold text-[#7A0F2E] transition hover:bg-[#FDF2F4] dark:border-line dark:text-rose-300 dark:hover:bg-canvas"
                    >
                      Clear filters
                    </button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop tabular view */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[780px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#EFE5E3] bg-[#FCF8F7] dark:border-line dark:bg-canvas">
                      <th className="w-[29%] px-6 py-3.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D7274] dark:text-muted">
                        User &amp; name
                      </th>
                      <th className="w-[31%] px-4 py-3.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D7274] dark:text-muted">
                        Email
                      </th>
                      <th className="w-[15%] px-4 py-3.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D7274] dark:text-muted">
                        Role
                      </th>
                      <th className="w-[15%] px-4 py-3.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D7274] dark:text-muted">
                        Status
                      </th>
                      <th className="w-[10%] px-6 py-3.5 text-center text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#7D7274] dark:text-muted">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3ECEA] dark:divide-line">
                    {rows.map((u) => {
                      const isSelf = u.id === currentUser.id;
                      const isMenuOpen = menu?.id === u.id;
                      return (
                        <tr
                          key={u.id}
                          className={cn(
                            "transition-colors hover:bg-[#FDF9F8] dark:hover:bg-canvas",
                            isMenuOpen && "bg-[#FDF6F6] dark:bg-canvas"
                          )}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Avatar
                                name={u.name}
                                src={u.avatar}
                                size="sm"
                                className={cn("h-9 w-9 text-[11px]", !u.avatar && avatarTone(u.role))}
                              />
                              <div className="flex min-w-0 items-center gap-2">
                                <p className="truncate text-[13.5px] font-semibold text-[#1F181A] dark:text-ink">
                                  {u.name}
                                </p>
                                {isSelf && (
                                  <span className="inline-flex shrink-0 items-center rounded-full border border-[#F5DFB0] bg-[#FEF4DC] px-2 py-0.5 text-[10px] font-semibold text-[#A16207] dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                                    You
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-[13px] text-[#666A7A] dark:text-muted">
                            {u.email}
                          </td>
                          <td className="px-4 py-4">
                            <StyledRoleBadge role={u.role} />
                          </td>
                          <td className="px-4 py-4">
                            <StyledStatusBadge status={u.status} />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex justify-center">
                              <button
                                type="button"
                                onClick={(e) => toggleMenu(u, e.currentTarget)}
                                aria-label={`Actions for ${u.name}`}
                                aria-expanded={isMenuOpen}
                                className={cn(
                                  "flex h-8 w-9 items-center justify-center rounded-lg border transition",
                                  isMenuOpen
                                    ? "border-[#8E1237] bg-[#FDF2F4] text-[#7A0F2E] dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-200"
                                    : "border-[#E8DFDC] bg-surface text-[#6E6466] hover:border-[#D3C0BC] hover:bg-[#FCF6F5] hover:text-[#7A0F2E] dark:border-line dark:text-muted dark:hover:bg-canvas dark:hover:text-ink"
                                )}
                              >
                                <MoreHorizontal size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile card view */}
              <div className="divide-y divide-[#F3ECEA] dark:divide-line md:hidden">
                {rows.map((u) => {
                  const isSelf = u.id === currentUser.id;
                  const isMenuOpen = menu?.id === u.id;
                  return (
                    <div
                      key={u.id}
                      className={cn(
                        "flex items-center gap-3 p-4 transition-colors",
                        isMenuOpen && "bg-[#FDF6F6] dark:bg-canvas"
                      )}
                    >
                      <Avatar
                        name={u.name}
                        src={u.avatar}
                        size="sm"
                        className={cn("h-10 w-10 text-[11px]", !u.avatar && avatarTone(u.role))}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-[13.5px] font-semibold text-[#1F181A] dark:text-ink">
                            {u.name}
                          </p>
                          {isSelf && (
                            <span className="inline-flex shrink-0 items-center rounded-full border border-[#F5DFB0] bg-[#FEF4DC] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#A16207] dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                              You
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[12px] text-[#666A7A] dark:text-muted">
                          {u.email}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <StyledRoleBadge role={u.role} />
                          <StyledStatusBadge status={u.status} />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => toggleMenu(u, e.currentTarget)}
                        aria-label={`Actions for ${u.name}`}
                        aria-expanded={isMenuOpen}
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition",
                          isMenuOpen
                            ? "border-[#8E1237] bg-[#FDF2F4] text-[#7A0F2E] dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-200"
                            : "border-[#E8DFDC] bg-surface text-[#6E6466] dark:border-line dark:text-muted"
                        )}
                      >
                        <MoreHorizontal size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Footer / Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3ECEA] bg-surface px-6 py-3.5 text-[12px] text-[#7D7274] dark:border-line dark:text-muted">
            <span>
              Showing <strong className="font-semibold text-[#3C3335] dark:text-ink">{showingFrom}–{showingTo}</strong> of{" "}
              <strong className="font-semibold text-[#3C3335] dark:text-ink">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "user" : "users"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => {
                  setPage(currentPage - 1);
                  setMenu(null);
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E7DDDA] bg-surface px-3 text-[12px] font-medium text-[#3C3335] transition hover:border-[#D4C2BE] hover:bg-[#FCF8F7] disabled:cursor-not-allowed disabled:opacity-45 dark:border-line dark:text-ink dark:hover:bg-canvas"
              >
                <ChevronLeft size={13} />
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage === pages}
                onClick={() => {
                  setPage(currentPage + 1);
                  setMenu(null);
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E7DDDA] bg-surface px-3 text-[12px] font-semibold text-[#1F181A] transition hover:border-[#D4C2BE] hover:bg-[#FCF8F7] disabled:cursor-not-allowed disabled:opacity-45 dark:border-line dark:text-ink dark:hover:bg-canvas"
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </DashboardShell>

      {/* Portal action menu — rendered at body level so it is never clipped by overflow containers */}
      {menu &&
        active &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[190]"
              onMouseDown={() => setMenu(null)}
              aria-hidden="true"
            />
            <div
              role="menu"
              aria-label={`Actions for ${active.name}`}
              style={{ position: "fixed", top: menu.top, left: menu.left, width: MENU_WIDTH }}
              className={cn(
                "animate-pop z-[200] rounded-xl border border-[#ECE0DD] bg-surface p-1.5 shadow-pop dark:border-line",
                menu.above && "origin-bottom"
              )}
            >
              <div className="mb-1 border-b border-[#F3ECEA] px-2.5 pb-1.5 pt-1 dark:border-line">
                <p className="truncate text-[11px] font-bold text-[#1F181A] dark:text-ink">
                  {active.name}
                </p>
                <p className="truncate text-[10px] capitalize text-muted">
                  {active.role} · {active.status}
                </p>
              </div>

              {active.role !== "volunteer" && (
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-ink transition hover:bg-[#FDF2F4] hover:text-[#7A0F2E] dark:hover:bg-rose-500/15 dark:hover:text-rose-200"
                  onClick={() =>
                    act(active, "is now a volunteer", () =>
                      setUserRole(active.id, "volunteer")
                    )
                  }
                >
                  <HeartHandshake size={14} className="shrink-0 text-[#2563EB] dark:text-blue-300" />
                  Make volunteer
                </button>
              )}

              {active.role !== "admin" && (
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-ink transition hover:bg-[#FDF2F4] hover:text-[#7A0F2E] dark:hover:bg-rose-500/15 dark:hover:text-rose-200"
                  onClick={() =>
                    act(active, "is now an admin", () =>
                      setUserRole(active.id, "admin")
                    )
                  }
                >
                  <ShieldCheck size={14} className="shrink-0 text-[#7A0F2E] dark:text-rose-300" />
                  Make admin
                </button>
              )}

              {active.role !== "donor" && (
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-ink transition hover:bg-[#FDF2F4] hover:text-[#7A0F2E] dark:hover:bg-rose-500/15 dark:hover:text-rose-200"
                  onClick={() =>
                    act(active, "is now a donor", () =>
                      setUserRole(active.id, "donor")
                    )
                  }
                >
                  <Droplet size={14} className="shrink-0 text-[#9F1239] dark:text-rose-300" />
                  Make donor
                </button>
              )}

              <div className="my-1 border-t border-[#F3ECEA] dark:border-line" />

              {active.status === "blocked" ? (
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-[#15803D] transition hover:bg-[#E7F8EE] dark:text-emerald-300 dark:hover:bg-emerald-500/15"
                  onClick={() =>
                    act(active, "unblocked", () =>
                      setUserStatus(active.id, "active")
                    )
                  }
                >
                  <CheckCircle2 size={14} className="shrink-0" />
                  Unblock
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold text-[#C81E2B] transition hover:bg-[#FEECEC] dark:text-red-300 dark:hover:bg-red-500/15"
                  onClick={() =>
                    act(active, "blocked", () =>
                      setUserStatus(active.id, "blocked")
                    )
                  }
                >
                  <Ban size={14} className="shrink-0" />
                  Block
                </button>
              )}
            </div>
          </>,
          document.body
        )}
    </RoleGuard>
  );
}
