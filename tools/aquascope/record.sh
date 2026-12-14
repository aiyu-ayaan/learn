#!/usr/bin/env bash
# Records every snippet with Aquascope. Usage: ./record.sh <output folder>
# The folder receives one .json (trace) and one .log (messages) per snippet.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "${1:?output folder}"
docker run --rm --network none -v "$here/snippets:/snippets:ro" -v "$(realpath "$1"):/out" learn-aquascope bash -c '
  # Built in the Dockerfile. `cargo miri setup --print-sysroot` tries to rebuild it and fails offline.
  export SYSROOT=/root/.cache/miri MIRI_SYSROOT=/root/.cache/miri
  cargo new -q --bin /work/example && cd /work/example
  for file in /snippets/*.rs; do
    name=$(basename "$file" .rs); cp "$file" src/main.rs; touch src/main.rs
    flag=""; grep -q "^// fails:" "$file" && flag=--should-fail
    timeout 120 cargo aquascope $flag interpreter >"/out/$name.json" 2>"/out/$name.log" || echo "$name: exit $?"
  done
  chown -R '"$(id -u):$(id -g)"' /out'
