// Melodía original sintetizada para que también funcione sin archivos externos.
const RuletaMusic = (() => {
  const button = document.getElementById("music-toggle");
  const status = document.getElementById("music-status");
  const melody = [220, 261.63, 329.63, 392, 349.23, 329.63, 261.63, 246.94,
    220, 261.63, 329.63, 440, 392, 329.63, 246.94, 220];
  const bass = [110, 110, 87.31, 98];
  let context;
  let master;
  let timer;
  let position = 0;
  let playing = false;

  function note(frequency, duration, volume, type) {
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function playBeat() {
    note(melody[position], 0.65, 0.12, "triangle");
    if (position % 4 === 0) note(bass[position / 4], 1.5, 0.08, "sine");
    position = (position + 1) % melody.length;
  }

  async function setPlaying(next) {
    button.disabled = true;
    try {
      if (next) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error("Audio no compatible");
        if (!context) {
          context = new AudioContext();
          master = context.createGain();
          master.gain.value = 0.35;
          master.connect(context.destination);
        }
        await context.resume();
        if (context.state !== "running") throw new Error("No se pudo iniciar el audio");
        playBeat();
        timer = setInterval(playBeat, 420);
      } else {
        await context.suspend();
        clearInterval(timer);
      }
      playing = next;
      button.textContent = playing ? "Silenciar música" : "Activar música";
      status.textContent = "";
    } catch (error) {
      console.error("No se pudo cambiar la música:", error);
      status.textContent = "No se pudo cambiar la música. Inténtalo de nuevo.";
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener("click", () => setPlaying(!playing));
  return { start: () => setPlaying(true) };
})();
