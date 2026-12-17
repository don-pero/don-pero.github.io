# Handoff – sito DONPERO

Ultimo aggiornamento: 2026-12-12. Ultimo commit pubblicato: `54bbc74` "Home, Video, Bio e nuova pagina Archivio" (deploy GitHub Pages riuscito, verificato online).
La documentazione tecnica completa è in `CLAUDE.md`: questo file riassume solo lo stato e il lavoro in sospeso.

## Stato
- Sito online su https://donpero.it **in MANUTENZIONE** (file `MAINTENANCE` nella root): i visitatori vedono "TV fuori onda".
  Anteprima del sito vero: `https://donpero.it/?anteprima=hr3g0e1zlx` (esci con `?anteprima=off`).
  Per aprire il sito: cancellare `MAINTENANCE`, togliere i `noindex` (commento "PRIMA DEL LANCIO") e fare push — solo su richiesta.
- Nessuna modifica locale in sospeso (a parte questo file). Server locale spento.
- Pagine: `index.html` (home), `video.html`, `bio.html`, `press.html`, `galleria.html` (nel menu "Archivio"), `404.html`, `manutenzione.html`.

## Fatto in questa sessione (tutto pubblicato)
- **Home**: hero solo con ASCOLTA ORA + SEGUI (Instagram), senza DJ/PRODUCER/LIVE, frase e `<h1>` nascosto (la home oggi non ha `<h1>`: rimetterlo al lancio, consigliato per SEO); foto Bio a colori;
  nuova sezione **Musica "Produzioni"** `#musicaScroll` (solo le ALTRE produzioni: oggi 3 schede segnaposto);
  **"Ascolta ora" = TRASMISSIONI SONORE**: niente player Spotify, copertine Destino / Zero Otto / Cielo Nero (cornice TV "ON AIR") con icone piattaforme; a sinistra link SEGUI SU SPOTIFY · APPLE MUSIC · DEEZER · YOUTUBE (segnaposto).
- **Video**: solo l'ultima serie (niente "TUTTI"); schermo = copertina che apre il post Instagram (il video non si riproduce sul sito); tolte scaletta e miniature della lista; audio solo come colpo di statico al cambio canale; cancellati i file `assets/images/video/canali/*.mp4` e i video inutilizzati del template.
  Link: TEST-000 → /p/Df0DtdHgarx/, TEST-001 → /p/Df4jw64AAQU/, TEST-002 → /p/DgpfoRxAs6C/.
- **Bio**: sezione **Interviste** (ABOUT ME) a carosello, 3 segnaposto in `assets/js/interviste-data.js`.
- **Archivio** (`galleria.html`): polaroid su bacheca di sughero + stile "fascicolo riservato" (filo rosso, timbri TOP SECRET/CLASSIFICATO, cartellini REPERTO, etichetta fascicolo sotto il titolo, parola censurata, post-it). Foto provvisorie (3).

## Fatto il 2026-12-14 (pubblicato)
- **Produzioni** (home): carosello a scorrimento (`assets/js/disco.js`) con 5 produzioni vere: Zero Otto videoclip (YouTube), Sogni di Giulio Maroncelli (Vimeo privato), Erbacce (YouTube), därknəs (YouTube), Kelim Shettering Illumination di Hellish God (Spotify). Tipo/ruolo di Donpero DEDOTTI: da confermare.
- **Interviste** (Bio): una sola, "Puntata live al Welcome Home" (If You Wanna Be My Lover podcast, 2026); citazione ancora segnaposto.
- **Foto nuove**: testata Bio `bio-hero.webp` (bus), testata Press `press-hero.webp` (muro verde, B/N, foto a destra/in alto per non stare sotto il testo).

