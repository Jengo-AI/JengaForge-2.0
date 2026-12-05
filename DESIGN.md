# Jengo AI — Design Language (`DESIGN.md`)

**JENGA (v.)** — Swahili: *to build, to construct*

JengaForge implements **Jengo AI Design Language v1.0**, a high-contrast black, yellow, and paper-white system built to read like construction-grade infrastructure rather than decorative consumer software.

---

## 01 / Core Principles

1. **Build, literally**  
   Construction motifs—bricks, stacked blocks, towers, cranes, drafting grids, and hard hats—are used as flat, line-based vector marks (`src/components/JengoIcons.tsx`) referencing the Swahili verb *jenga*.
2. **High-contrast by default**  
   Black and paper-white carry structural hierarchy; yellow is reserved strictly for primary actions, active selections, and high-priority signals. No drop shadows, no background gradients, and no glassmorphism.
3. **Signal over decoration**  
   Every visual marker—`PRO` tags, status labels (`Live`, `Building`, `Shipped`), and hazard stripes—communicates real product or workspace state.

---

## 02 / Color Tokens

Defined in `src/index.css` (`@theme`) and applied consistently across all 12 sections:

| Token | Hex | CSS Variable | Role |
|---|---|---|---|
| **Jengo Black** | `#0A0A0A` | `--color-jengo-black` | Primary text, 2px borders, dark containers |
| **Bunifu Yellow** | `#FFD100` | `--color-bunifu-yellow` | Primary CTAs, active nav highlights, `PRO` badges |
| **Paper White** | `#FAF9F5` | `--color-paper-white` | Global canvas and card surfaces |
| **Yellow Tint** | `#FFF6C9` | `--color-yellow-tint` | Icon wells, hover surfaces, active inspector states |
| **Site Gray** | `#6B6A63` | `--color-site-gray` | Secondary body copy, timestamps, muted metadata |
| **Hairline** | `#DCDACF` | `--color-hairline` | Structural dividers, inactive tab borders, table rules |

**Target Visual Ratio:** `60%` Black / `32%` Paper White / `8%` Bunifu Yellow.

---

## 03 / Typography

Loaded via `index.html` and mapped in `src/index.css`:

| Role | Typeface | Weights | Usage |
|---|---|---|---|
| **Display** | `Space Grotesk` | `500`, `700` | Wordmark, `h1`–`h4` headings, KPI figures |
| **Body** | `Inter` | `400`, `500`, `600` | Descriptions, form inputs, prose |
| **Utility / Data** | `JetBrains Mono` | `400`, `500` | Section indices, status labels, code, tabular metrics |

### Type Scale & Numeric Discipline

- **Hero Display:** `36px–48px` (`text-4xl sm:text-5xl`), tight tracking (`-0.02em`), `text-balance` to prevent orphan headline words.
- **Section Heading (`h1`):** `30px–36px` (`text-3xl sm:text-4xl`), bold (`700`).
- **Body Copy:** `15px` (`text-[15px]`), `1.6` line height.
- **Eyebrows & Tags:** `11px–12px`, `JetBrains Mono`, uppercase, `0.08em–0.12em` letter spacing.
- **Tabular Numerals:** All currency amounts (`KES`), counts, percentages, and table cells enforce `.tabular-nums` (`font-variant-numeric: tabular-nums`) for vertical column alignment.

---

## 04 / Signature Element — The Hazard Stripe

A 45-degree repeating black/yellow stripe marks construction boundaries, active progress bars, and suite headers:

```css
.jengo-hazard-stripe {
  background: repeating-linear-gradient(
    -45deg,
    #FFD100 0 14px,
    #0A0A0A 14px 28px
  );
}
```

**Usage Rules:**
- Applied as a `6px–8px` horizontal edge rule in the sidebar (`ShellLayout.tsx`), Overview Hero (`OverviewHub.tsx`), and SafariLearn progress bar (`SafariLearn.tsx`).
- Never used as full-page wallpaper or behind body copy.

---

## 05 / Component Geometry & Borders

- **Radius Scale:** `6px` on buttons, inputs, and inner frames (`rounded-[6px]`); `8px` on primary cards and panels (`rounded-[8px]`); `4px` on micro-tags (`rounded-[4px]`).
- **Border Weight:** `2px solid #0A0A0A` on interactive buttons, inputs, active panels, and top-level containers; `1px solid #DCDACF` on internal table rows and dividers.
- **Elevation:** Flat single-elevation surfaces (`box-shadow: none`).
- **Button Hierarchy:**
  - *Primary:* `#FFD100` fill, `#0A0A0A` text, `2px solid #0A0A0A` border; hovers to `#FFF6C9`.
  - *Dark:* `#0A0A0A` fill, `#FFD100` text, `2px solid #0A0A0A` border.
  - *Secondary:* Transparent fill, `#0A0A0A` text and border; hovers to `#FFF6C9`.
- **Metadata Discipline:** Inline metadata uses plain monospace text separated by middle dots (`·`) or slashes (`/`) rather than stacked decorative pill clouds.

---

## 06 / Layout & Navigation Contract

1. **Workspace Shell (`ShellLayout.tsx`):**
   - Desktop sidebar (`264px` fixed width) grouping the 12 tools into `Suite Overview`, `Build`, `Connect & Ship`, and `Grow & Get Paid`.
   - Mobile view collapses sidebar into a slide-over drawer triggered from the header.
2. **Three-Zone Top Bar:**
   - **Left:** Breadcrumb (`JengaForge / [Active Workspace]`).
   - **Center:** 4 concise single-line workspace shortcuts (`Prompts`, `UI Studio`, `Agent`, `Payouts`).
   - **Right:** 1 primary action button (`Open Studio` / `All 12 Tools`).

---

## 07 / Voice, Status & Wordmark

- **Wordmark:** `Jengo.AI` rendered in `Space Grotesk` Bold (`700`) with the period colored `#FFD100`.
- **Status Vocabulary:** Workspaces carry construction-native states: `Live`, `Shipped`, and `Building` (instead of generic "Beta" or "Coming Soon").
- **Tone:** Direct, technical, and unhurried—describe what a tool executes without exclamation points or promotional filler.
