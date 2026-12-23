"use client";

import { Tenor_Sans } from "next/font/google";
import { useEffect, useRef } from "react";

/* 글꼴 파일은 빌드할 때 사이트에 함께 담긴다(방문자가 구글에 접속하지 않음). 첫 화면의 이름과 직군에만 쓴다 */
const tenor = Tenor_Sans({ weight: "400", subsets: ["latin"], display: "swap" });

/** 홈 첫 화면 왼쪽 아래의 이름. 스크롤을 시작하면 사라지고 구 안으로 들어간다 */
export function HeroName() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const hold = el?.closest<HTMLElement>(".hero-hold");
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !hold || !hero) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const length = Math.max(1, hold.offsetHeight - 2 * hero.offsetHeight);
      const k = Math.min(1, Math.max(0, -hold.getBoundingClientRect().top / length / 0.035));
      el.style.opacity = String(1 - k * k);
      el.style.transform = `translateY(${-k * 24}px)`;
      el.style.visibility = k >= 1 ? "hidden" : "";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div ref={root} className={`hero-name ${tenor.className}`} lang="en">
      <p className="hero-name-role">Product Designer</p>
      <p className="hero-name-big">
        <span>Jun</span> <span>Hyunu</span>
      </p>
    </div>
  );
}
