import type { AgentSummary, ExecutionSummary, PendingApproval } from '../api';
import type { Lang, MessageKey, Translator } from '../i18n';
import { Icon } from './icons';
import { StatusChip, formatPercent, formatWhen } from './ui';

export interface OutlineEntry {
  id: string;
  labelKey: MessageKey;
}

const OUTLINE_BY_SECTION: Record<string, OutlineEntry[]> = {
  overview: [
    { id: 'sec-overview-kpis', labelKey: 'rail.out.kpis' },
    { id: 'sec-overview-dist', labelKey: 'rail.out.distribution' },
    { id: 'sec-overview-recent', labelKey: 'rail.out.recent' },
    { id: 'sec-overview-employees', labelKey: 'rail.out.employees' },
  ],
  approvals: [{ id: 'sec-approvals-queue', labelKey: 'rail.out.queue' }],
  audit: [
    { id: 'sec-audit-ledger', labelKey: 'rail.out.ledger' },
    { id: 'sec-audit-detail', labelKey: 'rail.out.detail' },
  ],
  run: [
    { id: 'sec-run-form', labelKey: 'rail.out.runForm' },
    { id: 'sec-run-policy', labelKey: 'rail.out.policy' },
  ],
};

export function RightRail({
  t,
  lang,
  section,
  open,
  agents,
  executions,
  approvals,
  onClose,
  onGo,
  onOpenExecution,
  onOpenCommand,
}: {
  t: Translator;
  lang: Lang;
  section: string;
  open: boolean;
  agents: AgentSummary[];
  executions: ExecutionSummary[];
  approvals: PendingApproval[];
  onClose: () => void;
  onGo: (section: 'overview' | 'run' | 'approvals' | 'audit' | 'employees' | 'policy' | 'source' | 'insights' | 'events') => void;
  onOpenExecution: (executionId: string) => void;
  onOpenCommand: () => void;
}) {
  if (!open) return null;

  const doneCount = executions.filter((row) => row.status === 'done').length;
  const pendingCount = approvals.length;
  const runningCount = executions.filter(
    (row) => row.status === 'running' || row.status === 'pending',
  ).length;
  const failedCount = executions.filter(
    (row) =>
      row.status === 'failed' ||
      row.status === 'timeout' ||
      row.status === 'cancelled',
  ).length;
  const completionRate = executions.length > 0 ? doneCount / executions.length : null;
  const total = executions.length || 1;
  const outline = OUTLINE_BY_SECTION[section] ?? [
    { id: 'app-main-top', labelKey: 'rail.out.top' as MessageKey },
  ];

  const jumpTo = (id: string) => {
    const node = document.getElementById(id);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="right-rail" id="right-rail" aria-label={t('rail.title')}>
      <div className="rail-head">
        <span className="rail-head-title">{t('rail.title')}</span>
        <button
          type="button"
          className="ghost icon-btn"
          aria-label={t('rail.close')}
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="rail-section">
        <div className="rail-label">{t('rail.outline')}</div>
        <ul className="outline-list">
          {outline.map((entry, idx) => (
            <li key={entry.id}>
              <button
                type="button"
                className={`outline-link${idx === 0 ? ' active' : ''}`}
                onClick={() => jumpTo(entry.id)}
              >
                <span className="outline-dot" aria-hidden="true" />
                <span>{t(entry.labelKey)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rail-section">
        <div className="rail-label">
          <span>{t('rail.snapshot')}</span>
          <span className="mono">{executions.length}</span>
        </div>
        <dl className="rail-kv">
          <dt>{t('overview.kpi.total')}</dt>
          <dd className="mono">{executions.length}</dd>
          <dt>{t('overview.kpi.pending')}</dt>
          <dd className={`mono${pendingCount > 0 ? ' tone-warn' : ''}`}>{pendingCount}</dd>
          <dt>{t('overview.kpi.rate')}</dt>
          <dd className="mono">{formatPercent(completionRate)}</dd>
          <dt>{t('overview.kpi.agents')}</dt>
          <dd className="mono">{agents.length}</dd>
        </dl>
        <div className="dist-bar" aria-label={t('rail.distribution')}>
          {doneCount > 0 && (
            <span className="dist-seg ok" style={{ width: `${(doneCount / total) * 100}%` }} />
          )}
          {pendingCount > 0 && (
            <span className="dist-seg warn" style={{ width: `${(pendingCount / total) * 100}%` }} />
          )}
          {runningCount > 0 && (
            <span className="dist-seg info" style={{ width: `${(runningCount / total) * 100}%` }} />
          )}
          {failedCount > 0 && (
            <span className="dist-seg bad" style={{ width: `${(failedCount / total) * 100}%` }} />
          )}
        </div>
      </div>

      <div className="rail-section">
        <div className="rail-label">
          <span>{t('rail.queue')}</span>
          <span className="mono">{pendingCount}</span>
        </div>
        {pendingCount === 0 ? (
          <p className="rail-empty muted">{t('rail.queueEmpty')}</p>
        ) : (
          <div className="rail-queue">
            {approvals.slice(0, 3).map((item) => (
              <button
                type="button"
                key={item.id}
                className="rail-queue-item"
                onClick={() => onGo('approvals')}
              >
                <div className="rail-queue-top">
                  <span className="mono">{item.toolName}</span>
                  <span className="chip warn">{item.riskLevel}</span>
                </div>
                <div className="rail-queue-meta">
                  <span className="mono">#{item.executionId.slice(-6)}</span>
                  <span>{formatWhen(item.submittedAt, lang)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rail-section">
        <div className="rail-label">{t('rail.recentActivity')}</div>
        {executions.length === 0 ? (
          <p className="rail-empty muted">{t('overview.empty')}</p>
        ) : (
          <div className="rail-feed">
            {executions.slice(0, 4).map((row) => (
              <button
                type="button"
                key={row.id}
                className="rail-feed-item"
                onClick={() => onOpenExecution(row.id)}
              >
                <div className="rail-feed-top">
                  <StatusChip status={row.status} t={t} />
                  <span className="mono muted">#{row.id.slice(-6)}</span>
                </div>
                <div className="rail-feed-text">{row.rawInput || `#${row.id.slice(-6)}`}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rail-section">
        <div className="rail-label">{t('rail.quickNav')}</div>
        <div className="quick-nav-list">
          {(
            [
              ['overview', 'nav.overview', 'O'],
              ['run', 'nav.run', 'R'],
              ['approvals', 'nav.approvals', 'A'],
              ['audit', 'nav.audit', 'E'],
              ['insights', 'nav.insights', 'I'],
              ['events', 'nav.events', 'V'],
              ['policy', 'nav.policy', 'P'],
              ['source', 'nav.source', 'S'],
            ] as const
          ).map(([target, labelKey, key]) => (
            <button
              type="button"
              key={target}
              className={`quick-nav-btn${section === target ? ' active' : ''}`}
              onClick={() => onGo(target)}
            >
              <span>{t(labelKey)}</span>
              <span className="kbd">{key}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rail-section">
        <div className="rail-label">{t('rail.shortcuts')}</div>
        <dl className="rail-kv">
          <dt>{t('cmd.trigger')}</dt>
          <dd>
            <button type="button" className="kbd-btn" onClick={onOpenCommand}>
              <span className="kbd">⌘K</span>
            </button>
          </dd>
          <dt>{t('rail.toggle')}</dt>
          <dd><span className="kbd">]</span></dd>
        </dl>
      </div>
    </aside>
  );
}
