// Small pixel drawings. Each string is a row; each letter picks a color.
const ART = {
  H: [".##.##.", "#######", "#######", "#######", ".#####.", "..###..", "...#..."],
  D: ["...#...", "..###..", ".#####.", "#######", ".#####.", "..###..", "...#..."],
  C: ["..###..", "..###..", "##.#.##", "#######", "##.#.##", "...#...", "..###.."],
  S: ["...#...", "..###..", ".#####.", "#######", "#######", "...#...", "..###.."],
  JOKER: ["g..c..g", "gg.c.gg", ".ggcgg.", ".#####.", ".#.#.#.", ".#####.", "..###.."],
};
const COLORS = {
  g: "var(--yellow)",
  c: "var(--pink)",
};

export function Pixel({ art, className = "" }) {
  const rows = ART[art];
  return (
    <svg
      className={`pixel ${className}`}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map(
          (px, x) =>
            px !== "." && (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width="1.02"
                height="1.02"
                style={{ fill: COLORS[px] ?? "currentColor" }}
              />
            ),
        ),
      )}
    </svg>
  );
}
