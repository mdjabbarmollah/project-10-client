"use client";

import { AlertTriangle, Droplet, Send, Sparkle, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ChatMessage } from "@/lib/types";
import { uid } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const KNOWLEDGE: { keys: string[]; answer: string }[] = [
  {
    keys: ["eligible", "can i donate", "who can", "age", "weight"],
    answer: "Generally, donors must be 18–60 years old, weigh at least 50 kg, and be in good health. Women can donate every 4 months, men every 3 months. A quick screening is done before every donation.",
  },
  {
    keys: ["prepare", "before", "eat", "drink", "fast", "breakfast"],
    answer: "Eat a light, iron-rich meal and drink plenty of water before donating. Avoid fatty foods and alcohol for 24 hours, bring a valid ID, and get a good night's sleep.",
  },
  {
    keys: ["process", "how long", "happen", "procedure"],
    answer: "Registration and a short health screening come first. The donation itself usually takes 8–12 minutes, and the whole visit about 30–45 minutes. You'll rest briefly afterwards with a snack and drink.",
  },
  {
    keys: ["after", "aftercare", "recover", "exercise", "bandage"],
    answer: "Keep the bandage on for a few hours, avoid heavy exercise for 24 hours, and drink extra fluids. If you feel dizzy, sit down and tell the staff. Plasma is replaced within a day and red cells in a few weeks.",
  },
  {
    keys: ["how often", "frequency", "months", "interval"],
    answer: "For whole blood, most guidelines allow a donation every 8–12 weeks. Your blood centre will confirm the exact interval based on your health and local rules.",
  },
  {
    keys: ["iron", "anaemia", "anemia", "hemoglobin"],
    answer: "Iron-rich foods such as leafy greens, beans, lean meat and vitamin C help rebuild iron stores. Your donation centre checks haemoglobin before each donation.",
  },
];

const SUGGESTIONS = [
  "Am I eligible to donate?",
  "How should I prepare?",
  "What happens during donation?",
  "What is the aftercare?",
];

function localAnswer(question: string) {
  const q = question.toLowerCase();
  const hit = KNOWLEDGE.find((k) => k.keys.some((key) => q.includes(key)));
  return hit?.answer ?? "I can share general information about donor eligibility, preparation, the donation process, and aftercare. For personal medical advice, please consult a licensed healthcare professional.";
}

export function ChatbotWidget() {
  // Always on the right side of every page, clear of page controls.
  const offset = "right-4 sm:right-8";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello! I can help with donor eligibility, preparation, the donation process and aftercare. What would you like to know?",
      createdAt: new Date().toISOString(),
    },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("bloodbridge:open-chat", openChat);
    return () => window.removeEventListener("bloodbridge:open-chat", openChat);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, loading, open]);

  async function send(text?: string) {
    const question = (text ?? input).trim();
    if (!question || loading) return;
    setInput("");
    setMessages((m) => [...m, { id: uid(), role: "user", content: question, createdAt: new Date().toISOString() }]);
    setLoading(true);

    let answer = localAnswer(question);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.answer) answer = data.answer;
      }
    } catch {
      // Offline fallback: the built-in blood-donation knowledge base.
    } finally {
      window.clearTimeout(timer);
    }

    setMessages((m) => [...m, { id: uid(), role: "assistant", content: answer, createdAt: new Date().toISOString() }]);
    setLoading(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send();
  }

  return (
    <>
      {/* Keeps fixed assistant controls from covering page buttons on every route. */}
      <div aria-hidden="true" className="h-24" />

      {/* Mobile edge tab */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open AI assistant"
        className="fixed bottom-0 right-0 z-40 flex flex-col items-center gap-1.5 rounded-tl-xl bg-[#8E1230] px-2 py-2.5 text-white shadow-pop sm:hidden"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F201E]"><Sparkle size={12} /></span>
        <span className="text-[10px] font-bold tracking-widest [writing-mode:vertical-rl]">ASK AI</span>
      </button>

      {/* Desktop status pill */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close assistant" : "Open AI assistant"}
        aria-expanded={open}
        className={`fixed bottom-6 z-40 hidden h-12 items-center gap-2.5 rounded-full bg-[#8E1230] pl-2 pr-5 text-white shadow-pop transition hover:bg-[#7A0E28] active:scale-95 sm:flex ${offset}`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F201E] text-white">
          {open ? <X size={14} /> : <Sparkle size={14} />}
        </span>
        <span className="text-left leading-tight">
          <span className="block text-[12px] font-bold">Ask our AI</span>
          <span className="block text-[9px] font-medium text-white/70">Online now</span>
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="BloodBridge AI assistant"
          className={`animate-pop fixed bottom-20 z-50 flex h-[480px] max-h-[calc(100vh-7rem)] w-[calc(100vw-2rem)] max-w-[350px] flex-col overflow-hidden rounded-2xl border border-[#F0DDE0] bg-white shadow-pop dark:border-white/10 dark:bg-[#5E0B27] ${offset}`}
        >
          {/* Header */}
          <div className="flex items-center gap-3 bg-[#8E1230] px-4 py-3.5 text-white dark:bg-[#4A0A20]">
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <Droplet size={17} fill="currentColor" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#8E1230] bg-[#37D67A] dark:border-[#4A0A20]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold">BloodBridge AI</p>
              <p className="truncate text-[10px] text-white/70">Online · Donation, requests and payments</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/20 transition hover:bg-black/30"><X size={14} /></button>
          </div>

          {/* Emergency disclaimer */}
          <div className="flex items-start gap-2 bg-[#FFF4D6] px-4 py-2.5 text-[10px] leading-snug text-[#7A5B12] dark:bg-[#3A1620] dark:text-[#F4C7C7]">
            <AlertTriangle size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>For emergency medical advice, consult a doctor.</p>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-white p-4 dark:bg-[#5E0B27]" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <p className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-[12px] leading-relaxed ${m.role === "user"
                  ? "rounded-br-sm bg-[#8E1230] text-white dark:bg-[#9C1230]"
                  : "rounded-bl-sm bg-[#F5F1F1] text-[#2F2F2F] dark:bg-white/10 dark:text-white/85"}`}>
                  {m.content}
                </p>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => void send(s)}
                    className="rounded-full border border-[#EBCBD0] bg-white px-3 py-1.5 text-left text-[10px] font-semibold text-[#8E1230] transition hover:border-[#8E1230] dark:border-white/20 dark:bg-white/10 dark:text-white">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {loading && (
              <div className="flex justify-start">
                <p className="rounded-xl rounded-bl-sm bg-[#F5F1F1] px-3.5 py-2.5 text-[11px] text-muted dark:bg-white/10 dark:text-white/70">Thinking…</p>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={onSubmit} className="border-t border-[#F0DDE0] p-3 dark:border-white/10">
            <div className="flex gap-2">
              <input
                aria-label="Your question"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your question..."
                className="h-10 flex-1 rounded-lg border border-[#EBCBD0] bg-white px-3 text-[12px] text-[#2F2F2F] outline-none placeholder:text-[#9B9B9B] focus:border-[#8E1230] dark:border-white/15 dark:bg-white/10 dark:text-white dark:placeholder-white/40"
              />
              <button type="submit" disabled={!input.trim() || loading} aria-label="Send message"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F201E] text-white transition hover:bg-[#0A1615] disabled:opacity-50">
                <Send size={15} />
              </button>
            </div>
            <p className="mt-2 text-center text-[9px] leading-snug text-muted dark:text-white/45">
              AI answers can make mistakes — verify critical info with your team.
            </p>
          </form>
        </div>
      )}
    </>
  );
}
