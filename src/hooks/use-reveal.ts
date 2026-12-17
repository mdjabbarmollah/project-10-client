"use client";

import { useEffect, useRef, useState } from "react";

/** Adds a subtle fade-up reveal when an element scrolls into view (AOS-style). */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Content stays visible even before the observer fires (important for print,
  // full-page capture and reduced-motion users); the class only adds entrance motion.
  return { ref, className: visible ? "animate-fade-up" : "" };
}
