"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ProjectSwitcher,
  STATE_EVENT,
  TOGGLE_EVENT,
} from "@/components/project-switcher";
import { isProjectSlug } from "@/lib/projects";

export function SiteHeader() {
  // 검은 spacelog 화면 위에서는 어두운 유리로 바꿔 글자가 묻히지 않게 한다.
  const [dark, setDark] = useState(false);
  // 휴대폰에서는 프로젝트 목록이 메뉴 아래 줄에 있어서, 목록 자리의 배경을 따로 본다.
  const [listDark, setListDark] = useState(false);
  // 홈 빛의 구 위에서는 유리 바탕 없이 글자만.
  const [clear, setClear] = useState(false);
  // 프로젝트 목록이 열려 있는지. 목록이 알려 주는 대로 따른다. 목록이 없으면 null.
  const [listOpen, setListOpen] = useState<boolean | null>(false);
  const path = usePathname();
  const slug = path.startsWith("/projects/") ? path.split("/")[2] : "";
  const current = isProjectSlug(slug) ? slug : undefined;

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      // 메뉴와 목록 자신은 건너뛰고, 그 바로 아래에 보이는 화면이 검은 spacelog인지 본다.
      // 아래에 덮여 가려진 화면까지 보면 안 되므로 가장 위의 하나만 본다.
      const darkAt = (y: number) =>
        Boolean(
          document
            .elementsFromPoint(window.innerWidth / 2, y)
            .find((element) => !element.closest(".site-header"))
            ?.closest(".panel-spacelog, .sl"),
        );
      const list = document.getElementById("project-switcher");
      const box = list && !list.hidden ? list.getBoundingClientRect() : null;
      setDark(darkAt(30));
      setListDark(box ? darkAt(box.top + box.height / 2) : darkAt(30));
      // 홈 첫 화면(빛의 구) 위에서는 유리 바탕을 끈다. 바탕 아래 끝이 직선이라 빛점이 잘려 보이기 때문.
      // 유리가 깔리는 맨 아래 줄까지 빛의 구일 때만 끈다(다음 패널이 올라오면 바로 돌아온다).
      const heroAt = (y: number) =>
        Boolean(
          document
            .elementsFromPoint(window.innerWidth / 2, y)
            .find((element) => !element.closest(".site-header"))
            ?.closest(".hero"),
        );
      const glassBottom = box ? box.bottom + 8 : 60;
      setClear(heroAt(30) && heroAt(glassBottom));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    // 페이지를 옮기면(예: spacelog → 홈) 스크롤 없이 맨 위에 도착하므로, 새 화면이 그려진 뒤 다시 본다.
    const settle = window.setTimeout(schedule, 300);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [path]);

  useEffect(() => {
    const update = (event: Event) =>
      setListOpen((event as CustomEvent<boolean | null>).detail);
    window.addEventListener(STATE_EVENT, update);
    return () => window.removeEventListener(STATE_EVENT, update);
  }, []);

  return (
    <header className="site-header" data-dark={dark} data-list-dark={listDark} data-clear={clear}>
      <a className="skip-link" href="#main">
        본문으로 건너뛰기
      </a>
      {/* 홈에서 누르면 같은 주소라 링크가 아무 일도 하지 않으므로, 직접 맨 위로 보낸다.
          소개 화면이 길어(1000svh) 부드럽게 올리면 연출이 거꾸로 길게 흐르므로 바로 이동한다. 주소의 #프로젝트도 지운다 */}
      <Link
        href="/"
        onClick={(event) => {
          if (path !== "/") return;
          event.preventDefault();
          if (window.location.hash) history.replaceState(null, "", "/");
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
      >
        전현우
      </Link>
      <ProjectSwitcher
        key={current ?? path}
        current={current}
        onHome={path === "/"}
      />
      <nav aria-label="주 메뉴">
        {/* 다른 곳으로 가지 않고 프로젝트 목록을 열고 닫는 버튼이다. */}
        <button
          type="button"
          data-projects-button
          data-active={listOpen === true}
          aria-controls="project-switcher"
          aria-expanded={listOpen === true}
          onClick={() => window.dispatchEvent(new Event(TOGGLE_EVENT))}
        >
          Projects
        </button>
        <Link
          href="/about"
          aria-current={path === "/about" ? "page" : undefined}
        >
          About me
        </Link>
      </nav>
    </header>
  );
}
