import { useState, useEffect, useRef, useCallback } from "react";
import { playKeyClick } from "../../lib/sound-engine";

interface TypingTextProps {
  words: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseTime?: number;
}

export default function TypingText({
  words,
  typingSpeed = 100,
  deletingSpeed = 60,
  pauseTime = 2000,
}: TypingTextProps) {
  const [text, setText] = useState("");
  const state = useRef({ wordIndex: 0, isDeleting: false, isPaused: false });
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLSpanElement>(null);
  const isVisible = useRef(false);

  // Only play sounds when the typing text is in the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { isVisible.current = entry.isIntersecting; },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const tick = useCallback(() => {
    const { wordIndex, isDeleting, isPaused } = state.current;
    if (isPaused) return;

    const current = words[wordIndex];

    setText((prev) => {
      if (!isDeleting) {
        const next = current.slice(0, prev.length + 1);
        if (isVisible.current && (window as any).__dsgIntroDone) playKeyClick();
        if (next.length === current.length) {
          state.current.isPaused = true;
          timerRef.current = setTimeout(() => {
            state.current.isPaused = false;
            state.current.isDeleting = true;
            tick();
          }, pauseTime);
          return next;
        }
        timerRef.current = setTimeout(tick, typingSpeed);
        return next;
      } else {
        const next = current.slice(0, prev.length - 1);
        if (next.length === 0) {
          state.current.isDeleting = false;
          state.current.wordIndex = (wordIndex + 1) % words.length;
        }
        timerRef.current = setTimeout(tick, deletingSpeed);
        return next;
      }
    });
  }, [words, typingSpeed, deletingSpeed, pauseTime]);

  useEffect(() => {
    timerRef.current = setTimeout(tick, typingSpeed);
    return () => clearTimeout(timerRef.current);
  }, [tick, typingSpeed]);

  return (
    <span ref={containerRef} className="inline-flex items-baseline">
      <span>{text}</span>
      <span
        className="ml-0.5 inline-block w-[3px] self-stretch bg-current animate-blink"
        aria-hidden="true"
      />
    </span>
  );
}
