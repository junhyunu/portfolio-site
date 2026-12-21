import { Fragment } from "react";

/** 줄이 바뀔 때 의미 단위로 끊기도록, 나눠 둔 덩어리를 붙여 보여 준다. */
export function Phrases({ parts }: { parts: readonly string[] }) {
  return parts.map((part) => (
    <Fragment key={part}>
      <span className="phrase">{part}</span>{" "}
    </Fragment>
  ));
}
