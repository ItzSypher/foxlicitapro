---
name: FoxLicita Pro, página pública
description: Manhã clara e acolhedora. Creme quente, uma janela de app grande e legível por vez, pêssego como cor de fundo atrás das telas e laranja só na ação.
colors:
  fox-orange: "#f57e11"
  fox-orange-text: "#c85f00"
  peach: "#fde4c7"
  cream: "#fbf6ef"
  step: "#f3e8d8"
  step-light: "#f7efe3"
  surface: "#fffdfa"
  line: "#ecdfcc"
  line-strong: "#dcc9ae"
  ink: "#2b1c12"
  ink-soft: "#6b5848"
  ink-on-orange: "#1d0f04"
  ok: "#14602f"
  alert: "#9c2d17"
typography:
  display:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6.4vw, 5.25rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  heading:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 4.6vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  card-title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0em"
  lead:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  small:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  inner: "14px"
  window: "20px"
  card: "24px"
  panel: "40px"
  pill: "999px"
spacing:
  gutter: "20px"
  section: "150px"
  section-mobile: "96px"
components:
  button-primary:
    backgroundColor: "{colors.fox-orange}"
    textColor: "{colors.ink-on-orange}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "#ff8f2e"
  window:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.window}"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    rounded: "{rounded.inner}"
    height: "52px"
---

# FoxLicita Pro: public page

<!-- impeccable:design-map -->
Name: FoxLicita Pro, página pública
Colors: primary: fox-orange #f57e11; neutral: cream #fbf6ef; neutral: peach #fde4c7; neutral: ink #2b1c12; semantic: ok #14602f; semantic: alert #9c2d17
Fonts: IBM Plex Sans (display, heading, title, card-title, lead, body, small)
Spacing: gutter 20px, section 150px, section-mobile 96px
Radius: inner 14px, window 20px, card 24px, panel 40px, pill 999px
Elevation:
- Elevation: only the app windows float (one soft warm shadow). Everything else is separated by a step in tone, never a border plus shadow.
- Motion: the first screen is CSS only and starts as a 1.1 s load screen lifts (fox on a peach disc, cream sheet wipes up). Headline lines rise through masks (expo.out, 1 s); then the dashboard, its numbers, Radar rows (one by one) and the top row's selection. Below the fold, GSAP ScrollTrigger once per element: section headlines by line mask, groups enter staggered (y 48, opacity 0, expo.out), form fields one by one. The one authored scene is the pinned window in "A manhã": three steps on the left, one window on the right that swaps screen (Radar, cost slider, WhatsApp approval) as each step reaches the reading line; each screen switches on again every time it arrives (rows, meter fill, the Aprovar tap, the reply). On phones the window pins at the top and the steps scroll under it. Without JS the three screens simply stack and everything is visible.
- Reduced motion: with prefers-reduced-motion, the page is already finished, with no motion and no load screen; the window still swaps screens when a step is reached, instantly.
Map: components/landing/
Map: .impeccable/surfaces/app-page-tsx.md
Full: .impeccable/design-full.md (older dark world; superseded by this file)
