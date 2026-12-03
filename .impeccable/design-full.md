---
name: FoxLicita Pro, página pública
description: Noite quente com cartões acesos por baixo em laranja, um facho de luz sobre o topo e o próprio sistema mostrado trabalhando.
colors:
  fox-orange: "#f57e11"
  fox-orange-light: "#ffa04a"
  fox-orange-ground: "#2c1806"
  fox-orange-edge: "#6e3c10"
  night: "#0a0705"
  surface: "#130c08"
  surface-deep: "#100a07"
  line: "#2a1d15"
  line-strong: "#3d2a1e"
  ink: "#f7f1ea"
  ink-soft: "#b9ab9e"
  ink-faint: "#8f8173"
  ink-on-orange: "#140800"
  ok: "#6be39b"
  alert: "#ff9d8a"
typography:
  display:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(2.35rem, 6.2vw, 5.25rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  heading:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.4vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.6vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  card-title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  small:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  micro:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  chip: "8px"
  inner: "12px"
  control: "14px"
  card: "20px"
  card-large: "24px"
  frame: "32px"
  pill: "999px"
spacing:
  gutter: "20px"
  card: "28px"
  section: "136px"
  section-mobile: "88px"
components:
  button-primary:
    backgroundColor: "{colors.fox-orange}"
    textColor: "{colors.ink-on-orange}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.fox-orange-light}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "28px"
  card-lit:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  input:
    backgroundColor: "{colors.surface-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "48px"
---

# FoxLicita Pro: public page

- **Code:** `components/landing/` (global CSS with the `lp-` prefix: CSS Modules don't work in this project).
- **Direction contract:** `.impeccable/surfaces/app-page-tsx.md`.

## Overview

It is the night shift, the screen glowing in a dark office.

- **The ground** is a warm night (`night`), not pure black.
- **Light comes from the system:**
  - the cards are lit from below in orange;
  - a vertical beam of light falls over the headline;
  - the system panel appears under that beam, surrounded by loose pieces of it: the WhatsApp message, the Vale stamp, the deadline.

The references are Agex (beam and panel in the hero), Nexora (loose cards around the panel, numbers bar) and Velocity (cards lit from below, middle plan glowing, FAQ, closing panel and footer card).

## Colors

- **Orange `fox-orange`.** It has four jobs only:
  - the second line of each title;
  - the primary action;
  - the light behind the cards;
  - one highlighted item per group: the hot row on the Radar, the active step and the middle plan.
- **Orange items have dark text** (`ink-on-orange`). Never white on orange.
- **Neutrals are all warm** (brown-tinted). `ink-soft` keeps 4.5:1 on `surface`.
- **Green `ok` and red `alert`** appear only inside the system fragments, with the same meaning as in the app: worth it / deadline.
- **Glow is light with a source.** It comes from below the card (`lp-luzBaixo`), from above the closing panel (`lp-luzCima`) or from the beam. There is no glow around a button just to decorate it.

## Typography

- **Typeface:** IBM Plex Sans, no italics.
- **Titles:** weight 500, two lines. The first is in `ink`, the second in `fox-orange`.
- **Body:** 15–17px in `ink-soft`. Small text is 13px. `micro` (11px) only inside the fragments.
- **Text width:** no wider than 60ch.

## Layout

- **Width:** 1160px maximum, 20px gutter.
- **Hero:** a 32px frame with the beam. Headline, sentence and a WhatsApp field with a button, all inside the first screen. The system panel sits below, with the numbers bar overlapping its bottom edge.
- **Sections in order, never repeating a layout next to each other:**
  1. versus;
  2. 6-column bento;
  3. four steps on a line that lights up;
  4. alternating rows;
  5. three plans;
  6. FAQ in a single column;
  7. closing panel with the form;
  8. footer card.
- **Breakpoints:**
  - 1180: the loose cards sit in a grid below the panel;
  - 900: one column and the nav links leave;
  - 560: the hero form wraps and the numbers go 2×2.

## Elevation & Depth

- **Elevation:** a 1px `line` border plus the light from below. Only the loose cards in the hero have a drop shadow, to separate them from the panel.
- **Motion:**
  - On screens wider than 1180px, the panel tilts (rotateX 18°, scale .94) and straightens with scroll, and the loose cards rise at different depths.
  - On phones there is no 3D.
  - The steps light up in order along the line.
  - Sections enter once (y 24, opacity .45 → 1).
  - The headline rises line by line on load. The sentence and form appear immediately.
- **Reduced motion:** with `prefers-reduced-motion`, the page is already finished, with no motion.

## Shapes

| Element | Radius |
|---|---|
| Buttons and tags | pill |
| Chips | 8px |
| Inner blocks in fragments | 12px |
| Fields | 14px |
| Cards | 20px |
| Large cards | 24px |
| Hero frame | 32px |

## Components

- **Buttons:** 48px pills. The primary is solid orange; the secondary is dark with a border.
- **Lit card:** a `surface` card with the orange glow coming from the bottom edge, and the light follows the pointer (`--lx`/`--ly`).
- **Plans:** three cards, the middle one raised and lit. No amount until the price is decided ("Por usuário").
- **FAQ:** one item open at a time; the open item gets the light.
- **Form:**
  - dark fields with an orange border on focus;
  - errors in `alert` below the field;
  - the states shown as checkbox tags;
  - success opens WhatsApp.
- **System fragments** (`telas.tsx`): sample data. The panel carries the note "Exemplo com dados fictícios".

## Do's and Don'ts

**Do:**
- Prove each claim with the system's own screen.
- Keep one orange highlight per group.
- Make every light come from a source.

**Don't:**
- Put a label or eyebrow above titles.
- Use italic or gradient text.
- Use stock photos, testimonials, logos or invented numbers.
- Mention a price before it is decided.
- Use decorative glass or a coloured bar on the side of a card.
- Hide anything in the first screen behind an animation.
