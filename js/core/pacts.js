// Registro de emparejamientos (nombre ↔ número).
(() => {
  function createPactStore(initial = []) {
    let pacts = [...initial];

    return {
      all: () => [...pacts],
      add(name, number) {
        pacts.push({ name, number });
      },
      clear() {
        pacts = [];
      },
      // Descuenta una aparición por cada pacto, así dos personas homónimas participan dos veces.
      withoutMatched(items, key) {
        const used = new Map();
        for (const pact of pacts) used.set(pact[key], (used.get(pact[key]) || 0) + 1);
        return items.filter((item) => {
          const left = used.get(item);
          if (!left) return true;
          used.set(item, left - 1);
          return false;
        });
      },
      toText: () => pacts.map(({ name, number }) => `${name}: ${number}`).join("\n"),
    };
  }

  Ruleta.createPactStore = createPactStore;
})();
