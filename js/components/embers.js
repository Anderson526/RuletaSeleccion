// Brasas flotantes del fondo.
(() => {
  const { emberCount, reducedMotion } = Ruleta.config;

  function createEmbers() {
    const container = document.getElementById("embers");
    const total = reducedMotion ? 0 : emberCount;
    for (let i = 0; i < total; i++) {
      const ember = document.createElement("i");
      ember.style.left = `${Math.random() * 100}%`;
      ember.style.animationDuration = `${7 + Math.random() * 9}s`;
      ember.style.animationDelay = `${Math.random() * 10}s`;
      container.append(ember);
    }
  }

  Ruleta.createEmbers = createEmbers;
})();
