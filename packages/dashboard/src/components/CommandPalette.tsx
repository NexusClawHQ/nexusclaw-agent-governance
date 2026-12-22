import { useEffect, useMemo, useRef, useState } from 'react';

import type { AgentSummary, ExecutionSummary } from '../api';
import type { Translator } from '../i18n';
import { Icon } from './icons';

export interface CommandItem {
  id: string;
  group: string;
  label: string;
  meta: string;
  action: () => void;
}

export function CommandPalette({
  t,
  open,
  agents,
  executions,
  onClose,
  onNavigate,
  onOpenEmployee,
  onOpenExecution,
  onToggleLang,
  onToggleRail,
  onRefresh,
}: {
  t: Translator;
  open: boolean;
  agents: AgentSummary[];
  executions: ExecutionSummary[];
  onClose: () => void;
  onNavigate: (section: 'overview' | 'insights' | 'employees' | 'growth' | 'approvals' | 'audit' | 'run' | 'history' | 'events' | 'policy' | 'source' | 'developers') => void;
  onOpenEmployee: (id: string) => void;
  onOpenExecution: (id: string) => void;
  onToggleLang: () => void;
  onToggleRail: () => void;
  onRefresh: () => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: CommandItem[] = [];
    const push = (item: CommandItem) => {
      if (q && !`${item.label} ${item.meta} ${item.group}`.toLowerCase().includes(q)) {
        return;
      }
      list.push(item);
    };

    const navTargets = [
      ['overview', 'nav.overview'],
      ['insights', 'nav.insights'],
      ['employees', 'nav.employees'],
      ['growth', 'nav.growth'],
      ['approvals', 'nav.approvals'],
      ['audit', 'nav.audit'],
      ['run', 'nav.run'],
      ['history', 'nav.history'],
      ['events', 'nav.events'],
      ['policy', 'nav.policy'],
      ['source', 'nav.source'],
      ['developers', 'nav.developers'],
    ] as const;

    for (const [sec, key] of navTargets) {
      push({
        id: `nav-${sec}`,
        group: t('cmd.group.nav'),
        label: t(key),
        meta: `#/${sec}`,
        action: () => onNavigate(sec),
      });
    }

    push({
      id: 'act-rail',
      group: t('cmd.group.actions'),
      label: t('rail.toggle'),
      meta: ']',
      action: onToggleRail,
    });
    push({
      id: 'act-refresh',
      group: t('cmd.group.actions'),
      label: t('cmd.act.refresh'),
      meta: 'API',
      action: onRefresh,
    });
    push({
      id: 'act-lang',
      group: t('cmd.group.actions'),
      label: t('cmd.act.lang'),
      meta: 'EN / 中文',
      action: onToggleLang,
    });

    for (const agent of agents.slice(0, 6)) {
      push({
        id: `emp-${agent.id}`,
        group: t('nav.employees'),
        label: agent.name,
        meta: agent.status,
        action: () => onOpenEmployee(agent.id),
      });
    }

    for (const row of executions.slice(0, 6)) {
      push({
        id: `exec-${row.id}`,
        group: t('nav.audit'),
        label: (row.rawInput || `#${row.id.slice(-6)}`).slice(0, 56),
        meta: `#${row.id.slice(-6)} · ${row.status}`,
        action: () => onOpenExecution(row.id),
      });
    }

    return list;
  }, [agents, executions, onNavigate, onOpenEmployee, onOpenExecution, onRefresh, onToggleLang, onToggleRail, query, t]);

  useEffect(() => {
    if (activeIdx >= items.length) setActiveIdx(0);
  }, [activeIdx, items.length]);

  if (!open) return null;

  const grouped: Array<{ group: string; entries: Array<{ item: CommandItem; idx: number }> }> = [];
  items.forEach((item, idx) => {
    const last = grouped[grouped.length - 1];
    if (last && last.group === item.group) {
      last.entries.push({ item, idx });
    } else {
      grouped.push({ group: item.group, entries: [{ item, idx }] });
    }
  });

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('cmd.trigger')}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-panel">
        <div className="cmd-head">
          <Icon name="search" />
          <input
            ref={inputRef}
            className="cmd-input"
            type="text"
            placeholder={t('cmd.placeholder')}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(items.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && items[activeIdx]) {
                e.preventDefault();
                const fn = items[activeIdx].action;
                onClose();
                fn();
              }
            }}
          />
          <button type="button" className="ghost icon-btn" aria-label={t('exec.close')} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="cmd-list">
          {items.length === 0 ? (
            <p className="cmd-empty muted">{t('cmd.empty')}</p>
          ) : (
            grouped.map((g) => (
              <div key={g.group}>
                <div className="cmd-group-label">{g.group}</div>
                {g.entries.map(({ item, idx }) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`cmd-item${idx === activeIdx ? ' selected' : ''}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      onClose();
                      item.action();
                    }}
                  >
                    <span>{item.label}</span>
                    <span className="cmd-meta mono">{item.meta}</span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
        <div className="cmd-foot muted">
          <span>↑↓ {t('cmd.hint.nav')}</span>
          <span>↵ {t('cmd.hint.enter')}</span>
          <span>Esc {t('exec.close')}</span>
        </div>
      </div>
    </div>
  );
}
