// Ruleta dibujada en <canvas>. Espera los elementos #<prefix>-wheel, -pointer y -readout.
(() => {
  const { wheelColors } = Ruleta.config;

  function createWheel(prefix, direction) {
    const canvas = document.getElementById(`${prefix}-wheel`);
    const ctx = canvas.getContext("2d");
    const pointer = document.getElementById(`${prefix}-pointer`);
    const readout = document.getElementById(`${prefix}-readout`);
    const center = canvas.width / 2;
    const radius = center - 14;
    let items = [];
    let rotation = 0;

    const indexAtPointer = () => {
      const angle = ((-rotation % 360) + 360) % 360;
      return Math.floor(angle / (360 / items.length)) % items.length;
    };

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const count = items.length;
      const arc = (Math.PI * 2) / (count || 1);

      if (!count) {
        ctx.fillStyle = wheelColors[1];
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const fontSize = Math.min(30, radius * arc * 0.7);
      items.forEach((item, i) => {
        const start = -Math.PI / 2 + i * arc;
        // Evita que el primer y el último sector compartan color.
        const color = i === count - 1 && i % wheelColors.length === 0 ? 2 : i % wheelColors.length;

        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, start, start + arc);
        ctx.closePath();
        ctx.fillStyle = wheelColors[color];
        ctx.fill();
        ctx.strokeStyle = "#c9a45c88";
        ctx.lineWidth = count > 100 ? 0.5 : 1.5;
        ctx.stroke();

        if (fontSize < 7) return;
        const label = item.length > 14 ? `${item.slice(0, 13)}…` : item;
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(start + arc / 2);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#f1e7d4";
        ctx.font = `700 ${fontSize}px Cinzel, serif`;
        ctx.fillText(label, radius - 16, 0, radius - 90);
        ctx.restore();
      });

      ctx.beginPath();
      ctx.arc(center, center, radius + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "#c9a45c";
      ctx.lineWidth = 9;
      ctx.stroke();
    }

    return {
      get items() {
        return items;
      },
      setItems(next) {
        items = next;
        rotation = 0;
        canvas.style.transform = "";
        readout.textContent = "";
        draw();
      },
      redraw: draw,
      spinTo(index, duration, onTick = () => {}) {
        const slice = 360 / items.length;
        const offset = (Math.random() - 0.5) * slice * 0.7;
        const target = -(index + 0.5) * slice + offset;
        const from = rotation;
        const travel = ((((target - from) * direction) % 360) + 360) % 360;
        const distance = direction * (travel + 360 * Math.round(duration / 900));
        let last = -1;
        let lastTick = -1;

        return new Promise((resolve) => {
          const startTime = performance.now();
          function frame(now) {
            const t = Math.min(1, Math.max(0, (now - startTime) / duration));
            rotation = from + distance * (1 - Math.pow(1 - t, 4));
            canvas.style.transform = `rotate(${rotation}deg)`;

            const tick = Math.floor(Math.abs(rotation - from) / Math.min(slice, 45));
            if (tick !== lastTick && t < 1) {
              lastTick = tick;
              onTick();
            }

            const current = indexAtPointer();
            if (current !== last) {
              last = current;
              readout.textContent = items[current];
              pointer.classList.remove("tick");
              void pointer.offsetWidth; // reinicia la animación
              pointer.classList.add("tick");
            }

            if (t < 1) requestAnimationFrame(frame);
            else resolve(items[index]);
          }
          requestAnimationFrame(frame);
        });
      },
    };
  }

  Ruleta.createWheel = createWheel;
})();
