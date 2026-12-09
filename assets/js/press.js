/* Press kit: linguette della bio e pulsante "COPIA TESTO" (clipboard con fallback) */
(function () {
  "use strict";

  function getText(target) {
    var paras = target.querySelectorAll("p");
    if (!paras.length) return target.textContent.trim();
    return Array.prototype.map.call(paras, function (p) { return p.textContent.trim(); }).join("\n\n");
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  // Linguette BREVE / LUNGA (tablist accessibile): mostra un pannello e punta "COPIA TESTO" su quello visibile
  Array.prototype.forEach.call(document.querySelectorAll(".press-tabs"), function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var box = list.parentNode;
    var copyBtn = box.querySelector(".press-copy-btn");

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (copyBtn) copyBtn.setAttribute("data-copy-target", "#" + tab.getAttribute("aria-controls"));
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll(".press-copy-btn"), function (btn) {
    var label = btn.querySelector(".text-caption") || btn;
    var original = label.textContent;
    var status = btn.parentNode.querySelector(".press-copy-status");
    var timer;

    btn.addEventListener("click", function () {
      var target = document.querySelector(btn.getAttribute("data-copy-target"));
      if (!target) return;
      copy(getText(target)).then(function (ok) {
        label.textContent = ok ? "COPIATO ✓" : "COPIA NON RIUSCITA";
        if (status) status.textContent = ok ? "Testo copiato negli appunti." : "Copia non riuscita: seleziona il testo e copialo a mano.";
        clearTimeout(timer);
        timer = setTimeout(function () {
          label.textContent = original;
          if (status) status.textContent = "";
        }, 2000);
      });
    });
  });
})();
