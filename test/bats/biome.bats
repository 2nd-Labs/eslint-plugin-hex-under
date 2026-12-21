#!/usr/bin/env bats

load helpers

@test "fixes hexadecimal literals with Biome" {
  assert_biome_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.hex.js" \
    standard
}

@test "fixes binary literals with Biome" {
  assert_biome_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.binary.js" \
    standard
}

@test "fixes octal literals with Biome" {
  assert_biome_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.octal.js" \
    standard
}

@test "uses the default binary limit of 15 with Biome" {
  assert_biome_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.binary.limit15.js" \
    limit
}

@test "uses the default octal limit of 511 with Biome" {
  assert_biome_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.octal.limit511.js" \
    limit
}

@test "loads the npm-installed package manifest with Biome" {
  npm install \
    --prefix "$TMP_DIR" \
    --no-save \
    --no-audit \
    --no-fund \
    --legacy-peer-deps \
    "$PWD"

  cat > "$TMP_DIR/biome.json" <<'EOF'
{
  "plugins": ["eslint-plugin-hex-under/presets/all"]
}
EOF
  printf 'const _tooLarge = 0o1000;\n' > "$TMP_DIR/input.js"

  run bash -c 'cd "$1" && shift && exec "$@"' \
    _ \
    "$TMP_DIR" \
    "$PWD/node_modules/.bin/biome" \
    lint \
    --write \
    --config-path "$TMP_DIR/biome.json" \
    "$TMP_DIR/input.js"

  if [ "$status" -ne 0 ]; then
    echo "Biome failed with the npm-installed package"
    echo "$output"
    return 1
  fi

  grep -F 'const _tooLarge = 512;' "$TMP_DIR/input.js"
}
