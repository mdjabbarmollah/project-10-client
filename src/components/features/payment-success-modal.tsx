"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export type PaymentStatus = "success" | "failed" | "canceled";

const tk = (amount: number) => `tk${Math.round(amount).toLocaleString("en-BD")}`;

const CONTENT = {
  success: {
    label: "Payment successful",
    labelClass: "bg-[#E8F6EC] text-[#1B7A43] dark:bg-emerald-500/15 dark:text-emerald-300",
    iconClass: "bg-[#13262B] text-white",
    title: "Thank you for your support",
    text: (amount: number) => `${tk(amount)} has been added to the community fund. A receipt has been sent to your email.`,
  },
  failed: {
    label: "Payment failed",
    labelClass: "bg-[#FDECEC] text-[#B0101E] dark:bg-rose-500/15 dark:text-rose-300",
    iconClass: "bg-[#B0101E] text-white",
    title: "Payment didn't go through",
    text: () => "Your card was declined. Check the details and try again, or use another card.",
  },
  canceled: {
    label: "Payment canceled",
    labelClass: "bg-[#EDEDF0] text-[#5E6175] dark:bg-status-bg dark:text-muted",
    iconClass: "bg-[#4B4B52] text-white",
    title: "No money was taken",
    text: () => "You left the checkout before paying, so nothing was charged.",
  },
};

export function PaymentSuccessModal({
  open, onClose, name, amount, method, transactionId, date, status = "success", onRetry, onOtherMethod,
}: {
  open: boolean;
  onClose: () => void;
  name: string;
  amount: number;
  method: string;
  transactionId: string;
  date: string;
  status?: PaymentStatus;
  onRetry?: () => void;
  onOtherMethod?: () => void;
}) {
  const router = useRouter();
  const c = CONTENT[status];
  const fundingPath = "/dashboard/funding";

  function retry() { onRetry?.(); onClose(); }
  function other() { onOtherMethod?.(); onClose(); }

  return (
    <Modal open={open} onClose={onClose} className="max-w-md" labelledBy="payment-result-title">
      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${c.labelClass}`}>{c.label}</span>

      <div className="mt-5 text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${c.iconClass}`}>
          {status === "success" ? <Check size={26} strokeWidth={2.5} aria-hidden="true" /> : <X size={26} strokeWidth={2.5} aria-hidden="true" />}
        </span>
        <h2 id="payment-result-title" className="mt-4 text-[20px] font-bold leading-tight tracking-[-0.03em] text-ink sm:text-[24px]">{c.title}</h2>
        <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-muted">{c.text(amount)}</p>
      </div>

      <div className="mt-5 rounded-xl bg-canvas p-3.5 sm:p-4">
        <dl className="space-y-2.5 text-[12px]">
          {status !== "canceled" && <div className="flex justify-between gap-4"><dt className="text-muted">Amount</dt><dd className="font-bold text-ink">{tk(amount)}</dd></div>}
          {status !== "canceled" && <div className="flex justify-between gap-4"><dt className="text-muted">Method</dt><dd className="font-bold text-ink capitalize">{method || "Card (Stripe)"}</dd></div>}
          <div className="flex justify-between gap-4"><dt className="text-muted">Date</dt><dd className="font-bold text-ink">{date}</dd></div>
          {status === "success" && <div className="flex justify-between gap-4"><dt className="text-muted">Status</dt><dd className="font-bold text-[#1B7A43] dark:text-emerald-300">Paid</dd></div>}
          {status === "failed" && <div className="flex justify-between gap-4"><dt className="text-muted">Status</dt><dd className="font-bold text-[#B0101E] dark:text-rose-300">Not paid</dd></div>}
          {status === "canceled" && <div className="flex justify-between gap-4"><dt className="text-muted">Status</dt><dd className="font-bold text-ink">Not charged</dd></div>}
          {status === "success" && transactionId && <div className="flex justify-between gap-4"><dt className="text-muted">Transaction ID</dt><dd className="truncate font-bold text-ink">{transactionId}</dd></div>}
        </dl>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:mt-6">
        {status === "success" && (
          <>
            <Button onClick={() => { onClose(); router.push(fundingPath); }} className="h-10 w-full bg-[#13262B] text-white hover:bg-[#1F3B42] sm:h-11">View funding</Button>
            <Button variant="outline" onClick={() => { onClose(); router.push("/dashboard"); }} className="h-10 w-full sm:h-11">Back to dashboard</Button>
          </>
        )}
        {status === "failed" && (
          <>
            <Button onClick={retry} className="h-10 w-full bg-[#13262B] text-white hover:bg-[#1F3B42] sm:h-11">Try again</Button>
            <Button variant="outline" onClick={other} className="h-10 w-full sm:h-11">Use another method</Button>
          </>
        )}
        {status === "canceled" && (
          <>
            <Button onClick={retry} className="h-10 w-full bg-[#13262B] text-white hover:bg-[#1F3B42] sm:h-11">Return to checkout</Button>
            <Button variant="outline" onClick={() => { onClose(); router.push(fundingPath); }} className="h-10 w-full sm:h-11">Back to funding</Button>
          </>
        )}
      </div>

      <p className="mt-3 text-center text-[10px] text-muted sm:mt-4">Contributed by {name} · BloodBridge</p>
    </Modal>
  );
}
