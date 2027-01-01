import type { ReactNode } from "react";

/** 상세 맨 아래(링크 → 여기 → 다음 프로젝트). 부록이 있는 spacelog는 다음 프로젝트를 부록 뒤에 두어 children이 없다. 내 역할을 크게, 팀 · 범위 · 기간은 옆에 작은 표로 */
export default function ProjectInfo({ step, role, team, scope, period, children }: {
  step: string;
  role: ReactNode;
  team: ReactNode;
  scope: ReactNode;
  period: ReactNode;
  children?: ReactNode;
}) {
  const facts: [string, ReactNode][] = [["팀", team], ["범위", scope], ["기간", period]];
  return (
    <section className="kg-section kg-end kg-info" aria-labelledby="project-info">
      <p className="kg-label" id="project-info"><span>{step}</span>프로젝트 정보</p>
      <dl>
        <div className="kg-info-role"><dt>내 역할</dt><dd>{role}</dd></div>
        {facts.map(([name, value]) => (
          <div className="kg-info-row" key={name}><dt>{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {children}
    </section>
  );
}
