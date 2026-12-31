import { Tenor_Sans } from "next/font/google";

/* 글꼴 파일은 빌드할 때 사이트에 함께 담긴다(방문자가 구글에 접속하지 않음).
   홈 첫 화면의 이름 · 직군 · 강점과, 프로젝트 요약의 역량 단어에만 쓴다 */
export const tenor = Tenor_Sans({ weight: "400", subsets: ["latin"], display: "swap" });
