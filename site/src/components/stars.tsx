/** 작은 흰 별을 흩뿌린다. 위치는 정해진 씨앗값으로 만들어 매번 같다. 일부만 천천히 반짝인다. */
function scatter(count: number) {
  let seed = 20261125;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, (_, index) => ({
    left: `${(next() * 100).toFixed(2)}%`,
    top: `${(next() * 100).toFixed(2)}%`,
    size: next() < 0.8 ? 1 + Math.round(next()) : 3,
    opacity: Number((0.35 + next() * 0.65).toFixed(2)),
    twinkle: index % 4 === 0,
    delay: `${(next() * -6).toFixed(1)}s`,
    duration: `${(3 + next() * 4).toFixed(1)}s`,
  }));
}

const stars = scatter(170);

export function Stars() {
  return (
    <div className="stars" aria-hidden="true">
      {stars.map((star, index) => (
        <span
          key={index}
          className={star.twinkle ? "star star-twinkle" : "star"}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}
    </div>
  );
}
