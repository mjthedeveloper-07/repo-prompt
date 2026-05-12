export interface RedactionResult {
  text: string;
  count: number;
}

type Replacement = string | ((match: string) => string);

const SECRET_PATTERNS: Array<[RegExp, Replacement]> = [
  [/\bsk-[A-Za-z0-9_-]{20,}\b/g, '[REDACTED_OPENAI_KEY]'],
  [/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, '[REDACTED_AWS_ACCESS_KEY]'],
  [/\bgh[pousr]_[A-Za-z0-9_]{30,}\b/g, '[REDACTED_GITHUB_TOKEN]'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}\b/g, '[REDACTED_GITHUB_TOKEN]'],
  [/\bxox[baprs]-[A-Za-z0-9-]{20,}\b/g, '[REDACTED_SLACK_TOKEN]'],
  [
    /\bAIza[0-9A-Za-z_-]{35}\b/g,
    '[REDACTED_GOOGLE_API_KEY]'
  ],
  [
    /\b(?:api[_-]?key|secret|token|password|passwd|pwd)\s*[:=]\s*["']?[^"'\s]{12,}["']?/gi,
    (match: string) => {
      const separator = match.includes('=') ? '=' : ':';
      const key = match.slice(0, match.indexOf(separator)).trim();
      return `${key}${separator} [REDACTED_SECRET]`;
    }
  ],
  [
    /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,
    '[REDACTED_PRIVATE_KEY]'
  ]
];

export function redactSecrets(text: string): RedactionResult {
  let count = 0;
  let redacted = text;

  for (const [pattern, replacement] of SECRET_PATTERNS) {
    redacted = redacted.replace(pattern, (...args: unknown[]) => {
      count += 1;
      if (typeof replacement === 'function') {
        return replacement(String(args[0]));
      }
      return replacement;
    });
  }

  return { text: redacted, count };
}
