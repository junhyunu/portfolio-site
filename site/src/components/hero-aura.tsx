"use client";

import { useEffect, useRef } from "react";

/*
 * 홈 히어로 뒤 '빛의 번짐' 그러데이션.
 * 가장자리에 빛점 색(사진에서 뽑은 노랑 · 하늘 · 연두 · 분홍)이 흐리게 번지고 가운데는 흰빛.
 * 빛이 하나로 모여 마침표가 되는 구간(merge → fly)에 번짐도 가운데로 모이며 옅어진다.
 */
export function HeroAura() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.closest<HTMLElement>(".hero");
    const hold = hero?.parentElement;
    if (!el || !hero || !hold) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = Math.max(1, hold.offsetHeight - 2 * hero.offsetHeight);
      const r = Math.min(1, Math.max(0, -hold.getBoundingClientRect().top / h));
      /* 구의 타임라인(p = r / 0.85)에 맞춰, 모이기 시작(0.78) ~ 마침표 도착(0.94) 사이 0 → 1 */
      const m = still ? 0 : Math.min(1, Math.max(0, (r / 0.85 - 0.78) / 0.16));
      el.style.setProperty("--m", m.toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <div ref={ref} className="hero-aura" aria-hidden="true" />;
}
