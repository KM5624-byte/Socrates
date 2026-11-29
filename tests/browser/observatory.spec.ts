import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("filters a real series and exports the same months", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Unemployment rate" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "NYC Local Law 144" })).toBeVisible();
  await expect(page.locator(".chart svg").first()).toBeVisible();
  await page.getByLabel("Indicator").selectOption("jolts");
  await page.getByLabel("From", { exact: true }).fill("2024-01");
  await page.getByLabel("To", { exact: true }).fill("2024-02");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByRole("heading", { name: "Job openings" })).toBeVisible();
  await page.getByText("View monthly values and source notes").click();
  await expect(page.getByRole("rowheader", { name: "2024-01" })).toBeVisible();
  const exportPath = await page.getByRole("link", { name: "CSV" }).getAttribute("href");
  const response = await request.get(exportPath!);
  expect(response.ok()).toBeTruthy();
  const rows = (await response.text()).trim().split(/\r?\n/);
  expect(rows.length).toBe(3);
  expect(rows[1]).toMatch(/^2024-01,[\d.]+,thousands,[0-9a-f]{64},/);
  expect(rows[2]).toMatch(/^2024-02,[\d.]+,thousands,[0-9a-f]{64},/);
});

test("mobile layout fits horizontally and passes automated accessibility checks", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Unemployment rate" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map(({id, nodes}) => ({id, targets: nodes.map((node) => node.target)}))).toEqual([]);
});

test("switches to the EU timeline and hides incompatible policy overlays", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Jurisdiction").selectOption("eu");
  await page.getByRole("button", { name: "Show timeline" }).click();
  await expect(page.getByRole("heading", { name: "EU AI Act" })).toBeVisible();
  await expect(page.getByText("Consolidated text date")).toBeVisible();
  await expect(page.getByText("Dashed lines indicate months")).toHaveCount(0);
});

test("navigates workspaces and executes a reproducible coverage check", async ({ page, request }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Main navigation" });
  await menu.getByRole("link", { name: "Data catalog" }).click();
  await expect(page).toHaveURL(/\/catalog$/);
  await expect(menu.getByRole("link", { name: "Data catalog" })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "Research workbench" }).click();
  await expect(page).toHaveURL(/\/research$/);
  await page.getByLabel("Method").selectOption("policy-coverage");
  await page.getByRole("button", { name: "Run analysis" }).click();
  await expect(page.getByText(/Identification unsupported/)).toBeVisible();
  const href = await page.getByRole("link", {name: "Download run"}).getAttribute("href");
  const response = await request.get(href!);
  expect(response.ok()).toBeTruthy();
  const run = await response.json();
  expect(run.inference).toBe("identification_unsupported");
  expect(run.input.version).toMatch(/^[a-f0-9]{64}$/);
  expect(run.metrics.find((item: {label: string}) => item.label === "Enforcement month").value).toBe(1);
});

test("compares global annual estimates and exports their provenance", async ({ page, request }) => {
  await page.goto("/global");
  await page.getByLabel("Indicator").selectOption("SL.TLF.CACT.ZS");
  await page.getByLabel("Compare the U.S. with").selectOption("JPN");
  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page.getByRole("columnheader", { name: "Japan" })).toBeVisible();
  await expect(page.getByText("Labor force participation rate", { exact: true }).last()).toBeVisible();
  const href = await page.getByRole("link", { name: "Download release" }).getAttribute("href");
  const response = await request.get(href!);
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({ indicator: "SL.TLF.CACT.ZS", inference: "modeled_estimate", frequency: "annual" });
});

test("publishes release metadata and retains pinned BLS exports", async ({ request }) => {
  const feed = await request.get("/api/releases");
  expect(feed.ok()).toBeTruthy();
  expect(feed.headers()["cache-control"]).toBe("no-store");
  const { sources } = await feed.json();
  expect(sources).toHaveLength(6);
  expect(sources.find((item: { id: string }) => item.id === "cps").version).toMatch(/^[a-f0-9]{64}$/);
  const historical = await request.get("/api/export?source=cps&start=2024-01&end=2024-02&version=a58072605e4eaf36ecbb6386a14a9c1c18796fd638f8cdb2d76c8a1657a32f4a");
  expect(historical.ok()).toBeTruthy();
  expect((await historical.text()).trim().split(/\r?\n/)).toHaveLength(3);
});

test("retains timeline filters while inspecting and comparing policy evidence", async ({ page }) => {
  await page.goto("/regulations");
  await page.getByLabel("Milestone").selectOption("Enforcement began");
  await page.getByLabel("On or after").fill("2023-01-01");
  await page.getByRole("button", {name:"Show timeline"}).click();
  const event = page.getByRole("link", {name:"Enforcement began"});
  await expect(event).toBeVisible();
  await event.click();
  await expect(page).toHaveURL(/event=ll144-enforcement/);
  await expect(page.getByRole("link", {name:"Open primary source"})).toHaveAttribute("href", /nyc\.gov/);
  await page.getByRole("link", {name:"Compare this policy with labor-market outcomes"}).click();
  await expect(page).toHaveURL(/\/impact\?.*event=ll144-enforcement/);
  await expect(page.getByText("Insufficient evidence for causal identification")).toBeVisible();
  await expect(page.getByRole("link", {name:"Run the NYC coverage check"})).toBeVisible();
});

test("opens and dismisses the mobile navigation with keyboard focus", async ({ page }) => {
  await page.setViewportSize({width:375,height:850});
  await page.goto("/");
  const open = page.getByRole("button",{name:"Open navigation"});
  await open.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", {name:"Workspace navigation"});
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  await expect(open).toBeFocused();
  await open.click();
  await drawer.getByRole("link",{name:"AI Hiring Transparency"}).click();
  await expect(page.getByRole("heading",{name:"Disclosure corpus coverage"})).toBeVisible();
});

test("persists dark theme and passes the policy workspace accessibility scan", async ({ page }) => {
  await page.setViewportSize({width:1440,height:950});
  await page.goto("/regulations");
  await page.getByRole("button",{name:"Use dark theme"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  expect(violations.map(({id, nodes}) => ({id, targets:nodes.map(node => node.target)}))).toEqual([]);
});

test("searches the registry and exports a chart", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search datasets", {exact:true}).fill("LNS14000000");
  await page.getByRole("button", {name:"Submit dataset search"}).click();
  await expect(page.getByText("1 source · Page 1 of 1")).toBeVisible();
  await page.getByText("Dataset details", {exact:true}).click();
  await page.getByRole("link",{name:"Open labor series"}).click();
  await expect(page.locator(".chart svg").first()).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", {name:"Export chart SVG"}).click();
  expect((await download).suggestedFilename()).toMatch(/^LNS14000000-.+\.svg$/);
});
