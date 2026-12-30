---
name: SubTrack Design System
basedOn: Ramp Analysis
analyzedBy: getdesign.md
source: "https://getdesign.md/design-md/ramp"
license: "getdesign.md License — https://getdesign.md/license"
# Adapted for SubTrack from VoltAgent/awesome-design-md Ramp DESIGN.md.
description: "A quiet, near-monochrome finance system on white and warm stone surfaces, set in Geist with tabular numerics, where a single acid-lime fill marks every primary action and a charcoal fill marks secondary emphasis."
---

# SubTrack — Design System (`DESIGN.md`)

SubTrack follows a calm, high-clarity financial control language adapted from Ramp's design specification: crisp white and warm stone surfaces, hairline borders, zero drop shadows, regular-weight grotesque typography with `tabular-nums`, and a single acid-lime (`#e4f222`) accent reserved strictly for primary actions and the featured Pro pricing tier.

## Colors

### Light Theme (Default)
| Token | Value | Role |
|-------|-------|------|
| `--background` | `#ffffff` | Main page canvas |
| `--surface` | `#f4f2f0` | Warm stone container / bento panel |
| `--surface-hover` | `#eae7e3` | Subtle interactive stone hover |
| `--card` | `#ffffff` | Elevated flat card & modal surface |
| `--foreground` | `#0c0a08` | Primary ink |
| `--muted` | `#f4f2f0` | Soft pill / table header surface |
| `--muted-foreground` | `#6d6c6b` | Secondary ink & captions |
| `--border` | `#dfdddb` | Default card & input hairline |
| `--border-soft` | `#e5e7eb` | Subtle table & divider hairline |
| `--border-strong` | `#c5c0bc` | Hover / emphasized rule |
| `--charcoal` | `#1a1919` | Announcement bar, dark button, footer |
| `--charcoal-foreground` | `#ffffff` | Text on charcoal |
| `--charcoal-muted` | `#a3a3a3` | Muted text on charcoal |
| `--primary` | `#e4f222` | Acid-lime primary action & featured tier border |
| `--primary-hover` | `#d8e619` | Primary hover |
| `--primary-foreground` | `#0c0a08` | Ink on acid-lime |
| `--destructive` | `#dc2626` | Overdue / delete / error |
| `--success` | `#047857` | Paused savings / positive state |
| `--warning` | `#b45309` | Renewing soon (`0–7 days`) |
| `--ring` | `#0c0a08` | Focus outline |

### Dark Theme
| Token | Value | Role |
|-------|-------|------|
| `--background` | `#111110` | Main charcoal-black canvas |
| `--surface` | `#1a1918` | Warm dark stone panel |
| `--surface-hover` | `#232220` | Interactive hover |
| `--card` | `#161514` | Flat card & modal surface |
| `--foreground` | `#f5f4f0` | Primary ink |
| `--muted` | `#201f1d` | Soft pill / header surface |
| `--muted-foreground` | `#9c9a97` | Secondary ink |
| `--border` | `#2c2b29` | Default hairline |
| `--border-soft` | `#242321` | Subtle divider |
| `--border-strong` | `#3d3b38` | Emphasized border |
| `--charcoal` | `#0a0a09` | Announcement bar & footer |
| `--charcoal-foreground` | `#f5f4f0` | Text on charcoal |
| `--charcoal-muted` | `#9c9a97` | Muted text on charcoal |
| `--primary` | `#e4f222` | Acid-lime primary action (unchanged) |
| `--primary-hover` | `#ebf74a` | Primary hover |
| `--primary-foreground` | `#0c0a08` | Ink on acid-lime |
| `--destructive` | `#f87171` | Overdue / delete / error |
| `--success` | `#34d399` | Paused savings |
| `--warning` | `#fbbf24` | Renewing soon |
| `--ring` | `#e4f222` | Focus outline |

## Typography

- **Primary font:** `Geist` (`--font-geist-sans`), regular weight (`400`) for display & headlines, `500` sparingly for labels and controls.
- **Numeric / Mono:** `Geist Mono` (`--font-geist-mono`) and `tabular-nums` on every monetary figure, count, and date column.
- **Signature Two-Tone Headline:** Combine a primary `text-foreground` clause with a `text-muted-foreground` continuation (`Every recurring charge. Zero surprise renewals.`).
- **Eyebrow:** `10px–11px` uppercase, `0.06em` letter spacing, muted stone ink.

## Radii & Spacing

- Buttons & inputs: `6px` (`rounded-[6px]`).
- Large hero CTAs & pricing tier cards: `8px` (`rounded-[8px]`).
- Feature panels, modals, bento cards: `12px` (`rounded-[12px]`).
- Zero drop shadows on cards, inputs, or buttons. Depth comes strictly from white-vs-stone contrast and `1px` hairlines.
- Generous section breathing room on marketing surfaces; disciplined `16px` (`gap-4`) gutters in app bento layouts.

## Components

- **Primary button:** Acid-lime `#e4f222` fill, `#0c0a08` ink, `6px` radius (`8px` on `lg`). Use at most one primary button per viewport band.
- **Dark button:** Charcoal `#1a1919` fill, white ink (inverts cleanly in dark mode). Pair alongside acid-lime CTAs or use for secondary tier actions.
- **Secondary button:** Warm stone surface with `1px` hairline border.
- **Featured pricing tier:** White surface with `2px` acid-lime (`#e4f222`) border — never invert to a dark card.
- **Status chips:** Crisp `6px` rounded badges using semantic low-opacity backgrounds (`Overdue` red, `Today`/`Nd` amber, `Paused` muted, category dot badges).

## Do's and Don'ts

### Do
- Use `#e4f222` exclusively for main actions and the featured Pro pricing tier outline.
- Keep emphasis driven by scale and the foreground/muted two-tone split rather than heavy bolding or gradients.
- Use `tabular-nums` on every dollar figure and renewal count.
- Pair crisp white cards with warm stone (`#f4f2f0`) panels instead of drop shadows.
- Preserve `prefers-reduced-motion` support across all transitions and entrance animations.

### Don't
- Do not use acid-lime `#e4f222` as body text, icon strokes, or large section fills.
- Do not add glassmorphism blurs, purple glows, film-grain noise overlays, or heavy shadows.
- Do not round action buttons into full pills.
- Do not introduce extra brand accent hues outside semantic status indicators and category dots.
