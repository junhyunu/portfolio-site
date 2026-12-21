import { Fragment } from "react";

/** **굵게** 표시만 <strong>으로 바꾼다. 이력서의 굵은 숫자를 그대로 옮길 때 쓴다. */
export function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, index) =>
    part.startsWith("**") ? (
      <strong key={index}>{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
