// Convierte el texto escrito por el usuario en listas de participantes.
(() => {
  const { maxItems } = Ruleta.config;

  function parseNames(text) {
    return text.split(/[\n,;]+/).map((n) => n.trim()).filter(Boolean).slice(0, maxItems);
  }

  // Admite números sueltos y rangos ("1-50"), sin repetidos.
  function parseNumbers(text) {
    const numbers = new Set();
    const invalid = [];
    const tokens = text.replace(/\s*-\s*/g, "-").split(/[\s,;]+/).filter(Boolean);

    for (const token of tokens) {
      const match = token.match(/^(\d{1,6})(?:-(\d{1,6}))?$/);
      if (!match) {
        invalid.push(token);
        continue;
      }
      const a = Number(match[1]);
      const b = match[2] === undefined ? a : Number(match[2]);
      for (let n = Math.min(a, b); n <= Math.max(a, b) && numbers.size < maxItems; n++) {
        numbers.add(n);
      }
    }
    return { numbers: [...numbers].map(String), invalid };
  }

  Ruleta.parser = { parseNames, parseNumbers };
})();
