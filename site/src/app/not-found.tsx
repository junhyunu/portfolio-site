import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="notice">
      <h1>없는 페이지입니다</h1>
      <p>주소가 바뀌었거나 잘못 입력되었습니다.</p>
      <Link href="/">메인으로 돌아가기</Link>
    </main>
  );
}
