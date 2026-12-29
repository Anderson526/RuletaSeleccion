// Lista visual del "Grimorio de Pactos".
(() => {
  function renderHistory(pacts) {
    const $ = (id) => document.getElementById(id);
    const rows = pacts.map(({ name, number }) => {
      const row = document.createElement("li");
      const who = document.createElement("span");
      const what = document.createElement("strong");
      who.textContent = name;
      what.textContent = number;
      row.append(who, what);
      return row;
    });
    $("history").replaceChildren(...rows);
    $("history-empty").hidden = pacts.length > 0;
    $("copy-history").disabled = !pacts.length;
    $("reset-history").disabled = !pacts.length;
  }

  Ruleta.renderHistory = renderHistory;
})();
