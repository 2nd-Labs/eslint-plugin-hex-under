#!/usr/bin/env bats

load helpers

@test "uses a hexadecimal limit of 100" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.limit-100.js" \
    limit \
    --rule "'hex-under/hex-under': ['error', { limit: 100 }]"
}
