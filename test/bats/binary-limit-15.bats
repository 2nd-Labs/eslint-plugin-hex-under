#!/usr/bin/env bats

load helpers

@test "uses a binary limit of 15" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.binary.limit15.js" \
    limit
}
