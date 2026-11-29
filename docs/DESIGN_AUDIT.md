# AILEO frontend audit

The baseline is the existing Next.js App Router application run locally against its verified release snapshot. Review covered the desktop sidebar, mobile navigation, labor search and export, NYC/EU timelines, global comparison, workbench, catalog and methodology. The app uses server-rendered page views, client ECharts and a client release poller. One workspace component combined navigation, data access, filters and most page content. The stylesheet declared an initial layout and then overrode its values in a second shell layer.

| Current implementation | Friction and consequence | Severity | Change and expected benefit | Priority |
| --- | --- | --- | --- | --- |
| Overview starts with a raw series chart beside a policy timeline | It resembles a generic dashboard despite having real data. Researchers have to infer which workspace serves a specific question | High | Start with investigative paths, verified releases, and explicit methods. Preserve direct access to the working chart and timeline | P0 |
| Policy timeline is a jurisdiction dropdown and long list | Reading the source, choosing an event, and inspecting an outcome require separate workflows and lost filter context | High | Coordinate filters, selected event, evidence and an outcome view through URL state | P0 |
| Mobile primary navigation scrolls sideways | Hidden destinations lack a clear affordance and the nav competes for first-screen space | High | Use a focus-managed mobile menu and grouped desktop navigation | P0 |
| Source identifiers appear in truncated footer labels | Readers cannot easily recover the retrieval date, selected range, full version or cite the view | High | Show provenance adjacent to the chart and provide copyable citations | P0 |
| Chart hover is pointer-dependent and the numeric table is minimal | Keyboard research requires switching representations. Unit and null handling have weak visual prominence | High | Preserve a complete keyboard-accessible data table, use explicit units, add sample counts, SVG export and a missing-data note | P0 |
| Global data table and catalog have inconsistent columns and scroll behavior | Precise comparison and source discovery take longer | Medium | Use scoped headers, aligned numerals, clearer filters and paging | P1 |
| Dark mode follows OS only and CSS repeats sizing rules | Theme choice is implicit and visual hierarchy varies across routes | Medium | Default to light with explicit persistent dark mode, one semantic token hierarchy, unified controls and spacing | P1 |
| Workbench renders multiple metric tiles and limited status context | Tiles give counts and actual estimates equal prominence. Identification limits can look like execution failures | High | Use a results table and distinguish research interpretation from operational errors | P0 |
| Methods view repeats one series disclaimer | Readers cannot discover versioning, statistical distinctions or publication coverage | Medium | Create a methodological reading page, with explicit states for unserved research modules | P1 |

## Preserve

Retain source-backed observations, URL-addressable filters, primary-source links, release pinning, CSV and JSON routes, chart gaps, separate global modeled estimates, and explicit unsupported causal identification. Reuse the responsive single-column fallback and static snapshot integration.

## References

GOV.UK informed type rhythm, USWDS informed table and keyboard patterns, FRED informed source and release visibility, and Bloomberg informed fast task switching and coordinated analysis. AILEO has its own visual identity and makes its independence explicit. [GOV.UK type scale](https://design-system.service.gov.uk/styles/type-scale/) · [USWDS tables](https://designsystem.digital.gov/components/table/) · [FRED](https://fred.stlouisfed.org/) · [Bloomberg Terminal](https://professional.bloomberg.com/products/bloomberg-terminal/)
