"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { projects, type ProjectSlug } from "@/lib/projects";

// 밝은 유리 위에는 어두운 로고, 검은 화면 위의 어두운 유리에는 밝은 로고를 쓴다.
const logos: Record<
  ProjectSlug,
  { light: string; dark: string; width: number; height: number }
> = {
  keepgoing: {
    light: "/images/keepgoing-logo.svg",
    dark: "/images/keepgoing-logo-white.svg",
    width: 480,
    height: 97,
  },
  dots: {
    light: "/images/dots-logo.webp",
    dark: "/images/dots-logo-white.webp",
    width: 793,
    height: 307,
  },
  spacelog: {
    light: "/images/spacelog-logo-ink.svg",
    dark: "/images/spacelog-logo.svg",
    width: 520,
    height: 136,
  },
};

/** 상단 메뉴의 "프로젝트" 버튼이 목록을 열고 닫을 때 보내는 신호 */
export const TOGGLE_EVENT = "project-switcher:toggle";
export const STATE_EVENT = "project-switcher:state";

/** 마우스와 가까운 로고일수록 커진다. 가장 가까운 로고가 이만큼 커진다. */
const GROW = 0.3;
/** 이 거리(px)보다 멀면 커지지 않는다. */
const REACH = 90;
/** 닫힐 때: 화면 안에서 모양이 바뀌며 움직이므로 천천히 시작해 천천히 끝난다. */
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";
/** 열릴 때: 누르자마자 반응하도록 빠르게 시작한다. */
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

/**
 * 상단 메뉴 가운데에 떠 있는 프로젝트 목록. 홈과 상세 페이지 모두에 나온다.
 * 홈에서는 메인의 프로젝트 화면으로, 상세 페이지에서는 다른 프로젝트 상세로 간다.
 * "Projects" 버튼을 누르면 깔때기처럼 휘며 그 버튼 안으로 빨려 들어가고, 다시 누르면 거기서 나온다.
 */
