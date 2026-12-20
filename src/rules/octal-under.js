import { createEslintRule } from '../adapters/eslint-rule.js';
import { createRadixLiteralAnalyzer } from '../core/numeric-literal.js';

const analyzer = createRadixLiteralAnalyzer({
  radix: 8,
  literalRegex: /^0[oO]?[0-7_]+$/,
  bigIntRegex: /^0[oO]?[0-7_]+n$/,
  shouldAnalyze(raw) {
    return raw.startsWith('0o') || raw.startsWith('0O');
  },
});

export default createEslintRule({
  meta: {
    docs: {
      description: 'Ensures octal numbers do not exceed a limit.',
      recommended: false,
    },
    languages: ['js/js'],
    defaultOptions: [
      {
        limit: 511,
        checkBigInt: true,
      },
    ],
    fixable: 'code',
    schema: [
      {
        type: 'object',
        properties: {
          limit: {
            type: 'integer',
            minimum: 0,
            description: 'The maximum allowed value for octal literals.',
          },
          checkBigInt: {
            type: 'boolean',
            description: 'Whether to check BigInt literals.',
          },
        },
        description: 'Options for octal-under rule',
        additionalProperties: false,
      },
    ],
    messages: {
      valueOver:
        'Octal number {{ raw }} ({{ value }}) exceeds the limit of {{ limit }}.',
    },
  },
  analyzer,
  listenerSelector: 'Literal[raw=/^0[oO]?[0-7_]+n?$/]',
  defaultLimit: 511,
});
