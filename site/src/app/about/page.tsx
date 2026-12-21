import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  aiUse,
  contact,
  education,
  projectEntries,
  skills,
  summary,
  workEntries,
  type Entry,
} from "@/lib/resume";

export const metadata: Metadata = { title: "About me, 전현우" };

/** **굵게** 표시를 <strong>으로 바꾼다. */
function Rich({ text }: { text: string }) {
  return text
    .split(/(\*\*[^*]+\*\*)/)
    .map((part, i) =>
      part.startsWith("**") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : (
        part
      ),
    );
}

/** 왼쪽에 항목 이름, 오른쪽에 내용. 항목 이름은 그 항목을 읽는 동안 제자리에 머문다. */
function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="cv-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div className="cv-body">{children}</div>
    </section>
  );
}

function EntryBlock({ entry }: { entry: Entry }) {
  return (
    <article className="cv-entry">
      <header className="cv-entry-head">
        <h3>{entry.name}</h3>
        <p className="cv-period">{entry.period}</p>
      </header>
      <p className="cv-meta">
        {entry.meta.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </p>
      {entry.headline && <p className="cv-headline">{entry.headline}</p>}
      {entry.points.length > 0 && (
        <ul className="cv-points">
          {entry.points.map((point) => (
            <li key={point}>
              <Rich text={point} />
            </li>
          ))}
        </ul>
      )}
      {entry.slug && (
        <Link className="cv-link" href={`/projects/${entry.slug}`}>
          {entry.name} 자세히 보기
        </Link>
      )}
    </article>
  );
}

export default function AboutPage() {
  return (
    <main id="main" className="cv">
      <header className="cv-intro">
        <h1>전현우</h1>
        <p className="cv-role">Product Designer</p>
        <p className="cv-contact">
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.github}>GitHub</a>
        </p>
      </header>

      <Section id="cv-summary" title="소개">
        <p className="cv-lead">{summary.lead}</p>
        {summary.body.map((sentence) => (
          <p key={sentence}>{sentence}</p>
        ))}
      </Section>

      <Section id="cv-projects" title="프로젝트">
        {projectEntries.map((entry) => (
          <EntryBlock key={entry.name} entry={entry} />
        ))}
      </Section>

      <Section id="cv-work" title="경력">
        {workEntries.map((entry) => (
          <EntryBlock key={entry.name} entry={entry} />
        ))}
      </Section>

      <Section id="cv-ai" title="AI 활용">
        <dl className="cv-pairs">
          {aiUse.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="cv-education" title="학력">
        <ul className="cv-rows">
          {education.map((item) => (
            <li key={item.school}>
              <span>
                <strong>{item.school}</strong> {item.detail}
              </span>
              <span className="cv-period">{item.period}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="cv-skills" title="스킬">
        <dl className="cv-pairs">
          {skills.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </main>
  );
}
