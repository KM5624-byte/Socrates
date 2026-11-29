import Link from "next/link";
import { DataState, FindingStatus } from "../components/evidence";
import type { Source } from "./view-data";

const entryPoints = [
  { href: "/regulations", title: "Explore AI regulations", text: "Trace legal milestones to primary sources." },
  { href: "/labor", title: "Examine labor-market indicators", text: "Inspect published estimates and download a versioned series." },
  { href: "/hiring", title: "Investigate hiring transparency", text: "Review disclosure requirements and public oversight evidence." },
  { href: "/impact", title: "Compare policy and outcomes", text: "Align policy milestones with available indicators." },
];

export function Overview({ catalog }: { catalog: Source[] | null }) {
  const releases = catalog?.filter((item) => item.retrieval_status === "Validated" && item.last_successful_sync)
    .sort((a,b) => (b.last_successful_sync ?? "").localeCompare(a.last_successful_sync ?? "")).slice(0,4);
  return <div className="overview-grid">
    <section className="panel entry-panel">
      <h2>Start an investigation</h2>
      <ul className="entry-list">{entryPoints.map((item) => <li key={item.href}>
        <Link href={item.href}><span><strong>{item.title}</strong><small>{item.text}</small></span></Link>
      </li>)}</ul>
    </section>
    <section className="panel">
      <div className="panel-top"><h2>Latest verified data</h2><Link href="/catalog?validated=yes">Data catalog</Link></div>
      {releases?.length ? <ul className="release-list">{releases.map((item) => <li key={item.source_id}>
        <strong><a href={item.canonical_url}>{item.dataset_name}</a></strong>
        <span>{item.geographic_coverage}{item.temporal_coverage && ` · ${item.temporal_coverage}`}</span>
        <small>Retrieved {item.last_successful_sync?.slice(0,10)} UTC</small>
      </li>)}</ul> : <DataState title="Release information unavailable">Visit the catalog to check source coverage.</DataState>}
    </section>
  </div>;
}

export function Hiring() {
  return <div className="overview-grid">
    <section className="panel prose">
      <h2>New York City automated hiring disclosure</h2>
      <p>For covered use of automated employment decision tools, Local Law 144 requires an independent bias audit, publication of a summary and candidate or employee notice. Scope depends on the tool’s role in the decision.</p>
      <p><a href="https://www.nyc.gov/site/dca/about/automated-employment-decision-tools.page">NYC Department of Consumer and Worker Protection guidance</a></p>
      <p><a href="https://www.osc.ny.gov/state-agencies/audits/2025/12/02/enforcement-local-law-144-automated-employment-decision-tools">New York State Comptroller oversight report</a></p>
      <Link className="button" href="/regulations?jurisdiction=nyc&event=ll144-enforcement#evidence">Inspect enforcement evidence</Link>
    </section>
    <section className="panel prose">
      <h2>Disclosure corpus coverage</h2>
      <DataState title="Employer-level records unavailable">AILEO does not currently publish an employer-level audit corpus. Coverage and denominators would be needed to calculate disclosure rates.</DataState>
      <Link href="/publications">Read the disclosure review protocol</Link>
    </section>
  </div>;
}

export function Publications() {
  return <section className="panel prose">
    <h2>Research protocols</h2>
    <article className="editorial-item">
      <FindingStatus>Research protocol</FindingStatus>
      <h3>Accessibility and completeness of hiring disclosures</h3>
      <p>How accessible and complete are the audit summaries published under New York City Local Law 144? The protocol specifies capture dates, evidence locations, document attributes, and denominators for a 2023–2026 study.</p>
      <p className="small">New York City · Study design · Results pending corpus review</p>
      <a href="https://github.com/KM5624-byte/Socrates/blob/main/RESEARCH_METHODOLOGY.md">Read the protocol and methodology</a>
    </article>
    <DataState title="Publication coverage">No completed study is available in the publications index.</DataState>
  </section>;
}

export function Methods() {
  return <section className="panel prose reading">
    <h2>How to read the evidence</h2>
    <h3>Statistical estimates</h3>
    <p>Monthly U.S. series come from the Bureau of Labor Statistics. Global comparisons use annual modeled International Labour Organization estimates published by the World Bank. Frequencies, denominators and estimation methods are stated in each view.</p>
    <h3>Sources and revisions</h3>
    <p>Release identifiers pin a specific dataset version. Retrieval dates show when AILEO obtained the release. Missing source observations are marked as unavailable and left as gaps in charts.</p>
    <h3>Policy interpretation</h3>
    <p>A shared timeline can reveal timing and coverage. Causal identification requires a defensible design, compatible geographies and a comparison group.</p>
    <h3>Research outputs</h3>
    <p>Descriptive estimates summarize recorded data. Predictions and simulations have different assumptions and outputs. Inspect the method and diagnostics before comparing them.</p>
    <Link href="/catalog">Inspect dataset-level methods and limitations</Link>
  </section>;
}
