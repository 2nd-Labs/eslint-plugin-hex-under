import { createEslintRule } from '../adapters/eslint-rule.js';
import { createRadixLiteralAnalyzer } from '../core/numeric-literal.js';

const analyzer = createRadixLiteralAnalyzer({
  radix: 16,
  literalRegex: /^0[xX][0-9a-fA-F_]+$/,
  bigIntRegex: /^0[xX][0-9a-fA-F_]+n$/,
});

export default createEslintRule({
  meta: {
    defaultOptions: [
      {
        limit: 255,
        checkBigInt: true,
      },
    ],
    languages: ['js/js'],
    docs: {
      description:
        'Ensures that a hexadecimal number does not exceed a specified value (default: 255).',
      recommended: false,
    },
    fixable: 'code',
    schema: [
      {
        type: 'object',
        properties: {
          limit: {
            type: 'integer',
            minimum: 0,
            description: 'The maximum allowed value for hexadecimal literals.',
          },
          checkBigInt: {
            type: 'boolean',
            description: 'Whether to check BigInt literals.',
          },
        },
        description: 'Options for hex-under rule',
        additionalProperties: false,
      },
    ],
    messages: {
      valueOver:
        'Hex number {{ raw }} ({{ value }}) exceeds the limit of {{ limit }}.',
    },
  },
  analyzer,
  listenerSelector: 'Literal[raw=/^0[xX][0-9a-fA-F_]+n?$/]',
  defaultLimit: 255,
});
