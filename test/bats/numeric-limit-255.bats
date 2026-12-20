#!/usr/bin/env bats

load helpers

@test "uses a numeric limit of 255 for hexadecimal octal and binary literals" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.limit-255.js" \
    limit \
    --rule "'hex-under/hex-under': ['error', { limit: 255 }]" \
    --rule "'hex-under/octal-under': ['error', { limit: 255 }]" \
    --rule "'hex-under/binary-under': ['error', { limit: 255 }]"
}
