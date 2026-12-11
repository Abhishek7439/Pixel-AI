---
name: "Pixel AI Design System"
description: "Dark-first glassmorphic design system for Pixel AI, an AI image editor SaaS with glowing violet-to-cyan gradients, neon pink accents, Space Grotesk display typography, and Inter UI copy."
---

## Overview

Pixel AI is a futuristic, clean, and fast AI image editing SaaS built for e-commerce sellers, students, and bloggers. The visual language pairs a deep obsidian canvas (`#0B0B14`) with translucent glassmorphism surfaces (`#14141F`), hairline 1px borders (`rgba(255,255,255,0.08)`), and luminous violet-to-blue-to-cyan gradients. Neon pink (`#F472B6`) highlights key badges and interactive focal points.

## Colors

The palette is dark-first, anchored by an obsidian background (`#0B0B14`) and elevated slate-violet cards (`#14141F`). Primary actions use the signature three-stop gradient (`#7C3AED` -> `#3B82F6` -> `#22D3EE`) with soft violet ambient glow, while `#F472B6` serves as the high-energy accent for "Most Popular" and status pills.

```yaml
colors:
  primary: "#7C3AED"
  on-primary: "#FFFFFF"
  primary-container: "#25005A"
  on-primary-container: "#EADDFF"
  gradient-violet: "#7C3AED"
  gradient-blue: "#3B82F6"
  gradient-cyan: "#22D3EE"
  accent: "#F472B6"
  on-accent: "#0B0B14"
  surface: "#0B0B14"
  on-surface: "#FFFFFF"
  on-surface-variant: "#A1A1B5"
  surface-container-low: "#0F0F1A"
  surface-container: "#14141F"
  surface-container-high: "#1C1C2B"
  outline: "#2A2A3D"
  outline-variant: "#1E1E2E"
  success: "#22C55E"
  on-success: "#0B0B14"
  error: "#EF4444"
  on-error: "#0B0B14"
  warning: "#F59E0B"
  on-warning: "#0B0B14"
```

## Typography

**Space Grotesk** drives display and section headings with bold weights and tight negative tracking for a sharp, technical presence. **Inter** handles all body copy, controls, pricing tables, and UI metadata for crisp legibility across desktop (`1440px`) and mobile (`390px`) viewports.

Icons: Lucide

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.8px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
```

## Layout & Spacing

Desktop (`1440px`) uses a centered 12-column fluid container (`max-w-7xl`, `1240px`–`1280px`) with generous vertical rhythm between sections (`96px` desktop, `64px` mobile) and `24px` grid gutters. Mobile (`390px`) collapses multi-column grids and bento layouts into single-column stacks with `16px`–`20px` horizontal page padding.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section: 64px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through translucent glassmorphism (`bg-surface-container/75 backdrop-blur-xl`), 1px hairline borders (`rgba(255, 255, 255, 0.08)`), and soft ambient violet shadows (`0 0 40px -10px rgba(124, 58, 237, 0.35)`). Background layers feature subtle noise grain and slow-drifting radial gradient blobs behind content without competing with foreground legibility.

## Shapes

Cards and bento containers use `16px` (`rounded-lg`) corners; interactive buttons use `12px` (`rounded-md`); status badges, credit chips, and trust pills use full-round (`9999px`, `rounded-full`) capsules.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion reinforces speed and precision: hero gradient text shimmers smoothly, floating metric chips bob gently, primary buttons sweep a diagonal light sheen on hover, cards lift subtly with intensified violet border glow, and the 3-step workflow connector draws itself along the path. All animations honor `prefers-reduced-motion` and animate only `transform` and `opacity`.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 420ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  float-bob:
    duration: 4000ms
    delay: 0ms
    timingFunction: ease-in-out
  shimmer:
    duration: 6000ms
    delay: 0ms
    timingFunction: linear
```

## Voice & Content Strategy

Copy is direct, crisp, and outcome-focused—never bloated. Headings use title/sentence clarity with strong verbs; buttons name exact outcomes ("Start for Free", "See How It Works", "Get Started Free"). Credit counts and file-size reductions use `tabular-nums` (`1 credit`, `-72% file size`, `3s`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Accordion** → `@components/accordion.html` — `accordion-single`, `accordion-group`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
