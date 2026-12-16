/* Home, "Altre produzioni" (#musicaScroll, dentro la sezione Ascolta ora): frecce per il carosello a scorrimento.
   Lo scorrimento è nativo (scroll-snap in _discography.scss); qui solo le frecce,
   nascoste quando tutte le schede entrano nello schermo. */
(function () {
    var track = document.querySelector(".disco-grid");
    var nav = document.querySelector(".disco-nav");
    if (!track || !nav) return;
    var prev = nav.querySelector(".disco-prev");
    var next = nav.querySelector(".disco-next");
    var items = track.children;

    function step() {
        return items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth;
    }
    function update() {
        var max = track.scrollWidth - track.clientWidth - 2;
        nav.hidden = max <= 0;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max;
    }
    function go(dir) {
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        track.scrollBy({ left: dir * step(), behavior: reduce ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    var raf = 0;
    track.addEventListener("scroll", function () {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update); // ricontrolla a pagina caricata (stili e font pronti)
    update();
})();
