import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import fg from 'fast-glob';
import type { Ignore, Options as IgnoreOptions } from 'ignore';
import { ALWAYS_IGNORE, BINARY_EXTENSIONS, DEFAULT_MAX_FILE_BYTES } from './constants.js';
import { normalizeRelativePath } from './path-utils.js';
import type { CliOptions, RepoFile, ScanResult } from './types.js';

type IgnoreFactory = (options?: IgnoreOptions) => Ignore;

const require = createRequire(import.meta.url);
const createIgnore = require('ignore') as IgnoreFactory;

export async function scanRepository(options: CliOptions): Promise<ScanResult> {
  const cwd = path.resolve(options.cwd);
  const include = options.include && options.include.length > 0 ? options.include : ['**/*'];
  const exclude = options.exclude ?? [];
  const gitignore = await loadGitignore(cwd);
  const ignoreMatcher = createIgnore().add(gitignore).add(ALWAYS_IGNORE).add(exclude);

  const candidates = await fg(include, {
    cwd,
    dot: true,
    onlyFiles: true,
    unique: true,
    followSymbolicLinks: false,
    suppressErrors: true
  });

  const files: RepoFile[] = [];
  let ignoredFiles = 0;
  let skippedLargeFiles = 0;
  let skippedBinaryFiles = 0;

  for (const candidate of candidates) {
    const relativePath = normalizeRelativePath(candidate);
    if (ignoreMatcher.ignores(relativePath)) {
      ignoredFiles += 1;
      continue;
    }

    const absolutePath = path.join(cwd, relativePath);
    const stat = await fs.stat(absolutePath);
    if (stat.size > DEFAULT_MAX_FILE_BYTES) {
      skippedLargeFiles += 1;
      continue;
    }

    if (isBinaryPath(relativePath) || (await hasBinaryContent(absolutePath))) {
      skippedBinaryFiles += 1;
      continue;
    }

    const content = await fs.readFile(absolutePath, 'utf8');
    files.push({
      path: relativePath,
      absolutePath,
      size: stat.size,
      content
    });
  }

  files.sort((a, b) => a.path.localeCompare(b.path));

  return {
    files,
    ignoredFiles,
    skippedLargeFiles,
    skippedBinaryFiles
  };
}

async function loadGitignore(cwd: string): Promise<string> {
  try {
    return await fs.readFile(path.join(cwd, '.gitignore'), 'utf8');
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return '';
    }
    throw error;
  }
}

function isBinaryPath(filePath: string): boolean {
  return BINARY_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

async function hasBinaryContent(filePath: string): Promise<boolean> {
  const handle = await fs.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(512);
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    return buffer.subarray(0, bytesRead).includes(0);
  } finally {
    await handle.close();
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}
