import { useEffect, useRef, useState, useCallback } from "react";
import { playTick, playCountComplete } from "../../lib/sound-engine";

interface CounterProps {
  end: number;
  suffix?: string;
  duration?: number;
}

export default function Counter({ end, suffix = "", duration = 2000 }: CounterProps) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasStarted = useRef(false);
  const lastTickSound = useRef(0);

  const animate = useCallback(() => {
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * end);
      setCount(value);

      // Play tick sound every ~200ms during counting
      if (now - lastTickSound.current > 200) {
        playTick();
        lastTickSound.current = now;
      }

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        playCountComplete(); // Celebration sound on count finish
      }
    }

    requestAnimationFrame(tick);
  }, [end, duration]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted.current) {
          hasStarted.current = true;
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [animate]);

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  );
}
