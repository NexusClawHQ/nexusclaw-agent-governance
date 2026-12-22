// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App';

const TOKEN_KEY = 'nexusclaw.dashboard.token';

function stubFeed() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? '{}')) as { query?: string };
      const query = body.query ?? '';
      if (query.includes('communityModelSource')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            data: {
              communityModelSource: {
                kind: 'deterministic_smoke',
                modelId: 'community-deterministic-smoke-v1',
                providerKind: 'community-local',
              },
            },
          }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: {
            communityAgents: [
              {
                id: 'a1',
                name: 'Follow-up Assistant',
                status: 'active',
                description: 'demo',
                stats: {
                  totalExecutions: 2,
                  successRate: 0.5,
                  approvalRate: 1,
                  l3EscalationCount: 1,
                  avgDurationMs: 1200,
                },
              },
            ],
            communityAgentExecutions: [
              {
                id: 'exec-1001',
                agentId: 'a1',
                status: 'done',
                rawInput: 'follow up Acme Robotics',
                outputSummary: 'ok',
                createdAt: '2026-12-17T10:00:00Z',
                completedAt: '2026-12-17T10:00:02Z',
                durationMs: 2000,
                totalInputTokens: 12,
                totalOutputTokens: 8,
                totalCost: 0,
              },
              {
                id: 'exec-1002',
                agentId: 'a1',
                status: 'guardrail_pending',
                rawInput: 'send outbound quote',
                outputSummary: null,
                createdAt: '2026-12-17T10:05:00Z',
                completedAt: null,
                durationMs: null,
                totalInputTokens: 0,
                totalOutputTokens: 0,
                totalCost: 0,
              },
            ],
            communityPendingApprovals: [
              {
                id: 'ap-1',
                executionId: 'exec-1002',
                toolName: 'demo.send_followup_email',
                riskLevel: 'L3',
                description: 'outbound email',
                toolInput: { customerId: 'C-1001', subject: 'Follow up' },
                status: 'pending',
                submittedAt: '2026-12-17T10:05:01Z',
              },
            ],
          },
        }),
      } as Response;
    }),
  );
}

describe('enterprise 3-pane shell', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.location.hash = '#/overview';
    window.sessionStorage.setItem(TOKEN_KEY, 'session-token');
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('renders the right-side navigation & inspector rail by default and toggles via header button', async () => {
    stubFeed();
    render(<App />);
    await waitFor(() => expect(screen.getByRole('complementary', { name: 'Navigation & Inspector' })).toBeTruthy());
    expect(screen.getByText('On this page')).toBeTruthy();
    expect(screen.getByText('Governance snapshot')).toBeTruthy();
    expect(screen.getByText('demo.send_followup_email')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Right rail' }));
    expect(screen.queryByRole('complementary', { name: 'Navigation & Inspector' })).toBeNull();

    fireEvent.keyDown(window, { key: ']' });
    expect(screen.getByRole('complementary', { name: 'Navigation & Inspector' })).toBeTruthy();
  });

  it('opens the command palette via Cmd+K and filters live executions', async () => {
    stubFeed();
    render(<App />);
    await waitFor(() => expect(screen.getAllByText('follow up Acme Robotics').length).toBeGreaterThan(0));

    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    const input = await screen.findByPlaceholderText('Search views, employees, executions or actions…');
    fireEvent.change(input, { target: { value: 'outbound quote' } });
    expect(screen.getByRole('dialog').textContent).toContain('send outbound quote');
    expect(screen.getByRole('dialog').textContent).not.toContain('Follow-up Assistant');
  });

  it('filters overview executions by search query and status facet', async () => {
    stubFeed();
    render(<App />);
    await waitFor(() => expect(screen.getAllByText('follow up Acme Robotics').length).toBeGreaterThan(0));

    const search = screen.getByPlaceholderText('Filter tasks or run ID…');
    fireEvent.change(search, { target: { value: 'Acme' } });
    const table = document.querySelector('#sec-overview-recent table')!;
    expect(table.textContent).toContain('follow up Acme Robotics');
    expect(table.textContent).not.toContain('send outbound quote');
  });
});
