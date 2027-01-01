#!/bin/sh
set -eu
export PATH="$HOME/.blood/bin:$PATH"
cd "$(dirname "$0")"
blood test --all-reaching
mkdir -p web
blood build alchemy.bw_call -o web/app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
echo "built web/app.wasm"
