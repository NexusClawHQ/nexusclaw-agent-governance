import { useState, type FormEvent } from 'react';

import { executeAgent, type AgentSummary } from '../api';
import type { Translator } from '../i18n';

export function RunView({
  t,
  token,
  agents,
  loading,
  onExecuted,
}: {
  t: Translator;
  token: string;
  agents: AgentSummary[];
  loading: boolean;
  onExecuted: (executionId: string) => void;
}) {
  const [agentId, setAgentId] = useState('');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = agentId || agents[0]?.id || '';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    if (!selected) {
      setError(t('run.noAgent'));
      return;
    }
    if (!input.trim()) {
      setError(t('run.emptyInput'));
      return;
    }
    setBusy(true);
    try {
      const execution = await executeAgent(token, selected, input.trim());
      setMessage(t('run.submitted'));
      onExecuted(execution.id);
    } catch {
      setError(t('run.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="split">
      <section id="sec-run-form" className="panel">
        <h2>{t('run.title')}</h2>
        <p className="muted">{t('run.hint')}</p>
        <form className="run-form" onSubmit={submit}>
          <label>
            <span>{t('run.agent')}</span>
            <select value={selected} onChange={(e) => setAgentId(e.target.value)}>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{t('run.input')}</span>
            <textarea
              rows={4}
              placeholder={t('run.inputPlaceholder')}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </label>
          <div className="template-row">
            <span className="field-label">{t('run.templatesTitle')}</span>
            <button
              type="button"
              onClick={() => setInput(t('run.tpl.followupText'))}
            >
              {t('run.tpl.followup')}
            </button>
            <button
              type="button"
              onClick={() => setInput(t('run.tpl.lookupText'))}
            >
              {t('run.tpl.lookup')}
            </button>
          </div>
          <button className="primary" type="submit" disabled={busy || loading || agents.length === 0}>
            {busy ? t('run.running') : t('run.submit')}
          </button>
          {message && <p className="form-ok" role="status">{message}</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>
      </section>
      <aside id="sec-run-policy" className="panel">
        <h2>{t('run.policyTitle')}</h2>
        <ul className="policy-list">
          <li>
            <span className="chip ok">L1</span>
            <span>{t('run.policyL1')}</span>
          </li>
          <li>
            <span className="chip warn">L3</span>
            <span>{t('run.policyL3')}</span>
          </li>
          <li>
            <span className="chip bad">DENY</span>
            <span>{t('run.policyDeny')}</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
