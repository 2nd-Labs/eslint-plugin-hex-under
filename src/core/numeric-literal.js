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
      const value = isBigInt
        ? BigInt(normalized)
        : parseInt(normalized.slice(2), radix);

      if (Number.isNaN(value) || value <= (isBigInt ? BigInt(limit) : limit)) {
        return null;
      }

      return {
        isBigInt,
        raw,
        value,
        replacement: isBigInt ? `${String(value)}n` : String(value),
      };
    },
  };
}
