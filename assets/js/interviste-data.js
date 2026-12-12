/*
 * INTERVISTE – sezione "Interviste" della pagina bio.html (carosello)
 *
 * COME AGGIUNGERE UN'INTERVISTA
 * 1. Copia un blocco { ... }, (dalla graffa aperta alla graffa chiusa con la virgola).
 * 2. Incollalo nella lista: l'ordine qui è l'ordine nel carosello (la prima a sinistra).
 * 3. Compila i campi:
 *    youtube    link del video YouTube, per esempio
 *                 https://www.youtube.com/watch?v=XXXXXXXXXXX
 *                 https://youtu.be/XXXXXXXXXXX
 *                 https://www.youtube.com/shorts/XXXXXXXXXXX
 *               La miniatura arriva da YouTube; il video parte nella pagina al clic
 *               (youtube-nocookie). Se lo lasci vuoto ("") la scheda mostra "VIDEO IN ARRIVO".
 *    titolo     titolo breve dell'intervista (letto anche dai lettori di schermo).
 *    citazione  la frase da mettere sotto il video (senza virgolette: le aggiunge il sito).
 *    fonte      chi ha fatto l'intervista (testata, canale, radio...).
 *    anno       per esempio "2025".
 * 4. Salva il file: non serve altro.
 *
 * Le righe con [parentesi quadre] sono SEGNAPOSTO da sostituire.
 */
var INTERVISTE = [
    {
        youtube: "",
        titolo: "[Titolo intervista 1]",
        citazione: "[Citazione dall'intervista: una frase breve e forte, detta da DONPERO.]",
        fonte: "[Testata / canale]",
        anno: "[Anno]"
    },
    {
        youtube: "",
        titolo: "[Titolo intervista 2]",
        citazione: "[Citazione dall'intervista: una frase breve e forte, detta da DONPERO.]",
        fonte: "[Testata / canale]",
        anno: "[Anno]"
    },
    {
        youtube: "",
        titolo: "[Titolo intervista 3]",
        citazione: "[Citazione dall'intervista: una frase breve e forte, detta da DONPERO.]",
        fonte: "[Testata / canale]",
        anno: "[Anno]"
    }
];
