# repoprompt

[![npm version](https://img.shields.io/npm/v/@jagathratchagan.m%2Frepoprompt.svg)](https://www.npmjs.com/package/@jagathratchagan.m%2Frepoprompt)
[![CI](https://github.com/mjthedeveloper-07/repo-prompt/actions/workflows/ci.yml/badge.svg)](https://github.com/mjthedeveloper-07/repo-prompt/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-ready-3178c6.svg)](https://www.typescriptlang.org/)

Turn any codebase into an AI-ready prompt for Claude, ChatGPT, Cursor, Codex, and Windsurf.

## Quick Start

```bash
npx @jagathratchagan.m/repoprompt
```

That creates:

```text
repo-context.md
```

Open `repo-context.md`, paste it into your AI coding tool, and ask:

```text
Explain this project.
```

## Why?

AI coding tools work better when they understand your repo.

`repoprompt` gives them clean, safe, useful context without making you copy files by hand.

## Features

- Respects `.gitignore`
- Redacts secrets
- Estimates tokens
- Creates `repo-context.md`
- Works with any AI coding tool

## Demo

![repoprompt terminal demo](assets/demo.gif)

Terminal demo:

```text
$ cd ~/code/random-open-source-repo
$ npx @jagathratchagan.m/repoprompt

Created /Users/dev/code/random-open-source-repo/repo-context.md
Included 42/57 files
Estimated tokens: 38420
Redacted possible secrets: 2

$ open repo-context.md
```

Then paste `repo-context.md` into Claude, ChatGPT, Cursor, Codex, or Windsurf:

```text
Explain this project.
```

The AI now has the repo tree, important source files, redacted secrets, and a prompt telling it how to reason about the codebase.

## What Gets Generated?

`repo-context.md` includes:

- Repository summary
- File tree
- Selected source files with paths
- Rough token estimate
- Final `Prompt to use with AI` section

Example shape:

```text
# Repository Context

## Summary
## File Tree
## Source Files
### `src/index.ts`
### `src/scanner.ts`
### `src/output.ts`
## Prompt to use with AI
```

## Safety Defaults

`repoprompt` skips noisy or risky files by default:

- `.git`
- `node_modules`
- `dist`, `build`, `coverage`
- lock files
- images, videos, fonts, archives, PDFs, Office documents, binaries
- large files
- paths ignored by `.gitignore`

Secret redaction is best-effort. Review `repo-context.md` before sharing it publicly or pasting it into third-party tools.

See [SECURITY.md](SECURITY.md) for reporting security issues and safe-use guidelines.

## Options

The tiny version is intentionally simple:

```bash
npx @jagathratchagan.m/repoprompt
```

When you need more control:

```bash
npx @jagathratchagan.m/repoprompt --output context.md
npx @jagathratchagan.m/repoprompt --max-tokens 80000
npx @jagathratchagan.m/repoprompt --include "src/**/*.ts"
npx @jagathratchagan.m/repoprompt --exclude "dist/**"
```

## Build Locally

```bash
npm install
npm run lint
npm run build
npm run dev
```

## Roadmap

- Record official GIF/asciinema demo
- Add config file support
- Add `--dry-run`
- Add `--json`
- Improve token estimation
- Add framework presets

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a branch.
3. Keep the change focused.
4. Run `npm run lint` and `npm run build`.
5. Open a pull request.

## License

MIT. See [LICENSE](LICENSE).
