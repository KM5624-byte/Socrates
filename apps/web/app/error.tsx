"use client";

import { DataState } from "../components/evidence";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="shell intro"><h1>AILEO workspace</h1>
    <DataState title="Workspace temporarily unavailable" error>Retry to reload the research view.</DataState>
    <button className="button primary" onClick={reset}>Retry</button>
  </main>;
}
