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
- Fireworks glow is drawn as additive circles and short trails. The JS build uses sprite gradients and a persistent trail canvas, so its sparks look softer and brighter.
- Fireworks audio is still a short synthesized burst, not the JS Web Audio graph with delay, filters, and crackle timing.
- Alchemy’s ms/frame readout is the animation-frame interval. The JS build reports measured simulation work.
- Murmuration still stores birds as an array of structs rather than separate typed arrays. After caching the sky and reusing grid buffers, headless FPS is close to the JS build.
- Murmuration’s `?birds=` and `?seed=` query params are JS-only.
- Blood canvases render at 1× device pixel ratio.

## Coral Garden (Blood 0.0.30)

- Coral Garden is a direct Blood-to-WebAssembly build, not a blood-web island. `package.blood` exports `coral_*`, and `blood build coral --target wasm32-unknown --emit cdylib --release -o coral.wasm` produced a module with zero imports. The published folder includes that prebuilt `coral.wasm`.
- The browser host calls `__wasm_call_ctors()` once when it is exported. JS numbers map to `f32`/`u32`; `u64` values are BigInt. A `[T]` or `mut [T]` export parameter becomes two JS arguments, pointer and length. Allocate host-visible buffers with `blood_alloc(n, 16) >>> 0`, and recreate typed-array views after calls because memory can grow. Serve the folder over HTTP.
- Blood 0.0.30 has no mutable globals. Coral Garden stores owned state with `std.hot.try_box_new(move value)` and uses the returned `u64` handle. Exports take the box with `std.hot.try_box_take`, mutate it, then put it back with `std.hot.try_box_put`. Pixels are copied into a JS-provided slice with `std.slice.copy_bytes`.
- `std.mem.swap(mut g.u, mut g.next_u)` works on struct fields. Every double-buffered field has to be swapped; skipping the V swap froze the simulation.
- WebAssembly builds need Clang 16+ and `wasm-ld`. Tests can run with `blood test`, `blood test --release`, or `blood test --engine vm` when Clang is unavailable.
