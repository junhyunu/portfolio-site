"use client";

import { Tenor_Sans } from "next/font/google";
import { useEffect, useRef } from "react";

/* 글꼴 파일은 빌드할 때 사이트에 함께 담긴다(방문자가 구글에 접속하지 않음). 첫 화면의 이름과 직군에만 쓴다 */
const tenor = Tenor_Sans({ weight: "400", subsets: ["latin"], display: "swap" });

/* 강점 세 가지(brand.md의 문제 찾기 · 만들고 검증하기 · 함께 일하기) */
const strengths = ["Problem Finding", "Build and Test", "Collaboration"];

/** 홈 첫 화면 왼쪽 아래의 이름과 오른쪽 아래의 강점. 스크롤을 시작하면 사라지고 구 안으로 들어간다 */
export function HeroName() {
  const root = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLUListElement>(null);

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
      for (const part of [el, side.current]) {
        if (!part) continue;
        part.style.opacity = String(1 - k * k);
        part.style.transform = `translateY(${-k * 24}px)`;
        part.style.visibility = k >= 1 ? "hidden" : "";
      }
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

  const items = strengths.map((name) => <li key={name}>{name}</li>);
  return (
    <>
      <div ref={root} className={`hero-name ${tenor.className}`} lang="en">
        <p className="hero-name-role">Product Designer</p>
        {/* 휴대폰은 오른쪽에 자리가 없어 직군 아래에 둔다(둘 중 하나만 보인다) */}
        <ul className="hero-strengths-m">{items}</ul>
        <p className="hero-name-big">
          <span>Jun</span> <span>Hyunu</span>
        </p>
      </div>
      <ul ref={side} className={`hero-strengths ${tenor.className}`} lang="en">
        {items}
      </ul>
    </>
  );
}
