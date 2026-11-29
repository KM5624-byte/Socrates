# Design QA

## Before and after

| Screen | Baseline | Redesign |
| --- | --- | --- |
| Overview, 1440px | [Before](design-qa/before-overview-desktop.jpg) | [After](design-qa/after-overview-desktop.jpg) |
| Policy, 1440px | [Before](design-qa/before-policy-desktop.jpg) | [After](design-qa/after-policy-desktop.jpg) |
| Overview, 375px | [Before](design-qa/before-overview-mobile.jpg) | [After](design-qa/after-overview-mobile.jpg) |

Baseline capture used the local development server. The redesign capture used the production build. Both used the same verified source snapshot. Review found that the first policy selector label clipped in the narrow filter column. It was shortened for the final capture.

## Verified

- Production build, TypeScript and ESLint passed.
- Ten Playwright tests passed. They cover versioned CSV parity, EU filter changes, historical exports, Workbench diagnostics, annual comparisons, policy evidence drill-down, keyboard navigation and focus restoration, theme persistence, catalog search and chart SVG export.
- Ten routes fit without document-level overflow at 375, 768, 1280 and 1440 CSS pixels. The catalog intentionally scrolls inside its labeled table region. A Chrome DevTools Protocol override tested the equivalent of 200% viewport reflow on a 1280px window using 640 CSS pixels and 2× density. This does not replace a manual browser zoom and text-resize session.
- Automated axe scans of ten light-theme routes, the dark policy workspace, and the mobile overview reported zero WCAG 2.2 AA-tagged violations. Keyboard testing covered opening the drawer, Escape dismissal and focus restoration. Chart values have a scoped table alternative. A screen-reader session and a full conformance audit remain outstanding.
- Calculated contrast on white/dark surfaces was 10.00/10.85 for body text, 6.20/8.54 for muted text, 8.33/10.11 for links and 7.47/9.25 for primary button labels. Focus indicators measured 6.16/10.77 and control outlines 3.28/4.97 on the tested surfaces.

## Performance

Lighthouse 13.6.0 against the local production snapshot build. One default mobile lab run per page. These are controlled measurements. Field INP and other field Core Web Vitals require production traffic.

| Page | Performance | Accessibility | Largest Contentful Paint | Layout shift | Total Blocking Time |
| --- | ---: | ---: | ---: | ---: | ---: |
| Overview | 100 | 100 | 0.76s | 0 | 69ms |
| Policy Intelligence | 100 | 100 | 0.76s | 0 | 22ms |

Lighthouse scores reflect automated checks. Full accessibility conformance and representative performance on institutional networks still need independent verification. [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) · [Web Vitals](https://web.dev/articles/vitals)

## Remaining coverage

- The policy API contains NYC and EU milestones. Industry, occupation and provision-level filters need evidence relationships that the current dataset does not contain.
- Hiring displays official evidence and a corpus coverage state. Employer-level disclosure findings await source clearance and capture. Publications currently lists an existing research protocol.
- The public app has no account or administration flows to test. Hosted research jobs, causal estimation, uncertainty graphics and large-table virtualization remain outside this frontend release.
