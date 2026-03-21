import type { ReactNode } from "react";

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  className?: string;
}

const directionVar: Record<string, string> = {
  up: "translateY(24px)",
  down: "translateY(-24px)",
  left: "translateX(24px)",
  right: "translateX(-24px)",
  none: "none",
};

export default function FadeIn({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: FadeInProps) {
  return (
    <div
      className={`fade-in-view ${className}`}
      style={{
        "--fade-delay": `${delay}s`,
        "--fade-from": directionVar[direction],
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
