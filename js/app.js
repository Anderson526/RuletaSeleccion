// Punto de entrada: conecta la lógica (core) con la interfaz (components).
(() => {
  const { config, parser, storage } = Ruleta;
  const $ = (id) => document.getElementById(id);

  const namesInput = $("names-input");
  const numbersInput = $("numbers-input");
  const removeMatched = $("remove-matched");
  const spinButton = $("spin");
  const statusText = $("status");

  const saved = storage.load();
  const pacts = Ruleta.createPactStore(saved.history);
  const namesWheel = Ruleta.createWheel("names", 1);
  const numbersWheel = Ruleta.createWheel("numbers", -1);
  const resultModal = Ruleta.createResultModal({ onClose: finishRound });

  let spinning = false;

  function save() {
    storage.save({
      names: namesInput.value,
      numbers: numbersInput.value,
      remove: removeMatched.checked,
      history: pacts.all(),
    });
  }

  const renderHistory = () => Ruleta.renderHistory(pacts.all());

  function refresh() {
    const names = parser.parseNames(namesInput.value);
    const { numbers, invalid } = parser.parseNumbers(numbersInput.value);
    const available = (items, key) => (removeMatched.checked ? pacts.withoutMatched(items, key) : items);
    namesWheel.setItems(available(names, "name"));
    numbersWheel.setItems(available(numbers, "number"));

    $("names-count").textContent = `${namesWheel.items.length} de ${names.length} en juego`;
    $("numbers-count").textContent = `${numbersWheel.items.length} de ${numbers.length} en juego`;

    let message = "";
    if (!names.length) message = "Escribe al menos un nombre.";
    else if (!numbers.length) message = "Añade al menos un número.";
    else if (!namesWheel.items.length) message = "Todos los nombres ya tienen pacto.";
    else if (!numbersWheel.items.length) message = "No quedan números libres.";

    spinButton.disabled = Boolean(message);
    if (invalid.length) message = `${message} Se ignoró: ${invalid.slice(0, 5).join(", ")}`.trim();
    statusText.textContent = message || "El destino aguarda…";

    save();
  }

  function setLocked(locked) {
    spinning = locked;
    document.querySelectorAll("main button, main input, main textarea").forEach((el) => {
      el.disabled = locked;
    });
  }

  async function spin() {
    if (spinning || spinButton.disabled) return;
    setLocked(true);
    statusText.textContent = "Las ruletas giran…";
    RuletaSoundEffects.prepare();

    const pick = (wheel) => Math.floor(Math.random() * wheel.items.length);
    const duration = config.reducedMotion ? 300 : config.spinDuration;
    const [name, number] = await Promise.all([
      namesWheel.spinTo(pick(namesWheel), duration, RuletaSoundEffects.tick),
      numbersWheel.spinTo(pick(numbersWheel), duration * 1.25, RuletaSoundEffects.tick),
    ]);

    pacts.add(name, number);
    save();
    renderHistory();
    statusText.textContent = `${name} ↔ ${number}`;
    RuletaSoundEffects.selection();
    resultModal.show(name, number);
  }

  // Al cerrar el pacto se retiran los emparejados (si la opción está activa).
  function finishRound() {
    setLocked(false);
    renderHistory();
    refresh();
    if (!spinButton.disabled) spinButton.focus();
  }

  function clearInput(input) {
    input.value = "";
    refresh();
    input.focus();
  }

  spinButton.addEventListener("click", spin);
  namesInput.addEventListener("input", refresh);
  numbersInput.addEventListener("input", refresh);
  removeMatched.addEventListener("change", refresh);
  $("names-clear").addEventListener("click", () => clearInput(namesInput));
  $("numbers-clear").addEventListener("click", () => clearInput(numbersInput));

  $("range-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const from = Number($("range-from").value);
    const to = Number($("range-to").value);
    numbersInput.value = `${from}-${to}`;
    refresh();
    if (Math.abs(to - from) >= config.maxItems) {
      statusText.textContent = `Máximo ${config.maxItems} números por ruleta.`;
    }
  });

  $("reset-history").addEventListener("click", () => {
    if (!confirm("¿Borrar todos los pactos sellados?")) return;
    pacts.clear();
    renderHistory();
    refresh();
  });

  $("copy-history").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pacts.toText());
      statusText.textContent = "Lista copiada al portapapeles.";
    } catch {
      statusText.textContent = "No se pudo copiar la lista.";
    }
  });

  namesInput.value = saved.names;
  numbersInput.value = saved.numbers;
  removeMatched.checked = saved.remove;
  Ruleta.createEmbers();
  renderHistory();
  refresh();
  // Vuelve a pintar cuando la tipografía gótica termine de cargar.
  document.fonts.load("700 20px Cinzel").then(() => {
    if (spinning) return;
    namesWheel.redraw();
    numbersWheel.redraw();
  });
})();
