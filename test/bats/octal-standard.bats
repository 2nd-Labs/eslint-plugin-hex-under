#!/usr/bin/env bats

load helpers

@test "fixes octal literals with the standard configuration" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.octal.js" \
    standard
}
