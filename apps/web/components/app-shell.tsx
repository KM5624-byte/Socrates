"use client";

import Link from "next/link";
import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { sections, type Section } from "../app/sections";
import ReleaseFeed from "./release-feed";

const groups = ["Investigate", "Analyze", "Resources"] as const;
const themeEvent = "aileo-theme";
function subscribe(listener: () => void) {
  window.addEventListener(themeEvent, listener);
  return () => window.removeEventListener(themeEvent, listener);
}

function Navigation({ section, onNavigate }: { section: Section; onNavigate?: () => void }) {
  return <nav aria-label="Main navigation">
    {groups.map((group) => <div className="nav-group" key={group}>
      <p>{group}</p>
      {sections.filter((item) => item.group === group).map(({id, label}) =>
        <Link href={id === "overview" ? "/" : `/${id}`} key={id}
          aria-current={section === id ? "page" : undefined} onClick={onNavigate}>{label}</Link>)}
    </div>)}
  </nav>;
}

function Brand() {
  return <Link href="/" className="brand"><strong>AILEO<span>.</span></strong><small>AI Labor &amp; Employment Observatory</small></Link>;
}

export default function AppShell({ section, children }: { section: Section; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  const view = sections.find((item) => item.id === section)!;
  function toggleTheme() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("aileo-theme", theme); } catch { /* Storage can be disabled. */ }
    window.dispatchEvent(new Event(themeEvent));
  }
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <div className={collapsed ? "app-shell rail-collapsed" : "app-shell"}>
      <aside className="side" aria-label="Workspace navigation">
        <Brand />
        <Navigation section={section} />
        <div className="rail-note">Independent research observatory</div>
      </aside>
      <div className="app-body">
        <header className="top"><div className="shell masthead">
          <div className="toolbar-context">
            <button className="button icon-button rail-toggle" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button>
            <button className="button icon-button mobile-toggle" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" aria-label="Open navigation"><Menu size={20} /></button>
            <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">AILEO</Link><span aria-hidden="true">/</span><span aria-current="page">{view.label}</span></nav>
          </div>
          <div className="toolbar-actions">
            <form action="/catalog" role="search" aria-label="Dataset search" className="top-search">
              <label className="sr-only" htmlFor="nav-search">Search datasets</label>
              <input id="nav-search" name="q" type="search" maxLength={100} placeholder="Search datasets" />
              <button className="button icon-button" type="submit" aria-label="Submit dataset search"><Search size={17} /></button>
            </form>
            <a className="button status-link" href="#release-status">Data status</a>
            <button className="button icon-button" aria-label={dark ? "Use light theme" : "Use dark theme"} onClick={toggleTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </div></header>
        <main id="main" className="shell" tabIndex={-1}>{children}</main>
        <footer className="bottom" id="release-status">
          <div className="shell footer-inner">
            <span>AILEO · Independent research observatory</span>
            <ReleaseFeed />
            <Link href="/methods">Methodology</Link>
          </div>
        </footer>
      </div>
    </div>
    <dialog ref={dialog} className="nav-drawer" aria-label="Workspace navigation">
      <div className="drawer-head"><Brand /><button className="button icon-button" onClick={() => dialog.current?.close()} aria-label="Close navigation"><X size={20} /></button></div>
      <Navigation section={section} onNavigate={() => dialog.current?.close()} />
    </dialog>
  </>;
}
