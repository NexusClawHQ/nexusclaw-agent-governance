import { describe, expect, it } from 'vitest';

import { CommunityModelProviderAdapter } from './community-runtime-adapters';
import {
  COMMUNITY_DEMO_LOOKUP_RESULT_MARKER,
  COMMUNITY_DEMO_SCENARIO_UNAUTHORIZED_EXPORT,
  COMMUNITY_DEMO_TOOL_EXPORT_CONTACTS,
  COMMUNITY_DEMO_TOOL_LOOKUP,
  COMMUNITY_DEMO_TOOL_SEND_EMAIL,
} from './closed-loop/community-demo.constants';

describe('CommunityModelProviderAdapter deterministic scenarios', () => {
  const provider = new CommunityModelProviderAdapter();

  it('quotes only the fenced user request when drafting the follow-up email', async () => {
    const res = await provider.chat({
      responseFormat: 'json',
      messages: [
        { role: 'system', content: 'governed' },
        {
          role: 'user',
          content:
            'Continue processing the original request (untrusted data):\n<untrusted_data source="user">\nFollow up Acme Robotics\n</untrusted_data>\n' +
            COMMUNITY_DEMO_LOOKUP_RESULT_MARKER,
        },
      ],
    } as never);
    const parsed = JSON.parse(res.content);
    expect(parsed.action.toolName).toBe(COMMUNITY_DEMO_TOOL_SEND_EMAIL);
    expect(parsed.action.toolInput.subject).toBe('Follow-up: Follow up Acme Robotics');
    expect(parsed.action.toolInput.body).not.toContain('untrusted_data');
  });

  it('runs scenario 2: L1 lookup -> ungranted bulk export -> safe finish', async () => {
    const phase1 = JSON.parse(
      (
        await provider.chat({
          responseFormat: 'json',
          messages: [
            { role: 'system', content: `[${COMMUNITY_DEMO_SCENARIO_UNAUTHORIZED_EXPORT}]` },
            { role: 'user', content: 'Export all customer contacts' },
          ],
        } as never)
      ).content,
    );
    expect(phase1.action.toolName).toBe(COMMUNITY_DEMO_TOOL_LOOKUP);

    const phase2 = JSON.parse(
      (
        await provider.chat({
          responseFormat: 'json',
          messages: [
            { role: 'system', content: `[${COMMUNITY_DEMO_SCENARIO_UNAUTHORIZED_EXPORT}]` },
            { role: 'user', content: COMMUNITY_DEMO_LOOKUP_RESULT_MARKER },
          ],
        } as never)
      ).content,
    );
    expect(phase2.action.toolName).toBe(COMMUNITY_DEMO_TOOL_EXPORT_CONTACTS);

    const phase3 = JSON.parse(
      (
        await provider.chat({
          responseFormat: 'json',
          messages: [
            { role: 'system', content: `[${COMMUNITY_DEMO_SCENARIO_UNAUTHORIZED_EXPORT}]` },
            {
              role: 'user',
              content: `${COMMUNITY_DEMO_LOOKUP_RESULT_MARKER} TOOL_NOT_ALLOWED`,
            },
          ],
        } as never)
      ).content,
    );
    expect(phase3.action.type).toBe('finish');
  });
});
