import { describe, expect, it } from 'vitest';
import { redactSecrets } from '../src/redactor.js';

describe('redactSecrets', () => {
  it('redacts common API keys and assigned secrets', () => {
    const result = redactSecrets(`
      OPENAI_API_KEY=sk-abcdefghijklmnopqrstuvwxyz123456
      const token = "ghp_abcdefghijklmnopqrstuvwxyzABCDEFGH123456";
      password: supersecretvalue12345
    `);

    expect(result.count).toBeGreaterThanOrEqual(3);
    expect(result.text).not.toContain('sk-abcdefghijklmnopqrstuvwxyz123456');
    expect(result.text).not.toContain('ghp_abcdefghijklmnopqrstuvwxyzABCDEFGH123456');
    expect(result.text).not.toContain('supersecretvalue12345');
    expect(result.text).toContain('[REDACTED');
  });
});
