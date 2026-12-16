// Rimuove da Bootstrap le regole non usate dal sito. Le classi aggiunte dagli script sono nei .js propri
// (inclusi come contenuto) + safelist per gli stati di menu/animazioni.
module.exports = {
  content: ["*.html", "partials/*.html", ".github/maintenance/*.html",
            "assets/js/main.js", "assets/js/gsapAnimation.js", "assets/js/menu.js", "assets/js/videos.js", "assets/js/videos-data.js",
            "assets/js/galleria.js", "assets/js/interviste.js", "assets/js/press.js", "assets/js/disco.js", "assets/js/infinityslide.js"],
  css: [".claude/vendor/bootstrap-5.3.2.min.css"],
  safelist: { standard: ["show", "showing", "hiding", "fade", "active", "disabled", "collapse", "collapsing", "overflow-hidden"],
              deep: [/^offcanvas/], greedy: [/^offcanvas/] },
  variables: false, keyframes: true, fontFace: true,
};
