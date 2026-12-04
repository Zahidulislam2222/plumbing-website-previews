# Accessibility and performance

## Accessibility (WCAG 2.2 AA)

| Requirement | How it is met | Evidence |
|---|---|---|
| No serious or critical automated violations | Contrast-checked colour tokens, labelled controls, landmark structure | axe on every page, phone and desktop |
| Keyboard use | Skip link first; every control reachable; menu closes with Escape; FAQ buttons announce state | Browser tests |
| Focus not obscured (2.4.11) | Scroll padding keeps focused elements clear of the fixed header and phone call bar | Browser test tabs through a whole page on phone and desktop |
| Visible focus | Global focus outline from the theme tokens | Lint rules and browser tests |
| Reduced motion | Animations and the 3D hero switch off when the visitor asks for reduced motion | Browser test |
| Text alternatives | Decorative icons hidden from assistive technology; ratings also given as text | Browser tests and axe |
| Works without JavaScript | Each page's no-script text gives the business name, preview notice and a call link | Browser test with JavaScript off |

## Performance (lab, throttled mid-range phone)

Measured with `test/perf/vitals.mjs`: 4x CPU slowdown, ~1.6 Mbit/s, 150 ms round trip, median
of three runs.

| Measure | Before | After | Objective |
|---|---|---|---|
| Transferred on first visit | 528 KB | 218 KB | ≤ 250 KB |
| Largest Contentful Paint | 3.76 s | 2.29–2.38 s | ≤ 2.5 s |
| Cumulative Layout Shift | 0.145 | 0.009–0.042 | ≤ 0.1 |
| Third-party requests on load | Fonts, images, map | 0 | 0 |

What made the difference: self-hosted variable fonts, removed stock images, the 3D hero loaded
only on wide screens with motion and WebGL, the map loaded only on request, and long-lived
caching of hashed assets.
