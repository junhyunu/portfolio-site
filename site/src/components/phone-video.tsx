"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 휴대폰 틀 안에서 반복 재생하는 앱 사용 영상. 화면에 보일 때만 재생한다.
 * intro가 있으면 등장 영상을 한 번 먼저 보여 주고, 끝나면 휴대폰이 나온다.
 */
export function PhoneVideo({
  src,
  poster,
  label,
  intro,
}: {
  /** -1x.mp4와 -2x.mp4를 뺀 경로 */
  src: string;
  poster: string;
  label: string;
  intro?: { src: string; poster: string; label: string };
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stoppedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);
  const introVideo = useRef<HTMLVideoElement>(null);
  const introDone = useRef(!intro);
  const refresh = useRef(() => {});
  const [opened, setOpened] = useState(!intro);
  // 인터넷이 느려 등장 영상이 시작되지 못하면, 기다리지 않고 휴대폰 영상으로 넘어간다.
  const introStarted = useRef(false);
  const introTimer = useRef(0);

  function open() {
    introDone.current = true;
    setOpened(true);
    refresh.current();
  }

  useEffect(() => {
    const element = video.current;
    const panel = element?.closest("section");
    if (!element || !panel) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stoppedByUser.current = true;
      // 움직임을 줄인 사람에게는 등장 영상을 건너뛴다.
      if (!introDone.current) {
        introDone.current = true;
        setOpened(true);
      }
    }

    // 화면이 멈춰 있는 채로 다음 화면에 덮이므로, 다음 화면의 시작점이 위로 지나갔는지도 본다.
    const next = panel.nextElementSibling;
    let visible = false;
    let covered = false;
    const update = () => {
      if (!introDone.current) {
        element.pause();
        if (visible && !covered) {
          introVideo.current?.play().catch(open);
          if (!introStarted.current && !introTimer.current) {
            introTimer.current = window.setTimeout(() => {
              if (!introStarted.current && !introDone.current) open();
            }, 2500);
          }
        } else introVideo.current?.pause();
        return;
      }
      // 화면 크기에 따라 숨긴 영상(예: 휴대폰 킵고잉 표지)은 재생하지 않는다.
      const shown = element.getClientRects().length > 0;
      if (visible && !covered && shown && !stoppedByUser.current) {
        element.play().catch(() => {});
      } else {
        element.pause();
      }
    };
    const panelObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].intersectionRatio >= 0.3;
        update();
      },
      { threshold: [0, 0.3] },
    );
    // 아래쪽 범위를 아주 길게 잡아, 화면 위로 지나갔을 때만 "벗어남"이 되게 한다.
    // 메뉴를 눌러 한 번에 돌아와도 놓치지 않는다.
    const nextObserver = new IntersectionObserver(
      (entries) => {
        covered = !entries[entries.length - 1].isIntersecting;
        update();
      },
      // 위쪽 -1px: 페이지 맨 끝에서 위 끝에 딱 닿은 채 멈춰도 지나간 것으로 본다(홈 마지막 화면이 킵고잉을 덮을 때).
      { rootMargin: "-1px 0px 1000000px 0px" },
    );
    refresh.current = update;
    panelObserver.observe(panel);
    if (next) nextObserver.observe(next);
    return () => {
      panelObserver.disconnect();
      nextObserver.disconnect();
      window.clearTimeout(introTimer.current);
    };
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
      {intro && (
        <video
          ref={introVideo}
          className="intro"
          data-done={opened}
          src={intro.src}
          poster={intro.poster}
          aria-label={intro.label}
          aria-hidden={opened}
          width={1600}
          height={900}
          muted
          playsInline
          preload="auto"
          onPlaying={() => {
            introStarted.current = true;
          }}
          onEnded={open}
          onError={open}
        />
      )}
      <div className="phone" data-open={opened}>
        <div className="phone-screen">
          <video
            ref={video}
            poster={poster}
            aria-label={label}
            width={780}
            height={1688}
            muted
            loop
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            {/* 일반 모니터에서 큰 영상을 줄이면 얇은 테두리가 끊겨 보여서, 작은 영상을 따로 쓴다. */}
            <source
              src={`${src}-2x.mp4`}
              type="video/mp4"
              media="(min-resolution: 1.5dppx)"
            />
            <source src={`${src}-1x.mp4`} type="video/mp4" />
          </video>
        </div>
      </div>
      <button
        type="button"
        className="video-toggle"
        hidden={!opened}
        onClick={toggle}
        aria-label={playing ? "영상 멈추기" : "영상 재생하기"}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="currentColor"
          aria-hidden="true"
        >
          {playing ? (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          ) : (
            <path d="M8 5v14l11-7z" />
          )}
        </svg>
      </button>
    </>
  );
}
