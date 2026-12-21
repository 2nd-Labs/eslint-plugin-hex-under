import { describe, expect, it } from 'vitest';
import { createRadixLiteralAnalyzer } from '../src/core/numeric-literal.js';

describe('numeric literal analyzer', () => {
  it('compares regular and BigInt literals and returns a decimal replacement', () => {
    expect.assertions(3);

    const analyzer = createRadixLiteralAnalyzer({
      radix: 16,
      literalRegex: /^0[xX][0-9a-fA-F_]+$/,
      bigIntRegex: /^0[xX][0-9a-fA-F_]+n$/,
    });

    expect(analyzer.analyze('0xff', { limit: 255 })).toBeNull();
    expect(analyzer.analyze('0x100', { limit: 255 })).toStrictEqual({
      isBigInt: false,
      raw: '0x100',
      value: 256,
      replacement: '256',
    });
    expect(analyzer.analyze('0x100n', { limit: 255 })).toStrictEqual({
      isBigInt: true,
      raw: '0x100n',
      value: 256n,
      replacement: '256n',
    });
  });

  it('honors checkBigInt and separators', () => {
    expect.assertions(3);

    const analyzer = createRadixLiteralAnalyzer({
      radix: 2,
      literalRegex: /^0[bB][01_]+$/,
      bigIntRegex: /^0[bB][01_]+n$/,
    });

    expect(
      analyzer.analyze('0b1_0000n', { limit: 15, checkBigInt: false }),
    ).toBeNull();
    expect(analyzer.analyze('0b1_0000', { limit: 15 })).toStrictEqual({
      isBigInt: false,
      raw: '0b1_0000',
      value: 16,
      replacement: '16',
    });
    expect(analyzer.analyze('0b1111', { limit: 15 })).toBeNull();
  });

  it('converts numeric literals beyond the safe integer range exactly', () => {
    expect.assertions(1);

    const analyzer = createRadixLiteralAnalyzer({
      radix: 16,
      literalRegex: /^0[xX][0-9a-fA-F_]+$/,
      bigIntRegex: /^0[xX][0-9a-fA-F_]+n$/,
    });

    expect(analyzer.analyze('0x20000000000001', { limit: 255 })).toStrictEqual({
      isBigInt: false,
      raw: '0x20000000000001',
      value: 9007199254740993n,
      replacement: '9007199254740993',
    });
  });

  it('can reject legacy or otherwise unsupported literal forms', () => {
    expect.assertions(1);

    const analyzer = createRadixLiteralAnalyzer({
      radix: 8,
      literalRegex: /^0[oO]?[0-7_]+$/,
      bigIntRegex: /^0[oO]?[0-7_]+n$/,
      shouldAnalyze(raw) {
        return raw.startsWith('0o') || raw.startsWith('0O');
      },
    });

    expect(analyzer.analyze('0777', { limit: 511 })).toBeNull();
  });
});
