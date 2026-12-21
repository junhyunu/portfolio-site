"use client";

import { useEffect, useState } from "react";

/* 프로젝트 상세: 한 화면쯤 내리면 오른쪽 아래에 나타나는 ‘맨 위로’ 버튼. dark는 검은 spacelog용 유리. */
export function ToTop({ dark = false }: { dark?: boolean }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setShown(window.scrollY > window.innerHeight);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const goTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    // 키보드로 누른 사람도 맨 위에서 다시 시작하도록 본문 첫머리로 초점을 옮긴다.
    const main = document.getElementById("main");
    if (main) {
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
  };

  return (
    <button
      type="button"
      className={dark ? "to-top to-top-dark" : "to-top"}
      data-shown={shown}
      aria-label="맨 위로"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      onClick={goTop}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
        <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
