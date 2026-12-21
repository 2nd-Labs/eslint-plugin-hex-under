import { createRadixLiteralAnalyzer } from '../core/numeric-literal.js';

const RULES = {
  hex: {
    name: 'Hex',
    limit: 255,
    analyzer: createRadixLiteralAnalyzer({
      radix: 16,
      literalRegex: /^0[xX][0-9a-fA-F](?:_?[0-9a-fA-F])*$/,
      bigIntRegex: /^0[xX][0-9a-fA-F](?:_?[0-9a-fA-F])*n$/,
    }),
  },
  octal: {
    name: 'Octal',
    limit: 511,
    analyzer: createRadixLiteralAnalyzer({
      radix: 8,
      literalRegex: /^0[oO][0-7](?:_?[0-7])*$/,
      bigIntRegex: /^0[oO][0-7](?:_?[0-7])*n$/,
    }),
  },
  binary: {
    name: 'Binary',
    limit: 15,
    analyzer: createRadixLiteralAnalyzer({
      radix: 2,
      literalRegex: /^0[bB][01](?:_?[01])*$/,
      bigIntRegex: /^0[bB][01](?:_?[01])*n$/,
    }),
  },
};

export function analyzeLiteral(ruleName, raw) {
  const rule = RULES[ruleName];

  if (!rule) {
    throw new RangeError(`Unknown Biome literal rule: ${ruleName}`);
  }

  const result = rule.analyzer.analyze(raw, { limit: rule.limit });
  if (!result) return null;

  const decimalValue = String(result.value);

  return {
    limit: rule.limit,
    message: `${rule.name} number ${raw} (${decimalValue}) exceeds the limit of ${rule.limit}.`,
    replacement: result.replacement,
    value: result.value,
  };
}
