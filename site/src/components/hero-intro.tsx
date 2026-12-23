"use client";

import { useEffect, useRef } from "react";
import type { Exp } from "@/components/hero-sphere";

/* 가장 옛날부터. 기간 · 이름은 이력서 그대로, carry는 그 경험에서 다음으로 가져간 것(사용자가 직접 정한 문장, 2026-12-21).
   이력서 문장(한 일)은 About me에 있으니 여기서는 쓰지 않는다. 줄은 의미 단위로 나눈다 */
const exps: Exp[] = [
  { time: "2019.10 - 2020.04", name: "양평군청", carry: ["현장에서 제도를 직접 집행하며,", "민원인의 목소리를 듣기 시작함"] },
  { time: "2020.10 - 2022.03", name: "구리시청", carry: ["흩어진 일을 나눠 정리하고,", "다른 부서와 협업하며 주도적으로 수행함"] },
  { time: "2022.03 - 2025.03", name: "국립농산물품질관리원", carry: ["현장에서 사용자의 불편과 특성을 파악하고,", "사용자에 맞는 방식을 제공함"] },
  { time: "2026", name: "프로덕트 디자이너", carry: ["이 경험들이 리서치 · 검증과", "구현으로 이어짐"] },
];

/* 사용자가 뺀 사진(2026-12-22): 최우수 표시 · 구제역 상황실 · 네잎클로버 · 채소 그림. 파일도 지웠다. 번호는 다시 쓰지 않는다 */
const REMOVED_PHOTOS = new Set([9, 17, 20, 31]);

/**
 * 홈 맨 위 소개(빛의 구). 흩어진 경험의 빛이 하나로 이어져, 소개 문장의 마침표가 된다.
 * '움직임 줄이기'에서는 처음부터 완성된 문장과 파란 마침표만 보여 준다.
 * 모바일은 같은 흐름을 스크롤로만 진행한다(드래그는 페이지 스크롤과 부딪혀서 받지 않는다).
 */
export function HeroIntro() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !hero) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hero.dataset.anim = still ? "still" : "on";
    if (still) {
      return () => {
        delete hero.dataset.anim;
      };
    }

    const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    /* 소개 화면이 멈춰 있는 구간 동안 0 → 1. 감싼 상자 높이에서 처음 한 화면과 마지막(다음 패널이 덮는) 한 화면을 뺀 길이 */
    const holdBox = hero.parentElement!;
    const progress = () => {
      const hold = Math.max(1, holdBox.offsetHeight - 2 * hero.offsetHeight);
      return Math.min(1, Math.max(0, -holdBox.getBoundingClientRect().top / hold));
    };

    const drag = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    /* 터치 기기에서는 드래그를 받지 않으니 안내도 스크롤만 */
    if (!drag) q(".hs-hint").textContent = "스크롤하면 다가갑니다";
    let stop: (() => void) | undefined;
    let cancelled = false;
    /* 3D는 글자가 먼저 뜬 뒤에 불러온다. WebGL이 안 되면 완성된 문장만 남긴다 */
    import("@/components/hero-sphere")
      .then(({ startSphere }) => {
        if (cancelled) return;
        try {
          stop = startSphere({
            canvas: q<HTMLCanvasElement>(".hs-canvas"),
            stage: hero,
            label: q(".hs-label"),
            lines: [...el.querySelectorAll<HTMLElement>(".hs-line")],
            period: q(".hs-period"),
            hint: el.querySelector<HTMLElement>(".hs-hint"),
            exps,
            progress,
            drag,
            /* 스크롤하면 구 안으로 들어가 사진 사이를 둘러본다. 사진은 256px 사본(위치 정보 없음, 얼굴은 파일 자체를 흐림, /images/hero-photos) */
            inside: true,
            photos: Array.from({ length: 31 }, (_, i) => (REMOVED_PHOTOS.has(i + 1) ? null : `/images/hero-photos/p${String(i + 1).padStart(2, "0")}-v2.webp`)),
          });
        } catch {
          hero.dataset.anim = "still";
        }
      })
      .catch(() => {
        hero.dataset.anim = "still";
      });

    return () => {
      cancelled = true;
      stop?.();
      delete hero.dataset.anim;
    };
  }, []);

  return (
    <div ref={root} className="hs">
      <canvas className="hs-canvas" aria-hidden="true" />
      <div className="hs-text">
        <h1>
          <span className="hs-line">리서치로 가설을 확인하고,</span>
          <span className="hs-line">직접 만들어 검증하는</span>
          <span className="hs-line">
            프로덕트 디자이너 전현우입니다
            <span className="hs-period" aria-hidden="true" />
            <span className="sr-only">.</span>
          </span>
        </h1>
      </div>
      {/* 지금 다가간 경험의 이름표(화면 읽기 프로그램에는 아래 목록으로 따로 알려 준다) */}
      <div className="hs-label" aria-hidden="true">
        <time />
        <strong />
        <p />
      </div>
      <ul className="sr-only">
        {exps.map((e) => (
          <li key={e.name}>
            {e.time} {e.name}: {e.carry.join(" ")}
          </li>
        ))}
      </ul>
      <p className="hs-hint" aria-hidden="true">
        드래그해서 돌려 보고, 스크롤하면 다가갑니다
      </p>
    </div>
  );
}
