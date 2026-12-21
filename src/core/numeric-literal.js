export function createRadixLiteralAnalyzer({
  radix,
  literalRegex,
  bigIntRegex,
  shouldAnalyze = () => true,
}) {
  return {
    analyze(raw, { limit = 0, checkBigInt = true } = {}) {
      if (!literalRegex.test(raw) && !bigIntRegex.test(raw)) return null;
      if (!shouldAnalyze(raw)) return null;

      const isBigInt = bigIntRegex.test(raw);
      if (!checkBigInt && isBigInt) return null;

      const normalized = raw.replace(/_/g, '').replace(/n$/, '');
      const exactValue = [...normalized.slice(2)].reduce(
        (value, digit) =>
          value * BigInt(radix) + BigInt(Number.parseInt(digit, 16)),
        0n,
      );
      const limitValue = BigInt(limit);

      if (exactValue <= limitValue) return null;

      const value =
        !isBigInt && exactValue <= BigInt(Number.MAX_SAFE_INTEGER)
          ? Number(exactValue)
          : exactValue;

      return {
        isBigInt,
        raw,
        value,
        replacement: isBigInt ? `${String(value)}n` : String(value),
      };
    },
  };
}
