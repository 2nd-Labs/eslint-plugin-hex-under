#!/usr/bin/env bats

load helpers

@test "does not fix hexadecimal BigInts when checkBigInt is disabled" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/check-bigints/example.check-bigints.js" \
    check-bigints \
    --rule "'hex-under/hex-under': ['error', { checkBigInt: false }]"
}
