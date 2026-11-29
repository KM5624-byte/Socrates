"use client";

import dynamic from "next/dynamic";

const Chart = dynamic(() => import("./series-chart"), {
  ssr: false,
  loading: () => <div className="chart chart-loading" role="status">Loading chart…</div>,
});

export default Chart;
