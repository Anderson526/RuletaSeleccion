// Ventana que anuncia el pacto sellado, con confeti si la librería cargó.
(() => {
  const { confettiColors } = Ruleta.config;

  function createResultModal({ onClose }) {
    const dialog = document.getElementById("result");
    const burst = window.confetti
      ? window.confetti.create(document.getElementById("confetti"), {
        resize: true,
        disableForReducedMotion: true,
      })
      : null;

    dialog.addEventListener("close", () => {
      burst?.reset();
      onClose();
    });

    return {
      show(name, number) {
        document.getElementById("result-name").textContent = name;
        document.getElementById("result-number").textContent = number;
        dialog.showModal();
        burst?.({ particleCount: 140, spread: 100, origin: { y: 0.6 }, colors: confettiColors });
      },
    };
  }

  Ruleta.createResultModal = createResultModal;
})();
