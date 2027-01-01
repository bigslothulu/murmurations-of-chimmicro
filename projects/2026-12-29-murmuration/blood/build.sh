#!/bin/sh
set -eu
export PATH="$HOME/.blood/bin:$PATH"
cd "$(dirname "$0")"
blood test --all-reaching
blood build murmur.bw_call -o web/app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
