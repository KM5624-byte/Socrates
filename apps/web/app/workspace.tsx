import Link from "next/link";
import { z } from "zod";
import AppShell from "../components/app-shell";
import { DataState, FindingStatus } from "../components/evidence";
import CatalogPanel from "./catalog-panel";
import { Hiring, Methods, Overview, Publications } from "./editorial";
import GlobalPanel from "./global-panel";
import { LaborEvidence, LaborFilters, LaborSeries, type Selection } from "./labor-panel";
import { PolicyEvidence, PolicyFilters, PolicyTimeline, type PolicyFilter } from "./policy-panel";
import ResearchPanel from "./research-panel";
import { sections, type Search, type Section } from "./sections";
import { read, type PolicyEvent, type Series, type Source } from "./view-data";

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const date = z.iso.date();
function valid(schema: z.ZodType<string>, value: unknown) {
  const result = schema.safeParse(value);
  return result.success ? result.data : "";
}

export default async function Workspace({ searchParams, section = "overview" }: {
  searchParams: Search; section?: Section;
}) {
  const view = sections.find((item) => item.id === section)!;
  const overview = section === "overview";
  const impact = section === "impact";
  const policyWorkspace = section === "regulations" || impact;
  const showLabor = overview || section === "labor" || impact;
  const showPolicy = overview || policyWorkspace;
  const path = overview ? "/" : `/${section}`;
  const query = await searchParams;
  const source = z.enum(["laus", "cps", "jolts"]).catch("laus").parse(query.source);
  const start = valid(month, query.start);
  const end = valid(month, query.end);
  const selection: Selection = {source, start, end, invalid: Boolean((query.start && !start) || (query.end && !end) || (start && end && start > end))};
  const policy: PolicyFilter = {
    jurisdiction: query.jurisdiction === "eu" ? "eu" : "nyc",
    milestone: typeof query.milestone === "string" ? query.milestone.slice(0,100) : "",
    from: valid(date, query.from), to: valid(date, query.to),
  };
  const filters = new URLSearchParams();
  if (!selection.invalid && start) filters.set("start", start);
  if (!selection.invalid && end) filters.set("end", end);
  const [data, events, catalog] = await Promise.all([
    showLabor ? read<Series>(`/api/v1/employment/${source}?${filters}`) : null,
    showPolicy || section === "labor" ? read<PolicyEvent[]>(`/api/v1/policy-events?jurisdiction=${encodeURIComponent(policy.jurisdiction === "eu" ? "European Union" : "New York City")}`) : null,
    overview || section === "catalog" ? read<Source[]>("/api/v1/datasets") : null,
  ]);
  const kinds = [...new Set(events?.map((event) => event.kind))];
  const milestone = kinds.includes(policy.milestone) ? policy.milestone : "";
  const validPolicyRange = !((query.from && !policy.from) || (query.to && !policy.to) || (policy.from && policy.to && policy.from > policy.to));
  const matching = events?.filter((event) => (!milestone || event.kind === milestone) &&
    (!validPolicyRange || ((!policy.from || event.date >= policy.from) && (!policy.to || event.date <= policy.to)))) ?? null;
  const selected = matching?.find((event) => event.id === query.event) ?? matching?.[0];
  const laborContext = {source, ...(start && {start}), ...(end && {end})};
  const policyContext = {
    jurisdiction: policy.jurisdiction,
    ...(milestone && {milestone}),
    ...(validPolicyRange && policy.from && {from: policy.from}),
    ...(validPolicyRange && policy.to && {to: policy.to}),
  };
  const linkedView = new URLSearchParams({...laborContext,...policyContext,...(selected && {event: selected.id})});
  const eventHref = (id: string) => `${impact ? "/impact" : "/regulations"}?${new URLSearchParams({...laborContext,...policyContext,event:id})}#evidence`;
  const overlay = source === "laus" && policy.jurisdiction === "nyc" ? (impact ? matching : events) ?? [] : [];
  const lab = <LaborSeries data={data} selection={selection} events={overlay}>
    <LaborFilters path={`${path}#explore`} selection={selection} data={data} context={{...policyContext,...(impact && selected && {event:selected.id})}} />
  </LaborSeries>;
  return <AppShell section={section}>
    <div className="intro">
      {overview && <p className="institution-label">Independent research observatory</p>}
      <h1>{overview ? "AI Labor & Employment Observatory" : view.label}</h1>
      <p>{view.description}</p>
    </div>
    {overview && <>
      <Overview catalog={catalog} />
      <div className="section-title"><h2>Current evidence</h2><Link href="/methods">How to interpret the data</Link></div>
      <div className="workspace" id="explore">
        {lab}
        <PolicyTimeline events={matching} jurisdiction={policy.jurisdiction} eventHref={eventHref}>
          <PolicyFilters path="/#policy" filter={policy} kinds={kinds} context={laborContext} advanced={false} />
        </PolicyTimeline>
      </div>
      <section className="panel prose overview-research"><h2>Research in development</h2><Link href="/publications">Accessibility and completeness of hiring disclosures</Link><p>New York City · Research protocol · Results pending corpus review</p></section>
    </>}
    {section === "labor" && <div className="workspace evidence-layout" id="explore">{lab}<LaborEvidence data={data} /></div>}
    {policyWorkspace && <div className="policy-grid">
      <section className="panel policy-controls"><h2>Policy filters</h2>
        <PolicyFilters path={`${path}#policy`} filter={{...policy,milestone}} kinds={kinds} context={laborContext} />
        {!validPolicyRange && <DataState title="Check the milestone dates" error>The timeline is shown without a date filter.</DataState>}
      </section>
      <div className="policy-canvas">
        <PolicyTimeline events={matching} jurisdiction={policy.jurisdiction} selectedId={selected?.id} eventHref={eventHref} />
        {impact ? <div id="explore">
          <div className="qualification">
            <FindingStatus qualified>Insufficient evidence for causal identification</FindingStatus>
            <p>{overlay.length ? "New York County is one part of the jurisdiction covered by the law. A timeline and one outcome series cannot identify a policy effect." : "The selected outcome geography has no validated alignment with this policy in AILEO."}</p>
            {policy.jurisdiction === "nyc" && <Link href={`/research?${new URLSearchParams({...laborContext,method:"policy-coverage"})}`}>Run the NYC coverage check</Link>}
          </div>
          {lab}
        </div> : <div className="panel next-step"><Link href={`/impact?${linkedView}`}>Compare this policy with labor-market outcomes</Link></div>}
      </div>
      <aside className="policy-inspector" id="evidence" aria-label="Evidence inspector"><PolicyEvidence event={selected} />{impact && <LaborEvidence data={data} />}</aside>
    </div>}
    {section === "research" && <ResearchPanel query={query} />}
    {section === "global" && <GlobalPanel selection={query.peer} indicator={query.indicator} />}
    {section === "catalog" && <CatalogPanel catalog={catalog} query={query} />}
    {section === "methods" && <Methods />}
    {section === "publications" && <Publications />}
    {section === "hiring" && <Hiring />}
  </AppShell>;
}
