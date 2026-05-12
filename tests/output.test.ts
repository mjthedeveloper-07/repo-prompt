import { describe, expect, it } from 'vitest';
import { generateRepoContext, renderContext } from '../src/output.js';
import { createTempRepo, readFile, writeFile } from './helpers.js';

describe('output generation', () => {
  it('renders a readable tree, source blocks, token estimate input, and AI prompt', () => {
    const result = renderContext({
      cwd: '/tmp/example',
      files: [
        {
          path: 'src/index.ts',
          absolutePath: '/tmp/example/src/index.ts',
          size: 22,
          content: 'export const value = 1;\n'
        }
      ],
      maxTokens: 80_000,
      generatedAt: new Date('2026-01-01T00:00:00.000Z'),
      ignoredFiles: 0,
      skippedBinaryFiles: 0,
      skippedLargeFiles: 0
    });

    expect(result.markdown).toContain('# Repository Context');
    expect(result.markdown).toContain('## File Tree');
    expect(result.markdown).toContain('└── src');
    expect(result.markdown).toContain('### `src/index.ts`');
    expect(result.markdown).toContain('## Prompt to use with AI');
    expect(result.estimatedTokens).toBeGreaterThan(0);
  });

  it('writes repo-context.md and redacts secrets in output', async () => {
    const cwd = await createTempRepo();
    await writeFile(cwd, 'src/index.ts', 'export const key = "sk-abcdefghijklmnopqrstuvwxyz123456";\n');

    const result = await generateRepoContext({
      cwd,
      output: 'repo-context.md',
      maxTokens: 80_000,
      generatedAt: new Date('2026-01-01T00:00:00.000Z')
    });

    const markdown = await readFile(cwd, 'repo-context.md');
    expect(result.outputPath).toMatch(/repo-context\.md$/);
    expect(result.redactionCount).toBe(1);
    expect(markdown).toContain('[REDACTED_OPENAI_KEY]');
    expect(markdown).not.toContain('sk-abcdefghijklmnopqrstuvwxyz123456');
  });
});
