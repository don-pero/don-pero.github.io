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
 *    instagram  link al post/reel Instagram (o a un video YouTube): lo schermo della TV
 *             mostra la copertina e, al clic, apre questo link in una nuova scheda
 *             (il video non si riproduce sul sito). Esempio:
 *               instagram: "https://www.instagram.com/reel/CODICE/"
 *             Se lo lasci vuoto ("") il canale mostra "Nessun segnale · In arrivo".
 *    copertina  immagine mostrata sullo schermo della TV e come miniatura nella lista canali,
 *             per esempio "assets/images/video/copertine/nome.webp" (WebP verticale 9:16,
 *             720x1280). Senza copertina lo schermo mostra la neve TV con il titolo.
 *    descrizione  facoltativa: testo breve (1-3 righe) mostrato nella scheda del canale.
 * 4. Salva il file: non serve altro.
 */
var VIDEO = [
    {
        titolo: "TEST - 000",
        tipo: "THE ULTRA DREAMER PROTOCOL",
        anno: "2026",
        durata: "0:59",
        copertina: "assets/images/video/copertine/test-000.webp",
        instagram: "https://www.instagram.com/p/Df0DtdHgarx/",
        descrizione: "[Breve descrizione della puntata]"
    },
    {
        titolo: "TEST - 001",
        tipo: "THE ULTRA DREAMER PROTOCOL",
        anno: "2026",
        durata: "1:12",
        copertina: "assets/images/video/copertine/test-001.webp",
        instagram: "https://www.instagram.com/p/Df4jw64AAQU/",
        descrizione: "[Breve descrizione della puntata]"
    },
    {
        titolo: "TEST - 002",
        tipo: "THE ULTRA DREAMER PROTOCOL",
        anno: "2026",
        durata: "0:43",
        copertina: "assets/images/video/copertine/test-002.webp",
        instagram: "https://www.instagram.com/p/DgpfoRxAs6C/",
        descrizione: "[Breve descrizione della puntata]"
    },
    // Schede "IN ARRIVO": canali senza video (schermo "nessun segnale").
    // Quando c'è un video nuovo, sostituisci una di queste con i dati veri.
    {
        titolo: "IN ARRIVO",
        tipo: "",
        anno: "",
        durata: "",
        instagram: ""
    },
    {
        titolo: "IN ARRIVO",
        tipo: "",
        anno: "",
        durata: "",
        instagram: ""
    },
    {
        titolo: "IN ARRIVO",
        tipo: "",
        anno: "",
        durata: "",
        instagram: ""
    }
];
