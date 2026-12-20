#!/usr/bin/env bats

load helpers

@test "fixes hexadecimal literals with the standard configuration" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.hex.js" \
    standard
}
