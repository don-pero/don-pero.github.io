/* Carosello "Interviste" della pagina bio.html (dati in interviste-data.js).
   Scorrimento nativo con scroll-snap (swipe su telefono), frecce e contatore;
   il video YouTube si carica solo al clic (youtube-nocookie). */
(function () {
    "use strict";

    var track = document.querySelector(".interviews-track");
    if (!track) return;
    var section = track.closest(".bio-interviews");
    var prev = section.querySelector(".interviews-prev");
    var next = section.querySelector(".interviews-next");
    var count = section.querySelector(".interviews-count");

    function esc(str) {
        return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function youTubeId(url) {
        if (!url) return "";
        var m = String(url).trim().match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i);
        return m ? m[1] : "";
    }

    var list = (typeof INTERVISTE !== "undefined" && Array.isArray(INTERVISTE) ? INTERVISTE : [])
        .filter(function (v) { return v && (v.citazione || v.youtube); });

    if (!list.length) {
        section.hidden = true;
        return;
    }

    track.innerHTML = list.map(function (v, i) {
        var id = youTubeId(v.youtube);
        var title = v.titolo || ("Intervista " + (i + 1));
        var video = id
            ? '<button type="button" class="interview-play" data-id="' + id + '" data-title="' + esc(title) + '" aria-label="Guarda il video: ' + esc(title) + '">' +
                '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">' +
                '<span class="interview-play-icon" aria-hidden="true"></span></button>'
            : '<div class="interview-soon" role="img" aria-label="Video in arrivo"><span class="interview-soon-label text-caption">VIDEO IN ARRIVO</span></div>';
        var src = [v.fonte, v.anno].filter(Boolean).map(esc).join(" · ");
        return '<li class="interview" aria-roledescription="intervista" aria-label="' + (i + 1) + ' di ' + list.length + '">' +
            '<div class="interview-video">' + video + '</div>' +
            '<blockquote class="interview-quote">' +
                (v.citazione ? '<p>“' + esc(v.citazione) + '”</p>' : '') +
                (src ? '<footer class="interview-source text-caption">' + src + '</footer>' : '') +
            '</blockquote></li>';
    }).join("");

    // Clic sulla miniatura: al suo posto il player YouTube
    track.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".interview-play") : null;
        if (!b) return;
        var f = document.createElement("iframe");
        f.className = "interview-iframe";
        f.src = "https://www.youtube-nocookie.com/embed/" + b.getAttribute("data-id") + "?autoplay=1&rel=0";
        f.title = b.getAttribute("data-title");
        f.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen");
        f.setAttribute("allowfullscreen", "");
        b.parentNode.replaceChild(f, b);
        f.focus();
    });

    // Frecce e contatore
    var items = Array.prototype.slice.call(track.children);
    function step() {
        var a = items[0], b = items[1];
        return b ? b.offsetLeft - a.offsetLeft : track.clientWidth;
    }
    function current() {
        return Math.min(items.length - 1, Math.max(0, Math.round(track.scrollLeft / step())));
    }
    function update() {
        var max = track.scrollWidth - track.clientWidth - 2;
        if (prev) prev.disabled = track.scrollLeft <= 2;
        if (next) next.disabled = track.scrollLeft >= max;
        if (count) count.textContent = pad(current() + 1) + " / " + pad(items.length);
        var nav = section.querySelector(".interviews-nav");
        if (nav) nav.hidden = track.scrollWidth <= track.clientWidth + 2;
    }
    function go(dir) {
        var smooth = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        track.scrollBy({ left: dir * step(), behavior: smooth ? "smooth" : "auto" });
    }
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    var raf = 0;
    track.addEventListener("scroll", function () {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
})();
