"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* 화면에 들어오면 data-in="true"를 한 번 붙인다. 움직임은 CSS가 맡는다. */
export function InView({ as: Tag = "div", className, children }: { as?: "div" | "dl"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} className={className} data-in={seen}>
      {children}
    </Tag>
  );
}
