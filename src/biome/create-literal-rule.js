import {
  ast,
  createMutation,
  defineRule,
  factory,
  registerDiagnostic,
} from '@biomejs/runtime/plugin';
import { analyzeLiteral } from './literal-utils.js';

export function createLiteralRule(ruleName) {
  return defineRule({
    query: ast('JS_NUMBER_LITERAL_EXPRESSION', 'JS_BIGINT_LITERAL_EXPRESSION'),
    run(node) {
      const result = analyzeLiteral(ruleName, node.text);

      if (!result) {
        return;
      }

      const token = node.token('valueToken');

      if (!token) {
        return;
      }

      const mutation = createMutation(node);
      mutation.replaceToken(
        token,
        factory.token(token.kind, result.replacement),
      );

      registerDiagnostic(node, 'error', result.message, {
        mutation,
        message: `Replace ${node.text} with ${result.replacement}.`,
        kind: 'safe',
      });
    },
  });
}
