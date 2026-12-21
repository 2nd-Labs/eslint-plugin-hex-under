setup() {
  TMP_DIR="$(mktemp -d "$BATS_TEST_DIRNAME/.tmp.XXXXXX")"
}

teardown() {
  rm -rf "$TMP_DIR"
}

assert_eslint_fixture() {
  local input="$1"
  local fixture_group="$2"
  shift 2

  local filename fixture_name expected
  filename="${input##*/}"
  fixture_name="${filename%.js}"
  expected="$BATS_TEST_DIRNAME/fixture/$fixture_group/${fixture_name}.fixed.js"

  cp "$input" "$TMP_DIR/input.js"

  run npx eslint \
    --fix "$TMP_DIR/input.js" \
    --config test/bats/bats-eslint.config.js \
    "$@"

  if [ "$status" -ne 0 ]; then
    echo "ESLint failed for $fixture_name"
    echo "$output"
    return 1
  fi

  diff -u "$TMP_DIR/input.js" "$expected" || {
    echo -e "\nFixture failed: $fixture_name"
    echo -e "\nExpected:"
    cat "$expected"
    echo -e "\nGot:"
    cat "$TMP_DIR/input.js"
    return 1
  }
}

assert_unchanged_file() {
  local source="$1"
  local fixture_name="$2"
  shift 2

  cp "$source" "$TMP_DIR/original.js"

  run npx eslint "$TMP_DIR/original.js" \
    --config test/bats/bats-eslint.config.js \
    "$@"

  if [ "$status" -gt 1 ]; then
    echo "ESLint failed for $fixture_name"
    echo "$output"
    return 1
  fi

  diff -u "$source" "$TMP_DIR/original.js" || {
    echo -e "\nFixture changed unexpectedly: $fixture_name"
    echo -e "\nExpected:"
    cat "$source"
    echo -e "\nGot:"
    cat "$TMP_DIR/original.js"
    return 1
  }
}

assert_oxlint_fixture() {
  local input="$1"
  local fixture_group="$2"

  local filename fixture_name expected
  filename="${input##*/}"
  fixture_name="${filename%.js}"
  expected="$BATS_TEST_DIRNAME/fixture/$fixture_group/${fixture_name}.fixed.js"

  cp "$input" "$TMP_DIR/input.js"

  run npx oxlint \
    --fix "$TMP_DIR/input.js" \
    --config test/oxlint.config.json

  if [ "$status" -ne 0 ]; then
    echo "Oxlint failed for $fixture_name"
    echo "$output"
    return 1
  fi

  diff -u "$TMP_DIR/input.js" "$expected" || {
    echo -e "\nFixture failed: $fixture_name"
    echo -e "\nExpected:"
    cat "$expected"
    echo -e "\nGot:"
    cat "$TMP_DIR/input.js"
    return 1
  }
}

assert_bun_fixture() {
  local input="$1"
  local fixture_group="$2"

  local filename fixture_name expected
  filename="${input##*/}"
  fixture_name="${filename%.js}"
  expected="$BATS_TEST_DIRNAME/fixture/$fixture_group/${fixture_name}.fixed.js"

  cp "$input" "$TMP_DIR/input.js"

  run bun lint \
    --no-script \
    --fix \
    --config test/bun.config.js \
    "$TMP_DIR/input.js"

  if [ "$status" -ne 0 ]; then
    echo "Bun lint failed for $fixture_name"
    echo "$output"
    return 1
  fi

  diff -u "$TMP_DIR/input.js" "$expected" || {
    echo -e "\nFixture failed: $fixture_name"
    echo -e "\nExpected:"
    cat "$expected"
    echo -e "\nGot:"
    cat "$TMP_DIR/input.js"
    return 1
  }
}

assert_biome_fixture() {
  local input="$1"
  local fixture_group="$2"

  local filename fixture_name expected
  filename="${input##*/}"
  fixture_name="${filename%.js}"
  expected="$BATS_TEST_DIRNAME/fixture/$fixture_group/${fixture_name}.fixed.js"

  cp "$input" "$TMP_DIR/input.js"

  run npx biome lint \
    --only=plugin \
    --write \
    --config-path biome.json \
    "$TMP_DIR/input.js"

  if [ "$status" -ne 0 ]; then
    echo "Biome failed for $fixture_name"
    echo "$output"
    return 1
  fi

  diff -u "$TMP_DIR/input.js" "$expected" || {
    echo -e "\nFixture failed: $fixture_name"
    echo -e "\nExpected:"
    cat "$expected"
    echo -e "\nGot:"
    cat "$TMP_DIR/input.js"
    return 1
  }
}
