import Link from "next/link";
import { Download } from "lucide-react";
import Chart from "../components/chart-loader";
import { DataState, EvidencePanel, FindingStatus } from "../components/evidence";
import { seriesLabels, type PolicyEvent, type Series } from "./view-data";

export type Selection = { source: keyof typeof seriesLabels; start: string; end: string; invalid: boolean };

export function LaborFilters({ path, selection, data, context }: {
  path: string;
  selection: Selection;
  data: Series | null;
  context?: Record<string, string>;
}) {
  return <form action={path} method="get" className="filters">
    {context && Object.entries(context).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
    <label>Indicator<select name="source" defaultValue={selection.source}>
      {Object.entries(seriesLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <label>From<input type="month" name="start" defaultValue={selection.start || data?.release.first_month} /></label>
    <label>To<input type="month" name="end" defaultValue={selection.end || data?.release.last_month} /></label>
    <button className="button primary" type="submit">Apply filters</button>
    <Link href={path.split("#")[0]} className="text-control">Reset</Link>
  </form>;
}

export function LaborSeries({ data, selection, events, children }: {
  data: Series | null;
  selection: Selection;
  events: PolicyEvent[];
  children?: React.ReactNode;
}) {
  const rows = data?.observations ?? [];
  const missing = rows.filter((row) => row.value == null).length;
  const period = rows.length ? `${rows[0].month} to ${rows[rows.length - 1].month}` : "";
  const showsEvents = events.some((event) => rows.some((row) => row.month === event.date.slice(0, 7)));
  const exportParams = data && new URLSearchParams({
    source: selection.source, version: data.release.version,
    start: (!selection.invalid && selection.start) || data.release.first_month,
    end: (!selection.invalid && selection.end) || data.release.last_month,
  });
  return <section className="panel series" aria-labelledby="series-title">
    <div className="panel-top">
      <div><h2 id="series-title">{data?.source.dataset_name ?? "Labor-market series"}</h2>
        {data && <p className="subtitle">{data.source.geographic_coverage} · {data.source.adjustment}</p>}</div>
      {data && <FindingStatus>Published estimate</FindingStatus>}
    </div>
    {children}
    {selection.invalid && <DataState title="Check the date range" error>Enter valid months in ascending order. This view shows the full release.</DataState>}
    {!data ? <DataState title="Data service unavailable" error>Reload the page to retry.</DataState> :
      !rows.length ? <DataState title="No observations in this period">This release covers {data.release.first_month} to {data.release.last_month}.</DataState> :
      <>
        <p className="chart-meta">{period} · {data.source.unit === "percent" ? "Percent" : "Thousands"} · {rows.length - missing} reported {rows.length - missing === 1 ? "month" : "months"}</p>
        <Chart data={data} events={events} />
        {showsEvents && <p className="small legend"><span aria-hidden="true" /> Dashed lines indicate months with a policy milestone.</p>}
        {missing > 0 && <p className="small chart-note">{missing} {missing === 1 ? "month has" : "months have"} unavailable values, shown as gaps.</p>}
        <details className="table-disclosure"><summary>View monthly values and source notes</summary>
          <div className="scroll" role="region" tabIndex={0} aria-label="Monthly values table">
            <table><caption>{data.source.dataset_name} · {data.source.unit} · {period}</caption><thead><tr><th scope="col">Month</th><th scope="col" className="numeric">Value</th><th scope="col">Source notes</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.month}><th scope="row">{row.month}</th><td className="numeric">{row.value == null ? "Unavailable" : row.value.toLocaleString("en-US", {maximumFractionDigits: 3})}</td><td>{row.footnotes.join(" · ") || "None"}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      </>}
    {data && <footer className="series-footer">
      <p className="small"><a href={data.source.canonical_url}>Bureau of Labor Statistics</a> · <code>{data.source.series_id}</code></p>
      {rows.length > 0 && <a className="button" href={`/api/export?${exportParams}`}><Download size={16} aria-hidden="true" /> CSV</a>}
    </footer>}
  </section>;
}

export function LaborEvidence({ data }: { data: Series | null }) {
  if (!data) return null;
  const {source, release} = data;
  const retrieved = release.retrieved_at.slice(0, 10);
  return <EvidencePanel citation={`${source.publisher}. ${source.dataset_name}, ${source.geographic_coverage} (${source.series_id}). Release ${release.version}. Retrieved ${retrieved} UTC. ${source.canonical_url}`}>
    <dl className="evidence-list">
      <div><dt>Publisher and program</dt><dd><a href={source.canonical_url}>{source.publisher}</a> · {source.program}</dd></div>
      <div><dt>Release coverage</dt><dd>{release.first_month} to {release.last_month}</dd></div>
      <div><dt>Retrieved</dt><dd><time dateTime={release.retrieved_at}>{retrieved} UTC</time></dd></div>
      <div><dt>Version</dt><dd><code>{release.version}</code></dd></div>
    </dl>
    <p>{source.known_limitations}</p>
    {source.methodology_url && <a href={source.methodology_url}>Publisher methodology</a>}
  </EvidencePanel>;
}
