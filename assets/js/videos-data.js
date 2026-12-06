/*
 * ELENCO VIDEO – pagina video.html
 *
 * COME AGGIUNGERE UN VIDEO
 * 1. Copia un blocco { ... }, (dalla graffa aperta alla graffa chiusa con la virgola).
 * 2. Incollalo nella lista: l'ordine qui è l'ordine di visualizzazione nella pagina.
 * 3. Compila i campi:
 *    titolo   (obbligatorio) titolo mostrato sulla scheda.
 *    tipo     "Videoclip", "Live" oppure "Studio session" (scritto esattamente così).
 *    anno     anno di uscita, per esempio "2026".
 *    durata   facoltativa, per esempio "3:42" (lascia "" se non la vuoi).
 *    youtube  link del video, in uno di questi formati:
 *               https://www.youtube.com/watch?v=XXXXXXXXXXX
 *               https://youtu.be/XXXXXXXXXXX
 *               https://www.youtube.com/shorts/XXXXXXXXXXX
 *               https://www.youtube.com/embed/XXXXXXXXXXX
 *               https://www.youtube.com/live/XXXXXXXXXXX
 *             Se lo lasci vuoto ("") la scheda mostra "In arrivo" e non è cliccabile.
 * 4. Salva il file: non serve altro.
 */
var VIDEO = [
    {
        titolo: "Notte Lunga",
        tipo: "Videoclip",
        anno: "2026",
        durata: "3:42",
        youtube: ""
    },
    {
        titolo: "Controluce – Live al Teatro",
        tipo: "Live",
        anno: "2026",
        durata: "4:15",
        youtube: ""
    },
    {
        titolo: "Prima dell’alba – Studio session",
        tipo: "Studio session",
        anno: "2025",
        durata: "5:08",
        youtube: ""
    },
    {
        titolo: "Città di vetro",
        tipo: "Videoclip",
        anno: "2025",
        durata: "3:20",
        youtube: ""
    },
    {
        titolo: "Fuoco lento – Live in piazza",
        tipo: "Live",
        anno: "2025",
        durata: "4:50",
        youtube: ""
    },
    {
        titolo: "Echi – Studio session",
        tipo: "Studio session",
        anno: "2024",
        durata: "",
        youtube: ""
    }
];
