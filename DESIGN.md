# Design

How to use the visual system. The values themselves live once, in the `@theme` block of
[`src/index.css`](src/index.css); this file explains usage and never repeats a value.

## Tokens

| Token (Tailwind utility) | Use for |
|---|---|
| `navy` | Page background, dark panels |
| `navy-deep` | Alternate section background |
| `navy-ink` | Footer, darkest band, text on bright buttons |
| `aqua` | Brand accent: links, icons, focus outline, SMS buttons |
| `aqua-soft` | Accent gradients and hover on aqua |
| `ocean` | Gradient partner for aqua (logo tile, chat bubbles) |
| `sun` | Call buttons (with Tailwind `amber-*`) |
| `ember`, `ember-deep` | Urgent-job strip gradient |
| `whatsapp`, `whatsapp-dark` | WhatsApp buttons only, and only for a business whose listing shows WhatsApp |
| `brass-dark`, `brass-shadow`, `chrome-*` | The pipe illustration only |
| `page-text` | Body text colour |
| `font-heading` | Headings and buttons (Plus Jakarta Sans, self-hosted) |
| `font-sans` | Body text (Inter, self-hosted) |

Tailwind's built-in `slate`, `cyan`, `emerald` and `amber` scales are used for neutral text,
borders and status colours. Use them with opacity modifiers (`border-cyan-500/30`).

## Rules

- **No colour literals in components.** `test/unit/config.test.ts` fails on any `#rrggbb` in
  `src/components/`. Add a token to `@theme` first, then use its utility.
- **Contrast.** Bright buttons (`sun`, `whatsapp`, `aqua`) take dark text (`text-slate-950` or
  `text-navy-ink`); white text on them fails WCAG AA. Body text on navy uses `slate-300` or
  lighter. axe runs on every page in `npm run test:e2e`.
- **Message buttons** use `MESSAGE_BUTTON_CLASS` and `ChannelIcon` from
  `src/components/ContactLink.tsx`, never their own colours, so WhatsApp and SMS stay consistent.
- **Copy** lives in `src/content/site.json`. Components fill it with `t()`.
- **Focus.** A global `:focus-visible` outline in `aqua` covers every control. Do not remove
  outlines.
- **Motion.** Decorative only. Reduced motion stops CSS animation (`index.css`), Motion
  animation (`MotionConfig reducedMotion="user"` in `main.tsx`) and the 3D scene (`HeroVisual`).
- **Accessible names.** Do not put an `aria-label` on a control that already shows text; the
  spoken name must contain the visible words (WCAG 2.5.3). Icon-only controls need one.

## Components and states

| Component | States to keep |
|---|---|
| `MessageLink` / `CallLink` | WhatsApp vs SMS by data; external links open in a new tab with `noopener` |
| `MessageBuilder` | problem → location → urgency → name → done; Start over at any step |
| `FAQ` | one panel open; `aria-expanded` and `aria-controls` on each question |
| `ServiceAreas` map | placeholder button first, sandboxed Google iframe after the click |
| `HeroVisual` | SVG illustration by default; 3D scene only on wide screens with motion and WebGL |
| `WorkGallery` | labelled placeholders until the business supplies real photos |
