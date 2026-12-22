// The three players. Each string is a row; each letter picks a color.
// "lids" are the rows drawn over the eyes when the character blinks.
const FACES = {
  random: {
    art: [
      "..gg..gg..", "..gw..wg..", ".gggggggg.", "gg#gggg#gg", "gggggggggg",
      "gg######gg", ".ggccccgg.", "..gggggg..",
    ],
    lids: { 1: "..gg..gg..", 3: "gggggggggg" },
  },
  expectimax: {
    art: [
      "..........", "....mm....", ".mmmmmmmm.", "mm##mm##mm", "mm##mm##mm",
      "mmmmmmmmmm", ".mm####mm.", "..mmmmmm..",
    ],
    light: { 0: "....cc...." },
    pupils: { 4: "...w...w.." },
    lids: { 3: "mmmmmmmmmm", 4: "mm##mm##mm" },
  },
  montecarlo: {
    art: [
      "...vvvv...", "..vvvvvv..", ".vvvvvvvv.", "vv##vv##vv", "vvvvvvvvvv",
      "vvvv##vvvv", "vvvvvvvvvv", "v.vv..vv.v",
    ],
    lids: { 3: "vvvvvvvvvv" },
  },
};
const COLORS = {
  "#": "var(--ink)",
  g: "var(--yellow)",
  c: "var(--pink)",
  m: "var(--lime)",
  v: "var(--lilac)",
  w: "var(--cream)",
};

function pixels(rows = {}) {
  return Object.entries(rows).flatMap(([y, row]) =>
    [...row].flatMap((px, x) => (px === "." ? [] : [{ x, y: Number(y), px }])),
  );
}

function Layer({ rows, className }) {
  return (
    <g className={className}>
      {pixels(rows).map(({ x, y, px }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" style={{ fill: COLORS[px] }} />
      ))}
    </g>
  );
}

// Everyone blinks. "active" also plays the character's own move.
export function Face({ bot, active = false, className = "" }) {
  const { art, light, pupils, lids } = FACES[bot];
  return (
    <svg
      className={`face face--${bot} ${active ? "face--active" : ""} ${className}`}
      viewBox="-1 -1 12 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g className="face-outline">
        {pixels({ ...art, ...light }).map(({ x, y }) => (
          <rect key={`${x}-${y}`} x={x - 0.6} y={y - 0.6} width="2.2" height="2.2" />
        ))}
      </g>
      <Layer rows={art} />
      <Layer rows={light} className="face-light" />
      <Layer rows={pupils} className="face-pupils" />
      <Layer rows={lids} className="face-lids" />
    </svg>
  );
}
