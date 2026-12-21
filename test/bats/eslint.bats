#!/usr/bin/env bats

load helpers

@test "fixes hexadecimal literals with the standard configuration" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.hex.js" \
    standard
}

@test "fixes octal literals with the standard configuration" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.octal.js" \
    standard
}

@test "fixes binary literals with the standard configuration" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.binary.js" \
    standard
}

@test "preserves comments while fixing literals" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.comments.js" \
    standard
}

@test "uses a hexadecimal limit of 100" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.limit-100.js" \
    limit \
    --rule "'hex-under/hex-under': ['error', { limit: 100 }]"
}

@test "uses a numeric limit of 255 for hexadecimal octal and binary literals" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.limit-255.js" \
    limit \
    --rule "'hex-under/hex-under': ['error', { limit: 255 }]" \
    --rule "'hex-under/octal-under': ['error', { limit: 255 }]" \
    --rule "'hex-under/binary-under': ['error', { limit: 255 }]"
}

@test "uses a binary limit of 15" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.binary.limit15.js" \
    limit
}

@test "uses an octal limit of 511" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.octal.limit511.js" \
    limit
}

@test "does not fix hexadecimal BigInts when checkBigInt is disabled" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/check-bigints/example.check-bigints.js" \
    check-bigints \
    --rule "'hex-under/hex-under': ['error', { checkBigInt: false }]"
}

@test "reports a parsing error for an invalid hexadecimal literal" {
  original_file="$TMP_DIR/original.js"
  echo "const foo = 0x1_2_3_;" > "$original_file"

  run npx eslint "$original_file" \
    --rule "'hex-under/hex-under': 'error'" \
    --fix \
    --config test/bats/bats-eslint.config.js

  [ "$status" -eq 1 ]
  echo "$output" | grep -q "Parsing error"
}

@test "ignores legacy octal literals" {
  source_file="$TMP_DIR/source.js"
  echo "const foo = 01000;" > "$source_file"

  assert_unchanged_file \
    "$source_file" \
    legacy-octal-literal \
    --rule "'hex-under/octal-under': 'error'" \
    --parser-options '{ "ecmaVersion": 2025, "sourceType": "script" }' \
    --fix
}

@test "uses the locally npm-installed plugin with ESLint" {
  local package_dir
  package_dir="$(cd "$BATS_TEST_DIRNAME/../.." && pwd)"

  printf '{"name":"eslint-plugin-install-test","version":"1.0.0","private":true,"type":"module"}\n' \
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

  run "$package_dir/node_modules/.bin/eslint" \
    --config "$TMP_DIR/eslint.config.js" \
    --format json \
    "$TMP_DIR/input.js"

  if [ "$status" -ne 1 ]; then
    echo "ESLint did not report the expected violation"
    echo "$output"
    return 1
  fi

  if [[ "$output" != *'"ruleId":"hex-under/octal-under"'* || "$output" != *'exceeds the limit of 511'* ]]; then
    echo "ESLint output did not contain the expected rule and limit message"
    echo "$output"
    return 1
  fi
}
