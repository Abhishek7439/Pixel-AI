# Pixel AI — Design System Specification

> **Source of Truth:** Extracted from the Google Stitch exports in `design/screens/` and `stitch-export/stitch_pixel_ai_image_studio/pixel_ai_design_system.md`.  
> **Theme:** Dark-first glassmorphic UI with obsidian canvas (`#0B0B14`), translucent slate-violet surfaces (`#14141F`), 1px hairline borders, and violet-to-blue-to-cyan gradients.

---

## 1. Color Palette

| Token | Hex / Value | Usage |
|---|---|---|
| `surface` | `#0B0B14` | Primary page background (obsidian canvas) |
| `surface-container-low` | `#0F0F1A` | Secondary background / recessed panels, sidebars |
| `surface-container` | `#14141F` | Default card, modal, and bento container background |
| `surface-container-high` | `#1C1C2B` | Elevated hover states, active inputs, dropdowns |
| `on-surface` | `#FFFFFF` | Primary headings and body text |
| `on-surface-variant` | `#A1A1B5` | Muted copy, subtitles, metadata, placeholders |
| `primary` | `#7C3AED` | Primary brand violet, active focus rings, glow base |
| `on-primary` | `#FFFFFF` | Text/icons on primary buttons |
| `primary-container` | `#25005A` | Deep violet container tint |
| `on-primary-container` | `#EADDFF` | Text/icons inside `primary-container` |
| `gradient-violet` | `#7C3AED` | Gradient stop 1 (0%) |
| `gradient-blue` | `#3B82F6` | Gradient stop 2 (50%) |
| `gradient-cyan` | `#22D3EE` | Gradient stop 3 (100%) |
| `accent` | `#F472B6` | Neon pink accent ("Most Popular" badges, highlights) |
| `on-accent` | `#0B0B14` | Text on accent badges |
| `outline` | `#2A2A3D` | Standard 1px borders, dividers, input borders |
| `outline-variant` | `#1E1E2E` | Subtle hairline borders (`rgba(255,255,255,0.08)`) |
| `success` | `#22C55E` | Success states, payment verified, toast success |
| `on-success` | `#0B0B14` | Text on solid success badges |
| `error` | `#EF4444` | Error states, destructive delete actions, toast error |
| `on-error` | `#0B0B14` | Text on solid error badges |
| `warning` | `#F59E0B` | Low credit warnings, caution states |
| `on-warning` | `#0B0B14` | Text on solid warning badges |

---

## 2. Typography

- **Display / Headings:** `"Space Grotesk", sans-serif` (weights: `600`, `700`)
- **Body / UI / Controls:** `"Inter", sans-serif` (weights: `400`, `500`, `600`, `700`)
- **Icons:** `lucide-react` (Lucide icons)

| Scale Token | Font Family | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| `display-lg` | Space Grotesk | `56px` | `700` | `62px` | `-1.5px` |
| `display-lg-mobile` | Space Grotesk | `32px` | `700` | `38px` | `-0.75px` |
| `headline-lg` | Space Grotesk | `40px` | `700` | `46px` | `-0.8px` |
| `headline-lg-mobile` | Space Grotesk | `28px` | `700` | `34px` | `-0.5px` |
| `headline-md` | Space Grotesk | `28px` | `700` | `34px` | `-0.4px` |
| `title-lg` | Space Grotesk | `22px` | `600` | `28px` | `-0.2px` |
| `title-md` | Inter | `18px` | `600` | `26px` | `-0.1px` |
| `body-lg` | Inter | `16px` | `400` | `26px` | `0px` |
| `body-md` | Inter | `14px` | `400` | `22px` | `0px` |
| `label-lg` | Inter | `14px` | `600` | `20px` | `0px` |
| `label-md` | Inter | `12px` | `500` | `16px` | `0.2px` |
| `label-sm` | Inter | `11px` | `600` | `14px` | `0.4px` |

---

## 3. Spacing, Border Radius, Shadows & Blur

### Spacing
- `gutter-xs`: `4px` | `gutter-sm`: `8px` | `gutter-md`: `16px` | `gutter-lg`: `24px` | `gutter-xl`: `32px`
- `section-sm`: `48px` | `section`: `64px` | `section-lg`: `96px`
- `page-margin`: `24px` (desktop `max-w-7xl` / `1240px–1280px`; mobile `16px–20px`)

### Border Radius
- `sm`: `8px` (inputs, small chips)
- `DEFAULT` / `md`: `12px` (buttons, inner panels)
- `lg`: `16px` (cards, bento containers, modals)
- `xl`: `24px` (hero previews, large feature cards)
- `full`: `9999px` (pills, credit badges, avatars)

### Elevation, Shadows & Blur
- **Glassmorphism:** `bg-surface-container/75 backdrop-blur-xl border border-white/[0.08]`
- **Ambient Violet Glow:** `0 0 40px -10px rgba(124, 58, 237, 0.35)` (`shadow-glow`)
- **Strong Glow:** `0 0 60px -12px rgba(124, 58, 237, 0.55)` (`shadow-glow-lg`)
- **Card Shadow:** `0 8px 32px rgba(0, 0, 0, 0.4)` (`shadow-card`)

