"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { highlights, projects, type ProjectSlug } from "@/lib/projects";
import { tenor } from "@/lib/tenor";

/** 눌러도 상세로 가지 않는 것: 영상 멈춤 버튼 같은 조작 */
const SKIP = "button, a";
/** 마우스와 View 사이 간격, 화면 끝과 View 사이 최소 간격 */
const GAP = 16;
const EDGE = 8;
/** 스크롤 위치는 모두 화면 높이를 1로 센다. 큰 로고가 머문 뒤(START) MOVE 동안 요약으로 바뀐다 */
const START = 0.3;
const MOVE = 1.5;
/** 여러 화면을 넘길 때: 첫 화면이 머무는 끝, 화면 하나를 넘기는 길이 */
const REEL_START = 2.4;
const REEL_STEP = 0.7;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => {
  const k = clamp(value);
  return k * k * (3 - 2 * k);
};

/**
 * 홈의 프로젝트 화면. 큰 로고로 도착해, 스크롤하면 로고가 왼쪽 위로 작아지며 요약의 서비스 이름이 되고
 * 오른쪽에 제품 화면이 나온다. 화면은 sticky로 멈춰 있고 다음 프로젝트가 위를 덮는다.
 */
export function ProjectPanel({
  slug,
  hold,
  background,
  visual,
  video,
  auto = false,
  reel = 0,
}: {
  slug: ProjectSlug;
  /** 멈춰 있는 스크롤 길이(화면 높이의 %) */
  hold: number;
  /** 도착 화면의 그림. 킵고잉은 등장 영상과 휴대폰 */
  background: ReactNode;
  /** 요약 오른쪽의 화면 */
  visual?: ReactNode;
  /** 요약 뒤에 깔리는 영상 */
  video?: { src: string; poster: string };
  /** 스크롤 대신, 등장 영상이 끝나면 저절로 요약으로 넘어간다 */
  auto?: boolean;
  /** 스크롤을 따라 넘기는 화면 수 */
  reel?: number;
}) {
  const root = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLImageElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const router = useRouter();
  const project = projects[slug];
  const info = highlights[slug];
  const href = `/projects/${slug}`;

  useEffect(() => {
    const panel = root.current;
    const mark = anchor.current;
    const image = logo.current;
    if (!panel || !mark || !image) return;
    const strip = reel ? panel.querySelector<HTMLElement>(".sum-reel > div") : null;
    const phone = auto ? panel.querySelector<HTMLElement>(".phone") : null;
    /* 움직임을 줄인 사람에게는 처음부터 요약을 보여 주고, 영상은 저절로 틀지 않는다 */
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) stopped.current = true;
    let from = { x: 0, y: 0, scale: 1 };
    let frame = 0;
    let run = 0;
    let played = 0;
    let at = NaN;
    let step = 0;

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    function paint() {
      frame = 0;
      if (!panel || !mark || !image) return;
      const goal = -mark.getBoundingClientRect().top / panel.offsetHeight;
      /* 휠은 한 번에 뚝뚝 움직이므로 화면은 조금 늦게 부드럽게 따라간다. 멀리 건너뛰면(메뉴 이동) 바로 맞춘다 */
      if (Number.isNaN(at) || Math.abs(goal - at) > 1.2) at = goal;
      else at += (goal - at) * 0.1;
      if (Math.abs(goal - at) > 0.0005) schedule();
      else at = goal;

      const k = calm ? 1 : auto ? played : clamp((at - START) / MOVE);
      const e = ease(k);
      panel.style.setProperty("--e", String(e));
      panel.style.setProperty("--t", String(ease((k - 0.5) / 0.5)));
      panel.style.setProperty("--v", String(ease((k - 0.25) / 0.75)));
      panel.dataset.summary = String(k > 0.5);
      image.style.opacity = auto && !k ? "0" : "1";
      image.style.transform = `translate(${from.x * (1 - e)}px, ${from.y * (1 - e)}px) scale(${1 + (from.scale - 1) * (1 - e)})`;

      /* 완전히 멈췄다 움직이면 끊겨 보이므로, 멈추지 않고 화면이 가운데 올 때만 느려지게 한다 */
      if (strip && !calm) {
        const q = Math.min(reel - 1, Math.max(0, (at - REEL_START) / REEL_STEP));
        const row = q - (0.7 * Math.sin(2 * Math.PI * q)) / (2 * Math.PI);
        strip.style.transform = `translate3d(0, ${-row * step}px, 0)`;
      }

      const movie = film.current;
      if (movie) {
        /* 가까워지면 미리 받고, 다음 화면에 다 덮이면 멈춘다 */
        if (at > -1.5 && movie.preload === "none") movie.preload = "auto";
        const shown = k > 0.2 && at > -0.6 && at < hold / 100 + 1;
        if (shown && !stopped.current) {
          if (movie.paused) movie.play().catch(() => {});
        } else if (!movie.paused) movie.pause();
      }
    }

    /* 큰 로고의 자리와 크기. 요약의 작은 로고를 여기까지 키워 두었다가 제자리로 돌려놓는다 */
    const measure = () => {
      image.style.transform = "none";
      const box = panel.getBoundingClientRect();
      const small = image.getBoundingClientRect();
      const mobile = window.innerWidth <= 768;
      const height = mobile ? box.height - 252 : box.height;
      const middle = mobile ? 112 + height / 2 : height / 2;
      const width = auto
        ? /* 등장 영상 마지막 장면의 로고(영상 폭의 60%)와 똑같이 시작한다 */
          0.599 * Math.min(box.width, (height * 16) / 9) * (mobile ? 1.12 : 1)
        : slug === "dots"
          ? mobile
            ? window.innerWidth * 0.6
            : Math.min(window.innerWidth * 0.4, 560)
          : Math.min(window.innerWidth * 0.56, 520);
      const scale = width / small.width;
      from = {
        x: box.width / 2 - width / 2 - (small.left - box.left),
        y: middle - (small.height * scale) / 2 - (small.top - box.top),
        scale,
      };
      const [first, second] = (strip?.children ?? []) as unknown as HTMLElement[];
      if (first && second) step = second.offsetTop - first.offsetTop;
      paint();
    };

    /* 등장 영상이 끝나면(휴대폰이 열리면) 1.1초 동안 요약으로 넘어간다 */
    const start = () => {
      if (played || run || phone?.dataset.open !== "true") return;
      const begin = performance.now();
      const tick = (now: number) => {
        played = Math.max(0.001, clamp((now - begin) / 1100));
        paint();
        run = played < 1 ? requestAnimationFrame(tick) : 0;
      };
      run = requestAnimationFrame(tick);
    };
    const opened = phone && !calm ? new MutationObserver(start) : null;
    if (phone && opened) {
      opened.observe(phone, { attributes: true, attributeFilter: ["data-open"] });
      start();
    }

    measure();
    image.addEventListener("load", measure);
    document.fonts.ready.then(measure);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      opened?.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(run);
      image.removeEventListener("load", measure);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
    };
  }, [slug, hold, auto, reel]);

  /** View를 마우스 오른쪽 아래에 두고, 화면 끝에 닿으면 반대쪽으로 뒤집는다. 버튼 위에서는 숨긴다 */
  function follow(event: React.PointerEvent<HTMLElement>) {
    const element = tag.current;
    if (!element || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const w = element.offsetWidth;
    const h = element.offsetHeight;
    const left = x + GAP + w > box.width - EDGE ? x - GAP - w : x + GAP;
    const top = y + GAP + h > box.height - EDGE ? y - GAP - h : y + GAP;
    element.style.transform = `translate(${left}px, ${top}px)`;
    element.dataset.show = String(!(event.target as HTMLElement).closest(SKIP));
  }

  function toggle() {
    const movie = film.current;
    if (!movie) return;
    stopped.current = !movie.paused;
    if (movie.paused) movie.play().catch(() => {});
    else movie.pause();
  }

  return (
    <>
      {/* 화면은 sticky라 위치가 계속 바뀐다. 이동 기준은 움직이지 않는 이 지점으로 잡는다. */}
      <div ref={anchor} id={slug} />
      {/* 화면 어디를 눌러도 상세로 간다. 영상 멈춤 버튼은 뺀다. */}
      <section
        ref={root}
        className={`panel panel-${slug} project`}
        aria-labelledby={`${slug}-name`}
        onPointerOver={follow}
        onPointerMove={follow}
        onPointerLeave={() => {
          if (tag.current) tag.current.dataset.show = "false";
        }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest(SKIP)) return;
          if (event.metaKey || event.ctrlKey) window.open(href, "_blank");
          else router.push(href);
        }}
      >
        {/* 키보드와 화면 읽기 프로그램용 링크. 마우스와 터치는 화면 전체로 받는다. */}
        <Link
          href={href}
          className="panel-link"
          aria-labelledby={`${slug}-name`}
          onFocus={(event) => {
            // 키보드로 이동했을 때는 다른 화면에 덮이지 않고 요약까지 나온 자리로 간다.
            if (!event.currentTarget.matches(":focus-visible")) return;
            const mark = anchor.current;
            if (!mark) return;
            window.scrollTo({
              top: mark.getBoundingClientRect().top + window.scrollY + (auto ? 0 : (START + MOVE + 0.1) * window.innerHeight),
              behavior: "instant",
            });
          }}
        />
        <div className="panel-stage">{background}</div>
        <div className="sum-visual" aria-hidden="true">
          {visual}
          {video && (
            <div className="sum-sky">
              <video
                ref={film}
                src={video.src}
                poster={video.poster}
                muted
                loop
                playsInline
                preload="none"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
            </div>
          )}
        </div>
        <div className="sum-text">
          <h2 id={`${slug}-name`}>
            {/* 크게 키워 쓰므로 원본 그림을 그대로 쓴다 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={logo} className="sum-logo" src={info.logo.src} width={info.logo.width} height={info.logo.height} alt={project.name} />
          </h2>
          <div className="sum-rest">
            <p className="sum-desc"><Rows lines={project.summary} /></p>
            <p className={`sum-word ${tenor.className}`} lang="en">{info.word}</p>
            <p className="sum-did"><Rows lines={info.did} /></p>
            <dl className="sum-nums">
              {info.numbers.map((item) => (
                <div key={item.value}>
                  <dt><Rows lines={item.label} /></dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {video && (
          <button type="button" className="video-toggle sum-toggle" onClick={toggle} aria-label={playing ? "영상 멈추기" : "영상 재생하기"}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
            </svg>
          </button>
        )}
        <span ref={tag} className="view-tag glass" data-show="false" aria-hidden="true">
          View
        </span>
      </section>
      {/* 멈춰 있는 길이. 화면의 아래 여백으로 두면 뒤 내용이 짧을 때 고정이 일찍 풀린다 */}
      <div className="sum-hold" style={{ height: `${hold}svh` }} aria-hidden="true" />
    </>
  );
}

/** 뜻이 끊기는 곳에서 나눈 줄 */
function Rows({ lines }: { lines: readonly string[] }) {
  return lines.map((line) => <span key={line}>{line} </span>);
}
