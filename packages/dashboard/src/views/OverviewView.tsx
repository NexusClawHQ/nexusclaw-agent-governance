import { useState } from 'react';

import type { Translator } from '../i18n';
import type { AgentSummary, ExecutionSummary, PendingApproval } from '../api';
import { EmptyState, StatusChip, formatDuration, formatPercent } from '../components/ui';

/** Front-end aggregation of the existing feed — zero new backend queries.
 *  Every metric is derived directly from live API data, nothing fabricated. */
export function OverviewView({
  t,
  agents,
  executions,
  approvals,
  onGo,
  onOpenExecution,
}: {
  t: Translator;
  agents: AgentSummary[];
  executions: ExecutionSummary[];
  approvals: PendingApproval[];
  onGo: (section: 'run' | 'approvals' | 'audit' | 'employees') => void;
  onOpenExecution?: (id: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'done' | 'guardrail_pending' | 'cancelled'>('all');
  const [query, setQuery] = useState('');

  const done = executions.filter((row) => row.status === 'done').length;
  const running = executions.filter(
    (row) => row.status === 'running' || row.status === 'pending',
  ).length;
  const failed = executions.filter(
    (row) =>
      row.status === 'failed' ||
      row.status === 'timeout' ||
      row.status === 'cancelled',
  ).length;
  const measured = executions.filter((row) => row.durationMs !== null && row.durationMs !== undefined);
  const avgDurationMs =
    measured.length > 0
      ? Math.round(measured.reduce((acc, row) => acc + (row.durationMs ?? 0), 0) / measured.length)
      : null;
  const completionRate = executions.length > 0 ? done / executions.length : null;
  const total = executions.length || 1;

  const filtered = executions.filter((row) => {
    if (filter !== 'all' && row.status !== filter) return false;
    if (query.trim()) {
      const needle = query.trim().toLowerCase();
      return `${row.rawInput ?? ''} ${row.id}`.toLowerCase().includes(needle);
    }
    return true;
  });

  return (
    <section className="view">
      <div className="view-head">
        <div>
          <h2>{t('overview.title')}</h2>
          <p className="muted view-sub">{t('overview.subtitle')}</p>
        </div>
        <div className="cta-row">
          {approvals.length > 0 && (
            <button onClick={() => onGo('approvals')}>
              {t('overview.cta.approvals')} ({approvals.length})
            </button>
          )}
          <button className="primary" onClick={() => onGo('run')}>
            {t('overview.cta.run')} →
          </button>
        </div>
      </div>

      <section id="sec-overview-kpis" className="kpi-strip">
        <div className="kpi-cell">
          <span className="kpi-label">{t('overview.kpi.total')}</span>
          <span className="kpi-value">{executions.length}</span>
          <span className="kpi-note">{t('overview.recent')}</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">{t('overview.kpi.pending')}</span>
          <span className={`kpi-value${approvals.length > 0 ? ' tone-warn' : ''}`}>
            {approvals.length}
          </span>
          <span className="kpi-note">{t('nav.approvals')}</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">{t('overview.kpi.rate')}</span>
          <span className={`kpi-value${done > 0 ? ' tone-ok' : ''}`}>
            {formatPercent(completionRate)}
          </span>
          <span className="kpi-note">{done} {t('overview.line.done')}</span>
        </div>
        <div className="kpi-cell">
          <span className="kpi-label">{t('overview.kpi.avgDuration')}</span>
          <span className="kpi-value">{formatDuration(avgDurationMs, t)}</span>
          <span className="kpi-note">{agents.length} {t('overview.kpi.agents')}</span>
        </div>
      </section>

      <section id="sec-overview-dist" className="panel slim">
        <div className="panel-head-row">
          <h3>{t('overview.dist.title')}</h3>
          <span className="dist-inline-legend muted">
            <span className="legend-dot ok" /> {t('overview.filter.done')} {done}
            <span className="legend-dot warn" /> {t('overview.filter.guardrail_pending')} {approvals.length}
            <span className="legend-dot info" /> {t('status.running')} {running}
            <span className="legend-dot bad" /> {t('exec.filter.failed')} {failed}
          </span>
        </div>
        <div className="dist-bar">
          {done > 0 && <span className="dist-seg ok" style={{ width: `${(done / total) * 100}%` }} />}
          {approvals.length > 0 && (
            <span className="dist-seg warn" style={{ width: `${(approvals.length / total) * 100}%` }} />
          )}
          {running > 0 && <span className="dist-seg info" style={{ width: `${(running / total) * 100}%` }} />}
          {failed > 0 && <span className="dist-seg bad" style={{ width: `${(failed / total) * 100}%` }} />}
        </div>
      </section>

      <section id="sec-overview-recent" className="panel flush">
        <div className="toolbar">
          <h3>{t('overview.recent')}</h3>
          <input
            type="search"
            className="toolbar-search"
            placeholder={t('overview.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="facets">
            {(['all', 'done', 'guardrail_pending', 'cancelled'] as const).map((code) => (
              <button
                type="button"
                key={code}
                className={`facet${filter === code ? ' active' : ''}`}
                onClick={() => setFilter(code)}
              >
                {t(`overview.filter.${code}`)}
              </button>
            ))}
          </div>
          <button type="button" className="ghost toolbar-link" onClick={() => onGo('audit')}>
            {t('nav.audit')} →
          </button>
        </div>
        <div className="table-scroll">
          {executions.length === 0 ? (
            <EmptyState t={t} />
          ) : filtered.length === 0 ? (
            <p className="muted pad-empty">{t('exec.noMatch')}</p>
          ) : (
            <table className="plain-table dense">
              <thead>
                <tr>
                  <th>{t('overview.col.task')}</th>
                  <th>{t('exec.col.status')}</th>
                  <th className="num">{t('exec.col.duration')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 8).map((row) => (
                  <tr
                    key={row.id}
                    className={onOpenExecution ? 'clickable-row' : undefined}
                    onClick={() => onOpenExecution?.(row.id)}
                  >
                    <td className="task-cell">
                      {(row.rawInput ?? '').slice(0, 72) || `#${row.id.slice(-6)}`}
                    </td>
                    <td>
                      <StatusChip status={row.status} t={t} />
                    </td>
                    <td className="num muted">{formatDuration(row.durationMs, t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {agents.length > 0 && (
        <section id="sec-overview-employees" className="panel flush">
          <div className="toolbar">
            <h3>{t('emp.title')}</h3>
            <button type="button" className="ghost toolbar-link" onClick={() => onGo('employees')}>
              {t('nav.employees')} →
            </button>
          </div>
          <div className="table-scroll">
            <table className="plain-table dense">
              <thead>
                <tr>
                  <th>{t('overview.emp.colName')}</th>
                  <th>{t('exec.col.status')}</th>
                  <th className="num">{t('overview.emp.colRuns')}</th>
                  <th className="num">{t('overview.emp.colSuccess')}</th>
                  <th className="num">{t('overview.emp.colEsc')}</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent) => (
                  <tr key={agent.id}>
                    <td>{agent.name}</td>
                    <td>
                      <span className="chip muted">{agent.status}</span>
                    </td>
                    <td className="num mono">{agent.stats?.totalExecutions ?? 0}</td>
                    <td className="num mono">{formatPercent(agent.stats?.successRate ?? null)}</td>
                    <td className="num mono">{agent.stats?.l3EscalationCount ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}
