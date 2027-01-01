(() => {
  const intro = document.getElementById("intro");
  const game = document.getElementById("game");
  const button = document.getElementById("enter-game");

  function showGame() {
    intro.hidden = true;
    game.hidden = false;
    document.getElementById("game-title").focus();
  }

  button.addEventListener("click", () => {
    button.disabled = true;
    document.getElementById("intro-status").textContent = "El anfitrión se transforma. El juego comenzará enseguida.";
    RuletaMusic.start();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showGame();
      return;
    }

    intro.querySelector(".intro-art").scrollIntoView({ behavior: "smooth", block: "center" });
    intro.classList.add("transforming");
    setTimeout(showGame, 2800);
  });
})();
