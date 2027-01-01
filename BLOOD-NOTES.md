# Blood notes

Toolchain: Blood `0.0.29`. Web host: blood-web at `98c9d05c78384852852ad37d87c95b8115143d75`. Wasm linker: `wasm-ld` from `lld`.

## What worked

- `blood build <entry> -o web/app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full` produces a browser module.
- A blood-web island (`data-bw-island`, `data-bw-src`, `blood-boot-prod.min.js`, `blood-host.min.js`) hydrates and runs `animation_frame` loops.
- Canvas 2D commands, including `put_rgba` and linear gradients, are enough for these three toys.
- Fireworks audio can be synthesized in Blood and sent with `cmds.audio`.

## Gotchas

- `blood pkg add` has no `--grant` flag. Grants, if needed, go in `package.blood`.
- Wasm builds need `wasm-ld` on `PATH` (`apt install lld`).
- Integer overflow traps unless a function is marked `@overflow(wrap)`. RNG helpers need that.
- `Msg` enums that carry `str` or event payloads cannot be `@derive(Copy)`.
- Window-key subscription closures must take `move ev`.
- Array literals need typed first elements (`[0.0f32, ..]`, `[1i32, ..]`).
- Headless Chrome with `--virtual-time-budget` can hang on pages that keep requesting animation frames. CDP screenshots are more reliable.
- GitHub Pages serves `.wasm` as `application/wasm` when `.nojekyll` is present. Host pages must use relative `./app.wasm` paths under `/murmurations-of-chimmicro/`.
- WebAssembly will not load from `file://`; serve the folder.

## Gaps

- Blood’s native UI stack is not a drop-in for these canvas toys, so each build uses a small HTML host plus blood-web adapters.
- The Fireworks Blood build launches on pointer down. The JS build’s drag-volley is not yet mirrored.
- Alchemy’s brush-size keys `[` / `]` are not wired in the Blood UI yet; the default brush is playable.
- Murmuration’s `?birds=` and `?seed=` query params are JS-only.
