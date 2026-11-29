# AILEO design system

The interface uses a navy research rail, warm canvas, flat white surfaces and policy-blue links. Panels separate tasks with boundaries and whitespace. Reserve teal for actions and analytical series, amber for evidence qualifications and red for operational failures. Policy milestones receive a neutral line treatment and carry a written label.

## Tokens

Semantic variables live in `apps/web/app/globals.css`. Tailwind maps canvas, surface, foreground, muted, primary and font families where utilities are appropriate.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#f7f8f6` | `#101b24` |
| Surface | `#ffffff` | `#182631` |
| Heading | `#152a3a` | `#edf4f7` |
| Body | `#344454` | `#cfdae0` |
| Muted | `#526372` | `#b3c3ce` |
| Policy link | `#24536a` | `#a5d9ed` |
| Focus | `#126d67` | `#98e6d9` |
| Observed chart series | `#14746d` | `#77d5c7` |
| Policy event line | `#92611f` | `#e5bb7c` |

Light is the default. The theme button persists a preference when local storage is available. Charts use the same semantic roles across modes and redraw when the preference changes. Body text uses an Inter-first system stack with no remote font request. Headings use 28–36, 19.5–24 and 17px depending on level and viewport. Body is 16px, controls and tables 14px, and metadata 12–13px where appropriate. Dates, numbers and IDs use tabular figures. Identifiers use monospace. Spacing follows 4px increments with 8, 16, 24 and 32px common.

## Patterns

- `AppShell` handles the grouped navigation, breadcrumb, search, mobile dialog and theme preference.
- `DataState` names operational, unavailable, and empty states. `FindingStatus` marks analytical interpretation separately.
- `EvidencePanel` combines source detail, provenance and a copyable citation in a collapsible disclosure.
- `LaborSeries` and `ChartLoader` pair a deferred chart with a keyboard-accessible table, series metadata, a CSV and a chart SVG. Missing observations remain gaps. The rate chart starts at zero. Policy markers are dashed and labeled in the legend.
- Table styles use scoped headers, sticky header rows in scroll regions, captions and right-aligned numeric values. The catalog pages results on the server and allows inline expansion for provenance.

Future forecast lines use the forecast role and a dashed analytical treatment, simulations use the simulation role, and estimates with intervals use a visibly labeled interval treatment. The current public chart renders only published estimates and policy markers. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
