export const projects = {
  keepgoing: {
    name: "킵고잉",
    summary: ["일본 여행 정보를 탐색하고 저장해", "다시 꺼내 쓰는 서비스"],
  },
  dots: {
    name: "dots",
    summary: ["경험을 AI 질문으로 구체화해", "역량으로 연결하는 서비스"],
  },
  spacelog: {
    name: "spacelog",
    summary: ["분류 없이 저장하고,", "기억나는 말로 찾는 기록 서비스"],
  },
} as const;

export type ProjectSlug = keyof typeof projects;

export function isProjectSlug(slug: string): slug is ProjectSlug {
  return Object.hasOwn(projects, slug);
}
