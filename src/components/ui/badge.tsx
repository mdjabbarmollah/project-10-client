import { RequestStatus, Role, STATUS_LABEL, UserStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyles: Record<RequestStatus, string> = {
  pending: "bg-accent-soft text-brand-600",
  inprogress: "bg-status-bg text-ink",
  done: "bg-status-bg text-ink",
  canceled: "bg-status-bg text-muted",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={cn("chip", statusStyles[status])}>{STATUS_LABEL[status]}</span>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return <span className={cn("chip", status === "active" ? "bg-status-bg text-ink" : "bg-status-bg text-muted")}>{status}</span>;
}

export function RoleBadge({ role }: { role: Role }) {
  return <span className="chip bg-status-bg text-muted capitalize">{role}</span>;
}

export function BloodBadge({ group }: { group: string }) {
  return <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-brand-50 px-2 text-xs font-bold text-brand-600">{group}</span>;
}
