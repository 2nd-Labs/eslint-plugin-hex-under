import { describe, expect, it } from 'vitest';
import { analyzeLiteral } from '../src/biome/literal-utils.js';

describe('biome literal analysis', () => {
  describe.each([
    ['hex', '0xff', '0x100', 255, '256'],
    ['octal', '0o777', '0o1000', 511, '512'],
    ['binary', '0b1111', '0b10000', 15, '16'],
  ])('%s literals', (ruleName, atLimit, overLimit, limit, value) => {
    it('accepts a literal equal to the default limit', () => {
      expect.hasAssertions();
      expect(analyzeLiteral(ruleName, atLimit)).toBeNull();
    });

    it('reports and converts a literal above the default limit', () => {
      expect.hasAssertions();
      expect(analyzeLiteral(ruleName, overLimit)).toMatchObject({
        limit,
        replacement: value,
        value: Number(value),
      });
    });

    it('preserves the BigInt suffix and numeric separators', () => {
      expect.hasAssertions();

      const separated = `${overLimit.slice(0, 3)}_${overLimit.slice(3)}n`;

      expect(analyzeLiteral(ruleName, separated)).toMatchObject({
        replacement: `${value}n`,
        value: BigInt(value),
      });
    });
  });

  it('ignores legacy octal notation', () => {
    expect.hasAssertions();
    expect(analyzeLiteral('octal', '01000')).toBeNull();
  });

  it('converts large numeric literals exactly', () => {
    expect.hasAssertions();
    expect(analyzeLiteral('hex', '0x20000000000001')).toMatchObject({
      replacement: '9007199254740993',
      value: 9007199254740993n,
    });
  });

  it('ignores invalid numeric separators', () => {
    expect.hasAssertions();
    expect(analyzeLiteral('hex', '0x_100')).toBeNull();
    expect(analyzeLiteral('binary', '0b1000_')).toBeNull();
  });

  it('rejects unknown rule names', () => {
    expect.hasAssertions();
    expect(() => analyzeLiteral('unknown', '0x100')).toThrow(
      'Unknown Biome literal rule: unknown',
    );
  });
});
