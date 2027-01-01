import Link from "next/link";
import { contact } from "@/lib/resume";

/* 홈 마지막: 어떤 사람인지 짧게. 첫 화면(한 줄 소개 · 이력)에 없는 것만 둔다.
   이유는 사용자가 쓴 '공직에서 디자인으로 방향을 바꾼 이유', 협업은 '업무의 주인을 정하는 대신 역할을 설계' 장표에서.
   글은 뜻이 끊기지 않는 덩어리로 나눠 줄을 바꾼다 */
const facts: { name: string; title: string[]; note: string[] }[] = [
  { name: "현장", title: ["고령 농가를 위한 대면 교육을", "기획해 약 80명 이수"], note: ["이후 지자체가 먼저 강의 협조를 요청"] },
  { name: "AI", title: ["AI가 제안한 핵심 문제는", "직접 검토해 결정"], note: ["AI 검수로 찾은 문제 92개 중", "고칠 것을 직접 선택"] },
  { name: "협업", title: ["업무의 주인을 정하는 대신,", "3개 부서의 역할을 설계"], note: ["부서 간 이견으로 지연된 업무의 추진 계획을", "3일 만에 수립,", "이후에도 같은 체계로 운영"] },
];

function Phrases({ items }: { items: string[] }) {
  return items.map((text, i) => (
    <span key={text}>
      {i > 0 && " "}
      <span className="phrase">{text}</span>
    </span>
  ));
}

export function HomeAbout() {
  return (
    <section className="panel home-about" aria-labelledby="home-about">
      <div className="home-about-in">
        <div className="home-about-me">
          <h2 id="home-about">전현우</h2>
          <p className="home-about-role">Product Designer</p>
          <p className="home-about-why">
            <span>절차를 따르는 것보다,</span> <span>문제를 해결하고 싶었습니다.</span>
          </p>
          <p className="home-about-text">
            <Phrases items={["고령 농가가 온라인 교육을 어려워한다는 목소리를 듣고", "대면 교육으로 연결한 일이,", "돌아보니 사용자의 경험을 바꾼", "첫 시도였습니다."]} />
          </p>
          <div className="home-about-go">
            <Link className="home-about-cta" href="/about">About me 보기</Link>
            <p>
              <a href={`mailto:${contact.email}`}>이메일</a>
              <a href={contact.github}>GitHub</a>
            </p>
          </div>
        </div>
        <dl className="home-about-facts">
          {facts.map((fact) => (
            <div key={fact.name}>
              <dt>{fact.name}</dt>
              <dd><Phrases items={fact.title} /></dd>
              <dd><Phrases items={fact.note} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
