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

<!-- impeccable:design-map -->
Name: FoxLicita Pro, página pública
Colors: primary: fox-orange #f57e11; neutral: night #0a0705; semantic: ok #6be39b; neutral: ink #f7f1ea; semantic: alert #ff9d8a
Fonts: IBM Plex Sans (display, heading, title, card-title, lead, body, small, micro)
Spacing: gutter 20px, card 28px, section 136px, section-mobile 88px
Radius: chip 8px, inner 12px, control 14px, card 20px, card-large 24px, frame 32px, pill 999px
Elevation:
- Elevation: a 1px line border plus the light from below.
- Motion: visible, authored, and never gating content. Load screen (fox + beam igniting, 1.1 s, CSS only, pointer-events none, self-dismissing). First viewport is CSS-driven and starts as the load screen lifts: headline lines rise through masks, then support, field, dashboard, fragments, Radar rows, bars and counters in sequence (ends ~2.5 s). Below the fold, GSAP ScrollTrigger once per element: section headlines rise by line mask (expo.out, 1 s), groups (bento, plans, FAQ, footer, steps) enter staggered with y 56 / scale .97 / opacity 0, system fragments "switch on" (counters, bars growing, rows appearing one by one, meter filling); steps light in order with the progress line; dashboard straightens and fragments drift on scroll only at 1181px and up. Easing expo.out, no bounce. FAQ opens with a grid-rows transition. Without JS everything is already visible.
- Reduced motion: with prefers-reduced-motion, the page is already finished, with no motion and no load screen.
Map: components/landing/
Map: .impeccable/surfaces/app-page-tsx.md
Full: .impeccable/design-full.md (read a section when you need its detail)
