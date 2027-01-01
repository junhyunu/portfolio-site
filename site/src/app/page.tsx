import Image from "next/image";
import { HeroAura } from "@/components/hero-aura";
import { HeroIntro } from "@/components/hero-intro";
import { HeroName } from "@/components/hero-name";
import { PhoneVideo } from "@/components/phone-video";
import { HomeAbout } from "@/components/home-about";
import { HomeNext } from "@/components/home-next";
import { ProjectPanel } from "@/components/project-panel";
import { Stars } from "@/components/stars";

/** 홈 → 질문 → 원고 → 역량 연결 → 스토리 순서. 다섯 장 모두 같은 경험(학과 축제 먹거리 부스 운영) */
const dotsScreens = [9, 8, 10, 11, 12];

export default function Home() {
  return (
    <main id="main">
      <div className="stack">
        {/* 소개 화면은 머무는 구간이 길어서 따로 감싼다(감싼 상자 안에서 끝까지 고정되고, 마지막 한 화면 동안 다음 패널이 위를 덮는다) */}
        <div className="hero-hold">
          <section className="panel hero">
            {/* 빛점 색이 가장자리에 번지는 바탕. 빛이 모여 마침표가 될 때 가운데로 모이며 옅어진다 */}
            <HeroAura />
            <HeroIntro />
            <HeroName />
          </section>
        </div>

        <div id="projects" />
        <ProjectPanel
          slug="spacelog"
          hold={260}
          background={
            <>
              <Stars />
              <Image className="space-earth" src="/images/earth.webp" alt="" width={619} height={619} sizes="(max-width: 768px) 80vw, 32vw" />
              <Image className="space-astronaut" src="/images/astronaut.webp" alt="" width={426} height={523} sizes="(max-width: 768px) 30vw, 15vw" />
            </>
          }
          video={{ src: "/videos/spacelog-space.mp4", poster: "/images/spacelog-space-poster.webp" }}
        />

        <ProjectPanel
          slug="dots"
          hold={600}
          reel={dotsScreens.length}
          background={
            <>
              <Image className="dots-paint dots-paint-left" src="/images/dots-paint.webp" alt="" width={1765} height={1620} sizes="62vw" />
              <Image className="dots-paint dots-paint-right" src="/images/dots-paint.webp" alt="" width={1765} height={1620} sizes="62vw" />
            </>
          }
          visual={
            <div className="sum-reel">
              <div>
                {dotsScreens.map((n) => (
                  <Image key={n} src={`/images/dots-screen-${n}.webp`} alt="" width={1152} height={720} sizes="(max-width: 768px) 100vw, 43vw" />
                ))}
              </div>
            </div>
          }
        />

        <ProjectPanel
          slug="keepgoing"
          hold={60}
          auto
          background={
            <PhoneVideo
              src="/videos/keepgoing-demo-v4"
              poster="/images/keepgoing-demo-v4-poster.webp"
              intro={{
                src: "/videos/keepgoing-intro-1080.mp4",
                poster: "/images/keepgoing-intro-poster-1080.webp",
                label: "킵고잉 캐릭터가 걸어와 폴짝 뛰어올라 로고의 K가 되는 영상",
              }}
              label="킵고잉에서 교토 맛집을 검색해 지도와 장소 목록을 본 뒤 콘텐츠 탭에서 글을 저장하고, 교토역 근처에서 받은 잠금화면 알림을 눌러 저장한 글을 다시 꺼내 보는 영상"
            />
          }
        />

        {/* ‘다음’ 버튼이 멈추는 자리 */}
        <div data-next="0" />
        <HomeAbout />
      </div>
      <HomeNext />
    </main>
  );
}
