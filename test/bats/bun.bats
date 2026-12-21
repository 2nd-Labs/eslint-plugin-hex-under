#!/usr/bin/env bats

load helpers

@test "fixes hexadecimal literals with Bun" {
  assert_bun_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.hex.js" \
    standard
}

@test "fixes binary literals with Bun" {
  assert_bun_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.binary.js" \
    standard
}

@test "fixes octal literals with Bun" {
  assert_bun_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.octal.js" \
    standard
}

@test "uses an octal limit of 511 with Bun" {
  assert_bun_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.octal.limit511.js" \
    limit
}

@test "uses the locally npm-installed plugin with Bun lint" {
  local package_dir
  package_dir="$(cd "$BATS_TEST_DIRNAME/../.." && pwd)"

  printf '{"name":"bun-plugin-install-test","version":"1.0.0","private":true,"type":"module"}\n' \
    > "$TMP_DIR/package.json"

  run npm install \
    --prefix "$TMP_DIR" \
    --no-audit \
    --no-fund \
    --ignore-scripts \
    --legacy-peer-deps \
    "$package_dir"

  if [ "$status" -ne 0 ]; then
    echo "Failed to install the local plugin with npm"
    echo "$output"
    return 1
  fi

  cat > "$TMP_DIR/eslint.config.js" <<'EOF'
import plugin from 'eslint-plugin-hex-under';

export default [
  {
    plugins: {
      'hex-under': plugin,
    },
    rules: {
      'hex-under/octal-under': ['error', { limit: 511, checkBigInt: true }],
    },
  },
];
EOF
  printf 'const _tooLarge = 0o1000;\n' > "$TMP_DIR/input.js"

  run bash -c \
    'cd "$1" && bun lint --no-script --config eslint.config.js --format json input.js' \
    _ \
    "$TMP_DIR"

  if [ "$status" -ne 1 ]; then
    echo "Bun lint did not report the expected violation"
    echo "$output"
    return 1
  fi

  if [[ "$output" != *'hex-under/octal-under'* || "$output" != *'exceeds the limit of 511'* ]]; then
    echo "Bun lint output did not contain the expected rule and limit message"
    echo "$output"
    return 1
  fi
}