---

## 4. Gradients

- **Brand Primary Gradient:** `linear-gradient(135deg, #7C3AED 0%, #3B82F6 50%, #22D3EE 100%)`
- **Brand Text Shimmer:** `linear-gradient(90deg, #7C3AED, #3B82F6, #22D3EE, #7C3AED)` with `background-size: 200% auto`
- **Subtle Surface Glow:** `radial-gradient(circle at top, rgba(124, 58, 237, 0.15), transparent 70%)`

---

## 5. Component Styles

- **Buttons:**
  - *Primary:* `rounded-md` (`12px`), brand 3-stop gradient, `text-on-primary`, `shadow-glow`, hover scale/brightness + shine sweep.
  - *Secondary / Ghost:* `bg-surface-container-high/80 border border-outline hover:border-primary/50 text-on-surface rounded-md`.
  - *Destructive:* `bg-error/15 text-error border border-error/30 hover:bg-error/25 rounded-md`.
- **Cards:** `bg-surface-container/75 backdrop-blur-xl border border-white/[0.08] rounded-lg p-6`.
- **Inputs & Controls:** `bg-surface-container-low border border-outline rounded-sm px-3.5 py-2.5 text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary`.
- **Badges:** `rounded-full px-3 py-1 text-label-sm` (e.g. `bg-accent/15 text-accent border border-accent/30` or `bg-primary/15 text-primary-container`).
- **Modals:** Centered glassmorphic card (`max-w-md`, `rounded-lg`, `bg-surface-container/95 backdrop-blur-xl border border-white/10`) over `bg-black/70 backdrop-blur-sm` overlay.

---

## 6. Animations & Hover Effects

- `shimmer` (`shimmerGradient`, `6s linear infinite`): Animated gradient text/skeleton sweep.
- `float` (`floatBob`, `4s ease-in-out infinite`): Gentle vertical floating (`0px` to `-8px`) for hero cards/badges.
- `glow-pulse` (`2.5s ease-in-out infinite`): Pulsing ambient violet box-shadow on active AI processing states.
- `fade-up` (`0.42s cubic-bezier(0.16, 1, 0.3, 1)`): Smooth entrance for cards and modals.
- `scan-beam` (`2s linear infinite`): Vertical/horizontal AI scanning laser line over the image canvas during background removal.
- `shine-sweep`: Diagonal light sweep across primary CTA buttons on hover.

---

## 7. Reusable Components Detected

1. `Navbar` — Top navigation with Pixel AI logo, route links, `CreditBadge`, and user avatar/menu.
2. `Sidebar` — Collapsible/responsive navigation for authenticated app views (`/dashboard`, `/editor/:tool`, `/library`, `/billing`, `/profile`).
3. `ToolCard` — Interactive card for the 5 core tools (Background Removal, Resize, Compress, Filters, Convert) with icon, credit cost badge, and launch CTA.
4. `UploadZone` — Drag-and-drop + file picker zone with JPG/PNG/WebP & 10 MB validation hints.
5. `PricingCard` — Plan tier card (Free, Starter, Pro, Business) with "Most Popular" neon pink badge and Razorpay checkout trigger.
6. `CreditBadge` — Pill showing remaining credits with lightning/sparkle icon and quick link to `/billing`.
7. `ImageCard` — Library grid item showing thumbnail, tool used, date, file size savings, and quick actions (Download, Re-edit, Delete).
8. `Modal` — Reusable confirmation/status modal (Delete confirmation, Payment Success, Payment Failed).
9. `Toast` — Floating notification banner (Success, Error, Info) matching `extras/toasts.html`.
10. `Skeleton` — Shimmering loading placeholders for dashboard cards and library image grid (`extras/skeletons.html`).

---

## 8. Screen-to-Route Map (PRD Section 6)

| Route | Page | Access | Design Reference (`design/screens/`) |
|---|---|---|---|
| `/` | Landing | Public | `landing/desktop.html`, `landing/mobile.html` |
| `/login` | Login | Public | `login/desktop.html`, `login/mobile.html` |
| `/dashboard` | Dashboard | Private | `dashboard/desktop.html`, `dashboard/mobile.html` |
| `/editor/:tool` | Tool Workspace | Private | `editor/desktop.html`, `editor/mobile.html`, `editor/loading-state.html`, `editor/right-panel-variants.html` |
| `/library` | My Library | Private | `library/desktop.html`, `library/mobile.html`, `library/empty-state.html`, `library/delete-modal.html` |
| `/billing` | Billing | Private | `billing/desktop.html`, `billing/mobile.html`, `billing/payment-success-modal.html`, `billing/payment-failed-modal.html` |
| `/profile` | Profile | Private | `profile/desktop.html`, `profile/mobile.html` |
| `*` | 404 & Shared States | Public | `extras/404.html`, `extras/skeletons.html`, `extras/toasts.html` |
