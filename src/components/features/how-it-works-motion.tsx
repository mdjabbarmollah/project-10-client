"use client";

import { Heart, MessageCircle, Plus } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./how-it-works-motion.module.css";

// Core segmented-flow constants (ms / px).
const SEGMENT_MS = 2600; // straight-line travel time for one segment (half-speed flow)
const PAUSE_MS = 400; // pause between segment 1 arrival and segment 2 departure
const EDGE_PX = 30; // keep both ends of each segment clear of the icon centres
const REPEAT_GAP_MS = 7000; // wait after reaching icon 3 before the next loop

// One-time first-run timeline (ms from the moment the section enters the viewport).
const INTRO = {
  headingStart: 100, // 0.1s
  headingStagger: 80, // 0.08s per word
  cardsStart: 450, // 0.45s
  cardsStagger: 120, // 0.57s / 0.69s
  card1Activate: 1000, // 1.0s — card 1 activates, flow begins
  dropDelay: 350, // 1.35s — drop fades in at segment 1 start
  stackedActivations: [1000, 1900, 2800], // 1.0s / 1.9s / 2.8s on stacked layouts
  stackedRepeatPulseGap: 900, // 0.9s between ripple replays in stacked loops
} as const;

const HEADING_WORDS = "Three steps from request to rescue".split(" ");
const CARDS = [
  {
    icon: <Plus size={16} strokeWidth={2} />,
    title: "Create a request",
    text: "Add the patient, hospital, blood group and date. It goes live to matching donors straight away.",
  },
  {
    icon: <MessageCircle size={16} strokeWidth={2} />,
    title: "A donor responds",
    text: "A donor nearby confirms with one tap. The request moves to in progress and shows who is coming.",
  },
  {
    icon: <Heart size={16} strokeWidth={2} />,
    title: "Donate and close the loop",
    text: "After the donation, mark it done. The record stays on your dashboard for next time.",
  },
];

// 8 directions, 45deg apart, used for the step-3 dot burst.
const BURST_DIRECTIONS = Array.from({ length: 8 }, (_, i) => {
  const rad = (i * 45 * Math.PI) / 180;
  return { dx: Math.cos(rad).toFixed(4), dy: Math.sin(rad).toFixed(4) };
});

type Segment = { left: number; top: number; width: number };
type Geometry = { y: number; segments: [Segment, Segment]; stacked: boolean };
type DropState = { segment: 1 | 2; key: number; fadingOut: boolean } | null;

function customProps(vars: Record<string, string | number>): CSSProperties {
  return vars as CSSProperties;
}

