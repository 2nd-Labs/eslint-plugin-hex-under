#!/usr/bin/env bats

load helpers

@test "fixes binary literals with the standard configuration" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.binary.js" \
    standard
}
