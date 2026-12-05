# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Curious browsers: members of the general public exploring a topic for fun and discovery. They arrive with a word in mind (a tool, a food, a hobby, anything), or none at all, and want to wander. No account, no task deadline; success is "huh, I didn't know those were connected" within a few seconds.

## Product Purpose

Related Map is an idea explorer. You type an idea and it draws a map of the ideas people connect with it, then lets you hop from any of those ideas to a fresh map. It exists to make following your curiosity visual and effortless. Success: a first-time visitor understands what the map shows and how to keep exploring without reading help text.

## Positioning

The connections come from what real people actually search: Google's autocomplete for "your idea vs …". The map is a picture of collective curiosity, not an editor's taxonomy or an AI's guess. That mechanism should be stated plainly; it is what makes the results trustworthy and surprising.

## Operating Context

Single-page app, opened in a browser on desktop or phone, usually from a shared link or a portfolio. One session = a few hops from idea to idea.

## Capabilities and Constraints

- Search an idea (free text, with live autocomplete) or pick an example topic.
- Each map: breadth-first expansion, up to 5 searches, up to 5 related ideas per term, from `"<term> vs "` Google suggestions.
- Map supports pan, zoom, fit, dragging nodes, selecting a node to see its connections, and "Explore this idea" to re-root.
- Keyboard-accessible text list of all ideas mirrors the graph.
- Errors (service unavailable, timeout after 10s) show a retry; empty results suggest a broader term.
- Static hosting on GitHub Pages under `/related-map/`; no backend, no API key, no accounts, no saving or export.
- Stack: React 19, MUI 9, D3 7, Vite 8, Vitest. Keep it.
- The Google endpoint is unofficial; results can change or fail.

## Brand Commitments

Name: Related Map. Voice: curious, plain, a little playful; never vague or grandiose.

## Evidence on Hand

No testimonials, usage numbers, or press. Do not invent any.

## Product Principles

1. Explain by showing: the map itself is the explanation; copy names the mechanism in one plain sentence.
2. One hop away: the next idea to explore is always one click or keypress away.
3. Honest source: always say connections come from Google search suggestions.
4. Nothing to learn: interactions (select, explore, pan, zoom) are discoverable in context, not hidden in help.

## Accessibility & Inclusion

Keyboard operable graph and list equivalent; visible focus; reduced-motion respected; no horizontal scroll on narrow screens.
