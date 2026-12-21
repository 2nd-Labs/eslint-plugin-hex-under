export function createEslintRule({
  meta,
  analyzer,
  listenerSelector,
  defaultLimit,
}) {
  return {
    meta,
    create(context) {
      const [{ limit = defaultLimit, checkBigInt = true } = {}] =
        context.options;

      return {
        [listenerSelector](node) {
          const result = analyzer.analyze(node.raw, { limit, checkBigInt });
          if (!result) return;

          context.report({
            node,
            messageId: 'valueOver',
            data: {
              raw: result.raw,
              value: result.value,
              limit,
            },
            fix(fixer) {
              return fixer.replaceText(node, result.replacement);
            },
          });
        },
      };
    },
  };
}
