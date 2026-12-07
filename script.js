// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);

document.addEventListener("DOMContentLoaded", () => {
  $("year").textContent = new Date().getFullYear();
  initCalculator();
  initColors();
  initFacts();
  initDrawing();
});

// ---------- Calculator ----------
function initCalculator() {
  const a = $("numA");
  const b = $("numB");
  const out = $("calcResult");

  const symbols = { add: "+", sub: "−", mul: "×", div: "÷" };

  document.querySelectorAll(".op").forEach((btn) => {
    btn.addEventListener("click", () => {
      const op = btn.dataset.op;
      const x = parseFloat(a.value);
      const y = parseFloat(b.value);

      if (Number.isNaN(x) || Number.isNaN(y)) {
        out.textContent = "Please type both numbers first.";
        out.classList.add("error");
        return;
      }

      if (op === "div" && y === 0) {
        out.textContent = "You cannot divide by zero.";
        out.classList.add("error");
        return;
      }

      let answer;
      if (op === "add") answer = x + y;
      if (op === "sub") answer = x - y;
      if (op === "mul") answer = x * y;
      if (op === "div") answer = x / y;

      answer = Math.round(answer * 1e10) / 1e10; // trim float noise

      out.classList.remove("error");
      out.textContent = `${x} ${symbols[op]} ${y} = ${answer}`;
    });
  });
}

// ---------- Color Changer ----------
const DEFAULT_BG = "#0b1222";

function initColors() {
  const picker = $("colorPicker");

  const apply = (color) => {
    document.body.style.background = color;
    document.querySelector(".hero").style.color = "#ffffff";
  };

  document.querySelectorAll(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      apply(sw.dataset.color);
      picker.value = sw.dataset.color;
    });
  });

  picker.addEventListener("input", (e) => apply(e.target.value));

  $("colorReset").addEventListener("click", () => {
    document.body.style.background = "";
    picker.value = "#1e3a8a";
  });
}

// ---------- Fun Facts ----------
const FACTS = [
  "Bangladesh has the longest natural sea beach in the world — Cox's Bazar, about 120 km long.",
  "The Sundarbans is the largest mangrove forest on Earth and home to the Royal Bengal Tiger.",
  "Bangladesh is one of the largest producers of rice and jute in the world.",
  "The Bengali language has its own alphabet with 50 letters, and 21 February is International Mother Language Day.",
  "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
  "A day on Venus is longer than a year on Venus.",
  "Octopuses have three hearts and blue blood.",
  "Honey never spoils — archaeologists have found edible honey in ancient tombs.",
  "The first computer programmer was Ada Lovelace, who wrote algorithms in the 1840s.",
  "Bananas are berries, but strawberries are not — botanically speaking.",
  "The human brain uses about 20% of the body's energy even though it is only 2% of body weight.",
  "Bangladesh's Padma Bridge is one of the longest bridges in South Asia.",
  "The Eiffel Tower can grow about 15 cm taller in summer because metal expands in heat.",
  "Penguins propose to their mates with a pebble.",
  "There are more possible chess games than atoms in the observable universe.",
  "Bangladesh gained independence in 1971 after a nine-month Liberation War.",
  "Water can boil and freeze at the same time — that point is called the triple point.",
  "Sharks existed before trees did."
];

function initFacts() {
  const text = $("factText");
  const btn = $("factBtn");
  let lastIndex = -1;

  btn.addEventListener("click", () => {
    let i = Math.floor(Math.random() * FACTS.length);
    if (FACTS.length > 1 && i === lastIndex) i = (i + 1) % FACTS.length;
    lastIndex = i;

    text.style.opacity = "0";
    setTimeout(() => {
      text.textContent = FACTS[i];
      text.style.opacity = "1";
    }, 140);
  });
}

// ---------- Drawing Pad ----------
function initDrawing() {
  const canvas = $("pad");
  const ctx = canvas.getContext("2d");
  const brushColor = $("brushColor");
  const brushSize = $("brushSize");

  // Match the canvas pixel size to its displayed size for sharp lines
  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const snapshot = canvas.width && canvas.height ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;

    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    ctx.scale(ratio, ratio);

    if (snapshot) {
      try { ctx.putImageData(snapshot, 0, 0); } catch (e) { /* ignore */ }
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  resize();
  window.addEventListener("resize", resize);

  let drawing = false;
  let lastX = 0;
  let lastY = 0;

  const pos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return {
      x: point.clientX - rect.left,
      y: point.clientY - rect.top
    };
  };

  const start = (e) => {
    drawing = true;
    const p = pos(e);
    lastX = p.x;
    lastY = p.y;
    // Draw a dot on tap
    ctx.beginPath();
    ctx.fillStyle = brushColor.value;
    ctx.arc(p.x, p.y, brushSize.value / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const move = (e) => {
    if (!drawing) return;
    e.preventDefault();
    const p = pos(e);
    ctx.strokeStyle = brushColor.value;
    ctx.lineWidth = brushSize.value;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    lastX = p.x;
    lastY = p.y;
  };

  const stop = () => { drawing = false; };

  canvas.addEventListener("mousedown", start);
  canvas.addEventListener("mousemove", move);
  window.addEventListener("mouseup", stop);

  canvas.addEventListener("touchstart", start, { passive: true });
  canvas.addEventListener("touchmove", move, { passive: false });
  canvas.addEventListener("touchend", stop);
  canvas.addEventListener("touchcancel", stop);

  $("clearPad").addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });
}
