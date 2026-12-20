#!/usr/bin/env bats

setup() {
  TMP_DIR="$(mktemp -d "$BATS_TEST_DIRNAME/.tmp.XXXXXX")"
}

teardown() {
  rm -rf "$TMP_DIR"
}

run_fixture() {
  local input="$1"
  local fixture_group="${2:-standard}"
  local filename fixture_name expected

  filename="${input##*/}"
  fixture_name="${filename%.js}"
  expected="$BATS_TEST_DIRNAME/fixture/${fixture_group}/${fixture_name}.fixed.js"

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

@test "Oxlint fixture: example.hex.js" {
  run_fixture "$BATS_TEST_DIRNAME/fixture/standard/example.hex.js"
}

@test "Oxlint fixture: example.binary.js" {
  run_fixture "$BATS_TEST_DIRNAME/fixture/standard/example.binary.js"
}

@test "Oxlint fixture: example.octal.js" {
  run_fixture "$BATS_TEST_DIRNAME/fixture/standard/example.octal.js"
}

@test "Oxlint fixture: example.octal.limit511.js" {
  run_fixture "$BATS_TEST_DIRNAME/fixture/limit/example.octal.limit511.js" limit
}
