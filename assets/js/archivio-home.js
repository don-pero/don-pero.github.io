/* Home, sezione Archivio (#archivioScroll): carosello automatico di polaroid, una alla volta.
 * Le foto sono quelle di assets/js/galleria-data.js (lista GALLERIA), le stesse della pagina Archivio.
 * Ogni polaroid porta a galleria.html. Scorre da sola ogni INTERVALLO ms; si ferma con il puntatore sopra,
 * con il focus dentro, fuori schermo, a scheda nascosta e con "riduci movimento" (lì resta ferma sulla prima).
 */
(function () {
  "use strict";

  var INTERVALLO = 4000;
  var ROT = [-3.2, 2.4, -1.6, 3.1, -2.6, 1.4]; // come galleria.js
  var PINS = ["green", "red", "white", "tape"];

  var section = document.getElementById("archivioScroll");
  if (!section || typeof GALLERIA === "undefined" || !GALLERIA.length) return;

  var track = section.querySelector(".archive-home-track");
  var current = section.querySelector("[data-archive-current]");
  var total = section.querySelector("[data-archive-total]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  // Costruzione delle polaroid
  track.textContent = "";
  GALLERIA.forEach(function (f, i) {
    var li = el("li", "archive-home-slide");
    var p = el("div", "polaroid");
    p.style.setProperty("--r", ROT[i % ROT.length] + "deg");
    p.setAttribute("data-pin", PINS[i % PINS.length]);

    var a = el("a", "polaroid-btn");
    a.href = "galleria.html";
    var pin = el("span", "polaroid-pin"); pin.setAttribute("aria-hidden", "true");
    var ph = el("span", "polaroid-photo");
    var img = document.createElement("img");
    img.src = f.miniatura;
    img.alt = f.alt || "";
    img.width = f.larghezza;
    img.height = f.altezza;
    img.loading = "lazy";
    img.decoding = "async";
    ph.appendChild(img);
    a.appendChild(pin);
    a.appendChild(ph);

    var cap = el("span", "polaroid-caption", f.didascalia || "");
    if (f.anno) {
      if (f.didascalia) cap.appendChild(document.createTextNode(" "));
      cap.appendChild(el("span", "polaroid-year", "'" + String(f.anno).slice(-2)));
    }
    a.appendChild(cap);
    var tag = el("span", "polaroid-tag", "REPERTO N° " + pad(i + 1)); tag.setAttribute("aria-hidden", "true");
    a.appendChild(tag);

    p.appendChild(a);
    li.appendChild(p);
    track.appendChild(li);
  });

  var slides = track.children;
  var n = slides.length;
  var index = 0;
  if (total) total.textContent = pad(n);

  function show(i) {
    index = (i + n) % n;
    track.style.transform = "translateX(" + (-100 * index) + "%)";
    for (var k = 0; k < n; k++) {
      var off = k !== index;
      slides[k].setAttribute("aria-hidden", off ? "true" : "false");
      // le polaroid fuori vista non si raggiungono col Tab
      slides[k].querySelector("a").tabIndex = off ? -1 : 0;
      slides[k].classList.toggle("is-active", !off);
    }
    if (current) current.textContent = pad(index + 1);
  }
  show(0);
  if (n < 2) return;

  // Pausa: puntatore sopra, focus dentro, fuori schermo, scheda nascosta, riduci movimento
  var hover = false, focus = false, visible = false, timer = null;
  function running() { return !hover && !focus && visible && !document.hidden && !reduce.matches; }
  function sync() {
    if (running()) {
      if (!timer) timer = setInterval(function () { show(index + 1); }, INTERVALLO);
    } else if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  var media = section.querySelector(".archive-home-media");
  media.addEventListener("mouseenter", function () { hover = true; sync(); });
  media.addEventListener("mouseleave", function () { hover = false; sync(); });
  media.addEventListener("focusin", function () { focus = true; sync(); });
  media.addEventListener("focusout", function () { focus = false; sync(); });
  document.addEventListener("visibilitychange", sync);
  if (reduce.addEventListener) reduce.addEventListener("change", sync);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.3 }).observe(media);
  } else {
    visible = true;
    sync();
  }
})();
