import { createEslintRule } from '../adapters/eslint-rule.js';
import { createRadixLiteralAnalyzer } from '../core/numeric-literal.js';

const analyzer = createRadixLiteralAnalyzer({
  radix: 2,
  literalRegex: /^0[bB][01_]+$/,
  bigIntRegex: /^0[bB][01_]+n$/,
});

export default createEslintRule({
  meta: {
    docs: {
      description: 'Ensures binary numbers do not exceed a limit.',
      recommended: false,
    },
    languages: ['js/js'],
    defaultOptions: [
      {
        limit: 15,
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
            description: 'The maximum allowed value for binary literals.',
          },
          checkBigInt: {
            type: 'boolean',
            description: 'Whether to check BigInt literals.',
          },
        },
        description: 'Options for binary-under rule',
        additionalProperties: false,
      },
    ],
    messages: {
      valueOver:
        'Binary number {{ raw }} ({{ value }}) exceeds the limit of {{ limit }}.',
    },
  },
  analyzer,
  listenerSelector: 'Literal[raw=/^0[bB][01_]+n?$/]',
  defaultLimit: 15,
});
