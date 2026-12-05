import React, { useEffect, useRef, useState } from "react";
import {
  select,
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  forceX,
  forceY,
  drag,
  zoom,
  zoomIdentity,
  zoomTransform,
} from "d3";
import Icon from "./Icons";
import { describeMap, routePoints, heading, INK } from "./transit";

const GRID = 30;
const PARALLEL_GAP = 7;
const CARD_CLEARANCE = 360;
const snap = (value) => Math.round(value / GRID) * GRID;
const idOf = (end) => (typeof end === "object" ? end.id : end);
const pairKey = (link) =>
  [idOf(link.source), idOf(link.target)].sort().join("\u0000");
const radiusOf = (item, root, isInterchange) =>
  item.id === root ? 18 : isInterchange(item.id) ? 9 : 7;

// Snap a stop onto its parent's trunk when the route would otherwise need
// a short dogleg (a bend less than two grid steps long).
function straighten(nodes, links, root) {
  const placed = (x, y, self) =>
    nodes.some(
      (node) => node !== self && Math.hypot(node.x - x, node.y - y) < 44,
    );
  const moved = new Set([root]);
  links.forEach((link) => {
    const parent = link.source;
    const child = link.target;
    if (moved.has(child.id)) return;
    moved.add(child.id);
    const dx = child.x - parent.x;
    const dy = child.y - parent.y;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    let x = child.x;
    let y = child.y;
    if (ay > 0 && ay < GRID * 2 && ax >= GRID * 2) y = parent.y;
    else if (ax > 0 && ax < GRID * 2 && ay >= GRID * 2) x = parent.x;
    else if (ax > ay && ax - ay < GRID * 2) y = parent.y + Math.sign(dy) * ax;
    else if (ay > ax && ay - ax < GRID * 2) x = parent.x + Math.sign(dx) * ay;
    if ((x !== child.x || y !== child.y) && !placed(x, y, child)) {
      child.x = x;
      child.y = y;
    }
  });
}

// Pick, per route, the bend order whose departure and arrival headings are
// still free at each end, so lines leaving one stop fan out instead of overlapping.
function samplesOf(points) {
  const samples = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 8));
    for (let s = 1; s < steps; s++)
      samples.push([x1 + ((x2 - x1) * s) / steps, y1 + ((y2 - y1) * s) / steps]);
  }
  return samples;
}

function chooseRoutes(links, nodes = []) {
  const used = new Map();
  const drawn = [];
  const taken = (id, dir) => used.get(id)?.has(dir);
  const take = (id, dir) => {
    if (!dir) return;
    if (!used.has(id)) used.set(id, new Set());
    used.get(id).add(dir);
  };
  links.forEach((link) => {
    let best = null;
    ["diagonal", "straight"].forEach((mode) => {
      const points = routePoints(link.source, link.target, link.offset, mode);
      const out = heading(points[0], points[1]) || heading(points[0], points[2]);
      const into = heading(points[2], points[1]) || heading(points[2], points[0]);
      const samples = samplesOf(points);
      // A route must not run through a stop it does not serve...
      const through = nodes.filter(
        (node) =>
          node !== link.source &&
          node !== link.target &&
          samples.some(([x, y]) => Math.hypot(node.x - x, node.y - y) < 12),
      ).length;
      // ...and should not squeeze against routes already drawn.
      const squeezed = samples.filter(([x, y]) =>
        drawn.some(([dx, dy]) => Math.hypot(dx - x, dy - y) < 9),
      ).length;
      const score =
        (taken(link.source.id, out) ? 1 : 0) +
        (taken(link.target.id, into) ? 1 : 0) +
        through * 4 +
        squeezed * 0.15;
      if (!best || score < best.score)
        best = { mode, out, into, score, samples };
    });
    link.mode = best.mode;
    drawn.push(...best.samples);
    take(link.source.id, best.out);
    take(link.target.id, best.into);
  });
}

const LABEL_SPOTS = (r) => [
  { x: 0, y: r + 17, anchor: "middle" },
  { x: 0, y: -(r + 9), anchor: "middle" },
  { x: r + 9, y: 5, anchor: "start" },
  { x: -(r + 9), y: 5, anchor: "end" },
  { x: r + 5, y: r + 15, anchor: "start" },
  { x: r + 5, y: -(r + 5), anchor: "start" },
  { x: -(r + 5), y: r + 15, anchor: "end" },
  { x: -(r + 5), y: -(r + 5), anchor: "end" },
  { x: 0, y: r + 34, anchor: "middle" },
  { x: 0, y: -(r + 26), anchor: "middle" },
  { x: r + 22, y: 5, anchor: "start" },
  { x: -(r + 22), y: 5, anchor: "end" },
];

