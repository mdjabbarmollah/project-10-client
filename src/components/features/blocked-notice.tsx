import { AlertTriangle, LockKeyhole, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/** Shared blocked-account banner used on create/edit and request-management views. */
export function BlockedNotice({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-xl border border-brand-100 bg-brand-50 text-brand-700",
        compact ? "px-3.5 py-2.5" : "px-4 py-3.5",
        className
      )}
    >
      <AlertTriangle size={compact ? 15 : 17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p className={cn("font-bold", compact ? "text-[12px]" : "text-[13px]")}>Account Blocked</p>
        <p className={cn("mt-0.5 leading-relaxed", compact ? "text-[11px]" : "text-[12px]")}>
          Your account status has been set to Blocked by the Administrator. You cannot create new blood donation requests.
        </p>
      </div>
    </div>
  );
}

/** Full restricted state that replaces the donation request form for blocked users. */
export function BlockedRequestState() {
  const lockedFields = ["Patient Name", "Hospital", "District", "Upazila"];
  return (
    <div className="mt-8">
      <BlockedNotice />
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_260px]">
        <div className="card p-6 sm:p-8">
          <h2 className="text-[17px] font-semibold tracking-tight">Create Donation Request (Restricted)</h2>
          <p className="mt-1 text-[12px] text-muted">All fields are locked while your account is blocked.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {lockedFields.map((label) => (
              <div key={label}>
                <p className="field-label">{label}</p>
                <div className="field-input flex items-center justify-between bg-canvas text-muted">
                  <span>Not available</span>
                  <LockKeyhole size={13} aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 flex items-center gap-1.5 text-[11px] text-muted">
            <LockKeyhole size={12} aria-hidden="true" /> Blocked users cannot create requests
          </p>
          <Button disabled className="mt-4 w-full"><LockKeyhole size={14} /> Request Blood</Button>
        </div>
        <div className="card h-fit p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Mail size={16} /></span>
          <p className="mt-4 text-[13px] font-bold">Contact Admin</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">For review or a support ticket, reach out to the community team.</p>
          <a href="mailto:hello@bloodbridge.com" className="mt-3 inline-flex text-[11px] font-bold text-brand-600 hover:underline">Open support ticket</a>
        </div>
      </div>
    </div>
  );
}
