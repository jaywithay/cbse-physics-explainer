# Design system: "Notebook"

The visual direction is **locked** to the Notebook aesthetic: a physics student's paper notebook, with a page, a taped-on strip, a sticky note and a highlighter.

This file records what was **rejected** as well as what was approved, so discarded directions are not revisited. Do not reintroduce anything in the Rejected list without the owner asking.

Tokens live in `src/styles/tokens.css`. If a value here and a token disagree, fix the token.

## Approved

| Element | Decision | Where it lives |
|---------|----------|----------------|
| Page | Warm parchment `#F5EEDC` with a **16px repeating grid** texture | `tokens.css`, `global.css` |
| Accent | Teal `#0F6B5C` | `tokens.css` |
| Headings | Space Grotesk | `tokens.css`, `main.jsx` (bundled font) |
| Handwritten annotations | Kalam | `tokens.css`, `main.jsx` |
| Washi tape | **One** strip, dusty rose, top-left, rotated -5° | `TopicLayout` |
| Sticky note | Yellow `#F4E36A`, sized to its content | `StickyNote` |
| Trajectory dot | Sits on the curve, **6px radius**, with a ring in the background colour | `DotLayer` (default `radius=6`, `ring=3`) |
| Active preset | Marked with a doodle star | `PresetButtons`, `DoodleStar` |
| Highlighter swipe | Sits behind the stats that matter for the current situation | `.highlighter` in `global.css`, used by `StatReadout` and `EquationDisplay` |

### Dynamic behaviour
The sticky note and the highlighter are driven by the **active preset state**. They are not fixed in place. For example, "Max height" highlights the max-height stat and its equation, "Max range" highlights range, "Flat shot" highlights time in the air. With no preset active the note shows a general hint and nothing is highlighted. Each topic defines this in its `presets.js`.

### How the rest follows from the Notebook idea
- Stats are plain text on the page (handwritten label, big number). No boxes.
- Controls are ink-line sliders with a teal thumb that echoes the dot on the curve.
- The simulation is drawn straight onto the grid paper: ink axes, handwritten tick labels with a paper-coloured halo, dotted ink path for the whole flight, solid teal for the part already travelled, small ink dots at equal time steps.
- A dashed fold line separates the playground from the explanation.
- Angle markers use a plain arc with no arrowheads. Velocity arrows are straight.

## Rejected (do not bring back)

- A **second tape strip**
- A **curved leader arrow**
- **Bordered stat cards**
- The previous **navy theme**

## Provisional values (not recovered when the project was rebuilt; confirm or replace)

- Dusty-rose tape colour: `#D9A3A3` (`--color-tape`), including its torn ends and faint stripes
- Ink / body text colour: `#2B2A26`, with soft and faint variants
- Grid line colour: teal at 8% opacity
- Highlighter colour: soft yellow, `rgba(244, 227, 106, 0.85)` (`--color-highlight`)
- Sticky note tilt (1.2°), shadow and the "stuck on" animation
- Body font: system sans-serif stack
- The primary button (Launch / Pause / Replay): teal, paper-coloured text, small bottom shadow
