# Coral Garden

A Gray-Scott reaction-diffusion toy on a 256×256 wrap-around grid. Paint seeds of chemical V and watch coral, zebra stripes, spots, and worms grow in deep-sea blue, coral pink, and orange.

The simulation, presets, brush strokes, demo sequencing, and RGBA color mapping are written in Blood (`lib.blood`) and compiled to WebAssembly (`coral.wasm`). `index.html` and `host.js` only load the module, display its pixels on a canvas, and forward input.

## Controls

- Click, drag, or touch the canvas to paint seeds.
- Use the preset buttons or keys **1–4**: Coral (feed 0.0545, kill 0.062), Zebra (0.022, 0.051), Spots (0.035, 0.063), Worms (0.037, 0.060). Choosing a preset keeps the current pattern, adds two seeds, and stops demo mode.
- **Reset** or **R**: clear the grid and restore starter seeds for the current preset.
- **Pause** or **Space**: pause or resume.
- **Demo** or **D**: toggle unattended demo mode. Open `index.html?demo=1` to start in demo mode, which plants seeds and cycles through all presets.

## Run

Serve the folder over HTTP; opening `index.html` directly as a file will not load the WebAssembly module.

```sh
cd projects/2027-01-01-coral-garden
python3 -m http.server 8000 --bind 0.0.0.0
```

Open http://localhost:8000/ or http://localhost:8000/?demo=1. To play on a phone on the same network, open `http://<computer-LAN-IP>:8000/`.

## Build and test

Built with Blood 0.0.30. The prebuilt `coral.wasm` is included.

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood test
blood check
blood lint
blood build coral --target wasm32-unknown --emit cdylib --release -o coral.wasm
```

Captures: `shot1.png` (coral), `shot2.png` (zebra), `shot3.png` (spots), and `clip.mp4` (demo mode). The original capture is `clip-full.mp4`.
