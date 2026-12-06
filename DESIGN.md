# Indie Stack — design contract

A reference tool, not a landing page. The reader is deciding whether they can ship
something they are about to put in a paid product. Every screen answers one of two
questions: **what is this**, and **can I sell it**.

## Direction

Editorial, not dashboard. The catalogue reads like a well-set index in a technical
book: monospaced labels, generous vertical rhythm, one accent per row. Colour is
information — it only ever encodes licence family. Nothing is coloured for decoration.

Anti-slop rules, in priority order:

1. No gradients except the two fixed page vignettes. No glow, no glass, no neon.
2. No shadows except the two overlays (modal, drawer) and the toast.
3. One radius family: 8 for controls, 14 for surfaces, 999 for pills. Never mix.
4. Type sizes come from the scale below. No 13px, no 15px, no 17px.
5. Weights: 400 body, 500 labels, 600 headings. Nothing above 600.
6. Motion is feedback, never decoration: 120–220ms, ease-out, no bounce.
7. Empty space is a feature. When in doubt, remove a border before adding one.

## Tokens

| Role | Dark | Light |
|---|---|---|
| page | `#07070a` | `#f6f6f3` |
| surface | `#0d0d12` | `#ffffff` |
| raised | `#14141b` | `#f1f1ed` |
| raised-2 | `#1a1a23` | `#e8e8e2` |
| line | `#23232e` | `#e3e3dc` |
| line-strong | `#35354a` | `#cbcbc2` |
| text | `#ededf2` | `#15151b` |
| dim | `#8f8fa3` | `#5f5f6b` |
| dim-2 | `#848498` | `#666672` |

Licence families (the only hues in the product):

| Group | Hue | Meaning |
|---|---|---|
| safe | green | permissive — ship it |
| notice | blue | Apache — ship it, keep NOTICE |
| copy | amber | copyleft — separate process |
| verify | violet | custom — read the grant |
| restrict | red | not open source — read before selling |

Selection states use the family hue at **9–11% fill and 28–38% ring**. Never a solid
fill: the selected row must stay quieter than the content it filters.

## Type

Scale: `12 / 14 / 16 / 20 / 24 / 30 / 36`. Mono for labels, counts, licences, dates, keys.
Sans for prose, names, headings. Measure capped at 62–68ch.

**36 is the page title, and only the page title.** It is the one display step:
tool page h1 and checker h1 use it at ≥900px and drop to 30 below. Nothing else
takes 36, and no heading takes a value between the steps — 27, 32 and 40 were
one-offs and are gone.

**Pinned faces, not a placeholder.** Sans is Inter — chosen for a dense reference
surface: tall x-height at 12–14px, tabular figures so counts and dates line up,
and a neutral voice that does not compete with the licence colours. Mono is
JetBrains Mono for the same reason. This is a decision; do not re-litigate it
in a restyle pass.

**No kicker above the h1.** A small mono eyebrow over a headline is the most
recognisable generated-page tell, and it usually repeats the nav tab or the
`<title>`. The h1 carries the question; the lede carries the explanation. Field
labels inside a block (`Commercial verdict`) are not kickers — they label data.

## Spacing

4-based: `4 8 12 16 20 24 32 40 60`. Section gap 24; group gap 18; row gap 8.
Cards pad 18/20. Page gutters 20 (16 under 640).

## Layout

- Catalogue: 218px rail + fluid grid, 32px gutter, max 1440.
- Catalogue has two readings of the same list: **Cards** (browsing, one tool at a
  time) and **Index** (one row per tool, for comparing licences and stars). The
  switch lives in the toolbar, persists in `localStorage`, and travels in the URL.
- Tool page: 1 column to 62ch, facts rail to the right at ≥900px, no card borders —
  the verdict panel is the only bordered block.
- Checker: single centred column, 640px, input first, result below. No sidebar.
- Long-form pages (about, method): one 68ch column, no rail, no cards. Prose is
  the interface; the only rules are the ones that separate sections.

## Components

- **Note (`.callout`, `.ck-note`)** — top and bottom hairline, no box, no side tab.
  Emphasis is weight and rules; colour stays reserved for licence family. A note
  that needs more alarm than that becomes a full-bordered block (`.ck-warn`), never
  a bar down one side.
- **Verdict block** — label in mono caps, one sentence of consequence, then
  `Can / Must / Cannot` in three columns. This is the product; give it the most space.
- **Row (filter)** — full-width, 8px inset, 1px ring only when selected.
- **Pill** — 999 radius, dot + licence string, mono 12.
- **Facts** — definition list, mono labels, 1px top rules, no boxes.
- **Segmented switch (`.seg`)** — two states, one control, 24px tall. Never a
  dropdown for a binary; never two separate buttons that both look pressable.
- **Index table (`.idx`)** — fixed layout so no long owner name can widen it. The
  tool name outranks its owner: the owner is the first column to drop as width
  falls, then freshness, then the verdict column on a phone. Stars and dates are
  mono, right-aligned, tabular. Header cells sort; `aria-sort` marks the active one.
- **Provenance note** — when the checker had to work for a licence (read the LICENSE
  text, or found none), it says so in one sentence above the actions. The verdict is
  never presented as more certain than the evidence behind it.
- **Command palette (`⌘K`)** — the same catalogue as a keyboard surface. One input,
  grouped results (Tools / Filters / Actions), arrow keys move, `↵` runs, `Esc`
  closes, focus returns to where it came from. An empty field offers verbs, not a
  wall of tools. Actions outrank incidental tool matches.

## Copy

Second person, present tense, concrete. Name the obligation, not the vibe.
"Keep the copyright notice with copies of the code", not "respect the licence".
Never say "legal advice". Say what the licence does and tell the reader to verify
the version they install.

## Accessibility

Contrast ≥ 4.5:1 for text, ≥ 3:1 for the rings and dots that carry meaning.
Focus ring 2px `--notice`, offset 2. Every interactive element reachable by Tab.
`aria-pressed` on toggles, `aria-expanded` on disclosures, `inert` behind overlays.

## Keyboard

`⌘K` / `Ctrl K` palette · `/` search · `s` stack · `g` cards ⇄ index · `t` theme ·
`Esc` close · `↑ ↓` move, `↵` run inside the palette. Every shortcut is optional:
the same action is reachable with the mouse, and no shortcut fires while you are
typing in a field.
Reduced-motion kills all transitions.
