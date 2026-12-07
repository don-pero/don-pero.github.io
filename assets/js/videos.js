/* Pagina Video "TV a canali": legge VIDEO (videos-data.js), disegna la lista canali e il player. */
(function () {
    "use strict";

    var PH_VIDEO = "assets/images/placeholder/video.svg";
    var PH_INSTAGRAM = "assets/images/placeholder/video-instagram.svg";

    // Estrae l'ID (11 caratteri) da vari formati di link YouTube; restituisce "" se non valido.
    function extractYouTubeId(url) {
        if (typeof url !== "string") return "";
        var m = url.trim().match(
            /^(?:https?:\/\/)?(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/i
        );
        return m ? m[1] : "";
    }

    // Riconosce YouTube, Instagram e file locali: { source: "youtube"|"instagram"|"file", id, kind } oppure null.
    function parseVideoLink(url) {
        if (typeof url !== "string") return null;
        var yt = extractYouTubeId(url);
        if (yt) return { source: "youtube", id: yt, kind: "video" };
        var m = url.trim().match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)(?=[\/?#]|$)/i);
        if (m) {
            var k = m[1].toLowerCase();
            return { source: "instagram", id: m[2], kind: k === "reels" ? "reel" : k };
        }
        var f = url.trim().match(/^(?![a-z][a-z0-9+.-]*:|\/\/)([^?#]+\.(?:mp4|webm|mov))(?:[?#].*)?$/i);
        if (f) return { source: "file", id: f[1], kind: "file", src: f[1] };
        return null;
    }

    if (typeof window !== "undefined") {
        window.extractYouTubeId = extractYouTubeId;
        window.parseVideoLink = parseVideoLink;
    }
    if (typeof document === "undefined") {
        if (typeof module !== "undefined") module.exports = { extractYouTubeId: extractYouTubeId, parseVideoLink: parseVideoLink };
        return;
    }

    function esc(str) {
        return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function pad(n) { return (n < 10 ? "0" : "") + n; }

    var tv = document.querySelector(".tv");
    var player = document.querySelector(".tv-player");
    var osd = document.querySelector(".tv-osd");
    var layout = document.querySelector(".tv-layout");
    var listEl = document.querySelector(".tv-list");
    var emptyMsg = document.querySelector(".video-empty");
    var countEl = document.querySelector(".tv-count");
    var filtersWrap = document.querySelector(".video-filters");
    var nowLabel = document.querySelector(".tv-now-label");
    var nowTitle = document.querySelector(".tv-now-title");
    var nowMeta = document.querySelector(".tv-now-meta");
    var nowInfo = document.querySelector(".tv-sheet");
    var sheetCh = document.querySelector(".tv-sheet-ch");
    var sheetDesc = document.querySelector(".tv-sheet-desc");
    var sheetTracks = document.querySelector(".tv-sheet-tracks");
    var tracksList = document.querySelector(".tv-tracks");
    if (!tv || !player || !listEl) return;

    var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    // Normalizza i dati: link (o alias youtube), copertina, anteprima.
    var list = (typeof VIDEO !== "undefined" && Array.isArray(VIDEO) ? VIDEO : [])
        .filter(function (v) { return v && v.titolo; })
        .map(function (v, i) {
            var info = parseVideoLink(v.link || v.youtube || "");
            var thumb, fallback = "";
            if (info && info.source === "youtube") {
                thumb = v.copertina || "https://i.ytimg.com/vi/" + info.id + "/maxresdefault.jpg";
                if (!v.copertina) fallback = "https://i.ytimg.com/vi/" + info.id + "/hqdefault.jpg";
            } else if (info && info.source === "file") {
                thumb = v.copertina || PH_VIDEO;
            } else if (info) {
                thumb = v.copertina || PH_INSTAGRAM;
            } else {
                thumb = PH_VIDEO;
            }
            var chThumb = (info && info.source === "youtube" && !v.copertina) ? "https://i.ytimg.com/vi/" + info.id + "/mqdefault.jpg" : thumb;
            return { v: v, n: i, info: info, thumb: thumb, fallback: fallback, chThumb: chThumb };
        });

    var shown = [];
    var current = null;     // elemento di `list` selezionato
    var switchTimer = 0;

    function sourceName(it) {
        if (!it.info) return "";
        if (it.info.source === "youtube") return "YOUTUBE";
        if (it.info.source === "instagram") return "INSTAGRAM";
        return it.v.instagram ? "INSTAGRAM" : "";
    }
    function metaParts(it) {
        return [it.v.tipo ? String(it.v.tipo).toUpperCase() : "", it.v.anno, it.v.durata].filter(Boolean);
    }

    function channelHtml(it, active) {
        var meta = [it.v.tipo ? String(it.v.tipo).toUpperCase() : "", it.v.anno].filter(Boolean).map(esc).join(" · ");
        var src = sourceName(it);
        if (src) meta += (meta ? " · " : "") + '<span class="tv-source">' + src + '</span>';
        return '<li><button type="button" class="tv-channel' + (active ? " is-active" : "") + (it.info ? "" : " is-soon") +
            '" aria-pressed="' + (active ? "true" : "false") + '" data-index="' + it.n + '">' +
            '<span class="tv-ch-num text-caption">CH ' + pad(it.n + 1) + '</span>' +
            '<span class="tv-ch-thumb" aria-hidden="true"><img src="' + esc(it.chThumb) + '" alt="" loading="lazy"></span>' +
            '<span class="tv-ch-main"><span class="tv-ch-title">' + esc(it.v.titolo) + '</span>' +
            '<span class="tv-ch-meta text-caption">' + meta + '</span></span></button></li>';
    }

    // Formato dello schermo: tutti i video del sito sono verticali (9:16),
    // quindi la TV è sempre verticale, anche per i canali "IN ARRIVO".
    function applyFormat() {
        tv.classList.add("is-vertical");
    }

    // Neve TV "nessun segnale": rumore bianco/nero a grana grossa disegnato su un canvas
    // piccolo e ingrandito (pixel stirati in orizzontale). Un solo ciclo attivo, ~20 fps;
    // si ferma da solo quando il canvas esce dalla pagina (cambio canale o play).
    var noiseRaf = 0;
    function startNoise(canvas) {
        if (noiseRaf) { cancelAnimationFrame(noiseRaf); noiseRaf = 0; }
        if (!canvas || !canvas.getContext) return;
        var ctx = canvas.getContext("2d");
        var img = null, last = 0;
        function size() {
            var w = Math.max(40, Math.round(canvas.clientWidth / 5));
            var hh = Math.max(40, Math.round(canvas.clientHeight / 2.5));
            if (canvas.width !== w || canvas.height !== hh) {
                canvas.width = w;
                canvas.height = hh;
                img = ctx.createImageData(w, hh);
            }
        }
        function draw() {
            size();
            var d = img.data;
            for (var i = 0; i < d.length; i += 4) {
                var v = Math.random() < 0.5 ? Math.random() * 90 : 150 + Math.random() * 105;
                d[i] = d[i + 1] = d[i + 2] = v;
                d[i + 3] = 255;
            }
            ctx.putImageData(img, 0, 0);
        }
        function loop(t) {
            if (!canvas.isConnected) { noiseRaf = 0; return; }
            if (t - last > 50) { draw(); last = t; }
            noiseRaf = requestAnimationFrame(loop);
        }
        if (reduceMotion) { draw(); return; }
        noiseRaf = requestAnimationFrame(loop);
    }

    // Fruscio della neve TV (Web Audio, nessun file): basso e filtrato, solo mentre
    // si vede la copertina, la TV è sullo schermo e la scheda del browser è attiva.
    // I browser bloccano l'audio senza interazione: parte al primo clic/tasto sulla pagina.
    // Pulsante .tv-sound per spegnerlo (scelta ricordata in localStorage).
    var sound = (function () {
        var AC = window.AudioContext || window.webkitAudioContext;
        var btn = document.querySelector(".tv-sound");
        if (!AC) { if (btn) btn.hidden = true; return { sync: function () {}, burst: function () {} }; }
        var KEY = "donpero-tv-audio", BASE = 0.018, PEAK = 0.06;
        var enabled = true;
        try { enabled = localStorage.getItem(KEY) !== "off"; } catch (e) {}
        var ctx = null, gain = null, unlocked = false, inView = true;

        function build() {
            ctx = new AC();
            var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
            for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
            var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
            var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 400;
            var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4500;
            gain = ctx.createGain(); gain.gain.value = 0;
            src.connect(hp); hp.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
            src.start();
            ctx.onstatechange = function () { if (ctx.state === "running" && unlocked) stopListening(); };
        }
        function wanted() {
            return enabled && unlocked && inView && !document.hidden && !tv.classList.contains("is-playing");
        }
        function sync() {
            if (!wanted()) {
                if (ctx && gain) gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
                return;
            }
            if (!ctx) build();
            if (ctx.state === "suspended") ctx.resume();
            gain.gain.cancelScheduledValues(ctx.currentTime);
            gain.gain.setTargetAtTime(BASE, ctx.currentTime, 0.25);
        }
        function burst() {
            if (!wanted() || !ctx) return;
            var t = ctx.currentTime;
            gain.gain.cancelScheduledValues(t);
            gain.gain.setTargetAtTime(PEAK, t, 0.02);
            gain.gain.setTargetAtTime(BASE, t + 0.35, 0.15);
        }
        function paint() {
            if (!btn) return;
            btn.setAttribute("aria-pressed", enabled ? "true" : "false");
            btn.textContent = enabled ? "AUDIO ON" : "AUDIO OFF";
        }
        // Sblocco audio. WebKit (Safari e Chrome su iPhone) concede l'audio solo su
        // touchend/click/keydown, non su touchstart/pointerdown: si riprova a ogni gesto
        // e si smette di ascoltare solo quando il contesto audio è davvero "running".
        var GESTURES = ["pointerdown", "touchend", "click", "keydown"];
        function unlock() {
            unlocked = true;
            sync();
            if (ctx && ctx.state === "running") stopListening();
        }
        function stopListening() {
            GESTURES.forEach(function (ev) { document.removeEventListener(ev, unlock, true); });
        }
        GESTURES.forEach(function (ev) { document.addEventListener(ev, unlock, true); });
        // iPhone: senza questo il suono generato dalla pagina tace col tasto silenzioso
        // (iOS 17+ / Safari 16.4+; ignorato dagli altri browser).
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
        // Arrivando da un'altra pagina del sito il browser spesso permette già l'audio
        // (l'utente ha interagito col sito): prova a partire subito, senza aspettare un clic.
        // Se il browser lo blocca il contesto resta "suspended" e si attende il primo gesto.
        function tryAutostart() {
            if (!enabled || unlocked) return;
            try {
                if (!ctx) build();
                var go = function () { if (ctx.state === "running") unlock(); };
                var p = ctx.resume();
                if (p && p.then) p.then(go, function () {}); else go();
                go();
            } catch (e) {}
        }
        tryAutostart();
        window.addEventListener("pageshow", function (e) { if (e.persisted) { tryAutostart(); sync(); } });
        document.addEventListener("visibilitychange", sync);
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(tv);
        }
        if (btn) {
            paint();
            btn.addEventListener("click", function () {
                enabled = !enabled;
                try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
                paint();
                unlock();
                sync();
            });
        }
        return { sync: sync, burst: burst };
    })();

    function showPlayer(it) {
        // Copertina "interferenza" generata dal sito: solo il titolo che sfarfalla
        // (neve grigia, righe e banda che scorre sono CSS). Si avvia cliccando lo schermo. Le immagini restano per la lista canali.
        var title = esc(it.v.titolo);
        var h = '<div class="tv-card" aria-hidden="true">' +
            '<canvas class="tv-card-noise"></canvas>' +
            '<span class="tv-card-roll"></span>' +
            // Con un video da guardare, in hover il titolo diventa "PLAY NOW" (CSS)
            '<span class="tv-card-title">' + (it.info
                ? '<span class="tv-card-name">' + title + '</span><span class="tv-card-hover">PLAY NOW</span>'
                : title) + '</span>' +
            '</div>';
        if (it.info) h += '<button type="button" class="tv-play" aria-label="Riproduci «' + esc(it.v.titolo) + '»"></button>';
        player.innerHTML = h;
        startNoise(player.querySelector(".tv-card-noise"));
        tv.classList.remove("is-playing");
        sound.sync();
        tv.classList.toggle("is-nosignal", !it.info);
        applyFormat(it);
        if (osd) osd.textContent = "CH " + pad(it.n + 1);
        if (nowLabel) nowLabel.textContent = it.info ? "ON AIR" : "OFF AIR";
        if (sheetCh) sheetCh.textContent = "CH " + pad(it.n + 1);
        nowTitle.textContent = it.v.titolo;
        if (sheetDesc) {
            var d = typeof it.v.descrizione === "string" ? it.v.descrizione.trim() : "";
            sheetDesc.textContent = d;
            sheetDesc.hidden = !d;
        }
        if (sheetTracks && tracksList) {
            tracksList.textContent = "";
            var tr = Array.isArray(it.v.scaletta) ? it.v.scaletta : [];
            tr.forEach(function (t, k) {
                if (!t || !t.brano) return;
                var li = document.createElement("li");
                li.className = "tv-track";
                [["tv-track-n text-caption", pad(k + 1)], ["tv-track-title", t.brano], ["tv-track-artist text-caption", t.artista || ""]].forEach(function (c) {
                    var sp = document.createElement("span");
                    sp.className = c[0];
                    sp.textContent = c[1];
                    li.appendChild(sp);
                });
                tracksList.appendChild(li);
            });
            sheetTracks.hidden = !tracksList.children.length;
        }
        var src = sourceName(it);
        var oldLink = nowInfo && nowInfo.querySelector(".tv-ig-link");
        if (oldLink) oldLink.remove();
        if (nowInfo && it.v.instagram && /^https?:\/\//i.test(it.v.instagram)) {
            var a = document.createElement("a");
            a.className = "tv-ig-link text-caption link";
            a.href = it.v.instagram;
            a.target = "_blank";
            a.rel = "noopener";
            a.textContent = "GUARDA SU INSTAGRAM ↗";
            nowInfo.appendChild(a);
        }
        nowMeta.innerHTML = metaParts(it).map(esc).join(" · ") + (src ? (metaParts(it).length ? " · " : "") + '<span class="tv-source">' + src + '</span>' : "");
    }

    function play(it) {
        if (!it || !it.info) return;
        if (it.info.source === "file") {
            var vid = document.createElement("video");
            vid.className = "tv-video";
            vid.src = it.info.src;
            vid.controls = true;
            vid.setAttribute("playsinline", "");
            vid.setAttribute("preload", "auto");
            vid.autoplay = true;
            vid.addEventListener("loadedmetadata", function () {
                if (vid.videoHeight > vid.videoWidth) {
                    vid.classList.add("tv-video--vertical");
                    tv.classList.add("is-vertical");
                }
            });
            vid.addEventListener("ended", function () { if (current === it) showPlayer(it); });
            player.innerHTML = "";
            player.appendChild(vid);
            tv.classList.add("is-playing");
            sound.sync();
            var pp = vid.play();
            if (pp && pp.catch) pp.catch(function () {});
            return;
        }
        var iframe = document.createElement("iframe");
        iframe.className = "tv-iframe";
        iframe.title = it.v.titolo;
        iframe.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture; fullscreen");
        iframe.setAttribute("allowfullscreen", "");
        if (it.info.source === "youtube") {
            iframe.src = "https://www.youtube-nocookie.com/embed/" + it.info.id + "?autoplay=1&rel=0";
        } else {
            iframe.className += " tv-iframe--vertical";
            iframe.setAttribute("scrolling", "no");
            iframe.src = "https://www.instagram.com/" + (it.info.kind === "p" ? "p" : "reel") + "/" + it.info.id + "/embed/";
            tv.classList.add("is-vertical");
        }
        player.innerHTML = "";
        player.appendChild(iframe);
        tv.classList.add("is-playing");
        sound.sync();
    }

    function markActive() {
        Array.prototype.forEach.call(listEl.querySelectorAll(".tv-channel"), function (b) {
            var on = current && +b.getAttribute("data-index") === current.n;
            b.classList.toggle("is-active", !!on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
        });
    }

    function scrollToTv() {
        if (window.innerWidth >= 992) return;
        var r = tv.getBoundingClientRect();
        if (r.top < 70 || r.bottom > window.innerHeight) {
            window.scrollTo({ top: Math.max(0, window.pageYOffset + r.top - 90), behavior: reduceMotion ? "auto" : "smooth" });
        }
    }

    function select(it, initial) {
        if (!it) return;
        current = it;
        markActive();
        clearTimeout(switchTimer);
        if (initial || reduceMotion) {
            tv.classList.remove("is-switching");
            showPlayer(it);
        } else {
            tv.classList.add("is-switching");
            sound.burst();
            player.innerHTML = "";
            switchTimer = setTimeout(function () { showPlayer(it); }, 200);
            setTimeout(function () { if (current === it) tv.classList.remove("is-switching"); }, 400);
        }
        if (!initial) scrollToTv();
    }

    function renderList(f) {
        shown = list.filter(function (it) { return f === "all" || it.v.tipo === f; });
        listEl.innerHTML = shown.map(function (it) { return channelHtml(it, current === it); }).join("");
        if (countEl) countEl.textContent = "— " + pad(shown.length) + " CANALI";
        emptyMsg.textContent = list.length ? "Nessun video in questa categoria" : "Nessun video disponibile per ora";
        emptyMsg.hidden = shown.length > 0;
        if (layout) layout.hidden = !shown.length;
        if (shown.length && shown.indexOf(current) < 0) select(shown[0], !current);
        else markActive();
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

    if (!list.length) {
        emptyMsg.hidden = false;
        if (layout) layout.hidden = true;
        if (filtersWrap) filtersWrap.hidden = true;
        if (countEl) countEl.textContent = "— 00 CANALI";
        return;
    }

    renderList("all");

    // Cambio canale e riproduzione
    listEl.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".tv-channel") : null;
        if (!b) return;
        var it = list[+b.getAttribute("data-index")];
        if (it && it !== current) select(it, false);
        else if (it && !tv.classList.contains("is-playing")) scrollToTv();
    });
    player.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".tv-play") : null;
        if (b) play(current);
    });

    // Frecce su/giù tra i canali
    listEl.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        var btns = Array.prototype.slice.call(listEl.querySelectorAll(".tv-channel"));
        var i = btns.indexOf(document.activeElement);
        if (i < 0) return;
        var n = btns[i + (e.key === "ArrowDown" ? 1 : -1)];
        if (n) { e.preventDefault(); n.focus(); }
    });

    // Filtri
    var filters = document.querySelectorAll(".video-filter");
    Array.prototype.forEach.call(filters, function (btn) {
        btn.addEventListener("click", function () {
            Array.prototype.forEach.call(filters, function (b) {
                var on = b === btn;
                b.classList.toggle("active", on);
                b.setAttribute("aria-pressed", on ? "true" : "false");
            });
            renderList(btn.getAttribute("data-filter"));
        });
    });
})();