export function HowItWorksMotion() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const iconRefs = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)];

  const timersRef = useRef<Set<number>>(new Set());
  const runTokenRef = useRef(0);
  const dropKeyRef = useRef(0);
  const visibleRef = useRef(false);
  const introStartedRef = useRef(false);
  const allActivatedRef = useRef(false);
  const geometryRef = useRef<Geometry | null>(null);

  const runFlowRef = useRef<(repeat: boolean) => void>(() => {});
  const startRepeatRef = useRef<() => void>(() => {});
  const runStackedRef = useRef<() => void>(() => {});
  const measureRef = useRef<() => void>(() => {});

  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const [ready, setReady] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);
  const [flowStarted, setFlowStarted] = useState(false);
  const [activated, setActivated] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [pulse, setPulse] = useState<[number, number, number]>([0, 0, 0]);
  const [progress, setProgress] = useState<[boolean, boolean]>([false, false]);
  const [progressFade, setProgressFade] = useState(false);
  const [progressResetting, setProgressResetting] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [drop, setDrop] = useState<DropState>(null);

  // Every timeout is tracked so visibility changes / unmount can cancel cleanly.
  const schedule = (fn: () => void, ms: number) => {
    const token = runTokenRef.current;
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      if (token !== runTokenRef.current || !visibleRef.current) return;
      fn();
    }, ms);
    timersRef.current.add(id);
  };

  const clearAll = () => {
    runTokenRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    setDrop(null);
  };

  const nextDropKey = () => {
    dropKeyRef.current += 1;
    return dropKeyRef.current;
  };

  // Activate a card once (kept afterwards), and replay its ripple + micro animation each arrival.
  const triggerCard = (i: number) => {
    setActivated((prev) => (prev[i] ? prev : (prev.map((v, j) => (j === i ? true : v)) as typeof prev)));
    setPulse((prev) => prev.map((v, j) => (j === i ? v + 1 : v)) as typeof prev);
    if (i === 2) allActivatedRef.current = true;
  };

  const startRepeat = () => {
    // (a) Fade both progress segments out, reset scaleX invisibly, then restore opacity.
    setProgressFade(true);
    schedule(() => {
      setProgressResetting(true);
      setProgressFade(false);
      setProgress([false, false]);
      schedule(() => {
        setProgressResetting(false);
        runFlowRef.current(true); // (b) run the same segmented flow again
      }, 30);
    }, 400);
  };

  // Stacked (<768px, including <560px): activate / replay cards 1 -> 2 -> 3, 0.9s apart.
  const runStackedSequence = () => {
    triggerCard(0);
    schedule(() => triggerCard(1), INTRO.stackedRepeatPulseGap);
    schedule(() => {
      triggerCard(2);
      schedule(() => runStackedRef.current(), REPEAT_GAP_MS);
    }, INTRO.stackedRepeatPulseGap * 2);
  };

  // One segmented flow: card 1 -> segment 1 -> card 2 -> pause -> segment 2 -> card 3 -> wait 7s.
  const runFlow = (_repeat: boolean) => {
    measureRef.current(); // recompute icon centres at the start of every run
    const geo = geometryRef.current;
    if (!geo || geo.stacked) {
      runStackedSequence();
      return;
    }

    const seg1Start = INTRO.dropDelay; // 350ms after card 1 (1.35s in first run)
    const seg1End = seg1Start + SEGMENT_MS; // 2950ms (3.95s in first run)
    const seg2Start = seg1End + PAUSE_MS; // 3350ms (4.35s in first run)
    const seg2End = seg2Start + SEGMENT_MS; // 5950ms (6.95s in first run)

    setRunKey((k) => k + 1); // fresh keyframes for both progress segments each run
    triggerCard(0);
    schedule(() => {
      setFlowStarted(true);
      setDrop({ segment: 1, key: nextDropKey(), fadingOut: false });
      setProgress([true, false]);
    }, seg1Start);
    schedule(() => {
      setDrop((d) => (d ? { ...d, fadingOut: true } : null));
      triggerCard(1); // exact arrival at end of segment 1
    }, seg1End);
    schedule(() => setDrop(null), seg1End + 300); // after 0.3s fade-out
    schedule(() => {
      setDrop({ segment: 2, key: nextDropKey(), fadingOut: false });
      setProgress([true, true]);
    }, seg2Start);
    schedule(() => {
      setDrop((d) => (d ? { ...d, fadingOut: true } : null));
      triggerCard(2); // exact arrival at end of segment 2
    }, seg2End);
    schedule(() => setDrop(null), seg2End + 300);
    // (d) Wait REPEAT_GAP_MS after arriving at icon 3, then loop again.
    schedule(() => startRepeatRef.current(), seg2End + REPEAT_GAP_MS);
  };

  // Keep function refs current for the timers/observer callbacks.
  runFlowRef.current = runFlow;
  startRepeatRef.current = startRepeat;
  runStackedRef.current = runStackedSequence;

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const measure = () => {
      const grid = gridRef.current;
      const icons = iconRefs.map((ref) => ref.current);
      if (!grid || icons.some((el) => !el)) return;

      const gridRect = grid.getBoundingClientRect();
      const center = (el: HTMLSpanElement) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - gridRect.left, y: r.top + r.height / 2 - gridRect.top };
      };
      const c1 = center(icons[0]!);
      const c2 = center(icons[1]!);
      const c3 = center(icons[2]!);
      // Cards stack below md (768px), which also covers every width < 560px.
      const stacked = window.innerWidth < 768;
      const segment = (from: number, to: number): Segment => ({
        left: from + EDGE_PX,
        top: c1.y - 1, // 2px high, vertically centred on the icon centres
        width: Math.max(0, to - EDGE_PX - (from + EDGE_PX)),
      });

      geometryRef.current = {
        y: c1.y - 1,
        segments: [segment(c1.x, c2.x), segment(c2.x, c3.x)],
        stacked,
      };
      setGeometry(geometryRef.current);
    };
    measureRef.current = measure;

    const resetToStatic = () => {
      clearAll();
      introStartedRef.current = false;
      allActivatedRef.current = false;
      visibleRef.current = false;
      setReady(false);
      setIntroPlaying(false);
      setFlowStarted(false);
      setActivated([false, false, false]);
      setPulse([0, 0, 0]);
      setProgress([false, false]);
      setProgressFade(false);
      setProgressResetting(false);
      setRunKey(0);
      setDrop(null);
    };

    const enter = () => {
      visibleRef.current = true;
      if (motionQuery.matches) return;
      measure();
      if (!introStartedRef.current) {
        introStartedRef.current = true;
        setIntroPlaying(true);
        schedule(() => runFlowRef.current(false), INTRO.card1Activate);
      } else if (allActivatedRef.current) {
        // Already activated: resume with a fresh 7s wait, without replaying the intro.
        schedule(() => startRepeatRef.current(), REPEAT_GAP_MS);
      } else {
        // First run was interrupted: continue it without replaying the entrance.
        runFlowRef.current(false);
      }
    };

    const leave = () => {
      visibleRef.current = false;
      clearAll(); // cancels all pending timers and hides the drop
    };

    const setup = () => {
      if (motionQuery.matches) {
        resetToStatic();
        return;
      }
      setReady(true);
      measure();
    };

    setup();
    motionQuery.addEventListener("change", setup);

    // 0.35 threshold starts the one-time intro; 0 pauses/resumes the repeat loop.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!introStartedRef.current) {
              if (entry.intersectionRatio >= 0.35) enter();
            } else if (!visibleRef.current) {
              enter();
            }
          } else if (visibleRef.current) {
            leave();
          }
        }
      },
      { threshold: [0, 0.35] }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      motionQuery.removeEventListener("change", setup);
      clearAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const state = introPlaying ? "playing" : "idle";

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className={`bg-white dark:bg-canvas ${styles.section}`}
      data-hiw-ready={ready ? "true" : undefined}
      data-hiw-state={state}
    >
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <p className={`text-[11px] font-bold uppercase tracking-[0.18em] text-[#B0101E] dark:text-[#F4A7AF] ${styles.eyebrow}`}>
          How it works
        </p>
        <h2 className="mt-4 max-w-[640px] text-[30px] font-bold leading-[1.12] tracking-[-0.03em] text-[#2F2F2F] dark:text-ink sm:text-[36px]">
          {HEADING_WORDS.map((word, i) => (
            <Fragment key={word}>
              {i > 0 ? " " : null}
              <span className={styles.wordMask}>
                <span
                  className={styles.word}
                  style={customProps({ "--word-delay": `${INTRO.headingStart / 1000 + i * INTRO.headingStagger / 1000}s` })}
                >
                  {word}
                </span>
              </span>
            </Fragment>
          ))}
        </h2>
        <p className={`mt-4 max-w-[640px] text-[13px] leading-relaxed text-[#6E6E6E] dark:text-muted ${styles.subtitle}`}>
          No phone tag, no scrolling through group chats. One clear flow for the people who need blood and the people who can give it.
        </p>

        <div ref={gridRef} className={`mt-10 grid gap-5 md:grid-cols-3 ${styles.gridWrap}`}>
          {/* Two separate dashed tracks + progress fills; each stops EDGE_PX before an icon. */}
          {geometry && !geometry.stacked && (
            <>
              {geometry.segments.map((seg, i) => (
                <div
                  key={i}
                  className={`${styles.segment} ${flowStarted ? styles.segmentVisible : ""}`}
                  style={{ left: seg.left, top: seg.top, width: seg.width }}
                  aria-hidden="true"
                >
                  <span className={styles.track} />
                  <span
                    key={`progress-${i}-${runKey}`}
                    className={[
                      styles.progress,
                      progress[i] ? styles.progressFilled : "",
                      progressFade ? styles.progressFade : "",
                      progressResetting ? styles.progressResetting : "",
                    ].join(" ")}
                    style={customProps({ "--segment-ms": `${SEGMENT_MS}ms` })}
                  />
                </div>
              ))}
              {drop && (
                <svg
                  key={`drop-${drop.key}`}
                  className={`${styles.drop} ${drop.fadingOut ? styles.dropFadeOut : styles.dropTravel}`}
                  style={{
                    left: geometry.segments[drop.segment - 1].left - 11,
                    top: geometry.y - 11,
                    ...customProps({ "--hiw-travel": `${geometry.segments[drop.segment - 1].width}px` }),
                  }}
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5Z" fill="#A3173F" />
                </svg>
              )}
            </>
          )}

          {CARDS.map((step, i) => {
            const isActive = activated[i];
            const microClass =
              i === 0 ? styles.microPlusRun
              : i === 1 ? styles.microChatRun
              : styles.microHeartRun;

            return (
              <div
                key={step.title}
                className={styles.cardSlot}
                style={customProps({ "--card-delay": `${INTRO.cardsStart / 1000 + i * INTRO.cardsStagger / 1000}s` })}
              >
                <article
                  className={`rounded-xl border border-[#EFE9E9] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-soft dark:border-line dark:bg-surface ${styles.card} ${isActive ? styles.cardActive : ""}`}
                >
                  <span
                    ref={iconRefs[i]}
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-[#FDECEC] text-[#B0101E] dark:bg-rose-500/15 dark:text-rose-300 ${styles.icon} ${isActive ? styles.iconActive : ""}`}
                  >
                    <span
                      key={`micro-${i}-${pulse[i]}`}
                      className={`${styles.iconMicro} ${pulse[i] > 0 ? microClass : ""}`}
                    >
                      {step.icon}
                    </span>

                    {pulse[i] > 0 && (
                      <span key={`ripple-${i}-${pulse[i]}`} className={`${styles.ripple} ${styles.rippleRun}`} aria-hidden="true" />
                    )}

                    {i === 1 && pulse[1] > 0 && (
                      <span key={`typing-${pulse[1]}`} className={`${styles.typingBubble} ${styles.typingRun}`} aria-hidden="true">
                        {[0, 0.15, 0.3].map((delay) => (
                          <span
                            key={delay}
                            className={styles.typingDot}
                            style={customProps({ "--dot-delay": `${delay}s` })}
                          />
                        ))}
                      </span>
                    )}

                    {i === 2 && pulse[2] > 0 && (
                      <Fragment key={`burst-${pulse[2]}`}>
                        {BURST_DIRECTIONS.map((dir, j) => (
                          <span
                            key={j}
                            className={`${styles.burstDot} ${styles.burstRun}`}
                            style={customProps({ "--dx": dir.dx, "--dy": dir.dy })}
                            aria-hidden="true"
                          />
                        ))}
                      </Fragment>
                    )}
                  </span>

                  <h3 className="mt-5 text-[14px] font-bold text-[#2F2F2F] dark:text-ink">{step.title}</h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-[#6E6E6E] dark:text-muted">{step.text}</p>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
