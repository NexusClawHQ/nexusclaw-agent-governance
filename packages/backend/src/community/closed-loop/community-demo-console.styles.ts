/**
 * Console stylesheet — design tokens + 3-pane enterprise layout.
 *
 * Part of the single static demo console (see community-demo-console.page.ts).
 * Keeps the unified :root token table verified by dashboard tokens.guard.spec.ts.
 * Constraint: zero external resources — no fonts, CDNs, imports or url().
 */
export const COMMUNITY_DEMO_CONSOLE_STYLES = `
  /* ---- design tokens (unified table, spec showcase-visual-refinement §2) ---- */
  :root {
    color-scheme: light;
    /* surfaces & ink */
    --bg: #f5f7fa; --card: #ffffff; --ink: #17233d; --muted: #68738a;
    --line: #e5e9f0; --line-strong: #d4dae4; --panel-2: #f2f5f9;
    /* brand */
    --brand: #3056d3; --brand-ink: #ffffff; --brand-soft: #edf1fe;
    /* semantics */
    --ok: #0f7a4a; --ok-bg: #e6f5ee;
    --warn: #9a6408; --warn-bg: #fdf3e0;
    --err: #b33131; --err-bg: #fbeaea;
    --idle: #68738a; --idle-bg: #f2f5f9;
    --run: #1d4fd8; --run-bg: #e8effd;
    /* timeline */
    --tl-line: #d7dce6; --tl-dot: #ffffff; --tl-dot-ring: #3056d3;
    /* json highlighting */
    --json-bg: #0f1626; --json-ink: #d7e0f5;
    --hl-key: #8ab4ff; --hl-str: #9ad7a0; --hl-num: #f0b875; --hl-bool: #e0a3e0; --hl-null: #9aa6bd;
    /* scale */
    --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 20px; --sp-6: 24px; --sp-7: 32px;
    --radius-sm: 6px; --radius-md: 10px; --radius-lg: 14px;
    --shadow-1: 0 1px 2px rgba(23, 35, 61, .05);
    --shadow-2: 0 6px 24px rgba(23, 35, 61, .08);
    --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    --nav-w: 228px; --rail-w: 276px; --header-h: 56px;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font: 13.5px/1.55 -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif; background: var(--bg); color: var(--ink); font-variant-numeric: tabular-nums; }
  a { color: var(--brand); text-decoration: none; }
  a:hover { text-decoration: underline; }
  :focus-visible { outline: 2px solid var(--brand); outline-offset: 1px; }
  .hidden { display: none !important; }
  .mono { font-family: var(--font-mono); font-size: 12px; }
  .muted { color: var(--muted); }
  .nowrap { white-space: nowrap; }

  /* ---- top utility bar (light enterprise) ---- */
  header {
    display: flex; align-items: center; gap: var(--sp-3);
    height: var(--header-h); padding: 0 var(--sp-5);
    background: var(--card); color: var(--ink);
    border-bottom: 1px solid var(--line);
    position: sticky; top: 0; z-index: 20;
  }
  .brandmark {
    width: 28px; height: 28px; border-radius: var(--radius-sm);
    background: var(--brand); color: var(--brand-ink);
    font-weight: 700; display: grid; place-items: center; font-size: 13px; flex-shrink: 0;
  }
  header .brand { font-weight: 650; font-size: 14px; }
  header .sub { color: var(--muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  header .spacer { flex: 1; }
  header button, header a.head-link {
    background: var(--card); border: 1px solid var(--line-strong); color: var(--ink);
    border-radius: var(--radius-sm); height: 30px; padding: 0 10px;
    display: inline-flex; align-items: center; gap: 6px;
    cursor: pointer; font-size: 12.5px; text-decoration: none; white-space: nowrap;
  }
  header button:hover, header a.head-link:hover { border-color: var(--brand); color: var(--brand); background: var(--brand-soft); }
  header button.active-toggle { background: var(--brand-soft); border-color: var(--brand); color: var(--brand); font-weight: 600; }
  .cmd-trigger { background: var(--panel-2) !important; color: var(--muted) !important; min-width: 170px; justify-content: space-between; }
  .kbd {
    display: inline-flex; align-items: center; justify-content: center;
    min-width: 18px; height: 18px; padding: 0 4px;
    border: 1px solid var(--line-strong); border-radius: 4px;
    background: var(--card); color: var(--muted);
    font-family: var(--font-mono); font-size: 10.5px; line-height: 1;
  }
  .model-badge { border-radius: 999px; padding: 2px 10px; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .model-badge.m-smoke { color: var(--idle); background: var(--idle-bg); border: 1px solid var(--line); }
  .model-badge.m-byo { color: var(--run); background: var(--run-bg); border: 1px solid var(--line-strong); }
  .model-note { background: var(--brand-soft); color: var(--brand); border-bottom: 1px solid var(--line); padding: var(--sp-2) var(--sp-5); font-size: 12.5px; }

  /* ---- 3-pane shell ---- */
  .shell {
    display: grid;
    grid-template-columns: var(--nav-w) minmax(0, 1fr) var(--rail-w);
    min-height: calc(100vh - var(--header-h));
  }
  .shell.rail-collapsed { grid-template-columns: var(--nav-w) minmax(0, 1fr); }
  .shell.rail-collapsed .right-rail { display: none; }

  .side-nav {
    position: sticky; top: var(--header-h); height: calc(100vh - var(--header-h));
    overflow-y: auto; display: flex; flex-direction: column; gap: var(--sp-4);
    padding: var(--sp-4) var(--sp-3);
    background: var(--card); border-right: 1px solid var(--line);
  }
  .nav-group-label {
    font-size: 11px; font-weight: 650; letter-spacing: .06em;
    text-transform: uppercase; color: var(--muted); padding: 0 var(--sp-2) var(--sp-1);
  }
  .tabs { display: flex; flex-direction: column; gap: 2px; }
  .tabs button {
    font: inherit; text-align: left; display: flex; align-items: center; gap: 8px;
    padding: 8px 10px; border-radius: var(--radius-sm);
    border: none; background: transparent; color: var(--muted); cursor: pointer;
    font-size: 13px; font-weight: 500; position: relative;
  }
  .tabs button:hover { color: var(--ink); background: var(--panel-2); }
  .tabs button.active { background: var(--brand-soft); color: var(--brand); font-weight: 600; }
  .tabs .badge {
    margin-left: auto; background: var(--warn-bg); color: var(--warn);
    border-radius: 999px; font-size: 11px; font-weight: 650; padding: 0 7px; line-height: 18px;
  }
  .side-link {
    display: flex; align-items: center; gap: 8px; padding: 7px 10px;
    border-radius: var(--radius-sm); color: var(--ink); font-size: 12.5px; font-weight: 500;
  }
  .side-link:hover { background: var(--panel-2); text-decoration: none; color: var(--brand); }
  .side-foot {
    margin-top: auto; padding-top: var(--sp-3); border-top: 1px solid var(--line);
    font-size: 11.5px; color: var(--muted); line-height: 1.45;
  }

  main { min-width: 0; padding: var(--sp-5) var(--sp-6) 48px; }

  /* ---- right-side navigation & inspector rail ---- */
  .right-rail {
    position: sticky; top: var(--header-h); height: calc(100vh - var(--header-h));
    overflow-y: auto; display: flex; flex-direction: column;
    background: var(--panel-2); border-left: 1px solid var(--line);
  }
  .rail-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px var(--sp-3) 10px var(--sp-4);
    background: var(--card); border-bottom: 1px solid var(--line);
    font-size: 12px; font-weight: 650;
  }
  .rail-close {
    border: none; background: transparent; color: var(--muted);
    cursor: pointer; font-size: 16px; line-height: 1; padding: 2px 6px; border-radius: var(--radius-sm);
  }
  .rail-close:hover { background: var(--panel-2); color: var(--ink); }
  .rail-section {
    padding: var(--sp-3) var(--sp-4); border-bottom: 1px solid var(--line);
    display: flex; flex-direction: column; gap: 7px;
  }
  .rail-section:last-child { border-bottom: none; }
  .rail-label {
    font-size: 11px; font-weight: 650; letter-spacing: .06em; text-transform: uppercase;
    color: var(--muted); display: flex; justify-content: space-between; align-items: center;
  }
  .rail-kv { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 5px var(--sp-2); margin: 0; font-size: 12px; }
  .rail-kv dt { color: var(--muted); }
  .rail-kv dd { margin: 0; font-weight: 600; text-align: right; }
  .rail-nav-btn {
    display: flex; align-items: center; justify-content: space-between;
    width: 100%; text-align: left; border: none; background: transparent;
    padding: 4px 8px; border-radius: var(--radius-sm); font-size: 12.5px; color: var(--muted); cursor: pointer;
  }
  .rail-nav-btn:hover { background: var(--card); color: var(--ink); }
  .rail-queue-item {
    display: flex; flex-direction: column; gap: 2px; width: 100%; text-align: left;
    padding: 7px 9px; border: 1px solid var(--line); border-radius: var(--radius-sm);
    background: var(--card); color: var(--ink); cursor: pointer; font-size: 12px;
  }
  .rail-queue-item:hover { border-color: var(--brand); background: var(--brand-soft); }
  .rail-legend-row { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--muted); }

  /* ---- primitives & cards ---- */
  .card {
    background: var(--card); border: 1px solid var(--line);
    border-radius: var(--radius-md); padding: var(--sp-4); margin-bottom: var(--sp-4);
    box-shadow: var(--shadow-1);
  }
  .card.flush { padding: 0; overflow: hidden; }
  .row { display: flex; gap: var(--sp-3); align-items: center; flex-wrap: wrap; }
  .spacer { flex: 1; }
  label { font-size: 12.5px; color: var(--muted); font-weight: 500; }
  input[type=text], input[type=password], input[type=search], textarea, select {
    font: inherit; padding: 7px 10px; border: 1px solid var(--line-strong);
    border-radius: var(--radius-sm); background: var(--card); color: var(--ink);
  }
  textarea { width: 100%; min-height: 82px; resize: vertical; }
  .btn {
    font: inherit; font-size: 12.5px; font-weight: 600;
    padding: 7px 14px; border-radius: var(--radius-sm);
    border: 1px solid var(--brand); background: var(--brand); color: var(--brand-ink); cursor: pointer;
  }
  .btn:hover { opacity: .92; }
  .btn.secondary { background: var(--card); color: var(--ink); border-color: var(--line-strong); font-weight: 500; }
  .btn.secondary:hover { border-color: var(--brand); color: var(--brand); }
  .btn.danger { background: var(--card); color: var(--err); border-color: var(--err); }
  .btn.sm { padding: 4px 10px; font-size: 12px; }
  .btn:disabled { opacity: .5; cursor: default; }

  .scenario-strip { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--sp-3); margin-bottom: var(--sp-3); }
  .scenario-card {
    text-align: left; padding: var(--sp-3); border: 1px solid var(--line);
    border-radius: var(--radius-md); background: var(--panel-2); cursor: pointer;
    display: flex; flex-direction: column; gap: 4px; color: var(--ink);
  }
  .scenario-card:hover { border-color: var(--brand); background: var(--brand-soft); }
  .scenario-card-title { font-weight: 650; font-size: 13px; display: flex; justify-content: space-between; align-items: center; gap: 6px; }
  .scenario-card-desc { font-size: 12px; color: var(--muted); }

  .toolbar {
    display: flex; align-items: center; gap: var(--sp-2); flex-wrap: wrap;
    padding: 10px var(--sp-4); border-bottom: 1px solid var(--line); background: var(--panel-2);
  }
  .toolbar h3 { margin: 0; font-size: 13.5px; }
  .kpi-strip {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
    border: 1px solid var(--line); border-radius: var(--radius-md);
    background: var(--card); margin-bottom: var(--sp-4); overflow: hidden;
  }
  .kpi-cell { padding: var(--sp-3) var(--sp-4); border-right: 1px solid var(--line); display: flex; flex-direction: column; gap: 2px; }
  .kpi-cell:last-child { border-right: none; }
  .kpi-label { font-size: 11.5px; color: var(--muted); }
  .kpi-val { font-size: 20px; font-weight: 650; }
  .facets { display: flex; gap: 4px; flex-wrap: wrap; }
  .facet {
    border: 1px solid var(--line-strong); background: var(--card); color: var(--muted);
    border-radius: 999px; font-size: 11.5px; padding: 3px 9px; cursor: pointer;
  }
  .facet.active { background: var(--brand-soft); border-color: var(--brand); color: var(--brand); font-weight: 600; }

  .chip { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 600; white-space: nowrap; }
  .chip.s-pending    { color: var(--idle); background: var(--idle-bg); }
  .chip.s-running    { color: var(--run); background: var(--run-bg); }
  .chip.s-guardrail_pending { color: var(--warn); background: var(--warn-bg); }
  .chip.s-done       { color: var(--ok); background: var(--ok-bg); }
  .chip.s-failed, .chip.s-timeout { color: var(--err); background: var(--err-bg); }
  .chip.s-cancelled  { color: var(--idle); background: var(--idle-bg); }
  .chip.r-L1 { color: var(--run); background: var(--run-bg); }
  .chip.r-L3 { color: var(--warn); background: var(--warn-bg); }
  .chip.r-DENY { color: var(--err); background: var(--err-bg); }
  .chip.verdict-passed { color: var(--ok); background: var(--ok-bg); }
  .chip.verdict-denied { color: var(--err); background: var(--err-bg); }
  .chip.verdict-escalated { color: var(--warn); background: var(--warn-bg); }
  .chip.action-type { color: var(--muted); background: var(--idle-bg); font-family: var(--font-mono); font-weight: 500; }

  .kv { display: grid; grid-template-columns: max-content 1fr; gap: 3px 14px; font-size: 12.5px; }
  .kv dt { color: var(--muted); } .kv dd { margin: 0; word-break: break-all; }

  /* ---- audit timeline ---- */
  .timeline { position: relative; margin: var(--sp-3) 0 var(--sp-1) 7px; border-left: 2px solid var(--tl-line); display: flex; flex-direction: column; gap: var(--sp-2); padding-left: 10px; }
  .node { position: relative; }
  .node::before { content: ""; position: absolute; left: -16px; top: 10px; width: 10px; height: 10px; border-radius: 50%; background: var(--tl-dot); border: 2px solid var(--tl-dot-ring); }
  .node.n-err::before { border-color: var(--err); }
  .node.n-warn::before { border-color: var(--warn); }
  .node.n-ok::before { border-color: var(--ok); }
  .node-head { display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; width: 100%; text-align: left; font: inherit; background: transparent; border: none; padding: var(--sp-1) 0; cursor: pointer; color: var(--ink); border-radius: var(--radius-sm); }
  .node-head:hover { color: var(--brand); }
  .node-head .caret { color: var(--muted); font-size: 11px; width: 12px; }
  .node.collapsed .caret { transform: rotate(-90deg); }
  .node-body { border: 1px solid var(--line); padding: var(--sp-2) var(--sp-3); margin: var(--sp-1) 0; background: var(--panel-2); border-radius: var(--radius-sm); }
  .node.collapsed .node-body { display: none; }
  .node-body .m { color: var(--muted); font-size: 12px; }
  .node-body .pair { margin: var(--sp-1) 0; }
  .node-body .pair .m { display: block; }

  pre.json { background: var(--json-bg); color: var(--json-ink); padding: var(--sp-3); border-radius: var(--radius-md); overflow: auto; white-space: pre-wrap; word-break: break-word; font-size: 12px; font-family: var(--font-mono); max-height: 280px; margin: var(--sp-1) 0; }
  .hl-key { color: var(--hl-key); } .hl-str { color: var(--hl-str); }
  .hl-num { color: var(--hl-num); } .hl-bool { color: var(--hl-bool); } .hl-null { color: var(--hl-null); }

  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--line); vertical-align: middle; }
  th { color: var(--muted); font-weight: 600; font-size: 11.5px; background: var(--card); white-space: nowrap; }
  tr.click { cursor: pointer; } tr.click:hover { background: var(--panel-2); }

  .approval { border: 1px solid var(--line-strong); border-radius: var(--radius-md); padding: var(--sp-4); margin-bottom: var(--sp-3); background: var(--card); box-shadow: var(--shadow-2); transition: opacity .35s ease; }
  .approval .title { font-weight: 600; display: flex; gap: var(--sp-2); align-items: center; flex-wrap: wrap; }
  .approval .desc { color: var(--muted); margin: var(--sp-1) 0; }
  .approval.resolved { opacity: 0; }

  .login-wrap { max-width: 420px; margin: 72px auto; }
  .empty { color: var(--muted); padding: var(--sp-5) var(--sp-4); text-align: center; }
  .error { color: var(--err); font-size: 12.5px; margin-top: var(--sp-2); white-space: pre-wrap; }
  .hint { background: var(--run-bg); color: var(--run); border-radius: var(--radius-sm); padding: var(--sp-2) var(--sp-3); font-size: 12.5px; margin-bottom: var(--sp-3); border: 1px solid var(--line-strong); }
  section h3 { margin: var(--sp-4) 0 var(--sp-2); font-size: 13.5px; }

  /* ---- command palette ---- */
  dialog.cmd-dialog {
    width: min(520px, calc(100vw - 32px)); padding: 0;
    border: 1px solid var(--line-strong); border-radius: var(--radius-lg);
    background: var(--card); color: var(--ink); box-shadow: var(--shadow-2);
    margin-top: 12vh; overflow: hidden; z-index: 100;
  }
  dialog.cmd-dialog::backdrop { background: rgba(23, 35, 61, .28); }
  .cmd-head { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid var(--line); }
  .cmd-input { flex: 1; border: none !important; outline: none !important; padding: 4px; font-size: 13.5px; }
  .cmd-list { max-height: 300px; overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; }
  .cmd-item {
    display: flex; align-items: center; justify-content: space-between;
    border: none; background: transparent; padding: 8px 10px; border-radius: var(--radius-sm);
    font-size: 13px; color: var(--ink); cursor: pointer; text-align: left;
  }
  .cmd-item:hover, .cmd-item.selected { background: var(--brand-soft); color: var(--brand); }

  @media (max-width: 1200px) {
    .shell { grid-template-columns: var(--nav-w) minmax(0, 1fr); }
    .right-rail { position: fixed; top: var(--header-h); right: 0; bottom: 0; height: auto; box-shadow: var(--shadow-2); z-index: 35; }
  }
  @media (max-width: 820px) {
    header { flex-wrap: wrap; height: auto; min-height: var(--header-h); padding: var(--sp-2) var(--sp-3); }
    header .sub, .cmd-trigger { display: none; }
    .shell, .shell.rail-collapsed { grid-template-columns: 1fr; }
    .side-nav { position: static; height: auto; border-right: none; border-bottom: 1px solid var(--line); padding: var(--sp-2); }
    .tabs { flex-direction: row; overflow-x: auto; }
    .nav-group-label, .side-foot { display: none; }
    .scenario-strip, .kpi-strip { grid-template-columns: 1fr; }
    main { padding: var(--sp-3); }
    .kv { grid-template-columns: 1fr; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition-duration: 0.001ms !important; animation-duration: 0.001ms !important; }
  }
`;
