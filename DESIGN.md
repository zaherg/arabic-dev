# Design System: Arabic Tech Blog
**Project ID:** arabic-blog | **Stack:** Astro 7.1 + Tailwind CSS 4 | **Direction:** RTL, single-column editorial

## 1. Visual Theme & Atmosphere

An Arabic technical blog with a calm, warm editorial feel. The design lives in the intersection of Fly.io's zero-chrome single-column ruthlessness and Notion's warm cream-and-ink palette. No sidebar, no TOC, no images (for now): the reading experience is the entire product.

**Light mode** feels like reading on warm paper under a desk lamp. **Dark mode** feels like dimming that lamp, not switching to a cold terminal. No pure white (`#fff`) or pure black (`#000`) anywhere on the page.

The atmosphere is minimal, focused, and quiet. One column, one accent color, one message per page. The design gets out of the way.

## 2. Color Palette & Roles

### Light Mode

| Descriptive Name | Hex | Role |
|---|---|---|
| Warm Paper | `#FBF7F0` | Page background |
| Dark Ink | `#1A1714` | Primary text, headlines |
| Muted Taupe | `#6B5E53` | Secondary text, dates, meta |
| Burnt Terracotta | `#C75B39` | Links, accent borders, active states |
| Warm Sand | `#F0EBE3` | Code background (inline and blocks) |
| Soft Parchment | `#F3EFE8` | Blockquote background, callout note, category pills |
| Pale Amber | `#FFF3E0` | Warning callout background |
| Warm Hairline | `#E8E0D5` | Borders, dividers, table rules |

### Dark Mode

| Descriptive Name | Hex | Role |
|---|---|---|
| Warm Charcoal | `#1B1917` | Page background |
| Bone White | `#E8E1D5` | Primary text, headlines |
| Warm Greige | `#9E9487` | Secondary text, dates, meta |
| Muted Coral | `#D47A5A` | Links, accent borders, active states |
| Dark Earth | `#252220` | Code background (inline and blocks) |
| Deep Slate-Brown | `#242220` | Blockquote background, callout note, category pills |
| Smoldered Ochre | `#2C2418` | Warning callout background |
| Charcoal Rule | `#2D2A27` | Borders, dividers, table rules |

**Philosophy:** One palette per project. The accent (Burnt Terracotta / Muted Coral) is the only saturated color. Grays shift warm, never cool. Dark mode inverts the page but keeps the warmth -- it is a candle blown lower, not a backlight switched on.

## 3. Typography Rules

### Arabic Body
- **Font:** Thmanyah Sans (self-hosted woff2, `font-display: swap`)
- **Weights:** 400 (body), 500 (medium emphasis), 700 (headlines, bold)
- **Size:** 16px (mobile) / 18px (md+), line-height 1.8
- **Character:** RTL native, generous line-spacing for extended reading

### Code
- **Font:** Monaspace Neon (self-hosted woff2, `font-display: optional`)
- **Weights:** 400 (body code), 700 (bold code)
- **Size:** 0.9em relative to body
- **Direction:** Always LTR, left-aligned inside code blocks

### English Fallback
- **Font:** System sans-serif stack (`system-ui, -apple-system, Segoe UI, Tahoma, sans-serif`)
- **Usage:** Only in code keywords, URLs, technical terms. English body text does not appear otherwise.

### Heading Scale
| Element | Size | Weight |
|---|---|---|
| H1 (article title) | 2rem / 32px | Bold (700) |
| H2 (section head) | 1.5rem / 24px | Bold (700) |
| H3 (subsection) | 1.25rem / 20px | Bold (700) |
| Body | 1rem / 1.125rem | Regular (400) |
| Meta / Captions | 0.875rem / 14px | Regular (400) |

### Prose Links
Links render in the accent color with no underline by default. On hover, a single underline appears. This keeps the text block visually quiet while hits are discoverable.

## 4. Component Stylings

### Category Pills
- **Shape:** Fully pill-shaped (fully rounded ends, `rounded-full`)
- **Fill:** Soft parchment / deep slate-brown background with a warm hairline border
- **Text:** Muted taupe / warm greige, extra-small size
- **Purpose:** Metadata labels in article headers; purely informational, not interactive