export function ProjectSwitcher({
  current,
  onHome,
}: {
  current?: ProjectSlug;
  onHome: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLElement>(null);
  // 프로젝트 상세 페이지에서만 열린 채로 시작한다. 홈과 About me에서는 닫혀 있다.
  const [open, setOpen] = useState(Boolean(current));
  // 지금 움직이는 중인 애니메이션과 그 방향. 도중에 다시 누르면 그 자리에서 되돌린다.
  const running = useRef<{ animation: Animation; opening: boolean } | null>(
    null,
  );
  // Dock 효과: 커지기 전 로고 중심 위치를 한 번만 재 두고, 한 프레임에 한 번만 크기를 바꾼다.
  const centers = useRef<number[]>([]);
  const frame = useRef(0);

  // 목록이 들어가고 나오는 움직임. 기준점은 상단 메뉴의 "프로젝트" 버튼이다.
  function move(opening: boolean, byUser = true) {
    const element = bar.current;
    const button = document.querySelector<HTMLElement>(
      "[data-projects-button]",
    );
    if (!element) return;
    const now = running.current;
    if (now) {
      if (now.opening !== opening) {
        now.opening = opening;
        now.animation.reverse();
        if (opening) setOpen(true);
      }
      return;
    }
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // 숨긴 상태에서는 크기를 잴 수 없어서, 열 때는 먼저 보이게 해 둔다.
    if (opening) {
      element.hidden = false;
      setOpen(true);
    }
    const from = element.getBoundingClientRect();
    const to = button?.getBoundingClientRect();

    let frames: Keyframe[];
    if (to && !reduce) {
      // 오른쪽 끝을 기준으로 줄어들며 버튼 쪽으로 간다. 먼 왼쪽 끝부터 가늘어져 깔때기 모양이 된다.
      // 다 줄어들면 목록이 버튼과 같은 크기가 되어 버튼 자리에 정확히 겹친다(오른쪽 끝끼리 맞춘다).
      const dx = to.right - from.right;
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const sx = Math.max(to.width / from.width, 0.04);
      const sy = to.height / from.height;
      frames = [
        {
          offset: 0,
          transform: "none",
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
          opacity: 1,
        },
        {
          offset: 0.45,
          transform: `translate(${dx * 0.25}px, ${dy * 0.25}px) scale(0.72, 0.96)`,
          clipPath: "polygon(0 38%, 100% 0, 100% 100%, 0 62%)",
          opacity: 1,
        },
        { offset: 0.85, opacity: 1 },
        {
          offset: 1,
          transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
          clipPath: "polygon(0 46%, 100% 20%, 100% 80%, 0 54%)",
          opacity: 0,
        },
      ];
    } else {
      frames = [{ opacity: 1 }, { opacity: 0 }];
    }
    if (opening) {
      frames = frames.reverse().map((frame) => ({
        ...frame,
        offset:
          frame.offset === undefined ? undefined : 1 - (frame.offset as number),
      }));
    }

    const animation = element.animate(frames, {
      duration: reduce ? 200 : opening ? 320 : 380,
      easing: opening ? EASE_OUT : EASE_IN_OUT,
      fill: "both",
    });
    running.current = { animation, opening };
    animation.onfinish = () => {
      const closed = !running.current?.opening;
      running.current = null;
      // 움직임을 지우기 전에 먼저 숨겨, 원래 자리에 한 번 번쩍 보이지 않게 한다.
      if (closed) element.hidden = true;
      animation.cancel();
      if (closed) {
        setOpen(false);
        if (byUser) button?.focus({ preventScroll: true });
      }
    };
  }

  // 홈: 프로젝트 화면(spacelog, dots, 킵고잉)에 들어가면 나오고, 벗어나면 들어간다.
  useEffect(() => {
    if (!onHome) return;
    let inside = false;
    let frame = 0;
    const check = () => {
      frame = 0;
      // 화면 가운데에 지금 보이는 것(가장 위의 하나)이 프로젝트 화면인지 본다.
      const top = document
        .elementsFromPoint(window.innerWidth / 2, window.innerHeight / 2)
        .find((element) => !element.closest(".site-header"));
      const now = Boolean(
        top?.closest(".panel-keepgoing, .panel-dots, .panel-spacelog"),
      );
      if (now === inside) return;
      inside = now;
      const shown = running.current
        ? running.current.opening
        : bar.current?.dataset.open === "true";
      // 스크롤로 저절로 닫힐 때는 "프로젝트" 버튼으로 초점을 옮기지 않는다.
      if (shown !== now) move(now, false);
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
  }, [onHome]);

  useEffect(() => {
    const toggle = () =>
      move(
        running.current
          ? !running.current.opening
          : !bar.current || bar.current.dataset.open !== "true",
      );
    window.addEventListener(TOGGLE_EVENT, toggle);
    return () => window.removeEventListener(TOGGLE_EVENT, toggle);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(STATE_EVENT, { detail: open }));
  }, [open]);

  useEffect(
    () => () => {
      window.dispatchEvent(new CustomEvent(STATE_EVENT, { detail: null }));
    },
    [],
  );

  // 맥 Dock처럼 마우스와 가까운 로고가 커진다. 마우스에서만 동작한다.
  function items() {
    return [
      ...(list.current?.querySelectorAll<HTMLElement>(".switcher-item") ?? []),
    ];
  }

  function enter() {
    centers.current = items().map((item) => {
      const box = item.getBoundingClientRect();
      return box.left + box.width / 2;
    });
  }

  function hover(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    // 움직임 줄이기를 켠 사람에게는 이 효과를 쓰지 않는다.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!centers.current.length) enter();
    const x = event.clientX;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() =>
      items().forEach((item, index) => {
        const distance = Math.abs(x - centers.current[index]);
        item.style.setProperty(
          "--grow",
          String(1 + GROW * Math.max(0, 1 - distance / REACH)),
        );
      }),
    );
  }

  function leave() {
    cancelAnimationFrame(frame.current);
    centers.current = [];
    items().forEach((item) => item.style.setProperty("--grow", "1"));
  }

  return (
    <div
      ref={bar}
      id="project-switcher"
      className="switcher"
      data-open={open}
      data-current={current ? "yes" : undefined}
      hidden={!open}
    >
      <nav
        ref={list}
        className="switcher-list glass"
        aria-label="프로젝트 목록"
        onPointerEnter={enter}
        onPointerMove={hover}
        onPointerLeave={leave}
      >
        {(Object.keys(projects) as ProjectSlug[]).map((slug) => (
          <Link
            key={slug}
            href={onHome ? `/#${slug}` : `/projects/${slug}`}
            onClick={(event) => {
              /* 홈에서는 직접 그 프로젝트 화면 위치로 스크롤한다.
                 링크에만 맡기면 주소가 이미 #keepgoing일 때 다시 눌러도 움직이지 않는다. */
              if (!onHome) return;
              /* 패널 바로 앞의 움직이지 않는 기준점(#keepgoing 등) 위치로 간다 */
              const anchor = document.getElementById(slug);
              if (!anchor) return;
              event.preventDefault();
              window.scrollTo({ top: anchor.getBoundingClientRect().top + window.scrollY });
              window.history.replaceState(window.history.state, "", `/#${slug}`);
            }}
            className={`switcher-item switcher-${slug}`}
            data-name={projects[slug].name}
            aria-current={slug === current ? "page" : undefined}
          >
            <Image
              className="logo-on-light"
              src={logos[slug].light}
              alt={projects[slug].name}
              width={logos[slug].width}
              height={logos[slug].height}
              unoptimized
              priority
            />
            <Image
              className="logo-on-dark"
              src={logos[slug].dark}
              alt={projects[slug].name}
              width={logos[slug].width}
              height={logos[slug].height}
              unoptimized
              loading="eager"
            />
          </Link>
        ))}
      </nav>
    </div>
  );
}
