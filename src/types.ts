export interface CliOptions {
  cwd: string;
  output: string;
  maxTokens: number;
  include?: string[];
  exclude?: string[];
}

export interface RepoFile {
  path: string;
  absolutePath: string;
  size: number;
  content: string;
}

export interface ScanResult {
  files: RepoFile[];
  ignoredFiles: number;
  skippedLargeFiles: number;
  skippedBinaryFiles: number;
}

export interface GenerateContextOptions extends CliOptions {
  generatedAt?: Date;
}

export interface GenerateContextResult {
  outputPath: string;
  selectedFiles: RepoFile[];
  totalFiles: number;
  estimatedTokens: number;
  redactionCount: number;
  skippedLargeFiles: number;
  skippedBinaryFiles: number;
}
