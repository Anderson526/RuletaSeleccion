// Espacio de nombres compartido: cada archivo registra aquí lo que expone.
window.Ruleta = window.Ruleta || {};

Ruleta.config = Object.freeze({
  maxItems: 500,
  storageKey: "ruletas-del-destino",
  wheelColors: ["#6d0a1b", "#17101d", "#3d1650", "#241a1f"],
  confettiColors: ["#b3152f", "#c9a45c", "#e9dfcf", "#5b2477"],
  spinDuration: 5000,
  emberCount: 24,
  reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  defaults: {
    names: "Morgana\nLucian\nElvira\nDamián\nSelene\nVladimir",
    numbers: "1-50",
    remove: true,
  },
});
