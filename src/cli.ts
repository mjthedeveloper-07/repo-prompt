#!/usr/bin/env node
import { Command, InvalidArgumentError } from 'commander';
import { DEFAULT_MAX_TOKENS, DEFAULT_OUTPUT } from './constants.js';
import { generateRepoContext } from './output.js';

const program = new Command();

program
  .name('repoprompt')
  .description('Generate a clean AI-ready repo-context.md from the current repository.')
  .version('0.1.0')
  .option('-o, --output <path>', 'output markdown file', DEFAULT_OUTPUT)
  .option('--max-tokens <number>', 'rough token budget', parsePositiveInteger, DEFAULT_MAX_TOKENS)
  .option('--include <glob...>', 'include glob pattern(s)', collectPatterns)
  .option('--exclude <glob...>', 'exclude glob pattern(s)', collectPatterns)
  .action(async (options: Record<string, unknown>) => {
    try {
      const result = await generateRepoContext({
        cwd: process.cwd(),
        output: String(options.output ?? DEFAULT_OUTPUT),
        maxTokens: Number(options.maxTokens ?? DEFAULT_MAX_TOKENS),
        include: asStringArray(options.include),
        exclude: asStringArray(options.exclude)
      });

      console.log(`Created ${result.outputPath}`);
      console.log(`Included ${result.selectedFiles.length}/${result.totalFiles} files`);
      console.log(`Estimated tokens: ${result.estimatedTokens}`);
      if (result.redactionCount > 0) {
        console.log(`Redacted possible secrets: ${result.redactionCount}`);
      }
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    }
  });

program.parseAsync();

function parsePositiveInteger(value: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new InvalidArgumentError('must be a positive integer');
  }
  return parsed;
}

function collectPatterns(value: string, previous: string[] = []): string[] {
  return [...previous, value];
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  return value.map(String);
}
