import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export async function createTempRepo(): Promise<string> {
  return fs.mkdtemp(path.join(os.tmpdir(), 'repoprompt-'));
}

export async function writeFile(cwd: string, filePath: string, content: string | Buffer): Promise<void> {
  const absolutePath = path.join(cwd, filePath);
  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, content);
}

export async function readFile(cwd: string, filePath: string): Promise<string> {
  return fs.readFile(path.join(cwd, filePath), 'utf8');
}
