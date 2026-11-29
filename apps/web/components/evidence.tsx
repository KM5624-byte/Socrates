import type { ReactNode } from "react";
import CopyCitation from "./copy-citation";

export function FindingStatus({ children, qualified = false }: { children: ReactNode; qualified?: boolean }) {
  return <span className={qualified ? "finding-status qualified" : "finding-status"}>{children}</span>;
}

export function DataState({ title, children, error = false }: { title: string; children: ReactNode; error?: boolean }) {
  return <div className={error ? "state state-error" : "state"} role={error ? "alert" : "status"}><strong>{title}</strong><p>{children}</p></div>;
}

export function EvidencePanel({ title = "Evidence and provenance", children, citation }: { title?: string; children: ReactNode; citation?: string }) {
  return <details className="panel evidence" open>
    <summary>{title}</summary>
    <div className="evidence-body">{children}{citation && <CopyCitation citation={citation} />}</div>
  </details>;
}
