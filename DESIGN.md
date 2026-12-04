---
name: FoxLicita Pro, página pública
description: Dois temas com os mesmos tokens. Noite quente (padrão): preto, uma janela de app grande por vez, luz laranja nas bordas do palco. Creme (opção na nav): manhã clara e acolhedora. Laranja só na ação nos dois.
colors:
  night: "#0b0907"
  night-surface: "#120f0b"
  night-ink: "#f7ede2"
  night-ink-soft: "#a99b8c"
  night-peach: "#2a190a"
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
- Elevation: only the app windows float (a deep soft shadow in the dark theme, a warm one in cream). Everything else is separated by a step in tone, never a border plus shadow.
- Themes: both themes use the same tokens (--lp-fundo, --lp-superficie, --lp-tinta, --lp-pessego...). Dark is the default; a discreet sun/moon button in the nav switches to cream. The choice is saved in localStorage (inside try/catch); prefers-color-scheme decides only on the first visit. An inline script sets data-lp-tema on <html> before first paint.
- Motion: the first screen is CSS only and starts as a 1.1 s load screen lifts (fox on a disc, a sheet wipes up). Headline lines rise through masks; then the dashboard, its numbers (GSAP count-up), Radar rows one by one and the hot row's selection. The one authored scene is the pinned stage at the top (GSAP ScrollTrigger pin + scrub, wide screens): text on the left, one window on the right that swaps Radar, edital sheet, cost slider, WhatsApp approval as the reader scrolls; progress bars fill, the light beam drifts, rows enter one by one, the meter fills, the Aprovar button is tapped and the reply arrives. The bento loops each feature (pipeline card moves between phases, notices arrive, a certificate renews, the selection moves across companies) only while on screen. Below the fold: headline line masks, FAQ in a staggered cascade, plans cascade with the middle one rising last and higher, the form card lights up in the brand colour when it arrives and its fields enter one by one. On phones there is no long pin: each screen enters once with the same sequence.
- Shader: in the dark theme on wide screens the stage background is a WebGL2 edge light (brand orange, amber, cream, with film grain) that lives only on the borders, flows slowly and stretches toward the pointer; 30 fps, stops off-screen. The middle stays black for the text.
- Mercúrio button: dark pill with a rotating metal ring (brand colours) and a silver orb whose arrow swaps on hover.
- Reduced motion: with prefers-reduced-motion the page is already finished and still: no load screen, no pin, screens stacked, bento static, shader a single frame.
Map: components/landing/
Map: .impeccable/surfaces/app-page-tsx.md
Full: .impeccable/design-full.md (older dark world; superseded by this file)
