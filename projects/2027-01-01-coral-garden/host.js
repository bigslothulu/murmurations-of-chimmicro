const canvas = document.querySelector("#garden");
const ctx = canvas.getContext("2d", { alpha: false });
const statusEl = document.querySelector("#status");
const params = document.querySelector("#params");
const buttons = [...document.querySelectorAll("[data-command]")];

async function start() {
  const response = await fetch(new URL("./coral.wasm", import.meta.url));
  if (!response.ok) throw new Error("Could not load coral.wasm (" + response.status + ")");
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
  const w = instance.exports;
  w.__wasm_call_ctors?.();
  const demo = new URLSearchParams(location.search).get("demo") === "1";
  const handle = w.coral_new(demo ? 1 : 0);
  if (handle === 0n) throw new Error("Could not create the simulation");
  const length = canvas.width * canvas.height * 4;
  const ptr = w.blood_alloc(length, 16) >>> 0;
  if (!ptr) throw new Error("Could not allocate the pixel buffer");
  const image = ctx.createImageData(canvas.width, canvas.height);
  let previous = 0, lastStatus = -1;
  const metrics = { frames: 0, wasmMs: 0, totalMs: 0, status: 0, samples: [] };

  function command(c) { w.coral_command(handle, c); }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      command(Number(button.dataset.command));
      button.blur();
    });
  }
  window.addEventListener("keydown", e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const map = { "1": 0, "2": 1, "3": 2, "4": 3, r: 4, R: 4, d: 5, D: 5, " ": 6 };
    if (Object.hasOwn(map, e.key)) {
      e.preventDefault();
      command(map[e.key]);
    }
  });

  let active = null;
  function pointer(e, phase) {
    const rect = canvas.getBoundingClientRect();
    w.coral_pointer(handle, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, phase);
  }
  canvas.addEventListener("pointerdown", e => {
    if (active !== null || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    active = e.pointerId;
    canvas.setPointerCapture(active);
    pointer(e, 0);
  });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerId !== active) return;
    e.preventDefault();
    pointer(e, 1);
  });
  function end(e) {
    if (e.pointerId !== active) return;
    pointer(e, 2);
    active = null;
  }
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("lostpointercapture", end);
  canvas.addEventListener("contextmenu", e => e.preventDefault());

  function frame(now) {
    // Avoid redundant rendering on very high refresh rate displays.
    if (previous && now - previous < 1000 / 60 - 1.5) {
      requestAnimationFrame(frame);
      return;
    }
    const t0 = performance.now();
    const dt = previous ? now - previous : 0;
    previous = now;
    const status = w.coral_frame(handle, dt, ptr, length);
    if (status === 0xffffffff) throw new Error("Simulation state was lost");
    const t1 = performance.now();
    image.data.set(new Uint8ClampedArray(w.memory.buffer, ptr, length));
    ctx.putImageData(image, 0, 0);
    if (status !== lastStatus) {
      lastStatus = status;
      for (const b of buttons) {
        const c = Number(b.dataset.command);
        if (c < 4) b.setAttribute("aria-pressed", String(c === (status & 3)));
      }
      const paused = Boolean(status & 8);
      buttons[5].setAttribute("aria-pressed", String(paused));
      buttons[5].innerHTML = (paused ? "Resume" : "Pause") + "<kbd>Space</kbd>";
      buttons[6].setAttribute("aria-pressed", String(Boolean(status & 4)));
      params.textContent = "feed " + w.coral_param(handle, 0).toFixed(4) + " · kill " + w.coral_param(handle, 1).toFixed(4);
    }
    const total = performance.now() - t0;
    metrics.frames++;
    metrics.wasmMs += t1 - t0;
    metrics.totalMs += total;
    metrics.status = status;
    if (metrics.samples.length >= 600) metrics.samples.shift();
    metrics.samples.push(total);
    requestAnimationFrame(frame);
  }
  window.coralMetrics = metrics;
  requestAnimationFrame(frame);
}

start().catch(err => {
  console.error(err);
  statusEl.style.display = "grid";
  statusEl.textContent = "Unable to start Coral Garden. Serve this folder over HTTP and reload. " + err.message;
  params.textContent = "Unavailable";
});
