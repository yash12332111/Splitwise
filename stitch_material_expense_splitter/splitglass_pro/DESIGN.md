---
name: SplitGlass Pro
colors:
  surface: '#13121b'
  surface-dim: '#13121b'
  surface-bright: '#393842'
  surface-container-lowest: '#0e0d16'
  surface-container-low: '#1b1b24'
  surface-container: '#1f1f28'
  surface-container-high: '#2a2933'
  surface-container-highest: '#35343e'
  on-surface: '#e4e1ee'
  on-surface-variant: '#c7c4d8'
  inverse-surface: '#e4e1ee'
  inverse-on-surface: '#302f39'
  outline: '#918fa1'
  outline-variant: '#464555'
  surface-tint: '#c3c0ff'
  primary: '#c3c0ff'
  on-primary: '#1d00a5'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#4d44e3'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#ffb695'
  on-tertiary: '#571f00'
  tertiary-container: '#a44100'
  on-tertiary-container: '#ffd2be'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb695'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  background: '#13121b'
  on-background: '#e4e1ee'
  surface-variant: '#35343e'
  danger-rose: '#F43F5E'
  glass-border: rgba(255, 255, 255, 0.12)
  glass-fill: rgba(15, 23, 42, 0.65)
  mesh-blue: '#1E293B'
  mesh-purple: '#312E81'
  mesh-indigo: '#1E1B4B'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-sm:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1200px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  stack-gap: 12px
  section-gap: 32px
---

## Brand & Style

The brand personality is **Modern, Transparent, and Sophisticated**. It positions financial management not as a chore, but as a seamless, high-end digital experience. The system evokes a sense of "digital clarity," where complex debt mathematics are resolved through a lens of absolute transparency.

The visual style is a **Premium Glassmorphism** evolution of Material 3. It utilizes the structural logic and functional hierarchy of M3 (floating action buttons, tonal surfaces, and standard interaction patterns) but replaces solid surfaces with multi-layered, frosted translucent panels. The aesthetic relies on the interplay between vibrant background mesh gradients and the high-quality backdrop blurs of the foreground UI, creating a sense of depth and atmospheric light.

## Colors

The design system defaults to **Dark Mode** to maximize the luminance of the glass effects and vibrant accent colors. 

- **Primary (Electric Indigo):** Used for primary actions, active states, and brand highlights.
- **Success/Owed (Emerald):** Denotes positive balances and successful transactions.
- **Danger/Owe (Rose Coral):** Used for outstanding debts, delete actions, and error states.
- **Neutral/Surface:** A deep slate palette provides the foundation for the mesh gradient backgrounds.

**Glass Application:**
Surface colors are not solid. They are composed of a `glass-fill` (semi-transparent dark slate) combined with a `glass-border` (low-opacity white). Backgrounds should utilize a dynamic mesh gradient blending `mesh-blue`, `mesh-purple`, and `mesh-indigo` to provide the "source light" that glows through the frosted panels.

## Typography

This design system uses **Inter** for its neutral, highly legible characteristics, allowing the glass effects to remain the visual focus without typographic competition.

- **Scale:** High contrast between Display levels and Body text. Large currency totals should use `display-lg` with tight letter spacing for a premium financial feel.
- **Monospace:** `code-sm` (using JetBrains Mono) is reserved strictly for `public_id` strings (e.g., SG-XXXXXX) to distinguish system identifiers from user content.
- **Hierarchy:** Use weight (SemiBold/Bold) rather than color to establish hierarchy, as color contrast must be carefully managed against semi-transparent backgrounds to maintain a 4.5:1 ratio.

## Layout & Spacing

The system uses a **Fluid Grid** model with generous whitespace to prevent the glass layers from feeling cluttered.

- **Desktop:** 12-column grid with a 1200px max-width. Content is centered.
- **Mobile:** Single-column layout with 16px side margins. Glass cards span the full width of the viewport minus margins.
- **Rhythm:** A base-8 scale is used for all internal padding. Components like cards use `stack-gap` (12px) for internal element separation to maintain a tight, modern density.
- **Safe Areas:** Ensure a `section-gap` of 32px between logical groups of cards (e.g., separating "My Total Balance" from "Recent Activity").

## Elevation & Depth

Depth is communicated through **Optical Translucency** rather than traditional opaque stacking.

- **Surface 1 (Base):** Dynamic mesh gradient background.
- **Surface 2 (Standard Card):** `backdrop-blur: 24px`, `glass-fill`, and a 1px `glass-border`. A very soft, 15% opacity black shadow with a 30px blur provides a subtle "lift."
- **Surface 3 (Hover/Active):** Increase `backdrop-blur` to 40px and brighten the `glass-border` opacity to 25%.
- **Surface 4 (Overlays/Modals):** `backdrop-blur: 60px`. Use a darker fill (80% opacity) to ensure focus, with a more pronounced shadow (25% opacity).

**Outlines:** All glass elements must have a 1px border. Use a top-down linear gradient for the border (White at 15% top, White at 5% bottom) to simulate a physical light source hitting the "edge" of the glass.

## Shapes

The shape language is **Rounded** and friendly, softening the technical nature of debt management.

- **Cards:** Use `rounded-xl` (1.5rem / 24px) to create a sophisticated, modern container.
- **Buttons:** Use `rounded-lg` (1rem / 16px) or full pill-shaped for high-priority CTAs like "Add Expense."
- **Inputs:** Match the card roundedness at a smaller scale (0.5rem / 8px) to maintain a cohesive nested appearance.
- **Interactive States:** Hovering over list items should reveal a `rounded-lg` semi-transparent highlight.

## Components

### Glass Cards
The core container. Must include `backdrop-filter: blur(24px)` and a subtle 1px gradient border. Ensure no hard-black backgrounds are used; the container must always allow the underlying mesh gradient to peek through.

### Buttons
- **Primary:** Semi-transparent Electric Indigo (70% opacity). On hover, transition to 100% opacity with a subtle outer glow.
- **Secondary:** Clear background with the 1px white border. On hover, apply a 10% white fill.
- **Ghost:** No background or border. Use for less critical actions like "Cancel."

### Inputs
Sleek, minimal fields with a 5% white fill. The bottom border should animate to the `primary_color` on focus. Use placeholder text in a muted gray to maintain high legibility.

### Chips & Badges
Small, high-radius (pill) containers for categories or "Paid" status. Use the Success and Danger colors at 20% opacity for the background, and 100% opacity for the text to ensure contrast.

### Lists & Feeds
Activity feeds use thin `glass-border` dividers (0.5px). Each item should have a subtle hover state that increases the background brightness by 5%.

### Skeleton Loaders
When data is fetching, use a pulsing "shimmer" effect that moves across the glass cards. The shimmer should be a slightly lighter semi-transparent white (10% opacity) to maintain the frosted look.