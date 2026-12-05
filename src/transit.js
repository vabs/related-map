// Shared vocabulary for the transit-map view: each search is a "line",
// each idea is a "stop", and a stop touched by two or more lines is an interchange.

export const LINE_COLORS = [
  "#D6261F",
  "#0098D4",
  "#00A651",
  "#F7A800",
  "#9B4F96",
];

export const INK = "#111111";

// Numeral colour for each line bullet, chosen for 4.5:1 contrast.
export const LINE_TEXT = ["#ffffff", "#111111", "#111111", "#111111", "#ffffff"];

export function describeMap(map) {
  const lineIndex = new Map(
    (map.lines || []).map((line, index) => [line.id, index]),
  );
  const nodeLines = new Map(map.nodes.map((node) => [node.id, new Set()]));
  const discoveredBy = new Map();
  map.links.forEach((link) => {
    const source = typeof link.source === "object" ? link.source.id : link.source;
    const target = typeof link.target === "object" ? link.target.id : link.target;
    nodeLines.get(source)?.add(link.line);
    nodeLines.get(target)?.add(link.line);
    if (!discoveredBy.has(target) && target !== map.root)
      discoveredBy.set(target, link.line);
  });
  const lineColor = (id) =>
    lineIndex.has(id)
      ? LINE_COLORS[lineIndex.get(id) % LINE_COLORS.length]
      : INK;
  // Lines are numbered in search order, so every bullet is unique.
  const lineNumber = (id) => (lineIndex.has(id) ? lineIndex.get(id) + 1 : "");
  const isInterchange = (id) => (nodeLines.get(id)?.size || 0) > 1;
  return { lineColor, lineNumber, nodeLines, discoveredBy, isInterchange };
}

// An octilinear route between two stops. "diagonal" leaves the source on a
// 45-degree run and finishes straight; "straight" does the reverse.
// `offset` shifts the whole route sideways so parallel lines sit side by side.
export function routePoints(a, b, offset = 0, mode = "diagonal") {
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const ox = (-(b.y - a.y) / length) * offset;
  const oy = ((b.x - a.x) / length) * offset;
  const x1 = a.x + ox;
  const y1 = a.y + oy;
  const x2 = b.x + ox;
  const y2 = b.y + oy;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const run = Math.min(Math.abs(dx), Math.abs(dy));
  const bend =
    mode === "straight"
      ? [x2 - Math.sign(dx) * run, y2 - Math.sign(dy) * run]
      : [x1 + Math.sign(dx) * run, y1 + Math.sign(dy) * run];
  return [
    [x1, y1],
    bend,
    [x2, y2],
  ];
}

export function routePath(a, b, offset = 0, mode = "diagonal") {
  const [start, bend, end] = routePoints(a, b, offset, mode);
  return `M${start}L${bend}L${end}`;
}

// The compass direction a route leaves `from` toward `to`, e.g. "1,-1".
export function heading(from, to) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return "";
  return `${Math.sign(Math.round(dx))},${Math.sign(Math.round(dy))}`;
}