## Fatto il 2026-12-15 (pubblicato)
- **TikTok** @donperomusic nel footer e nel menu mobile (da confermare con l'utente: esiste anche @donpero).
- **Produzioni**: fascia più chiara (bianco 5% + alone verde, bordi) su tutti gli schermi per staccarla da "Ascolta ora"; su telefono schede strette (quasi due per schermata).
- **Hero mobile**: non più a tutto schermo (fascia video + pulsanti) e divisore sotto, prima della Bio.
- Nota test: Chrome headless impagina ad almeno ~500 px; per screenshot mobili veri usare un iframe largo 390 px (e una copia della pagina senza preloader).

## Fatto il 2026-12-16 (pubblicato)
- **Home**: Produzioni e "Trasmissioni sonore" unite in un'unica sezione `#listenScroll` (sopra la TV ON AIR, sotto il blocco "ALTRE PRODUZIONI" a carosello); tolta la fascia grigia. Bio della home senza schede Genere/Da/Primo album e frase su DESTINO.
- Nota deploy: controllare sempre l'esito su GitHub (API pubblica `repos/don-pero/don-pero.github.io/actions/runs`); il 2026-12-15 deploy-pages è fallito per errore temporaneo di GitHub, risolto con un commit vuoto.

## Fatto il 2026-12-16 (pubblicato) – audit Archivio e prestazioni
- Archivio: didascalie intere (max 2 righe), niente `src=""`; footer: mail va a capo dopo la @.
- Deploy: azioni GitHub Pages aggiornate (checkout v7, configure-pages v6, upload-pages-artifact v5 con include-hidden-files, deploy-pages v5): prima falliva con "No artifacts named github-pages".
- Prestazioni: video hero 1,6 MB -> 540 KB; press-hero 214 -> 127 KB; bio-home 153 -> 111 KB; Caveat 73 -> 46 KB (solo 400, latino); bootstrap.min.js tolto (menu mobile ora in `assets/js/menu.js`); bootstrap.min.css ridotto con PurgeCSS (316 -> 38 KB; originale e config in `.claude/vendor/`); cancellata `bio-cover.webp` inutilizzata.
- Test: screenshot prima/dopo di tutte le pagine identici; script CDP in tempo reale per menu e lightbox (Chrome headless con --virtual-time-budget a volte non carica il CSS o non lancia l'evento close del dialog: rifare la prova prima di concludere).

## Fatto il 2026-12-17 (pubblicato)
- Home: nuova sezione Archivio `#archivioScroll` dopo la Bio (testo a sinistra, bacheca con polaroid a scorrimento automatico a destra, foto da galleria-data.js; `archivio-home.js`, `_archive-home.scss`).

## Da fare / in attesa dell'utente
0. **Citazione dell'intervista** sotto il video in Bio; conferma di tipo/ruolo delle produzioni (e se tenere il videoclip di Zero Otto, che è anche in "Ascolta ora").
1. **YouTube**: link del canale (riga link in "Ascolta ora") e link delle 3 uscite (icone grigie nelle copertine).
2. **Produzioni**: eventuali altre produzioni → nuovo `li.disco-item` in `index.html` (copertina quadrata 640 in `assets/images/uscite/`).
3. **Interviste**: altre interviste (link YouTube, citazione, fonte, anno) → `assets/js/interviste-data.js`.
4. **Archivio**: 8-12 foto vere con didascalia/anno → `assets/images/galleria/` + `assets/js/galleria-data.js`.
5. **Video**: copertine giuste per i 3 post (quelle attuali vengono dai video vecchi e potrebbero non corrispondere), 720×1280 webp.
6. **Statistiche Umami Cloud**: l'utente deve passare il Website ID; poi script in tutte le pagine, eventi sui clic Spotify/Instagram/download, esclusione delle sue visite, riga privacy.
7. **GitHub Pages**: attivare "Enforce HTTPS" (lato utente, Settings → Pages).
8. Facoltativi proposti: favicon senza Ø (ancora a forma di Ø), foto stampa ad alta risoluzione, rider, logo, contatti management/stampa nel press kit, reintrodurre `<h1>` in home al lancio.

## Note utili
- Su Apple Music/Deezer esiste un altro artista **"Don Pero"** (rapper): NON è lui; il nostro è **"Donpero"** (Apple Music artist 1479367024, Deezer artist 73631242, Spotify 4Ab9fmYLePECl2n9p8uY1k).
- Push: se la porta 22 è bloccata, `GIT_SSH_COMMAND="ssh -p 443" git push ssh://git@ssh.github.com:443/don-pero/don-pero.github.io.git main`.
- Dopo modifiche: `bash .claude/scripts/build-css.sh` (SCSS), `bash .claude/scripts/version-assets.sh` (JS), `bash .claude/scripts/check-site.sh`. Niente commit/push senza richiesta.
