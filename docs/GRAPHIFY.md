# Using Graphify with this repository

We index Present with [Graphify](https://app.graphify.com) so that teammates and AI coding agents share one map of the code: which modules exist, how they depend on each other, and what a change will affect.

## Set up (5 minutes)

1. Sign in at https://app.graphify.com with GitHub. The free plan indexes up to three repositories.
2. Add this repository. Graphify builds the knowledge graph and the generated wiki.
3. Turn on pull request reviews so each PR gets graph-aware review comments.
4. Support: https://discord.graphify.com

## Why the repo is laid out the way it is

The structure is deliberately easy to graph:

- **One responsibility per folder.** `engine/ingest` (reading files), `engine/patterns` (detectors), `engine` (analysis), `outreach` (letters), `state` (React hooks), `pages` and `components` (UI). The graph shows these as clean clusters.
- **One direction of dependency.** UI depends on `state`, which depends on `engine` and `outreach`. The engine never imports UI code. If the graph ever shows an arrow from `engine/` to `components/`, something is wrong.
- **Every file opens with a module comment** saying what it does and why, which feeds the generated wiki.
- **Plain named exports** (`analyzeSchool`, `detectPatterns`, `composeLetter`) so call relationships are explicit.
- **Same-shaped plug-ins.** Pattern detectors share one signature, and language templates share one shape, so they appear as sibling nodes around `patterns/index.js` and `templates/index.js`.

## How we use it day to day

- **Onboarding:** a new teammate (or agent) opens the wiki page for `engine/index.js` to see the whole pipeline before reading code.
- **Before changing shared code:** check what depends on it. For example, `engine/config.js` thresholds feed tiers, projection, and letters; `engine/calendar.js` feeds the detectors, the projection, and the register grid.
- **Pull requests:** read Graphify's review alongside the diff and watch for changes that cross cluster boundaries, like a UI component reaching into ingest internals.
- **AI agents:** point the coding agent at the graph so it asks "where is the crossing date computed?" and gets `projection.js` instead of grepping.

## Show the judges

1. Open the graph and point out the three clusters: engine, outreach, UI.
2. Click `analyzeSchool` to show the pipeline fan-out to ingest, metrics, tiers, projection, patterns, priority.
3. Click `patterns/index.js` to show the six detectors as siblings.
4. Open the wiki page Graphify generated for the engine.
5. Show one PR with a Graphify review comment.

## Screenshots

Add screenshots of your graph and wiki here after indexing (`docs/screenshots/graphify-graph.png`, `docs/screenshots/graphify-wiki.png`).
