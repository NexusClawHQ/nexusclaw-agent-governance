import { useState } from 'react';

import { decideApproval, type PendingApproval } from '../api';
import type { Translator } from '../i18n';
import { JsonBlock, formatWhen } from '../components/ui';

function shortValue(value: unknown): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return text.length > 140 ? `${text.slice(0, 140)}...` : text;
}

/** Parsed tool input as flat key/value rows; null when it is not an object. */
function inputFields(toolInput: unknown): Array<[string, string]> | null {
  let value = toolInput;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return null;
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return Object.entries(value as Record<string, unknown>)
    .filter(([key]) => key !== 'objectApiName')
    .map(([key, v]) => [key, shortValue(v)]);
}

function ApprovalCard({
  t,
  token,
  lang,
  approval,
  onDecided,
}: {
  t: Translator;
  token: string;
  lang: string;
  approval: PendingApproval;
  onDecided: (message: string) => void;
}) {
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const decide = async (decision: 'APPROVED' | 'REJECTED') => {
    setBusy(true);
    setError(false);
    try {
      const result = await decideApproval(
        token,
        approval.id,
        decision,
        comment.trim() || null,
      );
      onDecided(t('appr.decided', { status: result.executionStatus }));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const fields = inputFields(approval.toolInput);
  const toolKey = `tool.${approval.toolName}`;
  const known = approval.toolName.startsWith('demo.');
  const fieldLabel = (key: string) =>
    ['customerId', 'subject', 'body'].includes(key)
      ? t(`appr.field.${key}` as Parameters<Translator>[0])
      : key;

  return (
    <article className="approval-card">
      <header>
        <div>
          <h3 className="approval-title">
            {known ? t(toolKey as Parameters<Translator>[0]) : approval.toolName}
          </h3>
          <code className="tool-name">{approval.toolName}</code>
        </div>
        <span className="chip warn" title={t('appr.riskHint')}>
          {approval.riskLevel === 'L3' ? t('appr.riskL3') : approval.riskLevel}
        </span>
      </header>
      {!known && approval.description && <p>{approval.description}</p>}
      {fields && fields.length > 0 && (
        <dl className="approval-fields">
          {fields.map(([key, value]) => (
            <div key={key}>
              <dt>{fieldLabel(key)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <details className="approval-io">
        <summary>{t('appr.fullPayload')}</summary>
        <JsonBlock value={approval.toolInput} />
      </details>
      <input
        className="comment-input"
        placeholder={t('appr.commentPlaceholder')}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <div className="approval-actions">
        <button className="approve" disabled={busy} onClick={() => void decide('APPROVED')}>
          {t('appr.approve')}
        </button>
        <button className="reject" disabled={busy} onClick={() => void decide('REJECTED')}>
          {t('appr.reject')}
        </button>
      </div>
      {error && <p className="form-error" role="alert">{t('appr.error')}</p>}
      <p className="approval-foot muted">
        {t('appr.execution')} <code>#{approval.executionId.slice(-6)}</code> · {formatWhen(approval.submittedAt, lang)}
      </p>
    </article>
  );
}

export function ApprovalsView({
  t,
  token,
  approvals,
  loading,
  onDecided,
  lang,
}: {
  t: Translator;
  token: string;
  approvals: PendingApproval[];
  loading: boolean;
  onDecided: () => void;
  lang: string;
}) {
  const [banner, setBanner] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const filtered = approvals.filter((item) => {
    if (!query.trim()) return true;
    const needle = query.trim().toLowerCase();
    return `${item.toolName} ${item.executionId} ${item.description ?? ''}`
      .toLowerCase()
      .includes(needle);
  });

  return (
    <section id="sec-approvals-queue" className="panel flush">
      <div className="toolbar">
        <h2>{t('appr.title')}</h2>
        <span className="chip warn">{t('appr.pendingBadge', { n: approvals.length })}</span>
        <input
          type="search"
          className="toolbar-search"
          placeholder={t('appr.searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="panel-inner">
        {banner && (
          <p className="form-ok" role="status">
            {banner}
          </p>
        )}
        {loading && approvals.length === 0 && <p className="muted">{t('common.loading')}</p>}
        {!loading && approvals.length === 0 && <p className="muted">{t('appr.empty')}</p>}
        {approvals.length > 0 && filtered.length === 0 && (
          <p className="muted">{t('exec.noMatch')}</p>
        )}
        <div className="approval-grid">
          {filtered.map((approval) => (
            <ApprovalCard
              key={approval.id}
              t={t}
              token={token}
              lang={lang}
              approval={approval}
              onDecided={(message) => {
                setBanner(message);
                onDecided();
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
