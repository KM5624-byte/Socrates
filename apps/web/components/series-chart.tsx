"use client";

import { useEffect, useRef, useState } from "react";
import { init, use as registerCharts } from "echarts/core";
import { LineChart } from "echarts/charts";
import { AriaComponent, GridComponent, MarkLineComponent, TooltipComponent } from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import type { components } from "@aileo/api-client";

registerCharts([LineChart, AriaComponent, GridComponent, MarkLineComponent, TooltipComponent, SVGRenderer]);

export default function SeriesChart({ data, events }: {
  data: components["schemas"]["Series"];
  events: components["schemas"]["PolicyEvent"][];
}) {
  const container = useRef<HTMLDivElement>(null);
  const [exportStatus, setExportStatus] = useState("");
  function downloadChart() {
    const svg = container.current?.querySelector("svg");
    if (!svg) { setExportStatus("Chart is loading."); return; }
    const copy = svg.cloneNode(true) as SVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.style.background = getComputedStyle(document.documentElement).getPropertyValue("--surface");
    const description = document.createElementNS("http://www.w3.org/2000/svg", "desc");
    description.textContent = `${data.source.dataset_name} · ${data.source.geographic_coverage} · ${data.source.unit} · ${data.observations[0]?.month} to ${data.observations.at(-1)?.month}. ${data.source.publisher}, ${data.source.series_id}. Release ${data.release.version}.`;
    copy.prepend(description);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${data.source.series_id}-${data.release.version.slice(0, 12)}.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportStatus("Chart export requested.");
  }
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const chart = init(node, undefined, { renderer: "svg" });
    function plot() {
      const css = getComputedStyle(document.documentElement);
      const color = (name: string) => css.getPropertyValue(name).trim();
      const markers = [...new Set(events.map((event) => event.date.slice(0, 7)))];
      chart.setOption({
        animation: false,
        textStyle: { color: color("--muted"), fontFamily: "system-ui" },
        aria: { enabled: true, label: { description: `${data.source.dataset_name}, ${data.source.geographic_coverage}. Monthly values and notes are available in the table below.` } },
        grid: { top: 28, bottom: 35, left: 55, right: 22 },
        tooltip: { trigger: "axis", renderMode: "richText", valueFormatter: (value: unknown) =>
          value == null || value === "-" ? "Unavailable" : `${value}${data.source.unit === "percent" ? "%" : " thousand"}` },
        xAxis: { type: "category", boundaryGap: false, data: data.observations.map((row) => row.month),
          axisLine: { lineStyle: { color: color("--line") } }, axisLabel: { hideOverlap: true, color: color("--muted") } },
        yAxis: { type: "value", min: 0, splitNumber: 5,
          axisLabel: { color: color("--muted"), formatter: data.source.unit === "percent" ? "{value}%" : "{value}" },
          splitLine: { lineStyle: { color: color("--chart-grid") } } },
        series: [{ type: "line", name: data.source.dataset_name, showSymbol: data.observations.length < 2,
          connectNulls: false, lineStyle: { color: color("--chart-observed"), width: 3 }, itemStyle: { color: color("--chart-observed") },
          data: data.observations.map((row) => row.value),
          markLine: { symbol: "none", silent: true, label: { show: false }, lineStyle: { color: color("--event"), type: "dashed" },
            data: markers.filter((month) => data.observations.some((row) => row.month === month)).map((month) => ({ xAxis: month })) } }],
      });
    }

    const size = new ResizeObserver(() => chart.resize());
    size.observe(node);
    window.addEventListener("aileo-theme", plot);
    plot();
    return () => { size.disconnect(); window.removeEventListener("aileo-theme", plot); chart.dispose(); };
  }, [data, events]);
  return <><div className="chart" ref={container} /><div className="chart-actions"><span className="sr-only" role="status">{exportStatus}</span><button className="button" type="button" onClick={downloadChart}>Export chart SVG</button></div></>;
}
