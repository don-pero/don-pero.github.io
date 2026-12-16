/* Menu mobile (#mobileMenu, markup in partials/mobile-menu.html).
 * Sostituisce bootstrap.min.js (~29 KB compressi), che sul sito serviva SOLO a questo.
 * Riproduce il componente Offcanvas di Bootstrap 5.3 con le stesse classi e gli stessi tempi,
 * così gli stili esistenti (bootstrap.min.css + _header.scss) e l'animazione restano identici:
 *   apertura: .showing -> a fine transizione .show (tolto .showing) + sfondo .offcanvas-backdrop
 *   chiusura: .hiding -> a fine transizione tolti .show e .hiding
 * Attivatori (stessi attributi di Bootstrap): [data-bs-toggle="offcanvas"] (href o data-bs-target)
 * e [data-bs-dismiss="offcanvas"] (sui link impedisce la navigazione: è il link alla pagina corrente).
 * In più: Esc chiude, Tab resta dentro il menu, alla chiusura il focus torna al pulsante MENU. */
(function () {
    "use strict";

    var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
    var current = null;   // menu aperto
    var opener = null;    // elemento che l'ha aperto
    var backdrop = null;

    // durata della transizione come la calcola Bootstrap (prima durata + primo ritardo)
    function transitionMs(el) {
        var cs = getComputedStyle(el);
        var d = parseFloat(cs.transitionDuration) || 0;
        var w = parseFloat(cs.transitionDelay) || 0;
        return (d + w) * 1000;
    }

    function afterTransition(el, fn) {
        var done = false;
        function finish(e) {
            if (e && e.target !== el) return;
            if (done) return;
            done = true;
            el.removeEventListener("transitionend", finish);
            fn();
        }
        var ms = transitionMs(el);
        if (!ms) { fn(); return; }
        el.addEventListener("transitionend", finish);
        setTimeout(finish, ms + 5);
    }

    function focusables(el) {
        return Array.prototype.filter.call(el.querySelectorAll(FOCUSABLE), function (n) {
            return n.offsetParent !== null || n === document.activeElement;
        });
    }

    function lockScroll() {
        var sb = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = "hidden";
        if (sb > 0) document.body.style.paddingRight = sb + "px";
    }

    function unlockScroll() {
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
    }

    function showBackdrop() {
        backdrop = document.createElement("div");
        backdrop.className = "offcanvas-backdrop fade";
        document.body.appendChild(backdrop);
        void backdrop.offsetHeight; // reflow: fa partire la dissolvenza
        backdrop.classList.add("show");
        backdrop.addEventListener("mousedown", function () { if (current) hide(current); });
    }

    function hideBackdrop() {
        var b = backdrop;
        backdrop = null;
        if (!b) return;
        b.classList.remove("show");
        afterTransition(b, function () { b.remove(); });
    }

    function show(el, trigger) {
        if (current) return;
        current = el;
        opener = trigger || document.activeElement;
        showBackdrop();
        lockScroll();
        el.setAttribute("aria-modal", "true");
        el.setAttribute("role", "dialog");
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.classList.add("showing");
        afterTransition(el, function () {
            el.classList.add("show");
            el.classList.remove("showing");
            // a menu visibile (prima è visibility:hidden e non può ricevere il focus)
            if (current === el) el.focus({ preventScroll: true });
        });
    }

    function hide(el) {
        if (current !== el) return;
        current = null;
        el.classList.add("hiding");
        hideBackdrop();
        afterTransition(el, function () {
            el.classList.remove("show", "hiding");
            el.removeAttribute("aria-modal");
            el.removeAttribute("role");
            unlockScroll();
        });
        if (opener && typeof opener.focus === "function") opener.focus({ preventScroll: true });
        opener = null;
    }

    document.addEventListener("click", function (e) {
        var t = e.target.closest('[data-bs-toggle="offcanvas"]');
        if (t) {
            var sel = t.getAttribute("data-bs-target") || t.getAttribute("href");
            var el = sel && sel.charAt(0) === "#" ? document.querySelector(sel) : null;
            if (!el) return;
            e.preventDefault();
            if (current === el) hide(el); else show(el, t);
            return;
        }
        var d = e.target.closest('[data-bs-dismiss="offcanvas"]');
        if (d) {
            var box = d.closest(".offcanvas");
            if (!box) return;
            if (d.tagName === "A" || d.tagName === "AREA") e.preventDefault();
            hide(box);
        }
    });

    document.addEventListener("keydown", function (e) {
        if (!current) return;
        if (e.key === "Escape") { e.preventDefault(); hide(current); return; }
        if (e.key !== "Tab") return;
        var f = focusables(current);
        if (!f.length) { e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === current)) {
            e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault(); first.focus();
        }
    });

    // focus finito fuori dal menu aperto (es. clic altrove): lo riporta dentro
    document.addEventListener("focusin", function (e) {
        if (current && !current.contains(e.target)) {
            var f = focusables(current);
            (f[0] || current).focus({ preventScroll: true });
        }
    });
})();
