"use client";

import { useEffect, useRef, useState } from "react";

/* 프로토타입 사이트는 폭 1100에서 폰 틀 + 시나리오 바로가기가 함께 보인다. 그 모습을 지키려고 이 크기로 띄우고, 칸이 좁으면 통째로 줄인다. */
const W = 1100;
const H = 760;
const MAX_INNER = 1180;

type Props = { src: string; poster: string; title: string };

/**
 * 배포된 프로토타입을 페이지 안에 띄운다.
 * 처음엔 첫 화면 이미지만 보이고, '프로토타입 실행'을 눌러야 실제 프로토타입을 불러온다(페이지를 가볍게, 스크롤이 걸리지 않게).
 * 모바일(768px 이하)에서는 줄이지 않고 폭에 맞춰 넣는다: 앱 화면만 보이고 시나리오는 프로토타입 자체 버튼으로 연다.
 */
export function ProtoEmbed({ src, poster, title }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [boxW, setBoxW] = useState(W);
  const [mobile, setMobile] = useState(false);
  const [started, setStarted] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => {
      setMobile(mq.matches);
      /* 폭뿐 아니라 창 높이에도 맞춘다: 고정 머리글(약 72px)과 위아래 여백을 빼고 한 화면에 다 들어오게 */
      const header = document.querySelector("header")?.getBoundingClientRect().height ?? 72;
      setScale(Math.max(0.45, Math.min(1, el.clientWidth / W, (window.innerHeight - header - 48) / H)));
      setBoxW(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      ro.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!started) return;
    frame.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* 고정 머리글 아래 남은 화면의 가운데로 */
    const el = box.current;
    if (!el) return;
    const header = document.querySelector("header")?.getBoundingClientRect().height ?? 72;
    const r = el.getBoundingClientRect();
    const top = window.scrollY + r.top - header - Math.max(0, (window.innerHeight - header - r.height) / 2);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, [started]);

  const fit = !mobile;
  const inner = Math.min(MAX_INNER, Math.max(W, boxW / scale));

  return (
    <div className="proto">
      <div
        ref={box}
        className={mobile && started ? "proto-box proto-box-m" : "proto-box"}
        style={fit || !started ? { height: H * scale } : undefined}
      >
        {started ? (
          <iframe
            ref={frame}
            className="proto-frame"
            src={src}
            title={title}
            /* 안쪽 폭은 1100~1180: 1190부터는 프로토타입이 왼쪽 소개가 붙은 세 칸 화면으로 바뀌어서, 폰 틀 + 시나리오 두 칸 모습을 지키려고 묶는다. 남는 폭은 가운데 정렬 */
            style={fit ? { width: inner, height: H, marginLeft: Math.max(0, (boxW - inner * scale) / 2), transform: `scale(${scale})` } : undefined}
          />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- 배포된 프로토타입 첫 화면 캡처(1100×760의 2배) */}
            <img className="proto-poster" src={poster} alt="" width={W * 2} height={H * 2} loading="lazy" />
            <button type="button" className="proto-play" onClick={() => setStarted(true)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
              </svg>
              프로토타입 실행
            </button>
          </>
        )}
      </div>
      <a className="proto-open" href={src} target="_blank" rel="noreferrer">
        새 탭에서 크게 보기<span className="sr-only"> (새 탭)</span>
      </a>
    </div>
  );
}
