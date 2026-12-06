# Sito Don Pero

Sito statico dell'artista musicale **DONPERØ** (scritto con lettere normali + "Ø", mai con caratteri Unicode "grassetto"; mail `booking@donpero.it`), costruito sul template "Davies – Personal Portfolio" (Themesflat). Testi in italiano, per ora segnaposto. Obiettivo: sito minimal, interessante ma con poche informazioni.

## Stato attuale
- `index.html` one-page: Hero (titolo = logo animato nel video `assets/images/video/hero-donpero.mp4` con poster webp; il nome è un `<h1 class="visually-hidden">`; filtro verde `.video-overlay` mantenuto per scelta dell'utente; su schermi verticali `object-fit: contain`), Musica `#workScroll` (griglia di copertine `.section-music` / `.music-*`, copertine segnaposto `assets/images/placeholder/copertina.svg`; il carosello slick del template è stato rimosso), (sezione Video rimossa dalla home: i video stanno solo in `video.html`), Service (COMMENTATA con marcatori "SERVICE disattivata", anche nei menu: non riattivare senza richiesta), Bio `#aboutScroll` (segnaposto tra [parentesi quadre] + commenti "SEGNAPOSTO"; foto e firma provvisorie in `assets/images/placeholder/`), Ascolta ora `#listenScroll` (al posto dei Contatti: info ultima uscita a sinistra + player Spotify segnaposto con iframe commentato a destra; solo una riga piccola "Ascolta anche su": i social stanno SOLO nel footer (icone `.tf-social-icon.footer-social`, SVG inline da Simple Icons, stile in `_footer.scss`), non ripeterli; classi `.listen-*`), Footer (senza la scritta grande `.img-agency`: rimossa su richiesta).
- `video.html`: galleria video. Dati in `assets/js/videos-data.js` (lista `VIDEO`, istruzioni in testa), logica in `assets/js/videos.js` (ID YouTube, anteprime i.ytimg.com, filtri per tipo, modale Bootstrap con iframe youtube-nocookie). Stili in `assets/scss/component/elements/_video-gallery.scss`.
- `bio.html`: Bio / Press kit in stile EDITORIALE, segnaposto tra [parentesi quadre]. Sezioni: `.bio-hero` (foto a tutto schermo `assets/images/placeholder/bio-cover.svg` + nome grande, link "torna" in alto), `.bio-intro#bioIntro` (foto sticky + testo + `.bio-facts`), `.bio-quote` (virgolette verdi), `.bio-timeline` (`.bio-steps`, orizzontale su desktop), `.bio-press#pressKit` "Per stampa e booking" (contatti + righe `.press-row` da scaricare). Non usa più `.video-hero*` (restano solo in `video.html`). Stili in `assets/scss/component/elements/_bio-page.scss`.
- `404.html` in italiano. Pagine demo del template eliminate (version-2, landing, blog-*).
- Preloader DISCRETO (`.preloader.preloader--minimal`, in tutte le pagine prima di `<main>`): nome + linea `--primary` animata dal `loader()` del template in gsapAnimation.js, uscita a tendina; failsafe CSS dopo 6s. Stile in fondo a `_widget.scss`. Cursore custom rimosso. Logo header = testo `.logo-text` "DONPERØ". Menu: 01 Musica · 02 Video · 03 Bio (voce Contatti rimossa dai menu); "Video" punta sempre a `video.html` e "Bio" sempre a `bio.html` (in tutte le pagine; nella pagina corrente la voce ha `active` + `aria-current="page"`), le altre voci a `#sezione` nella home e a `index.html#sezione` nelle pagine secondarie.
- Header: nelle pagine con testata a video (`index`, `video`, `bio`) `<header class="tf-header">` SENZA `m-0`, così si sovrappone al video (margin-bottom negativo); `m-0` solo in `404.html`, che non ha testata a video.
- Contatti: nessuna sezione/form in home; i contatti sono `mailto:booking@donpero.it` (pulsante CONTATTI in header, voce LIVE in hero, SCRIVIMI in bio) + la sezione Contatti di `bio.html`. Nessun link deve puntare a `#contactScroll`.
- Decisioni: una pagina "Bio / Press kit" solo quando ci sarà materiale.

## Stack e struttura
- HTML statico, nessun framework. Bootstrap 5, jQuery, GSAP (ScrollTrigger, ScrollSmoother, SplitText, ScrollToPlugin), Swiper, Slick, Odometer, jQuery Nice Select, Unicorn Studio (sfondi animati). Font Figtree da Google Fonts (`assets/fonts/fonts.css`), icone font Icomoon (`assets/icon/icomoon/`, classi `icon-*`).
- Header, menu mobile e footer sono **duplicati in ogni pagina** (nessun frammento condiviso): una modifica al menu/footer va replicata in tutte le pagine attive.
- Stile: sorgente in `assets/scss/` (`app.scss` → `abstracts/` variabili e mixin, `core/`, `component/` con un partial per componente). `assets/css/styles.css` (~7.400 righe) è **GENERATO**: modifica gli `.scss`, poi `bash .claude/scripts/build-css.sh`. Colori in `abstracts/_variable.scss` (`--primary` ecc.; varianti `[data-color-primary]`). Altri CSS in `assets/css/` sono librerie: non toccarli.
- JS: `assets/js/main.js` (funzioni del template, indice in testa al file), `gsapAnimation.js` (animazioni GSAP), `carousel.js` (Swiper/Slick, configurati via attributi `data-*` sul markup). Il resto di `assets/js/` sono librerie minificate: non toccarle.
- Immagini in `assets/images/` (`section/`, `blog/`, `brand/`, `logo/`, `item/`, `video/`). Nuove immagini: WebP, max 2000 px lato lungo, `cwebp -q 80 -m 6 -metadata none -resize <w> 0`; dimensioni con `sips -g pixelWidth -g pixelHeight`.
- In locale: `python3 -m http.server` dalla root.

## Vincoli e problemi noti
- Player "Ascolta ora": per attivarlo decommentare l'iframe in `#listenScroll` con l'ID del brano e cancellare `.listen-placeholder`. `jquery.nice-select.min.js` resta caricato ma non è più usato in home (innocuo).
- `href="#"` segnaposto (social, uscite, video): sostituirli o rimuoverli quando si personalizza la sezione.
- Mancano Open Graph, `robots.txt`, `sitemap.xml`.
- Cartelle/file demo da non usare come contenuto: `assets/images/demo/`, `assets/icon/icomoon/demo*`.

## Lettura efficiente dei file grandi
Non leggere per intero `index.html` (~1.000 righe), `assets/css/styles.css`, `gsapAnimation.js` o `_section.scss`: trova la sezione con Grep (`-n`) e leggi solo l'intervallo necessario.

## Verifica
`bash .claude/scripts/check-site.sh` → riferimenti locali mancanti (immagini, CSS, JS, link) e segnaposto `href="#"` residui. Eseguilo dopo ogni modifica a percorsi o markup. Dopo modifiche SCSS: `bash .claude/scripts/build-css.sh`.

## Orchestrazione (sessione principale)
Claude è l'orchestratore; due subagent in `.claude/agents/`: `web-developer` (HTML, JS, contenuti, immagini, SEO, accessibilità) e `css-expert` (SCSS in `assets/scss/` e compilazione).
- **Fai da solo** i compiti piccoli (≤ ~3 modifiche puntuali, un file, nessuna esplorazione): costa meno di avviare un agente.
- **Delega** i compiti più ampi. Nel prompt passa ciò che sai già (file, righe, classi, decisioni prese dall'utente) così l'agente non riesplora.
- **Parallelo** solo se i file non si sovrappongono; se servono entrambi sullo stesso markup: prima `web-developer` (classi/markup), poi `css-expert` con le classi ricevute.
- **Follow-up** a un agente già usato: SendMessage, non un nuovo avvio (conserva il contesto).
- **Ambiguità**: le domande all'utente le fa l'orchestratore; gli agenti si fermano e propongono opzioni.
- **Chiusura**: esegui `check-site.sh`, riassumi all'utente le modifiche. Nessun commit/push senza richiesta.
