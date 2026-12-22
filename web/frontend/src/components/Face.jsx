// The three bots, then the four looks for you (h hair, s skin, t top). Each string is a row; each letter picks a color.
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
  "you-1": {
    colors: { h: "#2b2a33", s: "#f0c19c", t: "var(--magenta)" },
    art: [
      "..hhhhhh..", ".hhhhhhhh.", "hhhhhhhhhh", "hhshhshhhh", "hss#ss#ssh",
      "ssssssssss", ".ss####ss.", "..ssssss..", "..ttsstt..", ".tttttttt.",
    ],
    lids: { 4: "hssssssssh" },
  },
  "you-2": {
    colors: { h: "#33262a", s: "#a9693f", t: "var(--lime)" },
    art: [
      "..hhhhhh..", ".hhhsshhh.", "hhhsssshhh", "hhsssssshh", "hhs#ss#shh",
      "hhsssssshh", "hhs####shh", "hhhsssshhh", "hhtttttthh", "htttttttth",
    ],
    lids: { 4: "hhsssssshh" },
  },
  "you-3": {
    colors: { h: "#6b4429", s: "#f3c6a5", t: "var(--yellow)", p: "var(--magenta)" },
    art: [
      "..hhhhhhh.", ".hhhhhhhhh", "hhhhhhhhhh", "hhsshhsshh", ".ss#ss#ss.",
      ".ssssssss.", ".ss####ss.", "..ssssss..", "..ttsstt..", ".tttptttt.",
    ],
    lids: { 4: ".ssssssss." },
  },
  "you-4": {
    colors: { h: "#4a2f2a", s: "#f1c4a0", t: "var(--pink)" },
    art: [
      "..hhhhhh..", ".hhhhhhhh.", "hhhsshhhhh", "hhsssssshh", "hhs#ss#shh",
      "hhsssssshh", "hhs####shh", "hhhsssshhh", "hhtwwwwthh", "htttwwttth",
    ],
    lids: { 4: "hhsssssshh" },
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

function Layer({ rows, className, colors }) {
  return (
    <g className={className}>
      {pixels(rows).map(({ x, y, px }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" style={{ fill: colors?.[px] ?? COLORS[px] }} />
      ))}
    </g>
  );
}

// Everyone blinks. "active" also plays the character's own move.
export function Face({ bot, active = false, className = "" }) {
  const { art, light, pupils, lids, colors } = FACES[bot];
  return (
    <svg
      className={`face face--${bot} ${active ? "face--active" : ""} ${className}`}
      viewBox={`-1 -1 12 ${art.length + 2}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <g className="face-outline">
        {pixels({ ...art, ...light }).map(({ x, y }) => (
          <rect key={`${x}-${y}`} x={x - 0.6} y={y - 0.6} width="2.2" height="2.2" />
        ))}
      </g>
      <Layer rows={art} colors={colors} />
      <Layer rows={light} className="face-light" />
      <Layer rows={pupils} className="face-pupils" />
      <Layer rows={lids} colors={colors} className="face-lids" />
    </svg>
  );
}
