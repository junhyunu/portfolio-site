"use client";

import { useEffect, useRef, useState } from "react";

type Step = { name: string; el: HTMLElement };
type Section = Step & { flows: Step[] };

/** 라벨에서 번호 · "Key Flow" 같은 span을 뺀 이름만 */
const ownText = (el: HTMLElement) =>
  [...el.childNodes]
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent)
    .join("")
    .trim();

/** 이동했을 때 라벨이 놓이는 높이(상단 바 아래) */
const LANDING = 120;

/* 프로젝트 상세 왼쪽 목차. 평소엔 선만 있고, 마우스를 올리거나 키보드로 들어오면 이름이 보인다.
   이름은 페이지의 섹션 라벨과 Key Flow 이름을 그대로 읽어 쓴다. 마우스를 쓰는 PC에서만 보인다(globals.css .case-toc). */
export function CaseToc({ dark = false }: { dark?: boolean }) {
  const [sections, setSections] = useState<Section[]>([]);
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState({ section: 0, flow: -1 });
  // 눌러서 이동하는 동안에는 지나치는 섹션마다 목차가 펼쳐졌다 접히지 않게 멈춰 둔다.
  const moving = useRef(false);

  useEffect(() => {
    const found = [...document.querySelectorAll<HTMLElement>(".kg-section")].flatMap((section) => {
      const el = section.querySelector<HTMLElement>(".kg-label[id]");
      if (!el) return [];
      const flows = [...section.querySelectorAll<HTMLElement>(".kg-flow-name")];
      return [{ name: ownText(el), el, flows: flows.map((flow) => ({ name: ownText(flow), el: flow })) }];
    });
    if (!found.length) return;

    let frame = 0;
    let settle = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const passed = (step: Step) => step.el.getBoundingClientRect().top <= line;
      setShown(found[0].el.getBoundingClientRect().top < window.innerHeight * 0.6);
      if (moving.current) return;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const section = atEnd ? found.length - 1 : Math.max(0, found.findLastIndex(passed));
      const flow = found[section].flows.findLastIndex(passed);
      setCurrent((old) => (old.section === section && old.flow === flow ? old : { section, flow }));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
      if (moving.current) {
        window.clearTimeout(settle);
        settle = window.setTimeout(() => {
          moving.current = false;
        }, 150);
      }
    };
    frame = requestAnimationFrame(() => {
      setSections(found);
      check();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const goTo = (el: HTMLElement, section: number, flow: number) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const top = Math.min(max, Math.max(0, el.getBoundingClientRect().top + window.scrollY - LANDING));
    moving.current = Math.abs(top - window.scrollY) > 1;
    setCurrent({ section, flow });
    window.scrollTo({ top, behavior: still ? "auto" : "smooth" });
    // 키보드로 누른 사람이 그 자리에서 이어 읽도록 초점도 옮긴다.
    el.tabIndex = -1;
    el.dataset.tocTarget = "";
    el.focus({ preventScroll: true });
  };

  if (!sections.length) return null;

  return (
    <nav className={dark ? "case-toc case-toc-dark" : "case-toc"} aria-label="목차" data-shown={shown}>
      <ol>
        {sections.map((section, i) => {
          const here = i === current.section;
          return (
            <li key={section.name}>
              <button type="button" aria-current={here && current.flow < 0 ? "location" : undefined} data-on={here} onClick={() => goTo(section.el, i, -1)}>
                <span>{section.name}</span>
              </button>
              {here && section.flows.length > 0 && (
                <ol>
                  {section.flows.map((flow, j) => (
                    <li key={flow.name}>
                      <button type="button" aria-current={j === current.flow ? "location" : undefined} data-on={j === current.flow} onClick={() => goTo(flow.el, i, j)}>
                        <span>{flow.name}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
