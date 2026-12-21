/* c8 ignore file */

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const biomePath = fileURLToPath(
  new URL('../../node_modules/@biomejs/biome/bin/biome', import.meta.url),
);
const packagePath = fileURLToPath(new URL('../..', import.meta.url));

describe('integration test: Biome plugin loading', () => {
  it('loads the npm-installed manifest and fixes BigInt literals', () => {
    expect.hasAssertions();

    const directory = mkdtempSync(join(tmpdir(), 'hex-under-biome-'));
    const configPath = join(directory, 'biome.json');
    const inputPath = join(directory, 'input.js');

    try {
      const install = spawnSync(
        'npm',
        [
          'install',
          '--prefix',
          directory,
          '--no-save',
          '--no-audit',
          '--no-fund',
          '--legacy-peer-deps',
          packagePath,
        ],
        { encoding: 'utf8' },
      );

      expect(install.error).toBeUndefined();
      expect(install.status).toBe(0);

      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: ['eslint-plugin-hex-under/presets/all'],
        }),
      );
      writeFileSync(inputPath, 'const _tooLarge = 0x1000n;\n');

      const result = spawnSync(
        process.execPath,
        [biomePath, 'lint', '--write', '--config-path', configPath, inputPath],
        { cwd: directory, encoding: 'utf8' },
      );

      expect(result.error).toBeUndefined();
      expect(result.status).toBe(0);
      expect(readFileSync(inputPath, 'utf8')).toBe(
        'const _tooLarge = 4096n;\n',
      );
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
