---
name: Related Map
description: An idea explorer drawn as a transit diagram; every search is a coloured line, every idea a stop.
colors:
  ink: "#111111"
  paper: "#ffffff"
  ink-hover: "#2e2e2e"
  graphite: "#3d3d3d"
  muted: "#595959"
  rule: "#e3e3e0"
  soft: "#f3f3f0"
  error: "#b3201a"
  error-tint: "#fdf0ef"
  line-red: "#d6261f"
  line-blue: "#0098d4"
  line-green: "#00a651"
  line-amber: "#f7a800"
  line-purple: "#9b4f96"
  selection: "#ffe08a"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(44px, 6.4vw, 96px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  display-sm:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(36px, 4.2vw, 60px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline-sm:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    letterSpacing: "-0.02em"
  wordmark:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"tnum\" 1"
  label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 800
    lineHeight: 1.5
    letterSpacing: "0.06em"
  caption:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
  map-label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 650
  map-label-start:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 800
rounded:
  none: "0px"
  track: "4px"
  pill: "5px"
  round: "50%"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "28px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  map-control:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    size: "44px"
  map-control-hover:
    backgroundColor: "{colors.soft}"
  search-input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "48px"
  line-bullet:
    backgroundColor: "{colors.line-red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.round}"
    size: "30px"
  line-bullet-ink-numeral:
    backgroundColor: "{colors.line-blue}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "30px"
  line-bullet-sm:
    rounded: "{rounded.round}"
    size: "24px"
  error-notice:
    backgroundColor: "{colors.error-tint}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.none}"
    padding: "14px 16px"
  field-hint:
    textColor: "{colors.error}"
  station-card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "18px 20px 20px"
    width: "320px"
---

# Design System: Related Map

## Overview

**Creative North Star: "Lines of Thought"**

Related Map is drawn as a metro diagram. Each search ("idea vs …") is a numbered, coloured route line; every idea it turns up is a stop; an idea reached by two or more searches is an interchange. The whole interface borrows the grammar of transit signage: a white ground, near-black ink, five saturated line colours, thick octilinear strokes, round numbered line bullets, and square, ink-ruled controls. Colour is reserved for routes; everything else is ink on paper.

Density is that of a station map: a fixed left rail (wordmark, one-sentence explanation, search, line list, stop list, source note) and a board whose header carries the current idea set very large with a red underline, then the diagram filling the remaining space. The visual tone is plain, confident and legible rather than decorative. The world explicitly refuses the neutral sidebar-plus-dotted-canvas graph tool and its floating-bubble nodes.

Motion is functional: routes draw in one after another along their own length, selection fades unrelated lines, cards rise 6px into place. All of it is removed under reduced motion.

**Key Characteristics:**
- White ground, ink #111, five line colours used only for routes and their bullets and stops.
- Archivo variable, heavy (800) display with tight negative tracking, tabular figures everywhere.
- Octilinear (0/45/90 degree) thick route strokes with round caps; parallel lines sit side by side.
- Square, 2px ink-ruled controls and panels; circles only for bullets and stations.
- Selection highlights connected lines and dims the rest.

## Colors

A transit palette: ink on paper for all chrome, with five saturated line colours that belong to the routes alone.

### Primary
- **Line Red** (#d6261f): line 1, and the brand line. Darkened from a brighter signal red so white numerals on its bullet reach 4.5:1. Also the wordmark bar, the underline under the current idea, the hover underline on text links, and the text caret.

### Secondary
- **Line Blue** (#0098d4): line 2; doubles as the focus colour (3px focus outline, focus ring on the search field and on map stations).
- **Line Green** (#00a651): line 3.
- **Line Amber** (#f7a800): line 4.
- **Line Purple** (#9b4f96): line 5. Lines beyond five cycle back to red.

### Neutral
- **Ink** (#111111): text, 2px control borders, primary button fill, interchange rings, the start-station disc.
- **Paper** (#ffffff): the ground, panel fills, station fills, the halo stroke behind map labels.
- **Ink Hover** (#2e2e2e): primary button fill on hover; one step lighter than ink.
- **Graphite** (#3d3d3d): secondary body copy inside panels (station card note, error notice body), between ink and muted.
- **Muted Graphite** (#595959): secondary text (counts, source notes, hints, captions).
- **Hairline** (#e3e3e0): 1px dividers between rail, board and list rows; unfinished loading track.
- **Platform Grey** (#f3f3f0): hover and selected fill for rows and map controls.
- **Highlighter** (#ffe08a): text selection only.

### State
- **Signal Red Text** (#b3201a): error text (the hint under the search field); a darker red so 14px text reads at 6.7:1.
- **Error Tint** (#fdf0ef): fill of the error notice, framed by a 2px Line Red border.

### Named Rules
**The Lines Own the Colour Rule.** Line colours mark routes, line bullets, station rings and loaded progress. Chrome (buttons, borders, panels, headings) stays ink and paper. Red is the single exception, as the brand line in the wordmark and the current-idea underline.

**The Search-Order Rule.** Line colour and number are assigned by search order (1 red, 2 blue, 3 green, 4 amber, 5 purple), so a number and colour always identify the same line across rail, diagram, card and loading line. Bullet numerals hold 4.5:1: white on red and purple, ink on blue, green and amber.

## Typography

**Display Font:** Archivo (self-hosted variable 100-900, with Helvetica Neue, Arial)
**Body Font:** Archivo
**Label/Mono Font:** Archivo, with tabular figures (`tnum`) set on the root

**Character:** One grotesque across the whole system, carried by weight rather than by a second face: 800 for names and headings, 600-700 for interactive text, 400 for prose. Tight negative tracking on large sizes gives the signage density.

### Hierarchy
- **Display** (800, clamp(44px, 6.4vw, 96px), line-height 1, -0.035em): the current idea in the board header, underlined in Line Red (0.09em thick, 0.16em offset, no skip-ink). Drops to 40px on phones with a map.
- **Display small** (800, clamp(36px, 4.2vw, 60px), 1, -0.035em): board titles that are not an idea (empty, loading and error states).
- **Headline** (800, 30px, 1.1, -0.025em): station card name, loading and error headings.
- **Headline small** (800, 24px, -0.02em): the empty-state heading.
- **Wordmark** (800, 24px, -0.03em): the wordmark beside its red bar; 20px on phones with a map.
- **Title** (700, 16px): line names in the rail.
- **Body** (400, 15px, 1.5): rail lede (max 32ch), key text (max 52ch), card notes (14px). Secondary text 13-14px in Muted Graphite.
- **Caption** (400, 12px): role notes in stop rows; the legend on narrow screens.
- **Label** (800, 13px, 0.06em, uppercase): list section headings with a right-aligned count, ruled underneath in 2px ink ("Lines on this map 5", "Connected stops 5"). They head lists; they never sit above a title.
- **Map label** (650, 14px; start stop 800, 18px): station names in the SVG, held at that pixel size at any zoom, with a 6px white paint-order stroke as a halo so they read over routes. The static example diagram is drawn larger (650 at 18px, its start 800 at 23px).
- **Bullet numerals** (800): 14px in 30px bullets, 12px in 24px bullets, 11px in the 24px loading stops.

### Named Rules
**The One Face Rule.** Archivo is the only typeface. Hierarchy comes from weight and size, never from a second family.

**The Tabular Rule.** Figures are tabular everywhere so counts and zoom percentages do not jitter.

## Layout

Two-column shell at full viewport height: a 340px white rail (28px side padding; 300px and 22px below 1100px) and a board separated by a 1px hairline. The rail stacks a top block (wordmark, lede, search), a scrolling list area with soft scroll-shadow edges, and a foot carrying the source note above a hairline. The board stacks a header (padding 28px 40px 18px: journey breadcrumb, giant idea title beside the counts and source line, hint row) over the map, which fills the rest.

Overlays inside the map are pinned to corners: station card top right (20px inset, 320px wide), key panel top left, legend bottom left, zoom control cluster (−, percentage, +, Fit) bottom right. The empty state is a two-column grid (example diagram 1.15fr, key 1fr, 48px gap, max 1280px).

At 900px and below the shell becomes one column: rail on top with hairline separators, the map at min(72svh, 620px) (min 420px), legend moved to the top left, and station card and key panel drop out of the overlay into the flow below the map. With a map loaded the lede and field label hide to keep the diagram high on the page. Examples go to two columns.

Spacing works in a loose 4px rhythm: 8 / 12 / 20 / 28 / 40 for gaps and padding, with rows at 38-48px minimum height and touch targets at 44px.

## Elevation & Depth

Flat by default. Depth comes from 2px ink borders and hairline rules, not from layering. The only shadows are soft and ambient, reserved for things that float over the map or the field: the station card, the key panel and the autocomplete menu. A 2px ink ring around a white gap gives the start station its depth. The rail's list area carries a scroll-edge shade that appears only where more stops are hidden; it signals overflow, not height.

### Shadow Vocabulary
- **Floating card** (`box-shadow: 0 12px 32px rgb(0 0 0 / 0.1)`): station card; the key panel uses `0 10px 28px rgb(0 0 0 / 0.1)`.
- **Menu** (`box-shadow: 0 10px 28px rgb(0 0 0 / 0.12)`): autocomplete list under the search field.
- **Focus glow** (`box-shadow: 0 0 0 3px #0098d455`): focused search field.
- **Scroll edge** (`radial-gradient(farthest-side at 50% 0, rgb(0 0 0 / 0.14), transparent)`, 14px tall, top and bottom): the rail list's overflow cue, masked by white `local` gradients so it shows only when content is scrolled past.

### Named Rules
**The Floats-Only Rule.** Only panels that sit over the map or field carry a shadow, and it is soft and diffuse. Everything in the rail and header is flat; the scroll-edge shade is an overflow cue, not elevation.

## Shapes

Two shapes only: the square and the circle. Controls, inputs, buttons, panels and the journey chips have no radius and a 2px ink border (or 1px hairline for quiet chips). Circles are reserved for the transit vocabulary: line bullets (30px, 24px small), stations (white fill, 3.5px line-colour ring, 7px radius; interchanges 9px with an ink ring; the start a 13px ink disc in a white gap and 18px ink ring), and legend and list markers that mirror them. Routes are 7px strokes (8px in the example diagram) with round caps and joins, drawn octilinear: each route between two stops has one bend, taking its 45-degree run either first or last, and parallel lines between the same stops are offset 7px. The wordmark bar (30 × 9px, 5px radius) and the loading track (7px tall, 4px radius) are the only rounded rectangles; both are route segments, their radius half their height to match the round caps.

**The Octilinear Rule.** Routes bend only at 45 or 90 degrees. No curves, no free diagonals.

## Components

### Buttons
Blunt and signage-like.
- **Shape:** square (0 radius), 2px ink border.
- **Primary:** ink fill, white 15px/700 text, 48px tall, 20px side padding, trailing arrow icon. Full-width variant spreads label and arrow apart.
- **Hover / Focus:** fill lifts to #2e2e2e and the arrow slides 3px right; presses 1px down; focus is a 3px Line Blue outline at 2px offset.
- **Text button / inline link:** no box, 14px/700, 2px underline at 4px offset; the underline turns Line Red on hover.

### Inputs / Fields
- **Style:** MUI Autocomplete with a 48px, square, 2px ink outline on paper; 16px text; placeholder #6b6b6b.
- **Focus:** border stays ink, a 3px translucent Line Blue glow appears.
- **Menu:** 2px ink border, menu shadow, 15px options at 40px, focused option on Platform Grey.
- **Error:** hint text below in Signal Red Text, 14px/600.

### Error Notice
- Square panel, 2px Line Red border on Error Tint, 14px/16px padding; a bold line then Graphite body text and a retry action.

### Line Row and Stop Row (rail lists)
- **Line row:** bullet, line name (16px/700), stop count (13px muted), chevron; 46px tall, hairline below. Hover or selected underlines the name 2px and nudges the chevron.
- **Stop row:** station marker mirroring the map (ring, ink-ring interchange, ink-disc start), name, role note; 38px; hover and selected fill Platform Grey, selected goes bold.

### Navigation
- **Journey breadcrumb:** "Your journey" followed by previous ideas as 1px-hairline square chips (ink border on hover) and the current idea as an ink chip with white bold text.

### Map Controls
- One joined cluster: 2px ink outer border, 44px square cells divided by 2px ink rules, a percentage readout between − and +, then Fit. Hover fills Platform Grey.

### Line Bullet
- Round, filled with the line colour, numbered 1-5 in search order: 30px with a 14px numeral, 24px with 12px in cards. Numerals are white on red and purple, ink on blue, green and amber.

### Station Card (signature)
- Square panel, 2px ink border, floating card shadow, rises in on open. Head row of small line bullets for every line through the stop plus a close control; 30px/800 station name; a one-paragraph plain note; a "Connected stops" ruled label list with chevrons; full-width primary "Explore this idea" with a muted line beneath it.

### Route Diagram (signature)
- D3 SVG. Routes draw in by line order (1s each, 140ms stagger); stations snap to a 30px grid and trunks straighten. Each route chooses whether its 45-degree run comes first or last so it never passes through a stop it does not serve and avoids leaving a stop in a direction another route already uses.
- Labels sit at the first clear spot of eight around the station (below, above, right, left, then the four diagonals), with four farther fallbacks; a spot loses if it crosses a route, overlaps a station or label, or falls off the canvas. Busiest stops are placed first.
- Fit measures labels as well as stations, so names are not clipped at the edges. Selecting a stop pans the map, if needed, so the stop and its neighbours clear the station card.
- Selecting a stop or line dims unconnected routes to 16% and unlinked stops to 38%. The selected station gets a 2.5px ink focus ring; keyboard focus a 3px Line Blue ring.

### Loading Line
- Searches shown as a five-stop line of numbered 24px stops: finished stops fill with their line colour (numeral coloured as on the bullet) and the 7px track behind them colours in; the current stop has an ink ring and a pulsing ink halo; upcoming stops are hairline rings with lighter, regular-weight terms.

## Do's and Don'ts

### Do:
- **Do** colour only routes, bullets, stations and loading progress with the line palette; keep chrome ink (#111111) on paper (#ffffff).
- **Do** assign line colour and number in search order and repeat that pairing everywhere the line appears; set bullet numerals white on red and purple, ink on blue, green and amber.
- **Do** draw every route octilinear (45/90 degree) at 7px with round caps, offsetting parallel lines 7px.
- **Do** use square, 2px ink-bordered controls and panels; keep circles for bullets and stations.
- **Do** set all type in Archivo with tabular figures; headings 800 with negative tracking.
- **Do** keep focus visible as a 3px Line Blue outline at 2px offset, and remove all animation under reduced motion.
- **Do** say plainly, near the map, that connections come from Google search suggestions.

### Don't:
- **Don't** use rounded rectangles for buttons, inputs, cards or chips; the only rounded bars are route segments.
- **Don't** draw curved or free-angle connections, or floating bubble nodes on a dotted canvas.
- **Don't** introduce a second typeface or a display face outside Archivo.
- **Don't** put line colours on buttons, borders or headings.
- **Don't** add shadows to rail or header elements; only floating panels and the search menu lift.
- **Don't** place small uppercase labels above titles; the uppercase label style is only for list headings with a count and a rule beneath.
