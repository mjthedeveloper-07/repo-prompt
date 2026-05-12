import { describe, expect, it } from 'vitest';
import { scanRepository } from '../src/scanner.js';
import { createTempRepo, writeFile } from './helpers.js';

describe('scanRepository', () => {
  it('scans text files from the current repository', async () => {
    const cwd = await createTempRepo();
    await writeFile(cwd, 'src/index.ts', 'export const answer = 42;\n');
    await writeFile(cwd, 'README.md', '# Demo\n');

    const result = await scanRepository({
      cwd,
      output: 'repo-context.md',
      maxTokens: 80_000
    });

    expect(result.files.map((file) => file.path)).toEqual(['README.md', 'src/index.ts']);
    expect(result.files[1]?.content).toContain('answer');
  });

  it('respects .gitignore and built-in ignore rules', async () => {
    const cwd = await createTempRepo();
    await writeFile(cwd, '.gitignore', 'ignored.txt\n.env\n');
    await writeFile(cwd, 'src/index.ts', 'export {};\n');
    await writeFile(cwd, 'ignored.txt', 'ignore me\n');
    await writeFile(cwd, '.env', 'TOKEN=secret\n');
    await writeFile(cwd, 'node_modules/pkg/index.js', 'module.exports = {};\n');
    await writeFile(cwd, 'dist/index.js', 'console.log("built");\n');
    await writeFile(cwd, 'package-lock.json', '{}\n');

    const result = await scanRepository({
      cwd,
      output: 'repo-context.md',
      maxTokens: 80_000
    });

    expect(result.files.map((file) => file.path)).toEqual(['.gitignore', 'src/index.ts']);
    expect(result.ignoredFiles).toBeGreaterThanOrEqual(5);
  });

  it('supports include and exclude globs', async () => {
    const cwd = await createTempRepo();
    await writeFile(cwd, 'src/app.ts', 'export const app = true;\n');
    await writeFile(cwd, 'tests/app.test.ts', 'test("app", () => {});\n');
    await writeFile(cwd, 'README.md', '# Demo\n');

    const result = await scanRepository({
      cwd,
      output: 'repo-context.md',
      maxTokens: 80_000,
      include: ['**/*.ts'],
      exclude: ['tests/**']
    });

    expect(result.files.map((file) => file.path)).toEqual(['src/app.ts']);
  });

  it('skips binary files', async () => {
    const cwd = await createTempRepo();
    await writeFile(cwd, 'src/index.ts', 'export {};\n');
    await writeFile(cwd, 'image.png', Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    await writeFile(cwd, 'binary.dat', Buffer.from([0x00, 0x01, 0x02]));

    const result = await scanRepository({
      cwd,
      output: 'repo-context.md',
      maxTokens: 80_000
    });

    expect(result.files.map((file) => file.path)).toEqual(['src/index.ts']);
    expect(result.skippedBinaryFiles).toBe(2);
  });
});