### Blockquotes & Callouts
- **Border:** Uniform 1px hairline border (`warm-border` for blockquotes/neutral callouts, subtle tinted 1px border for semantic callouts); no thick single-side accent stripe
- **Fill:** Soft parchment / deep slate-brown background
- **Shape:** Subtly rounded corners (6px radius)
- **Callout types:** Semantic callouts (`note`, `tip`, `warning`, `important`) use a subtle semantic background tint, uniform 1px tinted border, and a hand-drawn icon. Callout titles render bold.

### Inline Code
- **Font:** Monaspace Neon, 0.9em relative size
- **Fill:** Warm sand / dark earth background
- **Shape:** Tightly rounded corners (4px radius) with subtle internal padding
- **Direction:** LTR, even inside RTL prose

### Code Blocks (Fenced)
- **Font:** Monaspace Neon, 0.9em relative size
- **Fill:** Warm sand / dark earth background, enforced with `!important`
- **Border:** 1px warm hairline / charcoal rule
- **Shape:** Gently rounded corners (8px radius)
- **Direction:** Always LTR, always left-aligned
- **Syntax Highlighting:** Vitesse Light (light mode) / Vitesse Dark (dark mode), a warm-native dual theme with olive keys, rust strings, amber numbers, and sage comments

### Theme Toggle
- **Icon:** Hand-drawn sun (visible in light mode) and crescent moon (visible in dark mode), swapped via `dark:hidden` / `dark:block`
- **Shape:** Subtly rounded (6px radius) click target
- **Hover state:** Background shifts to soft parchment with a color transition
- **Default:** Light mode, regardless of the device color scheme, unless the reader has saved a dark-mode preference.
- **Behavior:** Toggle persists to `localStorage`; a blocking `<script>` in `<head>` reads the stored preference and applies the `.dark` class before paint to prevent flash

### Horizontal Separator
- **Style:** 1px solid warm hairline / charcoal rule
- **Spacing:** 3rem (48px) above and below
- **Usage:** Dividing the latest article (rendered in full) from the older articles list on the homepage

### Navigation
- **Layout:** Site name on the inline-start (right in RTL), theme toggle on the inline-end (left in RTL). Single row.
- **Max width:** 42rem (672px) default, expands to 56rem (896px) at lg+
- **Vertical padding:** 1.5rem (24px) top and bottom
- **Height cap:** 72px at desktop (within the 80px hard limit)

### Footer
- **Layout:** Single centered line of muted text
- **Font size:** Small (0.875rem), secondary color
- **Bottom padding:** 2rem (32px)

## 5. Layout Principles

### Single Column, Zero Chrome
The entire site is a single 42rem (672px) column centered on the page with 1rem (16px) of horizontal padding on mobile. At lg+ (1024px), the nav section widens to 56rem (896px) while content stays at 42rem.

### RTL by Default
Every page sets `<html dir="rtl" lang="ar">`. All spacing uses logical properties (inline-start/inline-end) where available. Prose lists use `padding-inline-start` instead of `padding-left`. Code blocks break out of RTL with explicit `direction: ltr; text-align: left`.

### Spacing Rhythm
- **Section gaps:** `mb-8` (2rem) between article header and body, `mt-12` (3rem) before the footer "more articles" link
- **Article block spacing:** `py-5` (1.25rem) for older article preview items in the list
- **Vertical rhythm:** Content breathes with generous `pb-16` (4rem) below the main content area
- **Breakpoint adjustments:** Body text scales from 16px to 18px at 768px. No layout breakpoints needed beyond the nav widening at 1024px.

### Shape Consistency
- **Interactive elements:** 6px radius (`rounded-md`) -- theme toggle, blockquotes, callouts
- **Content containers:** 8px radius (code blocks), 4px radius (inline code)
- **Metadata labels:** Fully pill-shaped (`rounded-full`) -- category pills
- **Dividers:** Hairline borders (1px solid), no radius

### Depth & Elevation
Flat by design. No box shadows, no cards, no elevation. Content is grouped with borders and negative space, not layered surfaces. A blockquote is a 1px hairline border and a tinted background, not a raised card. This keeps the page fast, calm, and easy to scan.

### Theme Transition
The background and text colors transition over 0.3s ease when toggling between light and dark mode. This provides a smooth fade rather than an abrupt flash. The blocking head script prevents a flash of wrong theme on load.
