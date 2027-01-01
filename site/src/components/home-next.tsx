"use client";

import { useEffect, useRef, useState } from "react";
import { SUMMARY_AT } from "@/components/project-panel";

const topOf = (element: Element) => element.getBoundingClientRect().top + window.scrollY;

/* 멈추는 곳: 완성된 소개 문장 → 첫 프로젝트(spacelog) 요약 */
function findStops() {
  const h = window.innerHeight;
  const stops: number[] = [];
  /* 소개 문장은 연출이 끝난 자리(85%)보다 조금 뒤. 연출이 없으면 첫 화면이 이미 그 문장이다 */
  const hero = document.querySelector<HTMLElement>(".hero-hold");
  if (hero?.querySelector('.hero[data-anim="on"]')) stops.push((hero.offsetHeight - 2 * h) * 0.93);
  const first = document.getElementById("spacelog");
  /* 움직임을 줄이면 요약이 처음부터 나와 있으므로 더 내려가지 않는다 */
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (first) stops.push(topOf(first) + (still ? 0 : SUMMARY_AT * h));
  return stops;
}

/**
 * 홈의 긴 소개 구간(화면 16장)을 스크롤하지 않고 넘기는 버튼.
 * 첫 프로젝트가 올라오면 사라진다. 그 뒤로는 위 메뉴의 프로젝트 목록으로 옮겨 다닌다.
 */
export function HomeNext() {
  const button = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const first = document.getElementById("spacelog");
      const box = button.current?.getBoundingClientRect();
      if (first && box) setShown(first.getBoundingClientRect().top > box.bottom);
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
    const go = () => {
      /* 프로젝트에 닿으면 버튼이 사라지므로 초점을 그 프로젝트 링크로 넘긴다 */
      if (index === stops.length - 1) document.querySelector<HTMLElement>(".panel-spacelog .panel-link")?.focus({ preventScroll: true });
      window.scrollTo({ top: stops[index], behavior: "instant" });
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* 부드러운 스크롤은 긴 소개 구간이 빨리 감기처럼 지나가므로, 앞 화면이 흐려지며 다음 화면이 나오게 한다 */
    if (!still && "startViewTransition" in document) document.startViewTransition(go);
    else go();
  };

  return (
    <button ref={button} type="button" className="home-next" data-shown={shown} aria-label="다음 장" onClick={goNext}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
        <path d="M10 4v12M4.5 10.5 10 16l5.5-5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
