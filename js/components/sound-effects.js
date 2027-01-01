const RuletaSoundEffects = (() => {
  const button = document.getElementById("effects-toggle");
  const status = document.getElementById("effects-status");
  let context;
  let master;
  let enabled = true;
  let lastTick = -Infinity;

  function report(error) {
    console.error("No se pudieron reproducir los efectos de sonido:", error);
    enabled = false;
    if (master) master.gain.value = 0;
    button.textContent = "Activar efectos";
    status.textContent = "No se pudieron reproducir los efectos de sonido.";
  }

  async function prepare() {
    if (!enabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error("Audio no compatible");
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = 0.3;
        master.connect(context.destination);
      }
      if (context.state !== "running") await context.resume();
      if (context.state !== "running") throw new Error("No se pudo iniciar el audio");
      status.textContent = "";
    } catch (error) {
      report(error);
    }
  }

  function note(frequency, start, duration, volume, type) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function tick() {
    if (!enabled || !context || context.state !== "running") return;
    const now = context.currentTime;
    if (now - lastTick < 0.075) return;
    lastTick = now;
    try {
      note(440, now, 0.055, 0.12, "triangle");
    } catch (error) {
      report(error);
    }
  }

  function selection() {
    if (!enabled || !context || context.state !== "running") return;
    try {
      const now = context.currentTime;
      [329.63, 392, 523.25].forEach((frequency, index) => {
        note(frequency, now + index * 0.11, 0.55, 0.12, "sine");
      });
    } catch (error) {
      report(error);
    }
  }

  button.addEventListener("click", () => {
    enabled = !enabled;
    button.textContent = enabled ? "Silenciar efectos" : "Activar efectos";
    if (master) master.gain.value = enabled ? 0.3 : 0;
    if (enabled) prepare();
    else status.textContent = "";
  });

  return { prepare, tick, selection };
})();
