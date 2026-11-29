import Link from "next/link";
import { DataState, EvidencePanel } from "../components/evidence";
import type { PolicyEvent } from "./view-data";

export type PolicyFilter = { jurisdiction: "nyc" | "eu"; milestone: string; from: string; to: string };

export function PolicyFilters({ path, filter, kinds, context, advanced = true }: {
  path: string; filter: PolicyFilter; kinds: string[]; context?: Record<string, string>; advanced?: boolean;
}) {
  return <form action={path} method="get" className={advanced ? "filters stacked" : "filters"}>
    {context && Object.entries(context).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
    <label>Jurisdiction<select name="jurisdiction" defaultValue={filter.jurisdiction}><option value="nyc">New York City</option><option value="eu">European Union</option></select></label>
    {advanced && <>
      <label>Milestone<select name="milestone" defaultValue={filter.milestone}><option value="">All milestones</option>{kinds.map((kind) => <option key={kind}>{kind}</option>)}</select></label>
      <label>On or after<input name="from" type="date" defaultValue={filter.from} /></label>
      <label>On or before<input name="to" type="date" defaultValue={filter.to} /></label>
    </>}
    <button className="button primary" type="submit">Show timeline</button>
    {advanced && <Link href={path.split("#")[0]} className="text-control">Reset</Link>}
  </form>;
}

export function PolicyTimeline({ events, jurisdiction, selectedId, eventHref, children }: {
  events: PolicyEvent[] | null; jurisdiction: PolicyFilter["jurisdiction"]; selectedId?: string;
  eventHref: (id: string) => string;
  children?: React.ReactNode;
}) {
  return <section className="panel timeline" id="policy" aria-labelledby="policy-title">
    <h2 id="policy-title">{jurisdiction === "eu" ? "EU AI Act" : "NYC Local Law 144"}</h2>
    <p className="subtitle">{jurisdiction === "eu" ? "European Union" : "New York City"} · Regulatory milestones</p>
    {children}
    {!events ? <DataState title="Timeline unavailable" error>The regulatory data service could not be reached.</DataState> :
      !events.length ? <DataState title="No matching milestones">Change the dates or choose a different milestone.</DataState> :
      <ol>{events.map((event) => <li key={event.id} className={event.id === selectedId ? "selected-event" : undefined}>
        <time dateTime={event.date}>{event.date}</time>
        <h3><Link aria-current={event.id === selectedId ? "true" : undefined} href={eventHref(event.id)}>{event.kind}</Link></h3>
        <p>{event.summary}</p>
      </li>)}</ol>}
  </section>;
}

export function PolicyEvidence({ event }: { event?: PolicyEvent }) {
  return <EvidencePanel title="Selected evidence" citation={event && `${event.instrument}. ${event.kind}, ${event.date}. ${event.jurisdiction}. ${event.source_url}`}>
    {event ? <>
      <h3>{event.kind}</h3><p>{event.summary}</p>
      <dl className="evidence-list">
        <div><dt>Instrument</dt><dd>{event.instrument}</dd></div>
        <div><dt>Milestone date</dt><dd><time dateTime={event.date}>{event.date}</time></dd></div>
        <div><dt>Jurisdiction</dt><dd>{event.jurisdiction}</dd></div>
      </dl>
      <a href={event.source_url}>Open primary source</a>
    </> : <p>Select a milestone to inspect its citation.</p>}
  </EvidencePanel>;
}
