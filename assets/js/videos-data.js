/*
 * ELENCO VIDEO – pagina video.html
 *
 * COME AGGIUNGERE UN VIDEO
 * 1. Copia un blocco { ... }, (dalla graffa aperta alla graffa chiusa con la virgola).
 * 2. Incollalo nella lista: l'ordine qui è l'ordine di visualizzazione nella pagina.
 * 3. Compila i campi:
 *    titolo   (obbligatorio) titolo mostrato sulla scheda.
 *    tipo     serie/progetto del video, per esempio "THE ULTRA DREAMER PROTOCOL"
 *             (scritto esattamente come nel pulsante filtro di video.html: per una serie
 *             nuova aggiungi lì un pulsante con lo stesso valore in data-filter).
 *             Lascia "" per i canali "IN ARRIVO".
 *    anno     anno di uscita, per esempio "2026".
 *    durata   facoltativa, per esempio "3:42" (lascia "" se non la vuoi).
 *    link     link del video: YouTube, Instagram (post/reel pubblici) oppure un file sul sito:
 *               https://www.youtube.com/watch?v=XXXXXXXXXXX
 *               https://youtu.be/XXXXXXXXXXX
 *               https://www.youtube.com/shorts/XXXXXXXXXXX
 *               https://www.youtube.com/live/XXXXXXXXXXX
 *               https://www.instagram.com/reel/CODICE/
 *               https://www.instagram.com/p/CODICE/
 *               assets/images/video/canali/nome.mp4   (anche .webm; è la scelta "pulita":
 *               nessuna interfaccia di Instagram e schermo intero nativo. Il file va copiato
 *               in assets/images/video/canali/, meglio H.264/AAC, 720x1280 per i verticali.)
 *             Se lo lasci vuoto ("") il canale mostra "Nessun segnale · In arrivo".
 *             (Il vecchio nome "youtube" funziona ancora al posto di "link".)
 *    copertina  facoltativa: immagine locale usata come MINIATURA nella lista canali,
 *             per esempio "assets/images/video/copertine/nome.webp" (WebP, max 1280 px).
 *             Nello schermo della TV la copertina è sempre quella animata "TV vintage"
 *             con serie e titolo (generata dal sito). Per YouTube la miniatura è automatica.
 *             Il formato dello schermo si adatta da solo: verticale per reel e file verticali.
 *    instagram  facoltativo: link al post/reel originale. Mostra sotto la TV
 *             "Guarda su Instagram ↗" (utile insieme a un file ospitato sul sito).
 *             Esempio: instagram: "https://www.instagram.com/reel/CODICE/"
 *    descrizione  facoltativa: testo breve (1-3 righe) mostrato nella scheda del canale.
 *    scaletta   facoltativa: elenco dei brani della puntata, nella scheda del canale:
 *               scaletta: [ { artista: "Nome", brano: "Titolo" }, { artista: "...", brano: "..." } ]
 * 4. Salva il file: non serve altro.
 */
var VIDEO = [
    {
        titolo: "TEST - 000",
        tipo: "THE ULTRA DREAMER PROTOCOL",
        anno: "2026",
        durata: "0:59",
        link: "assets/images/video/canali/test-000.mp4",
        copertina: "assets/images/video/copertine/test-000.webp",
        instagram: "https://www.instagram.com/reel/DgpfoRxAs6C/",
        descrizione: "[Breve descrizione della puntata]"
    },
    // Titoli già decisi, video in arrivo: aggiungi link (e tipo/anno) quando è pronto.
    {
        titolo: "TEST - 001",
        tipo: "THE ULTRA DREAMER PROTOCOL",
        anno: "2026",
        durata: "1:12",
        link: "assets/images/video/canali/test-001.mp4",
        copertina: "assets/images/video/copertine/test-001.webp",
        descrizione: "[Breve descrizione della puntata]",
        scaletta: [
            { artista: "Limp Bizkit", brano: "Break Stuff" },
            { artista: "System Of A Down", brano: "Chop Suey!" }
        ]
    },
    {
        titolo: "TEST - 002",
        tipo: "THE ULTRA DREAMER PROTOCOL",
        anno: "2026",
        durata: "0:43",
        link: "assets/images/video/canali/test-002.mp4",
        copertina: "assets/images/video/copertine/test-002.webp",
        descrizione: "[Breve descrizione della puntata]",
        scaletta: [
            { artista: "Salmo, Noyz Narcos", brano: "Cringe" },
            { artista: "The Notorious B.I.G.", brano: "Hypnotize" },
            { artista: "Mark Ronson, Ghostface Killah", brano: "Ooh Wee" }
        ]
    },
    // Schede "IN ARRIVO": canali senza video (schermo "nessun segnale").
    // Quando c'è un video nuovo, sostituisci una di queste con i dati veri.
    {
        titolo: "IN ARRIVO",
        tipo: "",
        anno: "",
        durata: "",
        link: ""
    },
    {
        titolo: "IN ARRIVO",
        tipo: "",
        anno: "",
        durata: "",
        link: ""
    },
    {
        titolo: "IN ARRIVO",
        tipo: "",
        anno: "",
        durata: "",
        link: ""
    }
];
