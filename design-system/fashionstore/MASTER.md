# Design System Master File — Neo-Streetwear 3D Studio

> **LOGIC:** Single source of truth for the **FashionStore** storefront and `/admin-preview/*` Creator Console.
> Generated & calibrated via **UI UX Pro Max**, **Motion Design**, **GSAP**, **Three.js**, and **Frontend UI Engineering**.

---

**Project:** FashionStore  
**Updated:** 2026-12-08  
**Concept:** Neo-Streetwear 3D Studio (`bento-box-grid` + `tactile-digital-deformable-ui` + `3d-product-preview`)  

---

## 1. Global Visual Tokens

### Color Palette (WCAG 2.2 AA Verified)

| Role | Hex | Token | Contrast & Usage |
|------|-----|-------|------------------|
| Canvas / Paper | `#F4F5F7` | `--color-paper` | Cool studio off-white page canvas |
| Paper Secondary | `#EAECEF` | `--color-paper-dark` | Muted Bento cell / subtle wells |
| Surface | `#FFFFFF` | `--color-surface` | Crisp elevated Bento cards & controls |
| Surface Dark (Obsidian) | `#0F1115` | `--color-surface-dark` | High-contrast dark Bento blocks, 3D runway, Admin rail |
| Surface Dark Elevated | `#181B22` | `--color-surface-dark-elevated` | Nested tiles inside dark Bento blocks |
| Primary Ink | `#0F1115` | `--color-ink` | `17.6:1` on `#F4F5F7` — primary body & headings |
| Secondary Ink | `#2A2F3A` | `--color-ink-secondary` | `11.8:1` on `#F4F5F7` — nav & subheadings |
| Muted Ink | `#525866` | `--color-muted` | `6.53:1` on `#F4F5F7` — metadata & descriptions |
| Subtle Ink | `#636A7B` | `--color-muted-light` | `5.10:1` on `#F4F5F7` — placeholders & hints |
| Electric Flame (Vibrant) | `#FF4D1C` | `--color-flame` | `5.46:1` vs `#0F1115` — use on dark surfaces or as pill bg with `#0F1115` text |
| Electric Flame (AA Text/CTA) | `#C93208` | `--color-accent` | `4.98:1` vs `#FFFFFF` / `4.55:1` vs `#F4F5F7` — AA text & white-ink CTAs |
| Cyber Cobalt | `#2563EB` | `--color-cobalt` | `5.12:1` vs `#FFFFFF` — 3D Studio badges, interactive active states |
| Acid Lime | `#D9F99D` | `--color-lime` | `16.4:1` with `#0F1115` ink — high-energy drop tags & highlights |
| Hairline Border | `#DFE3EC` | `--color-line` | Card & table dividers |
| Strong Border | `#C7CEDB` | `--color-line-strong` | Form controls & secondary buttons |

### Typography (100% Native Vietnamese Diacritic Support)

- **Display / Headings (`--font-display`):** `Space Grotesk` (`500`, `600`, `700`) — tight tracking (`-0.03em` to `-0.02em`), bold geometric energy.
- **Body / UI (`--font-body`):** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — clean modern legibility.
- **Technical / Prices / Badges (`--font-mono`):** `JetBrains Mono` (`500`, `600`) — `tabular-nums` for prices, SKUs, coordinates, and 3D HUD labels.

### Border Radius & Tactile Depth

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-control` | `12px` | Buttons, inputs, selects |
| `--radius-card` | `20px` | Product cards, admin panels, data cards |
| `--radius-bento` | `28px` | Hero stage, Bento grid cells, dark CTA blocks |
| `--radius-dialog` | `24px` | Modals & drawers |
| `--radius-pill` | `9999px` | Floating navbar pills, status chips, filter tags |

---

## 2. Motion, GSAP & 3D Architecture Rules

1. **Tactile Micro-Interactions:** Interactive buttons and chips use physical press feedback (`active:scale-[0.97]`, `160ms–220ms cubic-bezier(0.22, 1, 0.36, 1)`) without shifting layout geometry.
2. **GSAP Choreography:**
   - Scope animations with `useGSAP({ scope })` from `@gsap/react` and register `ScrollTrigger` once.
   - Gate motion behind `gsap.matchMedia()` (`(prefers-reduced-motion: no-preference)`) so reduced-motion users receive instant static rendering with zero invisible states.
   - Animate GPU-composited `transform` and `opacity` only (`x`, `y`, `scale`, `autoAlpha`).
3. **Three.js / WebGL Discipline:**
   - **Strict 1-active-WebGL-context budget per viewport**: On pages with multiple 3D sections (e.g., `HomePage` Hero 3D Stage + 3D Product Runway), transfer WebGL ownership cleanly via `IntersectionObserver` so two WebGL contexts never fight for GPU memory.
   - Cap pixel ratio at `Math.min(window.devicePixelRatio, 2)`, use `THREE.PCFShadowMap` + `ACESFilmicToneMapping`, and dispose every geometry, material, texture, and renderer on unmount.
   - Always render an instant 2D image or sculptural CSS/SVG preview before/without `.glb`.

---

## 3. Quality & Accessibility Checklist

- [x] Zero emojis as UI icons — crisp `lucide-react` vector icons with `aria-hidden="true"`.
- [x] `cursor-pointer` and `>= 40x40px` hit targets on interactive controls.
- [x] WCAG 2.2 AA `>= 4.5:1` text contrast across light (`#F4F5F7`, `#FFFFFF`) and dark (`#0F1115`) Bento surfaces.
- [x] Visible `:focus-visible` rings on all interactive elements.
- [x] Full `prefers-reduced-motion: reduce` compliance in CSS, GSAP, and Three.js auto-rotate.
- [x] Responsive across `375px`, `768px`, `1024px`, and `1440px` with zero horizontal page overflow.
