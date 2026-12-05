---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: ["src/Chart.jsx","src/App.css"]
---

# Surface brief: Related Map workspace (single-page app)

Scope: the whole app (src/App.jsx, src/Chart.jsx, src/App.css, src/index.css). Mode: Operate.
Audience: curious browsers, desktop and phone. Job: type an idea, understand the map in seconds, hop to the next idea.
Constraints: keep React/MUI/D3, Google "<term> vs" suggestions, 5-search bound, static GitHub Pages, keyboard list equivalent, tests for search, examples, retry, selection, navigation.
Memorable moment: the map reads as a transit diagram; every search is a coloured line, and the next idea is one "Explore" away.

## Direction contract

THESIS: Each search is a coloured route line; ideas are stations; an idea reached from more than one search is an interchange. Refuses the neutral sidebar-plus-dotted-canvas graph tool and its floating-bubble nodes.

OWN-WORLD: White ground, ink #111, five line colours (red #E4322B, blue #0098D4, green #00A651, amber #F7A800, purple #9B4F96). Archivo, heavy display, tabular figures. Square 2px ink-ruled controls, round letter line bullets, white station ticks with line-colour rings, black-ringed interchanges, octilinear (45/90 degree) thick route strokes.

STORY: Visitor learns what the map is from the empty-state legend (line = one "idea vs" search, stop = idea people compared it with, interchange = turned up twice), searches or taps an example, watches the lines fill in, clicks a stop, reads its connections, presses Explore to ride to a new map, and can step back along the journey.

FIRST VIEWPORT: 320px white rail left (wordmark with red line bar, one-sentence explanation, ruled search input + black Explore button, then line list or example lines, source note at foot). Main: header with current idea huge, red underline, counts and "from Google search suggestions"; route diagram fills the rest; zoom − + Fit cluster bottom right; station card top right on select. Primary action: Explore button in the rail.

FORM: transit diagram, position 1 on the ordered list (the pick card); seed:368012236f16928a. Signature interaction: lines highlight when a stop or line is selected; others fade.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
