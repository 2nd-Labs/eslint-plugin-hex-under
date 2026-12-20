#!/usr/bin/env bats

load helpers

@test "uses an octal limit of 511" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.octal.limit511.js" \
    limit
}
