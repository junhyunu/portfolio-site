import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseToc } from "@/components/case-toc";
import { Phrases } from "@/components/phrases";
import { ToTop } from "@/components/to-top";
import { isProjectSlug, projects } from "@/lib/projects";
import { KeepgoingCase } from "./keepgoing";
import { DotsCase } from "./dots";
import { SpacelogCase } from "./spacelog";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(projects).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return isProjectSlug(slug) ? { title: `${projects[slug].name}, 전현우` } : {};
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (!isProjectSlug(slug)) notFound();
  const project = projects[slug];
  const Case = slug === "keepgoing" ? KeepgoingCase : slug === "dots" ? DotsCase : slug === "spacelog" ? SpacelogCase : null;
  if (Case)
    return (
      <>
        <CaseToc key={slug} dark={slug === "spacelog"} />
        <Case />
        <ToTop dark={slug === "spacelog"} />
      </>
    );

  return (
    <main id="main" className="notice">
      <h1>{project.name}</h1>
      <p>
        <Phrases parts={project.summary} />
      </p>
      <p>자세한 내용을 준비하고 있습니다.</p>
      <Link href={`/#${slug}`}>메인으로 돌아가기</Link>
    </main>
  );
}
