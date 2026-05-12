# Security Policy

## Reporting Security Issues

Please do not open public GitHub issues for security vulnerabilities.

Report security concerns privately by emailing the maintainer or opening a private security advisory on GitHub when available. Include:

- A clear description of the issue
- Steps to reproduce
- Impact and affected versions
- Any suggested fix, if known

We will review reports as quickly as possible and coordinate a fix before public disclosure.

## Supported Versions

`repoprompt` is early-stage software. Security fixes are expected to target the latest published version.

## Secret Handling

`repoprompt` includes best-effort secret redaction for common API keys, tokens, credentials, and private keys. This does not guarantee that every secret will be detected.

Before sharing `repo-context.md` publicly or pasting it into third-party tools:

1. Review the generated file manually.
2. Check for credentials, tokens, private keys, customer data, or proprietary code.
3. Delete anything sensitive that should not leave your machine.
4. Rotate any secret that may have been exposed.

## Safe Defaults

By default, `repoprompt` skips:

- `.git`
- `node_modules`
- build output such as `dist`, `build`, and `coverage`
- lock files
- images, videos, archives, fonts, PDFs, Office files, and common binaries
- large files
- paths ignored by `.gitignore`

## Dependency Security

Before publishing a release, maintainers should run:

```bash
npm audit --omit=dev
npm test
npm run build
```

Production dependency vulnerabilities should be fixed before publishing whenever possible.
