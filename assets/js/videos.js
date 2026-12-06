/* Galleria video: legge VIDEO (videos-data.js), disegna le card e apre il lightbox. */
(function () {
    "use strict";

    var PLACEHOLDERS = ["assets/images/section/feature-1.jpg", "assets/images/section/feature-2.jpg"];

    // Estrae l'ID (11 caratteri) da vari formati di link YouTube; restituisce "" se non valido.
    function extractYouTubeId(url) {
        if (typeof url !== "string") return "";
        var m = url.trim().match(
            /^(?:https?:\/\/)?(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/i
        );
        return m ? m[1] : "";
    }

    if (typeof window !== "undefined") window.extractYouTubeId = extractYouTubeId;
    if (typeof document === "undefined") {
        if (typeof module !== "undefined") module.exports = { extractYouTubeId: extractYouTubeId };
        return;
    }

    function esc(str) {
        return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    var featuredEl = document.querySelector(".video-featured");
    var grid = document.querySelector(".video-grid");
    var emptyMsg = document.querySelector(".video-empty");
    var countEl = document.querySelector(".video-count");
    var filtersWrap = document.querySelector(".video-filters");
    var modalEl = document.getElementById("videoModal");
    var frame = document.getElementById("videoModalFrame");
    var modalTitle = document.getElementById("videoModalTitle");
    if (!grid || !featuredEl) return;

    var list = (typeof VIDEO !== "undefined" && Array.isArray(VIDEO)) ? VIDEO.filter(function (v) { return v && v.titolo; }) : [];
    var lastTrigger = null;
    var modal = null;
    var observer = null;
    var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var canObserve = "IntersectionObserver" in window && !reduceMotion;

    function pad(n) { return (n < 10 ? "0" : "") + n; }

    function cardHtml(v, i, featured) {
        var id = extractYouTubeId(v.youtube);
        var ok = !!id;
        var img = ok ? "https://i.ytimg.com/vi/" + id + "/" + (featured ? "maxresdefault" : "hqdefault") + ".jpg" : PLACEHOLDERS[i % 2];
        var meta = [v.tipo, v.anno, v.durata].filter(Boolean).join(" · ");
        var label = "Guarda «" + v.titolo + "»" + (v.tipo || v.anno ? " – " + [v.tipo, v.anno].filter(Boolean).join(", ") : "");
        var inner =
            '<img class="video-card-img" src="' + esc(img) + '" alt="" loading="lazy"' +
            (ok && featured ? ' data-fallback="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg"' : '') + '>' +
            '<span class="video-card-shade"></span>' +
            '<span class="video-play" aria-hidden="true"></span>' +
            (ok ? '' : '<span class="video-badge">In arrivo</span>') +
            '<span class="video-card-info">' +
            '<span class="video-card-num">' + pad(i + 1) + '</span>' +
            (featured ? '<span class="video-card-label">ULTIMO VIDEO</span>' : '') +
            '<span class="video-card-title">' + esc(v.titolo) + '</span>' +
            '<span class="video-card-meta">' + esc(meta) + '</span>' +
            '</span>';
        var media = ok
            ? '<button type="button" class="video-card-media video-open" data-id="' + id + '" data-title="' + esc(v.titolo) + '" aria-label="' + esc(label) + '">' + inner + '</button>'
            : '<div class="video-card-media">' + inner + '</div>';
        return '<article class="video-card video-reveal' + (featured ? ' is-featured' : '') + (ok ? '' : ' is-soon') + '">' + media + '</article>';
    }

    function reveal(root, immediate) {
        var items = root.querySelectorAll(".video-reveal");
        Array.prototype.forEach.call(items, function (el) {
            if (immediate || !canObserve) el.classList.add("is-visible");
            else observer.observe(el);
        });
    }

    if (canObserve) {
        observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add("is-visible");
                    observer.unobserve(en.target);
                }
            });
        }, { threshold: 0.12 });
    }

    // Se la miniatura massima non esiste, usa quella standard.
    document.addEventListener("error", function (e) {
        var t = e.target;
        if (t && t.tagName === "IMG" && t.getAttribute && t.getAttribute("data-fallback")) {
            var fb = t.getAttribute("data-fallback");
            t.removeAttribute("data-fallback");
            t.src = fb;
        }
    }, true);

    function render(f, immediate) {
        var shown = [];
        list.forEach(function (v, i) {
            if (f === "all" || v.tipo === f) shown.push({ v: v, i: i });
        });
        featuredEl.innerHTML = shown.length ? cardHtml(shown[0].v, shown[0].i, true) : "";
        grid.innerHTML = shown.slice(1).map(function (s) { return cardHtml(s.v, s.i, false); }).join("");
        if (countEl) countEl.textContent = pad(shown.length) + " VIDEO";
        emptyMsg.textContent = list.length ? "Nessun video in questa categoria" : "Nessun video disponibile per ora";
        emptyMsg.hidden = shown.length > 0;
        reveal(featuredEl, immediate);
        reveal(grid, immediate);
    }

    if (!list.length) {
        emptyMsg.hidden = false;
        if (filtersWrap) filtersWrap.hidden = true;
        if (countEl) countEl.textContent = "00 VIDEO";
        return;
    }

    render("all", false);

    // Filtri
    var filters = document.querySelectorAll(".video-filter");
    Array.prototype.forEach.call(filters, function (btn) {
        btn.addEventListener("click", function () {
            var f = btn.getAttribute("data-filter");
            Array.prototype.forEach.call(filters, function (b) {
                var on = b === btn;
                b.classList.toggle("active", on);
                b.setAttribute("aria-pressed", on ? "true" : "false");
            });
            render(f, true);
        });
    });

    // Lightbox
    function getModal() {
        if (!modal && window.bootstrap && modalEl) modal = new window.bootstrap.Modal(modalEl);
        return modal;
    }

    function onOpen(e) {
        var btn = e.target.closest ? e.target.closest(".video-open") : null;
        if (!btn) return;
        var m = getModal();
        if (!m) return;
        lastTrigger = btn;
        var title = btn.getAttribute("data-title");
        modalTitle.textContent = title;
        frame.innerHTML = "";
        var iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + btn.getAttribute("data-id") + "?autoplay=1&rel=0";
        iframe.title = title;
        iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen");
        iframe.setAttribute("allowfullscreen", "");
        frame.appendChild(iframe);
        m.show();
    }
    grid.addEventListener("click", onOpen);
    featuredEl.addEventListener("click", onOpen);

    if (modalEl) {
        modalEl.addEventListener("hidden.bs.modal", function () {
            frame.innerHTML = "";
            if (lastTrigger && document.body.contains(lastTrigger)) lastTrigger.focus();
        });
    }
})();
