import { cn, initials } from "@/lib/utils";

const tones = [
  "bg-brand-100 text-brand-700",
  "bg-[#EEE9F6] text-[#6E5A93]",
  "bg-[#E7F1E9] text-[#4B7E58]",
  "bg-[#F7EEDC] text-[#93702F]",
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
