"use client";

import { useEffect, useRef, useState } from "react";

/** 소리 없이 반복하는 짧은 화면 영상(부록 랜딩페이지). 화면에 보일 때만 재생하고, 움직임 줄이기 설정이면 첫 장면으로 멈춰 둔다. */
export function ClipVideo({ src, poster, label, width, height }: { src: string; poster: string; label: string; width: number; height: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const stoppedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) stoppedByUser.current = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[entries.length - 1].intersectionRatio >= 0.4 && !stoppedByUser.current) element.play().catch(() => {});
        else element.pause();
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const element = video.current;
    if (!element) return;
    stoppedByUser.current = !element.paused;
    if (element.paused) element.play().catch(() => {});
    else element.pause();
  }

  return (
    <>
      <video ref={video} src={src} poster={poster} aria-label={label} width={width} height={height} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="clip-toggle" onClick={toggle} aria-label={playing ? "랜딩페이지 영상 멈추기" : "랜딩페이지 영상 재생하기"}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
    </>
  );
}
