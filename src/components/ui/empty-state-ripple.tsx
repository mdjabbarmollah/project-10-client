"use client";

import { Droplet } from "lucide-react";
import styles from "./empty-state-ripple.module.css";

/** Animated "No search yet" empty state used only on the Find Donor page. */
export function EmptyStateRipple() {
  return (
    <div className={`mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#F0E6E4] bg-white px-6 py-20 text-center dark:border-line dark:bg-surface ${styles.card}`}>
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className={`absolute inset-0 rounded-full border border-[#F2C9D2] ${styles.ring}`} />
        <span className={`absolute inset-3 rounded-full border border-[#F2C9D2] ${styles.ring} ${styles.ringDelay1}`} />
        <span className={`absolute inset-6 rounded-full border border-[#F2C9D2] ${styles.ring} ${styles.ringDelay2}`} />
        <span className={`absolute inset-0 h-1.5 w-1.5 translate-x-[62px] -translate-y-[34px] rounded-full bg-[#B0101E] ${styles.dot}`} />
        <span className={`absolute inset-0 h-1.5 w-1.5 -translate-x-[58px] translate-y-[38px] rounded-full bg-[#B0101E] ${styles.dot} ${styles.dotDelay1}`} />
        <span className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-[#8E1230] text-white shadow-lg ${styles.heartbeat}`}><Droplet size={20} fill="currentColor" /></span>
      </div>
      <h2 className={`mt-6 text-[17px] font-bold text-[#2F2F2F] dark:text-ink ${styles.title}`}>No search yet</h2>
      <p className={`mt-2 max-w-sm text-[12px] leading-relaxed text-[#6E6E6E] dark:text-muted ${styles.helper}`}>
        Pick a blood group, district and upazila, then press Search. Matching donors will appear here.
      </p>
    </div>
  );
}
