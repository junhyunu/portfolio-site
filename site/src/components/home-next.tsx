"use client";

import { useEffect, useRef, useState } from "react";

/* 멈추는 곳: 첫 화면 → 완성된 소개 문장 → 프로젝트 요약 셋 → About me.
   프로젝트와 About me의 자리는 화면에 심어 둔 data-next(그 지점에서 더 내려갈 화면 수)로 찾는다 */
function findStops() {
  const h = window.innerHeight;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const end = document.documentElement.scrollHeight - h;
  const stops = [0];
  /* 소개 문장은 연출이 끝난 자리(85%)보다 조금 뒤. 연출이 없으면 첫 화면이 이미 그 문장이다 */
  const hero = document.querySelector<HTMLElement>(".hero-hold");
  if (hero?.querySelector('.hero[data-anim="on"]')) stops.push((hero.offsetHeight - 2 * h) * 0.93);
  document.querySelectorAll<HTMLElement>("[data-next]").forEach((mark) => {
    /* 움직임을 줄이면 요약이 처음부터 나와 있으므로 더 내려가지 않는다 */
    const more = still ? 0 : Number(mark.dataset.next) * h;
    stops.push(Math.min(end, mark.getBoundingClientRect().top + window.scrollY + more));
  });
  return stops;
}

/** 홈: 스크롤하지 않고 다음 장면으로 넘어가는 버튼. 마지막 About me에서는 사라진다. */
export function HomeNext() {
  const button = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const h = window.innerHeight;
      const stops = findStops();
      setShown(window.scrollY < stops[stops.length - 1] - h * 0.3);
      /* 버튼 뒤가 검은 spacelog 화면인지 */
      const box = button.current?.getBoundingClientRect();
      const middle = box ? box.top + box.height / 2 : h;
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
      setDark(top("spacelog") <= middle && top("dots") > middle);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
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

  const goNext = () => {
    const stops = findStops();
    const index = stops.findIndex((y) => y > window.scrollY + window.innerHeight * 0.3);
    if (index < 0) return;
    const go = () => window.scrollTo({ top: stops[index], behavior: "instant" });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* 부드러운 스크롤은 긴 소개 구간이 빨리 감기처럼 지나가므로, 앞 화면이 흐려지며 다음 화면이 나오게 한다 */
    if (!still && "startViewTransition" in document) document.startViewTransition(go);
    else go();
    /* 마지막에는 버튼이 사라지므로 초점을 About me로 넘긴다 */
    if (index === stops.length - 1) {
      const about = document.querySelector<HTMLElement>(".home-about");
      if (about) {
        about.tabIndex = -1;
        about.focus({ preventScroll: true });
      }
    }
  };

  return (
    <button ref={button} type="button" className="home-next" data-shown={shown} data-dark={dark} aria-label="다음 장" onClick={goNext}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
        <path d="M10 4v12M4.5 10.5 10 16l5.5-5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
