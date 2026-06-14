---
name: SplitGlass Ultra
colors:
  surface: '#051424'
  surface-dim: '#051424'
  surface-bright: '#2c3a4c'
  surface-container-lowest: '#010f1f'
  surface-container-low: '#0d1c2d'
  surface-container: '#122131'
  surface-container-high: '#1c2b3c'
  surface-container-highest: '#273647'
  on-surface: '#d4e4fa'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#d4e4fa'
  inverse-on-surface: '#233143'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#c0c1ff'
  primary: '#c0c1ff'
  on-primary: '#1000a9'
  primary-container: '#8083ff'
  on-primary-container: '#0d0096'
  inverse-primary: '#494bd6'
  secondary: '#bec6e0'
  on-secondary: '#283044'
  secondary-container: '#3f465c'
  on-secondary-container: '#adb4ce'
  tertiary: '#bcc7de'
  on-tertiary: '#263143'
  tertiary-container: '#8691a7'
  on-tertiary-container: '#1f2a3c'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#d8e3fb'
  tertiary-fixed-dim: '#bcc7de'
  on-tertiary-fixed: '#111c2d'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#051424'
  on-background: '#d4e4fa'
  surface-variant: '#273647'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 16px
---

## Brand & Style
The design system embodies a "Hyper-glass" aesthetic, merging high-performance financial utility with a futuristic, cinematic atmosphere. It is designed for professional traders and high-net-worth individuals who demand speed, precision, and visual sophistication. 

The personality is authoritative yet ethereal. It utilizes a mix of **Glassmorphism** and **Minimalism**, where deep space-blue layers provide a sense of infinite depth while ultra-sharp typography ensures immediate data clarity. Every interaction should feel like operating a high-end command deck—responsive, secure, and technologically advanced.

## Colors
The palette is rooted in a dark, multi-tonal blue foundation to reduce eye strain and emphasize the "Hyper-glass" effect. 

- **Primary (Electric Indigo):** Used for core actions, focus states, and primary data highlights. It should occasionally carry a subtle outer glow to simulate luminescence.
- **Surface (Space Blue):** Deep shades provide the backdrop. Layers are differentiated by varying opacity and backdrop blur intensity rather than solid color shifts.
- **Accents (Neon Emerald & Vivid Rose):** Reserved strictly for semantic indicators—market gains, losses, and critical alerts. These colors should pop against the dark background with high saturation.
- **Neutrals:** A range of cool grays used for secondary text and structural borders to maintain a professional, de-cluttered interface.

## Typography
The system relies on **Inter** for its clean, Swiss-style legibility and neutral character, ensuring that dense financial data remains readable. To lean into the futuristic and technical vibe, **JetBrains Mono** is introduced for labels, data points, and numerical values, providing a "ticker-tape" feel that suggests precision.

Text hierarchy is strictly enforced through weight and color contrast. Use `label-md` for headers in data tables and `display` for primary portfolio balances. Headlines should remain tight and impactful, while body text uses generous line heights to ensure clarity against blurred backgrounds.

## Layout & Spacing
This design system utilizes a **Fluid Grid** with fixed constraints for maximum data density without overcrowding.

- **Desktop:** 12-column grid with a 24px gutter. Content is housed in "glass panels" that span the columns.
- **Tablet:** 8-column grid with 20px gutters. 
- **Mobile:** 4-column grid with 16px gutters and 16px side margins.

Spacing follows a 4px baseline. Use `lg` (24px) for padding within glass containers and `xl` (48px) to separate major functional sections. The "expansive" feel is achieved by using generous external margins on desktop, allowing the background depth to breathe.

## Elevation & Depth
Depth is not communicated through traditional drop shadows but through **Backdrop Blurs** and **Tonal Layering**.

1.  **Base Layer:** Solid `#0f172a`.
2.  **Mid Layer (Panels):** Surface color with 40% opacity and a `20px` backdrop blur. A `1px` inner border (top-weighted) using a 20% white stroke creates a "shimmer" effect.
3.  **High Layer (Modals/Popovers):** Surface color with 60% opacity, `40px` backdrop blur, and a subtle indigo-tinted outer glow (`0px 0px 20px rgba(99, 102, 241, 0.15)`).

Avoid heavy black shadows; instead, use darker, more saturated blue strokes to define boundaries.

## Shapes
The shape language is "Sophisticated Geometric." We use a **Rounded** (0.5rem) base to soften the technical nature of the UI, making it feel modern and premium. 

Large container cards use `rounded-xl` (1.5rem) to emphasize the glass panel feel, while smaller interactive elements like buttons and input fields utilize the standard `0.5rem` radius. This consistency ensures the interface feels unified and engineered.

## Components
- **Buttons:** Primary buttons feature a solid Electric Indigo fill with a subtle "inner glow" gradient. Secondary buttons use the "hyper-glass" style (blur + stroke) with indigo text.
- **Glass Cards:** The signature component. Semi-transparent backgrounds with a 1px border. Use for dashboards and data widgets.
- **Inputs:** Darker than the background to suggest an "etched" look. On focus, the border glows Electric Indigo.
- **Chips:** Highly saturated colors (Emerald/Rose) with low-opacity backgrounds for status indicators.
- **Data Lists:** Separated by 1px dividers at 10% opacity. Rows should have a subtle hover state that increases the backdrop blur.
- **Progress Bars:** Use a neon glow effect for the filled portion to simulate high-energy activity.