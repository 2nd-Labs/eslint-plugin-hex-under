#!/usr/bin/env bats

load helpers

@test "ignores legacy octal literals" {
  source_file="$TMP_DIR/source.js"
  echo "const foo = 01000;" > "$source_file"

  assert_unchanged_file \
    "$source_file" \
    legacy-octal-literal \
    --rule "'hex-under/octal-under': 'error'" \
    --parser-options '{ "ecmaVersion": 2025, "sourceType": "script" }' \
    --fix
}
