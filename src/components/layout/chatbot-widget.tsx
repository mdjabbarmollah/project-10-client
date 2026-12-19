"use client";

import { ArrowUp, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import { ChatMessage } from "@/lib/types";
import { uid } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const KNOWLEDGE: { keys: string[]; answer: string }[] = [
  { keys: ["eligible", "can i donate", "who can", "age"], answer: "Most healthy adults aged 18–65 who weigh at least 50 kg can donate. You should be in good health, not taking certain medications, and meet your local blood centre's criteria. A quick screening is done before every donation." },
  { keys: ["prepare", "before", "eat", "drink", "fast"], answer: "Eat a light, iron-rich meal and drink plenty of water before donating. Avoid fatty foods and alcohol for 24 hours. Bring a valid ID and get a good night's sleep." },
  { keys: ["process", "how long", "happen"], answer: "Registration and a short health screening come first. The donation itself usually takes 8–12 minutes, and the whole visit about 30–45 minutes. You'll rest briefly afterwards with a snack and drink." },
  { keys: ["after", "aftercare", "recover", "exercise"], answer: "Keep the bandage on for a few hours, avoid heavy exercise for 24 hours, and drink extra fluids. If you feel dizzy, sit down and tell the staff. Your body replaces the plasma within a day and red cells in a few weeks." },
  { keys: ["how often", "frequency", " months"], answer: "For whole blood, most guidelines allow a donation every 8–12 weeks. Your blood centre will tell you the exact interval based on your health and local rules." },
];

function localAnswer(question: string) {
  const q = question.toLowerCase();
  const hit = KNOWLEDGE.find((k) => k.keys.some((key) => q.includes(key)));
  return hit?.answer ?? "I can share general information about donor eligibility, preparation, the donation process, and aftercare. For personal medical advice, please consult a healthcare professional.";
}

export function ChatbotWidget() {
  const pathname = usePathname();
  const onDashboard = pathname.startsWith("/dashboard");
  const fabPosition = onDashboard ? "bottom-4 left-4 md:left-[254px]" : "bottom-4 right-4";
  const panelPosition = onDashboard ? "bottom-16 left-4 md:left-[254px]" : "bottom-16 right-4";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", content: "Hi! I can share general information about blood donation. What would you like to know?", createdAt: new Date().toISOString() },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((m) => [...m, { id: uid(), role: "user", content: text, createdAt: new Date().toISOString() }]);
    setLoading(true);
    let answer = localAnswer(text);
    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.answer) answer = data.answer;
      }
    } catch { /* demo knowledge base fallback */ }
    setMessages((m) => [...m, { id: uid(), role: "assistant", content: answer, createdAt: new Date().toISOString() }]);
    setLoading(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`fixed z-40 flex h-11 items-center gap-2 rounded-full bg-brand-500 px-4 text-xs font-bold text-white shadow-pop transition hover:bg-brand-600 active:scale-95 ${fabPosition}`}
      >
        <Sparkles size={17} /> {open ? "Close" : "Ask us"}
      </button>

      {open && (
        <div className={`animate-pop fixed z-50 flex h-[520px] w-[calc(100vw-2rem)] max-w-[370px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-pop ${panelPosition}`}>
          <div className="flex items-center gap-3 bg-brand-500 px-5 py-4 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15"><Sparkles size={17} /></span>
            <div className="flex-1">
              <p className="text-sm font-bold">Blood Donation assistant</p>
              <p className="text-[11px] text-white/70">General donation information</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"><X size={14} /></button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-canvas p-4">
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <p className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed ${m.role === "user" ? "rounded-br-sm bg-brand-500 text-white" : "rounded-bl-sm border border-line bg-surface text-ink"}`}>
                  {m.content}
                </p>
              </div>
            ))}
            {loading && <p className="text-[11px] text-muted">Thinking…</p>}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={send} className="border-t border-line p-3">
            <div className="flex gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about donation…" className="field-input h-10 flex-1 text-xs" />
              <button type="submit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600"><ArrowUp size={16} /></button>
            </div>
            <p className="mt-2 text-center text-[10px] leading-snug text-muted">For general information only. Always consult a healthcare professional for personal medical advice.</p>
          </form>
        </div>
      )}
    </>
  );
}
