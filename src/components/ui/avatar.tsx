import { cn, initials } from "@/lib/utils";

const tones = [
  "bg-accent-soft text-brand-600",
  "bg-accent-soft text-brand-600",
  "bg-accent-soft text-brand-600",
  "bg-accent-soft text-brand-600",
];

export function Avatar({ name, src, size = "md", className }: { name: string; src?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const tone = tones[name.charCodeAt(0) % tones.length];
  const dims = size === "sm" ? "h-8 w-8 text-[10px]" : size === "lg" ? "h-16 w-16 text-lg" : "h-11 w-11 text-xs";
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold", dims, tone, className)}>
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : initials(name)}
    </span>
  );
}
