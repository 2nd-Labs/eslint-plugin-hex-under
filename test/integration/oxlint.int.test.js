/* c8 ignore file */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const configPath = fileURLToPath(
  new URL('../oxlint.config.json', import.meta.url),
);
const oxlintPath = fileURLToPath(
  new URL('../../node_modules/oxlint/bin/oxlint', import.meta.url),
);

describe('integration test: oxlint plugin loading', () => {
  it('reports an octal literal over the configured limit', () => {
    expect.hasAssertions();

    const directory = mkdtempSync(join(tmpdir(), 'hex-under-oxlint-'));
    const inputPath = join(directory, 'input.js');

    try {
      writeFileSync(inputPath, 'const _tooLarge = 0o1000;\n');

      const result = spawnSync(
        process.execPath,
        [oxlintPath, '--config', configPath, '--format', 'json', inputPath],
        { encoding: 'utf8' },
      );

      expect(result.error).toBeUndefined();

      expect(result.status).toBe(1);

      const { diagnostics } = JSON.parse(result.stdout);

      expect(diagnostics).toHaveLength(1);

      expect(diagnostics[0]).toMatchObject({
        code: 'hex-under(octal-under)',
        message: expect.stringContaining('exceeds the limit of 511'),
      });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