// Place each label (in screen pixels at scale k) at the first of eight spots
// around its stop that clears every route and every label placed so far.
function placeLabels(nodes, links, k, root, isInterchange, frame) {
  const segments = [];
  links.forEach((link) => {
    const points = routePoints(link.source, link.target, link.offset, link.mode);
    for (let i = 0; i < points.length - 1; i++)
      segments.push([
        points[i][0] * k,
        points[i][1] * k,
        points[i + 1][0] * k,
        points[i + 1][1] * k,
      ]);
  });
  const boxes = nodes.map((node) => {
    const r = radiusOf(node, root, isInterchange) + 4;
    return [node.x * k - r, node.y * k - r, node.x * k + r, node.y * k + r];
  });
  const overlaps = (a, b) =>
    a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const crosses = (box) =>
    segments.filter(([x1, y1, x2, y2]) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
      for (let s = 0; s <= steps; s++) {
        const x = x1 + ((x2 - x1) * s) / steps;
        const y = y1 + ((y2 - y1) * s) / steps;
        if (x > box[0] - 4 && x < box[2] + 4 && y > box[1] - 4 && y < box[3] + 4)
          return true;
      }
      return false;
    }).length;
  // Place the busiest stops first: they have the fewest free spots.
  const order = [...nodes].sort(
    (a, b) => (b.id === root) - (a.id === root) || b.degree - a.degree,
  );
  order.forEach((node) => {
    const isRoot = node.id === root;
    const r = radiusOf(node, root, isInterchange);
    const width = node.id.length * (isRoot ? 10.4 : 7.9) + 6;
    const height = isRoot ? 21 : 17;
    let best = null;
    LABEL_SPOTS(r).forEach((spot, index) => {
      const left =
        node.x * k +
        spot.x -
        (spot.anchor === "middle" ? width / 2 : spot.anchor === "end" ? width : 0);
      const top = node.y * k + spot.y - height + 4;
      const box = [left, top, left + width, top + height];
      // Off-canvas spots lose: a clipped name reads as a different stop.
      const offCanvas =
        frame &&
        (box[0] + frame.x < 4 ||
          box[2] + frame.x > frame.width - 4 ||
          box[1] + frame.y < frame.top ||
          box[3] + frame.y > frame.height - 4);
      const score =
        crosses(box) * 3 +
        boxes.filter((other) => overlaps(box, other)).length * 4 +
        (offCanvas ? 2.5 : 0) +
        index * 0.01;
      if (!best || score < best.score) best = { ...spot, box, score };
    });
    node.label = best;
    boxes.push(best.box);
  });
}

