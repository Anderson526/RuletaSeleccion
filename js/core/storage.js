// Persistencia en el navegador.
(() => {
  const { storageKey, defaults } = Ruleta.config;

  function save(state) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Sin almacenamiento disponible: la página funciona igual, solo no recuerda.
    }
  }

  function load() {
    let data = null;
    try {
      data = JSON.parse(localStorage.getItem(storageKey));
    } catch {
      data = null;
    }
    return {
      names: data?.names ?? defaults.names,
      numbers: data?.numbers ?? defaults.numbers,
      remove: data?.remove ?? defaults.remove,
      history: Array.isArray(data?.history) ? data.history : [],
    };
  }

  Ruleta.storage = { save, load };
})();
