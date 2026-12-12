/* Galleria: bacheca di polaroid + ingrandimento (dati in galleria-data.js) */
(function () {
  "use strict";

  var list = typeof GALLERIA !== "undefined" && GALLERIA.length ? GALLERIA : [];
  var grid = document.querySelector(".gallery-grid");
  var empty = document.querySelector(".gallery-empty");
  var board = document.querySelector(".gallery-board");
  var dlg = document.querySelector(".gallery-lightbox");
  if (!grid) return;

  if (!list.length) {
    if (empty) empty.hidden = false;
    grid.hidden = true;
    return;
  }

  var NOTE = "Ultimo avvistamento: Campobasso"; // testo del post-it in fondo alla bacheca
  var ROT = [-3.2, 2.4, -1.6, 3.1, -2.6, 1.4];
  var DY = [0, 10, 4, 14, 2, 8];
  var PINS = ["green", "red", "white", "tape"];

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function label(f) {
    var t = f.didascalia || "";
    if (f.anno) t += (t ? " · " : "") + f.anno;
    return t;
  }

  list.forEach(function (f, i) {
    var li = el("li", "polaroid");
    li.style.setProperty("--r", ROT[i % ROT.length] + "deg");
    li.style.setProperty("--dy", DY[i % DY.length] + "px");
    li.setAttribute("data-pin", PINS[i % PINS.length]);

    var btn = el("button", "polaroid-btn");
    btn.type = "button";
    btn.setAttribute("data-index", i);
    btn.setAttribute("aria-label", "Apri foto" + (label(f) ? ": " + label(f) : " " + (i + 1)));

    var pin = el("span", "polaroid-pin");
    pin.setAttribute("aria-hidden", "true");
    var ph = el("span", "polaroid-photo");
    var img = new Image();
    img.src = f.miniatura || f.foto;
    img.width = f.larghezza;
    img.height = f.altezza;
    img.loading = "lazy";
    img.alt = f.alt || "";
    ph.appendChild(img);

    var cap = el("span", "polaroid-caption", f.didascalia || "");
    if (f.anno) {
      cap.appendChild(document.createTextNode(" "));
      cap.appendChild(el("span", "polaroid-year", "'" + String(f.anno).slice(-2)));
    }

    // Cartellino del reperto e (una foto ogni quattro) timbro CLASSIFICATO
    var tag = el("span", "polaroid-tag", "REPERTO N° " + pad(i + 1));
    tag.setAttribute("aria-hidden", "true");
    btn.appendChild(pin);
    btn.appendChild(ph);
    btn.appendChild(cap);
    btn.appendChild(tag);
    if (i % 4 === 1) {
      var st = el("span", "polaroid-stamp", "CLASSIFICATO");
      st.setAttribute("aria-hidden", "true");
      btn.appendChild(st);
    }
    li.appendChild(btn);
    grid.appendChild(li);
  });

  // Post-it giallo appuntato in fondo alla bacheca (decorativo)
  var note = el("li", "gallery-note");
  note.setAttribute("aria-hidden", "true");
  note.appendChild(el("span", "polaroid-pin"));
  note.appendChild(el("span", "gallery-note-text", NOTE));
  grid.appendChild(note);

  // Filo rosso da puntina a puntina (nell'ordine delle foto, poi il post-it).
  // Curva che "cade" verso il basso; ridisegnato quando cambia la bacheca.
  var svg = document.querySelector(".gallery-strings");
  function drawStrings() {
    if (!svg || !board) return;
    var b = board.getBoundingClientRect();
    var pins = Array.prototype.map.call(grid.querySelectorAll(".polaroid-pin"), function (p) {
      var r = p.getBoundingClientRect();
      return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top];
    });
    svg.setAttribute("viewBox", "0 0 " + b.width + " " + b.height);
    var d = "";
    for (var k = 0; k + 1 < pins.length; k++) {
      var a = pins[k], c = pins[k + 1];
      var len = Math.hypot(c[0] - a[0], c[1] - a[1]);
      var sag = Math.min(90, len * 0.14);
      d += "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) +
        " Q" + ((a[0] + c[0]) / 2).toFixed(1) + " " + (Math.max(a[1], c[1]) + sag).toFixed(1) +
        " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + " ";
    }
    svg.innerHTML = d ? '<path class="gallery-string-shadow" d="' + d + '"/><path class="gallery-string" d="' + d + '"/>' : "";
  }
  var raf = 0;
  function queueDraw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawStrings); }
  queueDraw();
  window.addEventListener("load", queueDraw);
  if ("ResizeObserver" in window) new ResizeObserver(queueDraw).observe(board);
  else window.addEventListener("resize", queueDraw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueDraw);

  if (!dlg || typeof dlg.showModal !== "function") return;

  var img = dlg.querySelector(".gallery-lightbox-img");
  var capEl = dlg.querySelector(".gallery-lightbox-caption");
  var prev = dlg.querySelector(".gallery-lightbox-prev");
  var next = dlg.querySelector(".gallery-lightbox-next");
  var count = dlg.querySelector(".gallery-lightbox-count");
  var close = dlg.querySelector(".gallery-lightbox-close");
  var root = document.documentElement;
  var current = 0;
  var opener = null;
  var multi = list.length > 1;

  function show(i) {
    current = (i + list.length) % list.length;
    var f = list[current];
    img.src = f.foto;
    img.alt = f.alt || "";
    capEl.textContent = label(f);
    capEl.hidden = !label(f);
    count.textContent = "REPERTO " + pad(current + 1) + " / " + pad(list.length);
  }

  if (!multi) {
    prev.hidden = true;
    next.hidden = true;
    count.hidden = true;
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest(".polaroid-btn");
    if (!btn) return;
    opener = btn;
    show(parseInt(btn.getAttribute("data-index"), 10));
    root.classList.add("is-open");
    dlg.showModal();
  });

  prev.addEventListener("click", function () { show(current - 1); });
  next.addEventListener("click", function () { show(current + 1); });
  close.addEventListener("click", function () { dlg.close(); });

  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  dlg.addEventListener("keydown", function (e) {
    if (!multi) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
  });

  dlg.addEventListener("close", function () {
    root.classList.remove("is-open");
    if (opener) opener.focus();
  });

  var startX = null;
  dlg.addEventListener("touchstart", function (e) {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  dlg.addEventListener("touchend", function (e) {
    if (startX === null || !multi) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
