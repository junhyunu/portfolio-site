"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * 로고 뒤에서 그림들이 부채처럼 펼쳐진다.
 * 마우스: 로고에 올리면 펼치고, 화면 가운데 영역을 벗어나면 접는다.
 * 터치: 화면이 다 올라오면 스스로 펼친다.
 * 키보드: 화면 링크에 초점이 가면 CSS로 펼친다.
 */
export function Fan({
  images,
  width,
  height,
  children,
}: {
  images: string[];
  width: number;
  height: number;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const panel = root.current?.closest<HTMLElement>(".panel");
    if (!panel) return;

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const move = (event: PointerEvent) => {
        const box = logo.current!.getBoundingClientRect();
        const inside = (grow: number) =>
          event.clientX > box.left - grow &&
          event.clientX < box.right + grow &&
          event.clientY > box.top - grow &&
          event.clientY < box.bottom + grow;
        // 펼친 뒤에는 그림을 살펴볼 수 있게, 넉넉히 벗어나야 접는다.
        setOpen((now) => (now ? inside(window.innerHeight * 0.3) : inside(0)));
      };
      const leave = () => setOpen(false);
      panel.addEventListener("pointermove", move);
      panel.addEventListener("pointerleave", leave);
      return () => {
        panel.removeEventListener("pointermove", move);
        panel.removeEventListener("pointerleave", leave);
      };
    }

    const watcher = new IntersectionObserver(
      ([entry]) => setOpen(entry.intersectionRatio >= 0.9),
      { threshold: [0.5, 0.9] },
    );
    watcher.observe(panel);
    return () => watcher.disconnect();
  }, []);

  const middle = (images.length - 1) / 2;

  return (
    <div ref={root} className="fan" data-open={open}>
      {images.map((src, index) => (
        <Image
          key={src}
          className="fan-card"
          src={src}
          alt=""
          width={width}
          height={height}
          sizes="(max-width: 768px) 44vw, 36svh"
          style={{ "--i": index - middle, "--n": Math.abs(index - middle) } as React.CSSProperties}
        />
      ))}
      <div ref={logo} className="fan-logo">
        {children}
      </div>
    </div>
  );
}
