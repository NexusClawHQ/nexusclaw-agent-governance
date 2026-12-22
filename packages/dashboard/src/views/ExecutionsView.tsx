import { useCallback, useEffect, useState } from 'react';

import {
  fetchExecution,
  fetchExecutionEvents,
  type ExecutionDetail,
  type ExecutionSummary,
  type OutboxEventView,
} from '../api';
import type { Translator } from '../i18n';
import {
  Field,
  JsonBlock,
  StatusChip,
  TERMINAL_STATUSES,
  formatDuration,
  formatTokens,
  formatWhen,
} from '../components/ui';

const DETAIL_POLL_MS = 3000;

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return s.includes(',') || s.includes('"') || s.includes('\n')
    ? `"${s.replaceAll('"', '""')}"`
    : s;
}

function ExecutionDetailPanel({
  t,
  token,
  lang,
  executionId,
  onClose,
}: {
  t: Translator;
  token: string;
  lang: string;
  executionId: string;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<ExecutionDetail | null>(null);
  const [events, setEvents] = useState<OutboxEventView[]>([]);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState<'timeline' | 'tools' | 'events'>('timeline');

  const load = useCallback(async () => {
    try {
      const [nextDetail, nextEvents] = await Promise.all([
        fetchExecution(token, executionId),
        fetchExecutionEvents(token, executionId),
      ]);
      setDetail(nextDetail);
      setEvents(nextEvents);
      setError(false);
    } catch {
      setError(true);
    }
  }, [token, executionId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!detail || TERMINAL_STATUSES.has(detail.status)) return;
    const timer = window.setInterval(() => void load(), DETAIL_POLL_MS);
    return () => window.clearInterval(timer);
  }, [detail, load]);

  return (
    <section id="sec-audit-detail" className="panel detail-panel" aria-label={t('exec.detail')}>
      <header className="detail-header">
        <h2>
          {t('exec.detail')} · <code>#{executionId.slice(-6)}</code>
        </h2>
        <button className="ghost" onClick={onClose}>
          {t('exec.close')}
        </button>
      </header>

      {error && <p className="form-error">{t('common.error')}</p>}
      {!detail && !error && <p className="muted">{t('common.loading')}</p>}

      {detail && (
        <>
          <div className="meta-grid">
            <Field label={t('exec.col.status')}>
              <StatusChip status={detail.status} t={t} />
            </Field>
            <Field label={t('exec.col.created')}>{formatWhen(detail.createdAt, lang)}</Field>
            <Field label={t('exec.col.duration')}>
              {formatDuration(detail.durationMs, t)}
            </Field>
            <Field label={t('exec.detail.tokens')}>
              {formatTokens(detail.totalInputTokens, detail.totalOutputTokens)}
            </Field>
            <Field label={t('exec.detail.cost')}>
              {detail.totalCost === null ? '—' : detail.totalCost.toFixed(5)}
            </Field>
          </div>

          <h3>{t('exec.detail.output')}</h3>
          <p className="output-summary">{detail.outputSummary ?? t('common.never')}</p>

          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'timeline'}
              className={`tab${activeTab === 'timeline' ? ' active' : ''}`}
              onClick={() => setActiveTab('timeline')}
            >
              {t('exec.detail.timeline')} ({detail.reactSteps.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tools'}
              className={`tab${activeTab === 'tools' ? ' active' : ''}`}
              onClick={() => setActiveTab('tools')}
            >
              {t('exec.detail.tools')} ({detail.toolCallRecords.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'events'}
              className={`tab${activeTab === 'events' ? ' active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              {t('exec.detail.events')} ({events.length})
            </button>
          </div>

          {activeTab === 'timeline' && (
            detail.reactSteps.length === 0 ? (
              <p className="muted">{t('step.empty')}</p>
            ) : (
              <ol className="timeline">
                {detail.reactSteps.map((step) => (
                  <li key={step.id} className={step.guardrailTriggered ? 'guardrail' : ''}>
                    <div className="step-head">
                      <span className="step-index">#{step.stepIndex}</span>
                      {step.toolName && (
                        <span>
                          <code>{step.toolName}</code> · {step.actionType}
                        </span>
                      )}
                      {step.guardrailTriggered && (
                        <span className="chip warn">{t('step.guardrail')}</span>
                      )}
                    </div>
                    {step.thoughtReasoning && (
                      <p>
                        <b>{t('step.thought')}:</b> {step.thoughtReasoning}
                      </p>
                    )}
                    {step.observationSuccess && (
                      <p>
                        <b>{t('step.observation')}:</b> {step.observationSuccess}
                      </p>
                    )}
                    {step.observationError && (
                      <p className="obs-error">
                        <b>{t('step.observationError')}:</b> {step.observationError}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )
          )}

          {activeTab === 'tools' && (
            detail.toolCallRecords.length === 0 ? (
              <p className="muted">{t('tool.empty')}</p>
            ) : (
              <div className="tool-table">
                {detail.toolCallRecords.map((call) => (
                  <details key={call.id} className="tool-row">
                    <summary>
                      <code>{call.toolName}</code>
                      <StatusChip status={call.status} t={t} />
                      <span className="muted">{formatDuration(call.durationMs, t)}</span>
                    </summary>
                    <div className="tool-detail">
                      <Field label={t('tool.checks')}>
                        {call.permissionCheck ?? '—'} · {call.guardrailCheck ?? '—'}
                      </Field>
                      <Field label={t('tool.input')}>
                        <JsonBlock value={call.input} />
                      </Field>
                      <Field label={t('tool.output')}>
                        <JsonBlock value={call.output} />
                      </Field>
                    </div>
                  </details>
                ))}
              </div>
            )
          )}

          {activeTab === 'events' && (
            events.length === 0 ? (
              <p className="muted">{t('events.empty')}</p>
            ) : (
              <div className="event-stream">
                {events.map((event) => (
                  <details key={event.id} className="event-row">
                    <summary>
                      <span className="event-type">
                        <code>{event.eventType}</code>
                      </span>
                      <span className="muted">{formatWhen(event.createdAt, lang)}</span>
                      <span className="chip muted">{event.topic}</span>
                    </summary>
                    <Field label={t('events.payload')}>
                      <JsonBlock value={event.payload} />
                    </Field>
                  </details>
                ))}
              </div>
            )
          )}
        </>
      )}
    </section>
  );
}

export function ExecutionsView({
  t,
  token,
  executions,
  loading,
  focusExecutionId,
  onFocusHandled,
  lang,
}: {
  t: Translator;
  token: string;
  executions: ExecutionSummary[];
  loading: boolean;
  focusExecutionId: string | null;
  onFocusHandled: () => void;
  lang: string;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'done' | 'guardrail_pending' | 'failed' | 'cancelled'
  >('all');

  useEffect(() => {
    if (focusExecutionId) {
      setSelectedId(focusExecutionId);
      onFocusHandled();
    }
  }, [focusExecutionId, onFocusHandled]);

  const filtered = executions.filter((row) => {
    if (statusFilter === 'failed' && row.status !== 'failed' && row.status !== 'timeout') return false;
    if (statusFilter !== 'all' && statusFilter !== 'failed' && row.status !== statusFilter) return false;
    if (query.trim()) {
      const needle = query.trim().toLowerCase();
      return `${row.rawInput ?? ''} ${row.id}`.toLowerCase().includes(needle);
    }
    return true;
  });

  const exportCsv = () => {
    const lines = ['id,status,input,createdAt,durationMs,inputTokens,outputTokens'];
    for (const r of filtered) {
      lines.push(
        [r.id, r.status, r.rawInput ?? '', r.createdAt, r.durationMs ?? '', r.totalInputTokens ?? 0, r.totalOutputTokens ?? 0]
          .map(csvCell)
          .join(','),
      );
    }
    downloadFile('executions.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  };

  const exportJson = () => {
    downloadFile('executions.json', JSON.stringify(filtered, null, 2), 'application/json;charset=utf-8');
  };

  return (
    <div className="exec-stack">
      <section id="sec-audit-ledger" className="panel flush">
        <div className="toolbar">
          <h2>{t('exec.title')}</h2>
          <div className="toolbar-actions">
            <button type="button" onClick={exportCsv}>{t('exec.exportCsv')}</button>
            <button type="button" onClick={exportJson}>{t('exec.exportJson')}</button>
          </div>
        </div>
        <div className="toolbar sub-toolbar">
          <input
            type="search"
            className="toolbar-search"
            placeholder={t('exec.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="facets">
            {(['all', 'done', 'guardrail_pending', 'failed', 'cancelled'] as const).map((code) => (
              <button
                type="button"
                key={code}
                className={`facet${statusFilter === code ? ' active' : ''}`}
                onClick={() => setStatusFilter(code)}
              >
                {t(`exec.filter.${code}`)}
              </button>
            ))}
          </div>
        </div>
        {loading && executions.length === 0 && <p className="muted pad-empty">{t('common.loading')}</p>}
        {!loading && executions.length === 0 && <p className="muted pad-empty">{t('exec.empty')}</p>}
        {executions.length > 0 && filtered.length === 0 && (
          <p className="muted pad-empty">{t('exec.noMatch')}</p>
        )}
        {filtered.length > 0 && (
          <div className="table-scroll">
            <table className="exec-table">
              <thead>
                <tr>
                  <th>{t('exec.col.status')}</th>
                  <th>{t('exec.col.input')}</th>
                  <th>{t('exec.col.created')}</th>
                  <th>{t('exec.col.duration')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((execution) => (
                  <tr
                    key={execution.id}
                    className={execution.id === selectedId ? 'selected' : ''}
                    onClick={() => setSelectedId(execution.id)}
                  >
                    <td>
                      <StatusChip status={execution.status} t={t} />
                    </td>
                    <td className="cell-input">{execution.rawInput}</td>
                    <td>{formatWhen(execution.createdAt, lang)}</td>
                    <td>{formatDuration(execution.durationMs, t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {executions.length > 0 && (
          <div className="table-foot muted">
            {t('exec.showing', { shown: filtered.length, total: executions.length })}
          </div>
        )}
      </section>
      {selectedId && (
        <ExecutionDetailPanel
          t={t}
          token={token}
          lang={lang}
          executionId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
