"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * 로고에 마우스를 올리면 배경이 서비스 녹화 영상으로 바뀐다.
 * 마우스: 로고에 올리면 재생하고, 넉넉히 벗어나면 멈추고 별 배경으로 돌아간다.
 * 터치: 화면이 다 올라오면 스스로 재생하고, 멈춤 버튼을 둔다. 움직임 줄이기를 켠 사람에게는 재생하지 않는다.
 * 키보드: 화면 링크에 초점이 가면 재생한다.
 */
export function SpaceVideo({
  src,
  poster,
  label,
  children,
}: {
  src: string;
  /** 영상 첫 장면. 영상을 받는 동안 검은 화면 대신 보인다. */
  poster: string;
  label: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [stopped, setStopped] = useState(false);
  // 키보드로 열었을 때는 마우스 기기에서도 멈춤 버튼을 보여 준다.
  const [byKeyboard, setByKeyboard] = useState(false);
  // 영상이 실제로 재생되기 시작한 뒤에야 별 배경을 걷는다.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const panel = root.current?.closest<HTMLElement>(".panel");
    if (!panel) return;

    const focusIn = (event: FocusEvent) => {
      if ((event.target as HTMLElement).matches(".panel-link:focus-visible")) {
        setByKeyboard(true);
        setOpen(true);
      }
    };
    // 화면 안의 멈춤 버튼으로 Tab할 때는 닫지 않는다.
    const focusOut = (event: FocusEvent) => {
      if (panel.contains(event.relatedTarget as Node | null)) return;
      setByKeyboard(false);
      setOpen(false);
    };
    panel.addEventListener("focusin", focusIn);
    panel.addEventListener("focusout", focusOut);

    // 화면이 가까워지면 영상을 미리 받아 둔다.
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && video.current) {
          video.current.preload = "auto";
          preload.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    preload.observe(panel);

    let cleanup = () => {};
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      // 화면 가운데 가로·세로 50% 영역에 마우스가 들어오면 켜고, 70% 영역을 벗어나면 끈다.
      // 끄는 영역을 더 크게 두어 경계에서 켜졌다 꺼졌다 깜빡이지 않게 한다.
      const move = (event: PointerEvent) => {
        const box = panel.getBoundingClientRect();
        const inside = (share: number) =>
          Math.abs(event.clientX - (box.left + box.width / 2)) < (box.width * share) / 2 &&
          Math.abs(event.clientY - (box.top + box.height / 2)) < (box.height * share) / 2;
        setOpen((now) => (now ? inside(0.7) : inside(0.5)));
      };
      const leave = () => setOpen(false);
      panel.addEventListener("pointermove", move);
      panel.addEventListener("pointerleave", leave);
      cleanup = () => {
        panel.removeEventListener("pointermove", move);
        panel.removeEventListener("pointerleave", leave);
      };
    } else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const watcher = new IntersectionObserver(([entry]) => setOpen(entry.intersectionRatio >= 0.9), {
        threshold: [0.5, 0.9],
      });
      watcher.observe(panel);
      cleanup = () => watcher.disconnect();
    }

    return () => {
      panel.removeEventListener("focusin", focusIn);
      panel.removeEventListener("focusout", focusOut);
      preload.disconnect();
      cleanup();
    };
  }, []);

  const playing = open && !stopped;

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (playing) element.play().catch(() => {});
    else element.pause();
  }, [playing]);

  return (
    <div ref={root} className="space-stage" data-open={playing && ready}>
      <video
        ref={video}
        className="space-video"
        src={src}
        poster={poster}
        aria-label={label}
        muted
        loop
        playsInline
        preload="metadata"
        onPlaying={() => setReady(true)}
      />
      <div ref={logo} className="space-logo-box">
        {children}
      </div>
      {/* 스스로 재생되는 터치 기기와 키보드로 연 경우에 보인다. 마우스로 연 경우에는 CSS로 숨긴다. */}
      {open && (
        <button
          type="button"
          className="video-toggle"
          data-keyboard={byKeyboard}
          aria-label={stopped ? "영상 재생" : "영상 멈춤"}
          onClick={() => setStopped((now) => !now)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {stopped ? <path d="M4 2l10 6-10 6z" fill="currentColor" /> : <path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor" />}
          </svg>
        </button>
      )}
    </div>
  );
}
