import type { components } from "@aileo/api-client";
import { api } from "./data";

export type Series = components["schemas"]["Series"];
export type Source = components["schemas"]["Source"];
export type PolicyEvent = components["schemas"]["PolicyEvent"];

export const seriesLabels = {
  laus: "New York County unemployment",
  cps: "U.S. unemployment",
  jolts: "U.S. job openings",
} as const;

export async function read<T>(path: string): Promise<T | null> {
  try {
    const response = await api(path);
    return response.ok ? await response.json() as T : null;
  } catch {
    return null;
  }
}
