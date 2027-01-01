export const projects = {
  spacelog: {
    name: "spacelog",
    summary: ["분류 없이 저장하고,", "기억나는 말로 찾는 기록 서비스"],
  },
  dots: {
    name: "dots",
    summary: ["경험을 AI 질문으로 구체화해", "역량으로 연결하는 서비스"],
  },
  keepgoing: {
    name: "킵고잉",
    summary: ["일본 여행 정보를 탐색하고 저장해", "다시 꺼내 쓰는 서비스"],
  },
} as const;

export type ProjectSlug = keyof typeof projects;

/** 홈 요약. 한 일은 이력서 문장 그대로 */
export const highlights: Record<ProjectSlug, {
  logo: { src: string; width: number; height: number };
  /** 홈 첫 화면의 강점 단어와 짝(brand.md 대표 역량) */
  word: string;
  did: string[];
}> = {
  spacelog: {
    logo: { src: "/images/spacelog-logo.svg", width: 520, height: 136 },
    word: "Collaboration",
    did: ["27개 기능의 화면정의서를 작성해", "개발 기준으로 사용"],
  },
  dots: {
    logo: { src: "/images/dots-logo.webp", width: 793, height: 307 },
    word: "Build and Test",
    did: ["6일 만에 혼자 기획부터 배포까지,", "사용성 테스트 5명 모두 과업 완료"],
  },
  keepgoing: {
    logo: { src: "/images/keepgoing-logo.svg", width: 480, height: 97 },
    word: "Problem Finding",
    did: ["인터뷰로 팀 가설이 틀렸음을 확인하고,", "저장 중심으로 방향 전환을 제안해 채택"],
  },
};

export function isProjectSlug(slug: string): slug is ProjectSlug {
  return Object.hasOwn(projects, slug);
}
