import React, { useEffect, useRef, useState } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import Chart from "./Chart";
import Icon from "./Icons";
import suggestions from "./suggestions";
import { describeMap, LINE_COLORS, LINE_TEXT, INK } from "./transit";
import "./App.css";

const MAX_SEARCHES = 5;
const theme = createTheme({
  palette: { primary: { main: INK }, text: { primary: INK } },
  typography: { fontFamily: 'Archivo, "Helvetica Neue", Arial, sans-serif' },
  shape: { borderRadius: 0 },
});
const initialMap = {
  root: "",
  nodes: [],
  links: [],
  lines: [],
  loading: false,
  error: "",
  completed: 0,
  searching: "",
  searched: [],
};
const examples = ["Coffee", "React", "Running", "Jazz"];

function setIdeaInUrl(idea) {
  const url = new URL(window.location.href);
  if (idea) url.searchParams.set("idea", idea);
  else url.searchParams.delete("idea");
  window.history.replaceState(null, "", url);
}

function LineBullet({ label, color, size = "md" }) {
  return (
    <span
      className={`line-bullet bullet-${size}`}
      style={{
        "--line": color,
        "--line-text": LINE_TEXT[LINE_COLORS.indexOf(color)] || "#ffffff",
      }}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}

function MapKey({ compact = false }) {
  return (
    <ul className={`map-key ${compact ? "is-compact" : ""}`}>
      <li>
        <svg viewBox="0 0 44 20" aria-hidden="true">
          <path d="M2 10h40" stroke={LINE_COLORS[0]} />
        </svg>
        <span>
          <strong>A line is one search.</strong> We ask Google what people type
          after “coffee vs”, and every answer becomes a stop on the line.
        </span>
      </li>
      <li>
        <svg viewBox="0 0 44 20" aria-hidden="true">
          <path d="M2 10h40" stroke={LINE_COLORS[1]} />
          <circle cx="22" cy="10" r="6" className="key-stop" stroke={LINE_COLORS[1]} />
        </svg>
        <span>
          <strong>A stop is a related idea:</strong> something people compare
          with the idea at the start of its line.
        </span>
      </li>
      <li>
        <svg viewBox="0 0 44 20" aria-hidden="true">
          <path d="M2 7h40" stroke={LINE_COLORS[2]} />
          <path d="M2 14h40" stroke={LINE_COLORS[3]} />
          <circle cx="22" cy="10.5" r="7" className="key-interchange" />
        </svg>
        <span>
          <strong>An interchange</strong> turned up in more than one search: a
          strong connection.
        </span>
      </li>
      <li>
        <svg viewBox="0 0 44 20" aria-hidden="true">
          <path d="M2 10h40" stroke={LINE_COLORS[4]} />
          <circle cx="22" cy="10" r="7" className="key-stop" stroke={LINE_COLORS[4]} />
          <circle cx="22" cy="10" r="11" className="key-selected" />
        </svg>
        <span>
          <strong>Click any stop</strong> to see what it connects to, then{" "}
          <em>Explore this idea</em> to ride on to a new map.
        </span>
      </li>
    </ul>
  );
}

function ExampleMap() {
  const [red, blue, green] = LINE_COLORS;
  const stops = [
    { x: 300, y: 110, label: "espresso", color: red, dy: -18 },
    { x: 470, y: 190, label: "matcha", color: blue, dy: 30 },
    { x: 560, y: 110, label: "green tea", color: blue, dy: -18 },
    { x: 140, y: 270, label: "energy drinks", color: red, dy: 30 },
    { x: 330, y: 330, label: "yerba mate", color: green, dy: 30 },
  ];
  return (
    <figure className="example-map">
      <svg viewBox="0 0 640 380" role="img" aria-label="An example map for coffee">
        <g className="example-routes">
          <path d="M200 190 L280 190 L300 170 L300 110" stroke={red} />
          <path d="M200 190 L140 250 L140 270" stroke={red} />
          <path d="M200 190 L360 190" stroke={red} />
          <path d="M360 190 L470 190" stroke={blue} />
          <path d="M360 190 L440 110 L560 110" stroke={blue} />
          <path d="M360 195 L360 260 L330 290 L330 330" stroke={green} />
        </g>
        {stops.map((stop) => (
          <g key={stop.label} transform={`translate(${stop.x} ${stop.y})`}>
            <circle r="7" className="key-stop" stroke={stop.color} />
            <text y={stop.dy} textAnchor="middle">
              {stop.label}
            </text>
          </g>
        ))}
        <g transform="translate(360 190)">
          <circle r="10" className="key-interchange" />
          <text y="-22" textAnchor="middle">tea</text>
        </g>
        <g transform="translate(200 190)">
          <circle r="18" className="key-root-ring" />
          <circle r="13" className="key-root" />
          <text y="-32" textAnchor="middle" className="example-root">
            coffee
          </text>
        </g>
      </svg>
      <figcaption>Example: a map that starts at coffee</figcaption>
    </figure>
  );
}

function EmptyBoard({ onExample }) {
  return (
    <div className="empty-board">
      <ExampleMap />
      <div className="empty-copy">
        <h2>How to read the map</h2>
        <MapKey />
        <p className="empty-limit">
          Each map runs up to {MAX_SEARCHES} searches, so it stays readable.
          Start with{" "}
          <button className="inline-link" onClick={() => onExample("Coffee")}>
            coffee
          </button>{" "}
          or type your own idea.
        </p>
      </div>
    </div>
  );
}

function LoadingBoard({ map }) {
  const slots = Array.from({ length: MAX_SEARCHES }, (_, index) => ({
    term: map.searched[index] || (index === map.completed ? map.searching : ""),
    state:
      index < map.completed
        ? "done"
        : index === map.completed
          ? "current"
          : "next",
  }));
  return (
    <div className="loading-board" role="status">
      <h2>Drawing the {map.root} map</h2>
      <p>
        {map.searching
          ? `Search ${map.completed + 1} of up to ${MAX_SEARCHES}: “${map.searching} vs …”`
          : `Asking Google about “${map.root}”…`}
      </p>
      <ol className="loading-line" aria-hidden="true">
        {slots.map((slot, index) => (
          <li
            key={index}
            className={`is-${slot.state}`}
            style={{ "--line": LINE_COLORS[index], "--line-text": LINE_TEXT[index] }}
          >
            <span className="loading-stop">{index + 1}</span>
            <span className="loading-term">{slot.term || "…"}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const [suggestionError, setSuggestionError] = useState("");
  const [map, setMap] = useState(initialMap);
  const [selected, setSelected] = useState(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [journey, setJourney] = useState([]);
  const [needsIdea, setNeedsIdea] = useState(false);
  const debounce = useRef();
  const suggestionVersion = useRef(0);
  const mapVersion = useRef(0);
  const controllers = useRef(new Set());
  const activeSearch = useRef(null);
  const currentRoot = useRef("");
  const detailsHeading = useRef(null);
  const ideaButtons = useRef(new Map());

  useEffect(() => {
    if (selected)
      detailsHeading.current?.focus({
        preventScroll: window.matchMedia?.("(min-width: 901px)").matches,
      });
  }, [selected]);

  function selectIdea(id) {
    setKeyOpen(false);
    setSelected(id);
  }

  function closeDetails() {
    ideaButtons.current.get(selected)?.focus({ preventScroll: true });
    setSelected(null);
  }

  useEffect(() => {
    const idea = new URLSearchParams(window.location.search).get("idea");
    if (idea) explore(idea);
    // Run once on load: a shared link opens straight onto its map.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      activeSearch.current = null;
      mapVersion.current++;
      suggestionVersion.current++;
      clearTimeout(debounce.current);
      controllers.current.forEach((controller) => controller.abort());
    },
    [],
  );

  async function request(term) {
    const controller = new AbortController();
    controllers.current.add(controller);
    try {
      return await suggestions(term, { signal: controller.signal });
    } finally {
      controllers.current.delete(controller);
    }
  }

  function changeQuery(value) {
    setQuery(value);
    setNeedsIdea(false);
    setOptions([]);
    setSuggestionError("");
    const version = ++suggestionVersion.current;
    clearTimeout(debounce.current);
    if (!value.trim()) {
      mapVersion.current++;
      activeSearch.current = null;
      currentRoot.current = "";
      setIdeaInUrl("");
      setMap(initialMap);
      setSelected(null);
      setJourney([]);
      return;
    }
    debounce.current = setTimeout(async () => {
      try {
        const data = await request(value);
        if (version === suggestionVersion.current) setOptions(data[1]);
      } catch (error) {
        if (version === suggestionVersion.current)
          setSuggestionError(error.message);
      }
    }, 400);
  }

  async function explore(value, { journeyIndex } = {}) {
    const root = value.trim().toLowerCase();
    if (
      !root ||
      (activeSearch.current?.root === root && activeSearch.current?.loading)
    )
      return;
    const previous = currentRoot.current;
    if (journeyIndex !== undefined)
      setJourney((trail) => trail.slice(0, journeyIndex));
    else if (previous && previous !== root)
      setJourney((trail) =>
        [...trail.filter((item) => item !== previous && item !== root), previous].slice(-6),
      );
    const version = ++mapVersion.current;
    activeSearch.current = { root, loading: true };
    suggestionVersion.current++;
    clearTimeout(debounce.current);
    setQuery(root);
    setOptions([]);
    setSuggestionError("");
    setSelected(null);
    setKeyOpen(false);
    setMap({ ...initialMap, root, loading: true, searching: root });
    const nodes = new Map([[root, { id: root, group: 1 }]]);
    const queue = [root];
    const searched = [];
    const links = [];
    const lines = [];
    try {
      while (queue.length && searched.length < MAX_SEARCHES) {
        const term = queue.shift();
        setMap((current) => ({ ...current, searching: term }));
        const data = await request(`${term} vs `);
        if (version !== mapVersion.current) return;
        searched.push(term);
        const prefix = `${term} vs `;
        const related = [
          ...new Set(
            data[1]
              .map((text) => text.toLowerCase())
              .filter((text) => text.startsWith(prefix))
              .map((text) => text.slice(prefix.length).trim())
              .filter(
                (text) => text && text !== term && !text.includes(" vs "),
              ),
          ),
        ].slice(0, 5);
        related.forEach((id) => {
          if (!nodes.has(id)) {
            nodes.set(id, { id, group: nodes.get(term).group + 1 });
            queue.push(id);
          }
          links.push({ source: term, target: id, value: 1, line: term });
        });
        if (related.length) lines.push({ id: term, stops: related.length });
        setMap((current) => ({
          ...current,
          completed: searched.length,
          searched: [...searched],
          searching: queue[0] || "",
        }));
      }
      if (version !== mapVersion.current) return;
      activeSearch.current = null;
      currentRoot.current = root;
      setIdeaInUrl(root);
      setMap({
        ...initialMap,
        root,
        nodes: [...nodes.values()],
        links,
        lines,
        completed: searched.length,
        searched,
      });
    } catch (error) {
      if (version !== mapVersion.current) return;
      activeSearch.current = null;
      setMap((current) => ({
        ...current,
        loading: false,
        error: error.message,
      }));
    }
  }

  const transit = describeMap(map);
  const connections = selected
    ? [
        ...new Set(
          map.links.flatMap((link) =>
            link.source === selected
              ? [link.target]
              : link.target === selected
                ? [link.source]
                : [],
          ),
        ),
      ]
    : [];
  const hasMap = map.nodes.length > 0 && !map.loading;
  const error = map.error || suggestionError;
  const selectedLines = selected ? [...(transit.nodeLines.get(selected) || [])] : [];
  const foundOn = selected && transit.discoveredBy.get(selected);
  const ownLine = selected && map.lines.find((line) => line.id === selected);

  return (
    <ThemeProvider theme={theme}>
      <div className={`app ${hasMap ? "has-map" : ""}`}>
        <section className="rail rail-top" aria-label="Search">
          <a className="wordmark" href="./" aria-label="Related Map home">
            <span className="wordmark-bar" aria-hidden="true" />
            Related Map
          </a>
          <p className="rail-lede">
            Type an idea. We map what people compare it with on Google, then
            you follow the lines.
          </p>
          <form
            className="search"
            onSubmit={(event) => {
              event.preventDefault();
              if (!query.trim()) {
                setNeedsIdea(true);
                document.getElementById("idea-search")?.focus();
                return;
              }
              explore(query);
            }}
          >
            <label className="field-label" htmlFor="idea-search">
              Search ideas
            </label>
            <div className="search-row">
              <Autocomplete
                id="idea-search"
                freeSolo
                disableClearable
                options={options}
                inputValue={query}
                filterOptions={(items) => items}
                onInputChange={(event, value, reason) => {
                  if (reason === "input" || reason === "clear")
                    changeQuery(value);
                }}
                onChange={(event, value) => {
                  if (value) explore(value);
                }}
                slotProps={{ paper: { className: "search-menu" } }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="An idea, a tool, a food…"
                    size="small"
                    fullWidth
                    slotProps={{
                      ...params.slotProps,
                      htmlInput: {
                        ...params.slotProps.htmlInput,
                        type: "search",
                        maxLength: 150,
                      },
                    }}
                  />
                )}
              />
              <button
                className="btn-primary"
                type="submit"
                aria-label="Explore map"
                disabled={map.loading}
              >
                Explore
              </button>
            </div>
            {needsIdea && (
              <p className="field-hint" role="status">
                Type an idea first, or pick one below.
              </p>
            )}
          </form>
          {error && (
            <div className="error-notice" role="alert">
              <strong>We couldn’t reach Google’s suggestions.</strong>
              <p>{error}</p>
              <button
                className="text-button"
                onClick={() => explore(map.error ? map.root : query)}
              >
                <Icon name="retry" size={16} /> Retry search
              </button>
            </div>
          )}
          {!hasMap && !map.loading && (
            <div className="examples">
              <h2 className="rail-heading">Or start with</h2>
              <ul>
                {examples.map((example, index) => (
                  <li key={example}>
                    <button
                      className="line-row"
                      aria-label={`Try ${example}`}
                      onClick={() => {
                      setNeedsIdea(false);
                      explore(example);
                    }}
                    >
                      <span
                        className="stop-marker example-marker"
                        style={{ "--line": LINE_COLORS[index] }}
                        aria-hidden="true"
                      />
                      <span className="line-name">{example.toLowerCase()}</span>
                      <Icon name="arrow" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <main className="board">
          <header className="board-head">
            {hasMap && journey.length > 0 && (
              <nav className="journey" aria-label="Your journey">
                <span className="journey-label">Your journey</span>
                <ol>
                  {journey.map((stop, index) => (
                    <li key={stop}>
                      <button
                        className="journey-stop"
                        onClick={() => explore(stop, { journeyIndex: index })}
                        aria-label={`Back to the ${stop} map`}
                      >
                        {stop}
                      </button>
                      <Icon name="chevron" size={14} />
                    </li>
                  ))}
                  <li aria-current="page" className="journey-current">
                    {map.root}
                  </li>
                </ol>
              </nav>
            )}
            <div className="board-title-row">
              <h1 className={`board-title ${map.root ? "is-idea" : ""}`}>
                {map.root || "Where does an idea lead?"}
              </h1>
              {hasMap && (
                <div className="board-meta">
                  <p>
                    <strong>{map.nodes.length}</strong> ideas ·{" "}
                    <strong>{map.links.length}</strong> connections ·{" "}
                    <strong>{map.lines.length}</strong>{" "}
                    {map.lines.length === 1 ? "line" : "lines"}
                  </p>
                  <p className="board-source">
                    From Google search suggestions for “{map.root} vs …”
                  </p>
                </div>
              )}
            </div>
            {hasMap && (
              <div className="board-hint">
                <span>Click a stop to see its connections.</span>
                <button
                  className="text-button"
                  aria-expanded={keyOpen}
                  aria-controls="map-key-panel"
                  onClick={() => {
                    if (!keyOpen) setSelected(null);
                    setKeyOpen(!keyOpen);
                  }}
                >
                  <Icon name="help" size={16} />
                  {keyOpen ? "Hide the key" : "How to read the map"}
                </button>
              </div>
            )}
          </header>
          <p className="sr-only" role="status" aria-label="Map updates" aria-live="polite">
            {hasMap
              ? `${map.nodes.length} ideas and ${map.links.length} connection${map.links.length === 1 ? "" : "s"} ready. Select an idea to explore.`
              : ""}
          </p>
          <div className={`board-map ${selected ? "has-details" : ""}`}>
            {map.loading ? (
              <LoadingBoard map={map} />
            ) : hasMap ? (
              <>
                <Chart
                  data={map}
                  root={map.root}
                  selectedId={selected}
                  onSelectNode={selectIdea}
                />
                {keyOpen && (
                  <div className="key-panel" id="map-key-panel">
                    <MapKey compact />
                  </div>
                )}
                {map.links.length === 0 && (
                  <div className="no-results" role="status">
                    <strong>No lines leave {map.root} yet.</strong>
                    <span>
                      Google had no “{map.root} vs …” suggestions. Try a broader
                      idea or a different spelling.
                    </span>
                  </div>
                )}
              </>
            ) : map.error ? (
              <div className="error-board">
                <h2>The line is down for a moment.</h2>
                <p>
                  Google’s suggestion service didn’t answer for “{map.root}”. It
                  is usually back within seconds.
                </p>
                <button className="btn-primary" onClick={() => explore(map.root)}>
                  Try again
                </button>
              </div>
            ) : (
              <EmptyBoard onExample={explore} />
            )}
            {selected && hasMap && (
              <section
                id="idea-details"
                className="station-card"
                aria-label="Selected idea details"
              >
                <div className="station-head">
                  <span className="station-bullets">
                    {selectedLines.map((line) => (
                      <LineBullet
                        key={line}
                        label={transit.lineNumber(line)}
                        color={transit.lineColor(line)}
                        size="sm"
                      />
                    ))}
                  </span>
                  <button
                    className="control"
                    onClick={closeDetails}
                    aria-label="Close idea details"
                  >
                    <Icon name="close" size={17} />
                  </button>
                </div>
                <h2 ref={detailsHeading} tabIndex={-1}>
                  {selected}
                </h2>
                <p className="station-note">
                  {selected === map.root
                    ? `Your starting idea. Its line lists what people type after “${map.root} vs”.`
                    : `People search “${foundOn} vs ${selected}”.`}
                  {selected !== map.root && transit.isInterchange(selected)
                    ? ` Interchange: change here for lines ${selectedLines
                        .map((line) => transit.lineNumber(line))
                        .sort((a, b) => a - b)
                        .join(" and ")}.`
                    : ""}
                  {selected !== map.root && ownLine
                    ? ` Its own line shows what people compare it with next.`
                    : ""}
                </p>
                <h3 className="rail-heading">
                  Connected stops <span>{connections.length}</span>
                </h3>
                <ul className="station-links">
                  {connections.map((id) => (
                    <li key={id}>
                      <button onClick={() => selectIdea(id)}>
                        <span>{id}</span>
                        <Icon name="chevron" size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
                <button className="btn-primary btn-wide" onClick={() => explore(selected)}>
                  Explore this idea
                  <Icon name="arrow" size={18} />
                </button>
                <p className="station-after">Starts a new map from {selected}.</p>
              </section>
            )}
            {hasMap && (
              <div className="map-legend" aria-hidden="true">
                <span>
                  <i className="legend-root" /> Start
                </span>
                <span>
                  <i className="legend-stop" /> Stop
                </span>
                <span>
                  <i className="legend-interchange" /> Interchange
                </span>
              </div>
            )}
          </div>
        </main>

        {hasMap && (
          <section className="rail rail-lists" aria-label="Lines and stops">
            <h2 className="rail-heading">
              Lines on this map <span>{map.lines.length}</span>
            </h2>
            <ul className="line-list">
              {map.lines.map((line) => (
                <li key={line.id}>
                  <button
                    className={`line-row ${selected === line.id ? "is-selected" : ""}`}
                    onClick={() => selectIdea(line.id)}
                    aria-label={`Show the ${line.id} line`}
                  >
                    <LineBullet
                      label={transit.lineNumber(line.id)}
                      color={transit.lineColor(line.id)}
                    />
                    <span className="line-name">{line.id} line</span>
                    <span className="line-count">
                      {line.stops} {line.stops === 1 ? "stop" : "stops"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <h2 className="rail-heading">
              All stops <span>{map.nodes.length}</span>
            </h2>
            <ul className="stop-list">
              {map.nodes.map((node) => {
                const interchange = node.id !== map.root && transit.isInterchange(node.id);
                return (
                  <li key={node.id}>
                    <button
                      ref={(element) => {
                        if (element) ideaButtons.current.set(node.id, element);
                        else ideaButtons.current.delete(node.id);
                      }}
                      aria-controls="idea-details"
                      className={`stop-row ${selected === node.id ? "is-selected" : ""}`}
                      aria-label={`View connections for ${node.id}`}
                      aria-pressed={selected === node.id}
                      onClick={() => selectIdea(node.id)}
                    >
                      <span
                        className={`stop-marker ${node.id === map.root ? "is-root" : interchange ? "is-interchange" : ""}`}
                        style={{ "--line": transit.lineColor(transit.discoveredBy.get(node.id)) }}
                      />
                      <span className="stop-name">{node.id}</span>
                      {node.id === map.root && <small>start</small>}
                      {interchange && <small>interchange</small>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <footer className="rail rail-foot">
          <p>
            Connections come from Google’s autocomplete for “idea vs …”. They
            show what people compare, not facts about the ideas.
          </p>
        </footer>
      </div>
    </ThemeProvider>
  );
}
