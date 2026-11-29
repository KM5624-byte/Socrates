import Link from "next/link";
import { DataState } from "../components/evidence";
import type { SearchQuery } from "./sections";
import { seriesLabels, type Source } from "./view-data";

const pageSize = 8;

export default function CatalogPanel({ catalog, query }: { catalog: Source[] | null; query: SearchQuery }) {
  const term = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const validated = query.validated === "yes";
  const sort = query.sort === "publisher" ? "publisher" : "dataset_name";
  const results = catalog?.filter((item) =>
    (!validated || item.retrieval_status === "Validated") &&
    [item.dataset_name, item.publisher, item.geographic_coverage, item.series_id].some((value) => value?.toLowerCase().includes(term.toLowerCase())),
  ).sort((a,b) => a[sort].localeCompare(b[sort]));
  const pages = Math.max(1, Math.ceil((results?.length ?? 0) / pageSize));
  const number = typeof query.page === "string" && /^\d{1,5}$/.test(query.page) ? Number(query.page) : 1;
  const page = Math.min(Math.max(1, number), pages);
  function pageHref(value: number) {
    return `/catalog?${new URLSearchParams({q:term, validated:validated ? "yes" : "all", sort, page:String(value)})}#registry`;
  }

  return <section id="registry" className="panel catalog" aria-labelledby="registry-title">
    <h2 id="registry-title">Source registry</h2>
    <form action="/catalog#registry" className="filters">
      <label>Find a dataset<input type="search" name="q" maxLength={100} defaultValue={term} placeholder="Name, publisher, or series ID" /></label>
      <label>Availability<select name="validated" defaultValue={validated ? "yes" : "all"}><option value="all">All sources</option><option value="yes">Validated releases</option></select></label>
      <label>Sort by<select name="sort" defaultValue={sort}><option value="dataset_name">Dataset name</option><option value="publisher">Publisher</option></select></label>
      <button className="button primary" type="submit">Filter catalog</button><Link href="/catalog" className="text-control">Reset</Link>
    </form>
    {!results ? <DataState title="Catalog unavailable" error>The registry could not be retrieved.</DataState> :
      !results.length ? <DataState title="No matching sources">Change your search or clear the filters.</DataState> :
      <>
        <p className="small result-count">{results.length} {results.length === 1 ? "source" : "sources"} · Page {page} of {pages}</p>
        <div className="scroll wide-table" role="region" tabIndex={0} aria-label="Source registry table">
          <table><caption className="sr-only">Source registry results</caption><thead><tr><th scope="col">Dataset</th><th scope="col">Coverage</th><th scope="col">Status and retrieval</th><th scope="col">Reuse and provenance</th></tr></thead>
            <tbody>{results.slice((page-1)*pageSize,page*pageSize).map((item) => <tr key={item.source_id}>
              <th scope="row"><a href={item.canonical_url}>{item.dataset_name}</a><small>{item.publisher}</small>{item.series_id && <small><code>{item.series_id}</code></small>}</th>
              <td>{item.geographic_coverage}<small>{item.temporal_coverage}</small></td>
              <td>{item.retrieval_status}{item.last_successful_sync && <small>{item.last_successful_sync.slice(0,10)} UTC</small>}</td>
              <td>{item.license_url ? <a href={item.license_url}>{item.license}</a> : item.license}
                <details><summary>Dataset details</summary>{item.known_limitations && <p>{item.known_limitations}</p>}{item.attribution && <p>{item.attribution}</p>}
                  {item.dataset_version && <small>Release <code>{item.dataset_version}</code></small>}
                  {Object.hasOwn(seriesLabels, item.source_id) && <Link href={`/labor?source=${item.source_id}`}>Open labor series</Link>}
                </details>
              </td>
            </tr>)}</tbody>
          </table>
        </div>
        {pages > 1 && <nav className="pagination" aria-label="Catalog pages">{page > 1 && <Link className="button" href={pageHref(page-1)}>Previous page</Link>}{page < pages && <Link className="button" href={pageHref(page+1)}>Next page</Link>}</nav>}
      </>}
  </section>;
}
