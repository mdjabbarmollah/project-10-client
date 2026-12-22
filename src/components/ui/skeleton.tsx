import { cn } from "@/lib/utils";

/** Subtle, flash-free placeholder used while private routes and async tables hydrate. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-status-bg", className)} />;
}

export function CardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-6">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-8 w-10" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="mt-5 h-4 w-2/3" />
          <Skeleton className="mt-3 h-3 w-1/2" />
          <div className="mt-6 space-y-2 border-t border-line pt-4">
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="mt-6 h-10 w-full" />
        </div>
      ))}
    </>
  );
}

export function TableSkeleton({ rows = 5, cols = 5, label = "Loading table" }: {
  rows?: number;
  cols?: number;
  label?: string;
}) {
  return (
    <div className="card overflow-hidden" role="status" aria-busy="true" aria-label={label}>
      <div className="flex flex-wrap gap-3 border-b border-line bg-canvas px-4 py-3.5 sm:gap-6">
        {Array.from({ length: cols }).map((_, i) => <Skeleton key={i} className="h-3 flex-1" />)}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-3 border-b border-line px-4 py-4 last:border-0 sm:gap-6">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={cn("h-3 min-w-0 flex-1", c === 0 && "max-w-[160px]", c === cols - 1 && "ml-auto max-w-[64px]")} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton({ variant = "cards" }: { variant?: "cards" | "table" }) {
  return (
    <div className="min-h-screen bg-canvas" role="status" aria-busy="true" aria-label="Loading page">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="mt-8 h-9 w-72 max-w-full" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
        {variant === "table" ? (
          <div className="mt-10"><TableSkeleton /></div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><CardsSkeleton count={3} /></div>
        )}
      </div>
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading request details" className="py-2">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-10" />
        <Skeleton className="h-3 w-48" />
      </div>
      <Skeleton className="mt-5 h-8 w-64 max-w-full" />
      <Skeleton className="mt-3 h-3 w-40" />
      <div className="mt-7 grid gap-5 rounded-xl border border-line bg-canvas p-5 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-2 h-3 w-4/5" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-7 h-24 w-full rounded-2xl" />
    </div>
  );
}
