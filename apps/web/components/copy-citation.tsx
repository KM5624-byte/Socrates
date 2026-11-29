"use client";

import { useState } from "react";

export default function CopyCitation({ citation }: { citation: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setStatus("Citation copied.");
    } catch {
      setStatus("Clipboard unavailable. Select and copy the citation below.");
    }
  }
  return <div className="copy-citation">
    <button className="button" type="button" onClick={copy}>Copy citation</button>
    <span role="status">{status}</span>
    <details><summary>Citation text</summary><p>{citation}</p></details>
  </div>;
}
