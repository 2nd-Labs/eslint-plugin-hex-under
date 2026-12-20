#!/usr/bin/env bats

load helpers

@test "fixes hexadecimal literals with Oxlint" {
  assert_oxlint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.hex.js" \
    standard
}

@test "fixes binary literals with Oxlint" {
  assert_oxlint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.binary.js" \
    standard
}

@test "fixes octal literals with Oxlint" {
  assert_oxlint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.octal.js" \
    standard
}

@test "uses an octal limit of 511 with Oxlint" {
  assert_oxlint_fixture \
    "$BATS_TEST_DIRNAME/fixture/limit/example.octal.limit511.js" \
    limit
}
