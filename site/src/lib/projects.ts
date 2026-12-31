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

/** 홈 요약. 한 일은 이력서 문장 그대로, 숫자는 상세에서 근거를 볼 수 있는 것만 쓴다 */
export const highlights: Record<ProjectSlug, {
  logo: { src: string; width: number; height: number };
  /** 홈 첫 화면의 강점 단어와 짝(brand.md 대표 역량) */
  word: string;
  did: string[];
  numbers: { value: string; label: string[] }[];
}> = {
  spacelog: {
    logo: { src: "/images/spacelog-logo.svg", width: 520, height: 136 },
    word: "Collaboration",
    did: ["27개 기능을 화면정의서로 정리해", "개발자 재질문 감소"],
    numbers: [
      { value: "31/36명", label: ["저장한 자료를 못 찾거나", "오래 걸림"] },
      { value: "7가지", label: ["기능마다 상태 · 예외까지", "같은 틀로 정리해 전달"] },
    ],
  },
  dots: {
    logo: { src: "/images/dots-logo.webp", width: 793, height: 307 },
    word: "Build and Test",
    did: ["6일 만에 혼자 기획부터 배포까지,", "사용성 테스트 5명 모두 과업 완료"],
    numbers: [
      { value: "92개", label: ["AI 검수로 찾은 문제,", "고칠 것은 직접 선택"] },
      { value: "2.0 → 4.0점", label: ["dots를 쓴 뒤, 보여 줄", "역량 찾기 (5점 만점)"] },
    ],
  },
  keepgoing: {
    logo: { src: "/images/keepgoing-logo.svg", width: 480, height: 97 },
    word: "Problem Finding",
    did: ["인터뷰로 팀 가설이 틀렸음을 확인하고,", "저장 중심으로 방향 전환을 제안해 채택"],
    numbers: [
      { value: "0/6명", label: ["반복 검색을 불편으로", "꼽은 사람"] },
      { value: "5/6명", label: ["저장한 콘텐츠를 다시", "찾기 어려웠던 사람"] },
    ],
  },
};

export function isProjectSlug(slug: string): slug is ProjectSlug {
  return Object.hasOwn(projects, slug);
}
