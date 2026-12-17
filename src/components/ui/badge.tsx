import { RequestStatus, Role, STATUS_LABEL, UserStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyles: Record<RequestStatus, string> = {
  pending: "bg-[#FBF0DE] text-[#9A7326]",
  inprogress: "bg-[#E9EEF8] text-[#3E5E94]",
  done: "bg-[#E7F2E8] text-[#3F7A50]",
  canceled: "bg-[#F2E9E8] text-[#9A5B54]",
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={cn("chip", statusStyles[status])}>{STATUS_LABEL[status]}</span>;
}

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return <span className={cn("chip", status === "active" ? "bg-[#E7F2E8] text-[#3F7A50]" : "bg-[#F2E9E8] text-[#9A5B54]")}>{status}</span>;
}

export function RoleBadge({ role }: { role: Role }) {
  return <span className="chip bg-[#F4F0EE] text-[#6C6560] capitalize">{role}</span>;
}

export function BloodBadge({ group }: { group: string }) {
  return <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-brand-50 px-2 text-xs font-bold text-brand-600">{group}</span>;
}
