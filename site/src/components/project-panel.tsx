"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { Phrases } from "@/components/phrases";
import { projects, type ProjectSlug } from "@/lib/projects";

/** 눌러도 상세로 가지 않는 것: 영상 멈춤 버튼 같은 조작 */
const SKIP = "button, a";
/** 마우스와 이름표 사이 간격, 화면 끝과 이름표 사이 최소 간격 */
const GAP = 16;
const EDGE = 8;

/** 이름표를 마우스 오른쪽 아래에 두고, 화면 끝에 닿으면 반대쪽으로 뒤집는다. */
function placeTag(tag: HTMLElement, panel: HTMLElement, clientX: number, clientY: number) {
  const box = panel.getBoundingClientRect();
  const x = clientX - box.left;
  const y = clientY - box.top;
  const w = tag.offsetWidth;
  const h = tag.offsetHeight;
  const left = x + GAP + w > box.width - EDGE ? x - GAP - w : x + GAP;
  const top = y + GAP + h > box.height - EDGE ? y - GAP - h : y + GAP;
  tag.style.transform = `translate(${Math.max(EDGE, left)}px, ${Math.max(EDGE, top)}px)`;
}

export function ProjectPanel({
  slug,
  children,
}: {
  slug: ProjectSlug;
  children: ReactNode;
}) {
  const anchor = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const project = projects[slug];
  const router = useRouter();
  const href = `/projects/${slug}`;

  return (
    <>
      {/* 화면은 sticky라 위치가 계속 바뀐다. 이동 기준은 움직이지 않는 이 지점으로 잡는다. */}
      <div ref={anchor} id={slug} />
      {/* 화면 어디를 눌러도 상세로 간다. 영상 멈춤 버튼은 뺀다. */}
      <section
        className={`panel panel-${slug}`}
        aria-labelledby={`${slug}-name`}
        onPointerOver={(event) => {
          // 마우스가 화면에 들어오는 순간(스크롤로 화면이 바뀔 때 포함) 그 자리에 이름표를 띄운다.
          const element = tag.current;
          if (!element || event.pointerType !== "mouse") return;
          placeTag(element, event.currentTarget, event.clientX, event.clientY);
          element.dataset.show = String(!(event.target as HTMLElement).closest(SKIP));
        }}
        onPointerMove={(event) => {
          // 마우스 옆에 프로젝트 이름과 한 줄 설명을 늘 띄운다. 멈춤 버튼 위에서는 숨긴다.
          const element = tag.current;
          if (!element || event.pointerType !== "mouse") return;
          placeTag(element, event.currentTarget, event.clientX, event.clientY);
          element.dataset.show = String(!(event.target as HTMLElement).closest(SKIP));
        }}
        onPointerLeave={() => {
          if (tag.current) tag.current.dataset.show = "false";
        }}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.closest(SKIP)) return;
          if (event.metaKey || event.ctrlKey) window.open(href, "_blank");
          else router.push(href);
        }}
      >
        {/* 휴대폰처럼 마우스가 없는 기기에서 보이는 설명. PC에서는 화면에서 숨기고 읽기 프로그램에만 남긴다. */}
        <div className="panel-caption">
          <h2 id={`${slug}-name`}>{project.name}</h2>
          <p>
            <Phrases parts={project.summary} />
          </p>
        </div>
        {/* 키보드와 화면 읽기 프로그램용 링크. 마우스와 터치는 화면 전체로 받는다.
            Tab 순서에서 영상 멈춤 버튼보다 앞에 오도록 그림보다 먼저 둔다. */}
        <Link
          href={href}
          className="panel-link"
          aria-labelledby={`${slug}-name`}
          onFocus={(event) => {
            // 키보드로 이동했을 때 다른 화면에 덮여 있지 않게 한다.
            if (event.currentTarget.matches(":focus-visible")) {
              anchor.current?.scrollIntoView();
            }
          }}
        />
        <div className="panel-stage">{children}</div>
        <span ref={tag} className="view-tag glass" data-show="false" aria-hidden="true">
          <strong>{project.name}</strong>
          <span>
            <Phrases parts={project.summary} />
          </span>
        </span>
      </section>
    </>
  );
}
