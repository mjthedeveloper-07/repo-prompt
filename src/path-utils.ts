import path from 'node:path';

export function toPosixPath(value: string): string {
  return value.split(path.sep).join('/');
}

export function normalizeRelativePath(value: string): string {
  return toPosixPath(value).replace(/^\.\/+/, '');
}
