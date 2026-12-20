#!/usr/bin/env bats

load helpers

@test "preserves comments while fixing literals" {
  assert_eslint_fixture \
    "$BATS_TEST_DIRNAME/fixture/standard/example.comments.js" \
    standard
}
