/**
 * Console document body markup (login, 3-pane shell, tabs, right rail, command palette).
 *
 * Part of the single static demo console (see community-demo-console.page.ts).
 * Guard invariants: zero external resources, zero inline event handlers,
 * role="tablist" with exactly 3 role="tab" controls and aria-labelledby panels.
 */
export const COMMUNITY_DEMO_CONSOLE_BODY = `
<header>
  <span class="brandmark" aria-hidden="true">N</span>
  <span class="brand">NexusClaw</span>
  <span class="sub" data-i18n="app.subtitle"></span>
  <span class="spacer"></span>
  <button type="button" id="cmdBtn" class="cmd-trigger"><span data-i18n="cmd.trigger"></span><span class="kbd">⌘K</span></button>
  <span class="model-badge m-smoke hidden" id="modelBadge" role="button" tabindex="0"></span>
  <a class="head-link" href="/app" data-i18n="app.showcase"></a>
  <button type="button" id="railToggle" class="active-toggle" aria-expanded="true" aria-controls="rightRail" data-i18n="rail.toggle"></button>
  <button type="button" id="langToggle"></button>
  <button type="button" id="signOut" class="hidden" data-i18n="app.signOut"></button>
</header>
<div class="model-note hidden" id="modelNote"></div>

<div id="loginView" class="card login-wrap">
  <h2 style="margin-top:0;" data-i18n="login.title"></h2>
  <p class="muted" data-i18n="login.hint"></p>
  <div class="row" style="margin-bottom:10px;"><label style="width:88px;" for="username" data-i18n="login.username"></label><input type="text" id="username" value="demo" style="flex:1"></div>
  <div class="row" style="margin-bottom:14px;"><label style="width:88px;" for="password" data-i18n="login.password"></label><input type="password" id="password" value="nexusclaw-demo" style="flex:1"></div>
  <button class="btn" id="signIn" data-i18n="login.submit"></button>
  <div class="error" id="loginError"></div>
</div>

<div id="appView" class="shell hidden">
  <nav class="side-nav" aria-label="Primary navigation">
    <div class="nav-group-label" data-i18n="nav.group.main"></div>
    <div class="tabs" role="tablist" aria-label="console views">
      <button type="button" data-tab="run" role="tab" aria-selected="true" aria-controls="tab-run" id="tabbtn-run" class="active" data-i18n="tab.run"></button>
      <button type="button" data-tab="approvals" role="tab" aria-selected="false" aria-controls="tab-approvals" id="tabbtn-approvals" tabindex="-1" data-i18n="tab.approvals"></button>
      <button type="button" data-tab="audit" role="tab" aria-selected="false" aria-controls="tab-audit" id="tabbtn-audit" tabindex="-1" data-i18n="tab.audit"></button>
    </div>
    <div class="nav-group-label" data-i18n="nav.group.links"></div>
    <a class="side-link" href="/app" data-i18n="app.showcase"></a>
    <a class="side-link" href="/source" data-i18n="nav.source"></a>
    <div class="side-foot" data-i18n="app.demoNote"></div>
  </nav>

  <main id="mainContent">
    <div id="tab-run" role="tabpanel" aria-labelledby="tabbtn-run">
      <div class="card">
        <div class="hint" id="runHint"></div>
        <div class="scenario-strip">
          <button type="button" class="scenario-card" id="scSales">
            <span class="scenario-card-title"><span data-i18n="sc.sales.title"></span><span class="chip r-L3">L3</span></span>
            <span class="scenario-card-desc" data-i18n="sc.sales.desc"></span>
          </button>
          <button type="button" class="scenario-card" id="scDenied">
            <span class="scenario-card-title"><span data-i18n="sc.denied.title"></span><span class="chip r-DENY">DENY</span></span>
            <span class="scenario-card-desc" data-i18n="sc.denied.desc"></span>
          </button>
        </div>
        <div class="row" style="margin-bottom:10px;">
          <label for="agentSelect" data-i18n="run.agent"></label>
          <select id="agentSelect"></select>
        </div>
        <textarea id="taskInput" aria-label="task input"></textarea>
        <div class="row" style="margin-top:10px;">
          <button type="button" class="btn" id="runBtn" data-i18n="run.submit"></button>
          <span class="muted" id="runMsg"></span>
        </div>
        <div class="error" id="runError"></div>
      </div>
      <div id="runExecution"></div>
    </div>

    <div id="tab-approvals" role="tabpanel" aria-labelledby="tabbtn-approvals" class="hidden">
      <div class="card flush">
        <div class="toolbar">
          <h3 data-i18n="approvals.title"></h3>
          <span class="spacer"></span>
          <input type="search" id="approvalSearch" aria-label="filter approvals">
        </div>
        <div style="padding:14px 16px;" id="approvalList"><div class="empty" data-i18n="approvals.empty"></div></div>
      </div>
    </div>

    <div id="tab-audit" role="tabpanel" aria-labelledby="tabbtn-audit" class="hidden">
      <div class="kpi-strip">
        <div class="kpi-cell"><span class="kpi-label" data-i18n="kpi.total"></span><span class="kpi-val" id="kpiTotal">0</span></div>
        <div class="kpi-cell"><span class="kpi-label" data-i18n="kpi.pending"></span><span class="kpi-val" id="kpiPending">0</span></div>
        <div class="kpi-cell"><span class="kpi-label" data-i18n="kpi.done"></span><span class="kpi-val" id="kpiDone">0</span></div>
      </div>
      <div class="card flush">
        <div class="toolbar">
          <h3 data-i18n="audit.executions"></h3>
          <input type="search" id="auditSearch" aria-label="filter executions">
          <div class="facets" id="auditFacets">
            <button type="button" class="facet active" data-status="all" data-i18n="filter.all"></button>
            <button type="button" class="facet" data-status="done" data-i18n="status.done"></button>
            <button type="button" class="facet" data-status="guardrail_pending" data-i18n="status.guardrail_pending"></button>
            <button type="button" class="facet" data-status="cancelled" data-i18n="status.cancelled"></button>
          </div>
          <span class="spacer"></span>
          <button type="button" class="btn secondary sm" id="auditExportCsv" data-i18n="audit.exportCsv"></button>
          <button type="button" class="btn secondary sm" id="auditRefresh" data-i18n="audit.refresh"></button>
        </div>
        <div id="auditList"><div class="empty" data-i18n="audit.empty"></div></div>
      </div>
      <div id="auditDetail"></div>
    </div>
  </main>

  <aside id="rightRail" class="right-rail" aria-label="Navigation and inspector">
    <div class="rail-head">
      <span data-i18n="rail.title"></span>
      <button type="button" id="railClose" class="rail-close" aria-label="Close">×</button>
    </div>
    <div class="rail-section">
      <div class="rail-label" data-i18n="rail.snapshot"></div>
      <dl class="rail-kv">
        <dt data-i18n="kpi.total"></dt><dd class="mono" id="railTotal">0</dd>
        <dt data-i18n="kpi.pending"></dt><dd class="mono" id="railPending">0</dd>
        <dt data-i18n="kpi.done"></dt><dd class="mono" id="railDone">0</dd>
      </dl>
    </div>
    <div class="rail-section">
      <div class="rail-label"><span data-i18n="rail.queue"></span><span class="mono" id="railQueueCount">0</span></div>
      <div id="railQueue" class="muted" style="font-size:12px;"></div>
    </div>
    <div class="rail-section">
      <div class="rail-label" data-i18n="rail.quickNav"></div>
      <button type="button" class="rail-nav-btn" id="railGoRun"><span data-i18n="tab.run"></span><span class="kbd">1</span></button>
      <button type="button" class="rail-nav-btn" id="railGoApprovals"><span data-i18n="tab.approvals"></span><span class="kbd">2</span></button>
      <button type="button" class="rail-nav-btn" id="railGoAudit"><span data-i18n="tab.audit"></span><span class="kbd">3</span></button>
    </div>
    <div class="rail-section">
      <div class="rail-label" data-i18n="rail.legend"></div>
      <div class="rail-legend-row"><span class="chip r-L1">L1</span><span data-i18n="legend.L1"></span></div>
      <div class="rail-legend-row"><span class="chip r-L3">L3</span><span data-i18n="legend.L3"></span></div>
      <div class="rail-legend-row"><span class="chip r-DENY">DENY</span><span data-i18n="legend.DENY"></span></div>
    </div>
    <div class="rail-section">
      <div class="rail-label" data-i18n="rail.shortcuts"></div>
      <dl class="rail-kv">
        <dt data-i18n="cmd.trigger"></dt><dd><span class="kbd">⌘K</span></dd>
        <dt data-i18n="rail.toggle"></dt><dd><span class="kbd">]</span></dd>
      </dl>
    </div>
  </aside>
</div>

<dialog id="cmdDialog" class="cmd-dialog" aria-label="Command palette">
  <div class="cmd-head">
    <input type="text" id="cmdInput" class="cmd-input" aria-label="Search commands">
    <button type="button" id="cmdClose" class="btn secondary sm">Esc</button>
  </div>
  <div id="cmdList" class="cmd-list"></div>
</dialog>
`;