export default function Chart({ data, root, selectedId, onSelectNode }) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 700 });
  const { width: WIDTH, height: HEIGHT } = dimensions;
  const zoomRef = useRef(null);
  const fitRef = useRef(null);
  const nodesRef = useRef([]);
  const selectRef = useRef(onSelectNode);
  const [scale, setScale] = useState(1);
  selectRef.current = onSelectNode;

  useEffect(() => {
    if (!window.ResizeObserver) return;
    const measure = () => {
      const element = containerRef.current;
      const width = Math.max(300, element.clientWidth);
      const height = Math.max(360, element.clientHeight);
      setDimensions((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(containerRef.current);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svg = select(svgRef.current);
    svg.selectAll("*").remove();
    const viewport = svg.append("g").attr("class", "graph-viewport");
    const nodes = data.nodes.map((node) => ({ ...node, degree: 0 }));
    const links = data.links.map((link) => ({ ...link }));
    nodesRef.current = nodes;
    const { lineColor, isInterchange, discoveredBy } = describeMap(data);
    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Shape the layout to the canvas: wide screens spread sideways,
    // narrow ones stack so labels stay readable.
    const narrow = WIDTH < 640;
    const aspect = WIDTH / HEIGHT;
    const simulation = forceSimulation(nodes)
      .force(
        "link",
        forceLink(links)
          .id((node) => node.id)
          .distance(narrow ? 105 : 150),
      )
      .force("charge", forceManyBody().strength(narrow ? -460 : -820))
      .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
      .force("collision", forceCollide().radius(narrow ? 46 : 60))
      .force("x", forceX(WIDTH / 2).strength(narrow ? 0.12 : 0.03 / aspect))
      .force("y", forceY(HEIGHT / 2).strength(narrow ? 0 : 0.03 * aspect))
      .stop();
    simulation.tick(240);
    nodes.forEach((node) => {
      node.x = snap(node.x);
      node.y = snap(node.y);
    });
    links.forEach((link) => {
      link.source.degree++;
      link.target.degree++;
    });
    straighten(nodes, links, root);

    // Parallel routes between the same two stops sit side by side.
    const pairs = new Map();
    links.forEach((link) => {
      const key = pairKey(link);
      pairs.set(key, [...(pairs.get(key) || []), link]);
    });
    pairs.forEach((group) =>
      group.forEach((link, index) => {
        link.offset = (index - (group.length - 1) / 2) * PARALLEL_GAP;
      }),
    );
    chooseRoutes(links, nodes);

    const lineOrder = new Map((data.lines || []).map((line, i) => [line.id, i]));
    const path = (item) => {
      const [start, bend, end] = routePoints(
        item.source,
        item.target,
        item.offset,
        item.mode,
      );
      return `M${start}L${bend}L${end}`;
    };
    const link = viewport
      .append("g")
      .attr("class", "links")
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("class", "route")
      .attr("stroke", (item) => lineColor(item.line))
      .style("--i", (item) => lineOrder.get(item.line) ?? 0);

    const node = viewport
      .append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("data-node", (item) => item.id)
      .attr("class", (item) =>
        [
          "map-node",
          item.id === root ? "root-node" : "",
          item.id !== root && isInterchange(item.id) ? "interchange-node" : "",
        ].join(" "),
      )
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-controls", "idea-details")
      .attr("aria-label", (item) => `Select ${item.id} on map`)
      .on("click", (event, item) => selectRef.current?.(item.id))
      .on("keydown", (event, item) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectRef.current?.(item.id);
        }
      });
    node
      .append("circle")
      .attr("class", "node-halo")
      .attr("r", (item) => (item.id === root ? 28 : 20));
    node
      .append("circle")
      .attr("class", "node-focus")
      .attr("r", (item) => (item.id === root ? 22 : 15));
    node
      .append("circle")
      .attr("class", "node-dot")
      .attr("r", (item) =>
        item.id === root ? 13 : isInterchange(item.id) ? 9 : 7,
      )
      .attr("fill", (item) => (item.id === root ? INK : "#ffffff"))
      .attr("stroke", (item) =>
        item.id === root
          ? "#ffffff"
          : isInterchange(item.id)
            ? INK
            : lineColor(discoveredBy.get(item.id)),
      );
    node
      .filter((item) => item.id === root)
      .append("circle")
      .attr("class", "root-ring")
      .attr("r", 18);
    const label = node
      .append("text")
      .attr("x", 0)
      .attr("y", (item) => (item.id === root ? 42 : 29))
      .attr("text-anchor", "middle")
      .text((item) => item.id);
    node.append("title").text((item) => `View connections for ${item.id}`);

    let k = 1;
    const positionLabels = () =>
      label
        .attr("x", (item) => (item.label ? item.label.x / k : 0))
        .attr("y", (item) =>
          item.label ? item.label.y / k : (item.id === root ? 42 : 29) / k,
        )
        .attr("text-anchor", (item) => item.label?.anchor || "middle");

    function ticked() {
      link.attr("d", path);
      node.attr("transform", (item) => `translate(${item.x},${item.y})`);
    }
    simulation.on("tick", ticked);
    ticked();
    if (!reducedMotion)
      link.each(function measure() {
        const length = this.getTotalLength?.();
        if (length) {
          this.style.setProperty("--len", `${Math.ceil(length)}`);
          this.classList.add("is-drawing");
        }
      });
    node.call(
      drag()
        .on("start", (event, item) => {
          item.fx = item.x;
          item.fy = item.y;
        })
        .on("drag", (event, item) => {
          item.x = item.fx = event.x;
          item.y = item.fy = event.y;
          ticked();
        })
        .on("end", (event, item) => {
          item.x = snap(event.x);
          item.y = snap(event.y);
          item.fx = null;
          item.fy = null;
          chooseRoutes(links, nodes);
          placeLabels(nodes, links, k, root, isInterchange);
          positionLabels();
          ticked();
        }),
    );

    const zoomBehavior = zoom()
      .extent([
        [0, 0],
        [WIDTH, HEIGHT],
      ])
      .scaleExtent([0.25, 3])
      .on("zoom", (event) => {
        k = event.transform.k;
        viewport.attr("transform", event.transform);
        label
          .style("font-size", (item) => `${(item.id === root ? 18 : 14) / k}px`)
          .style("stroke-width", `${6 / k}px`);
        positionLabels();
        setScale(k);
      });
    svg.call(zoomBehavior).on("dblclick.zoom", null);
    zoomRef.current = zoomBehavior;
    // Fit fills the canvas inside the legend and control insets.
    const insets = narrow
      ? { left: 16, right: 16, top: 64, bottom: 72 }
      : { left: 40, right: 40, top: 32, bottom: 80 };
    // Labels keep their pixel size at any zoom, so the fit measures the
    // stops scaled plus each label's half-width in screen pixels.
    const availW = WIDTH - insets.left - insets.right;
    const availH = HEIGHT - insets.top - insets.bottom;
    const extents = (f) => {
      const half = (item) => item.id.length * (item.id === root ? 5.2 : 4) + 14;
      return {
        left: Math.min(...nodes.map((item) => item.x * f - half(item))),
        right: Math.max(...nodes.map((item) => item.x * f + half(item))),
        top: Math.min(...nodes.map((item) => item.y * f - 30)),
        bottom: Math.max(...nodes.map((item) => item.y * f + 34)),
      };
    };
    const fitScale = () => {
      let low = 0.2;
      let high = 1.4;
      for (let i = 0; i < 24; i++) {
        const mid = (low + high) / 2;
        const box = extents(mid);
        if (box.right - box.left <= availW && box.bottom - box.top <= availH)
          low = mid;
        else high = mid;
      }
      // Below this scale labels collide; on small screens keep it and let people pan.
      const minimum = narrow ? 0.55 : 0.3;
      return { factor: Math.max(minimum, low), clamped: low < minimum };
    };
    const fitTransform = () => {
      const { factor, clamped } = fitScale();
      const box = extents(factor);
      const tx = insets.left + (availW - (box.right - box.left)) / 2 - box.left;
      // When the map is taller than the screen, anchor its top under the legend.
      const ty =
        clamped && box.bottom - box.top > availH
          ? insets.top - box.top
          : insets.top + (availH - (box.bottom - box.top)) / 2 - box.top;
      return zoomIdentity.translate(tx, ty).scale(factor);
    };
    fitRef.current = () => {
      if (nodes.length) svg.call(zoomBehavior.transform, fitTransform());
    };
    if (nodes.length) {
      const fit = fitTransform();
      placeLabels(nodes, links, fit.k, root, isInterchange, {
        x: fit.x,
        y: fit.y,
        width: WIDTH,
        height: HEIGHT,
        top: insets.top - 16,
      });
      fitRef.current();
    }
    return () => {
      simulation.stop();
      svg.on(".zoom", null);
      zoomRef.current = null;
      fitRef.current = null;
    };
  }, [data, root, WIDTH, HEIGHT]);

  useEffect(() => {
    const svg = select(svgRef.current);
    const linked = new Set([selectedId]);
    svg.selectAll(".links path").each((item) => {
      if (item.source.id === selectedId) linked.add(item.target.id);
      if (item.target.id === selectedId) linked.add(item.source.id);
    });
    svg.classed("has-selection", Boolean(selectedId));
    svg
      .selectAll(".map-node")
      .classed("is-selected", (item) => item.id === selectedId)
      .classed("is-linked", (item) => linked.has(item.id))
      .attr("aria-pressed", (item) =>
        item.id === selectedId ? "true" : "false",
      );
    svg
      .selectAll(".links path")
      .classed(
        "is-connected",
        (item) =>
          item.source.id === selectedId || item.target.id === selectedId,
      );

    // On wide screens the station card covers the right edge of the map:
    // slide the map so the selected stop and its neighbours stay in view.
    const wide = window.matchMedia?.("(min-width: 901px)").matches;
    if (!selectedId || !wide || !zoomRef.current) return;
    const transform = zoomTransform(svg.node());
    const group = nodesRef.current.filter((item) => linked.has(item.id));
    if (!group.length) return;
    const reach = (item) => item.id.length * 8 + 40;
    const right = Math.max(
      ...group.map((item) => transform.applyX(item.x) + reach(item)),
    );
    const left = Math.min(
      ...group.map((item) => transform.applyX(item.x) - reach(item)),
    );
    const limit = WIDTH - CARD_CLEARANCE;
    if (right <= limit) return;
    const shift = Math.max(limit - right, 24 - left);
    if (shift >= 0) return;
    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    (reducedMotion ? svg : svg.transition().duration(450)).call(
      zoomRef.current.translateBy,
      shift / transform.k,
      0,
    );
  }, [selectedId, data, WIDTH, HEIGHT]);

  const changeZoom = (factor) => {
    if (zoomRef.current)
      select(svgRef.current).call(zoomRef.current.scaleBy, factor);
  };
  return (
    <div ref={containerRef} className="chart-container">
      <svg
        ref={svgRef}
        className="graph"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-label={`Connection map for ${root}`}
        role="group"
      />
      <div className="map-controls" aria-label="Map navigation">
        <button
          className="control"
          aria-label="Zoom out"
          onClick={() => changeZoom(1 / 1.25)}
        >
          <Icon name="minus" size={18} />
        </button>
        <output aria-label="Map zoom">{Math.round(scale * 100)}%</output>
        <button
          className="control"
          aria-label="Zoom in"
          onClick={() => changeZoom(1.25)}
        >
          <Icon name="plus" size={18} />
        </button>
        <button
          className="control control-fit"
          aria-label="Fit map"
          onClick={() => fitRef.current?.()}
        >
          <Icon name="fit" size={16} /> Fit
        </button>
      </div>
    </div>
  );
}
