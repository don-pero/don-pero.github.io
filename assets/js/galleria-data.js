/* Foto della pagina Galleria (galleria.html). Le polaroid appaiono nell'ordine di questa lista.
 *
 * COME AGGIUNGERE UNA FOTO
 * 1) Crea l'originale (max 2000 px sul lato lungo) e la miniatura (lato lungo 700 px) in assets/images/galleria/:
 *      cwebp -q 80 -m 6 -metadata none -resize 2000 0 originale.jpg -o assets/images/galleria/04.webp      (foto orizzontale o quadrata)
 *      cwebp -q 80 -m 6 -metadata none -resize 0 2000 originale.jpg -o assets/images/galleria/04.webp      (foto verticale)
 *      cwebp -q 80 -m 6 -metadata none -resize 700 0 originale.jpg -o assets/images/galleria/04-thumb.webp (orizzontale/quadrata)
 *      cwebp -q 80 -m 6 -metadata none -resize 0 700 originale.jpg -o assets/images/galleria/04-thumb.webp (verticale)
 * 2) Leggi le dimensioni della MINIATURA con: sips -g pixelWidth -g pixelHeight assets/images/galleria/04-thumb.webp
 * 3) Aggiungi un oggetto alla lista qui sotto:
 *      foto        percorso dell'originale (si apre nell'ingrandimento)
 *      miniatura   percorso della miniatura (mostrata sulla bacheca)
 *      larghezza, altezza   dimensioni in pixel della MINIATURA (evitano salti di layout)
 *      alt         descrizione della foto per chi non la vede (obbligatoria)
 *      didascalia  (facoltativa) scritta a mano sotto la polaroid
 *      anno        (facoltativo) es. "2026", mostrato come '26
 */
var GALLERIA = [
  {
    foto: "assets/images/galleria/01.webp",
    miniatura: "assets/images/galleria/01-thumb.webp",
    larghezza: 700,
    altezza: 700,
    alt: "Ritratto di DONPERO davanti a una bacheca di ritagli di giornale, con braccia incrociate e maglia nera",
    didascalia: "Campobasso",
    anno: "2026"
  },
  {
    foto: "assets/images/galleria/02.webp",
    miniatura: "assets/images/galleria/02-thumb.webp",
    larghezza: 394,
    altezza: 700,
    alt: "Fermo immagine di un DJ set: DONPERO al mixer in una stanza coperta da teli, luce turchese e scritte da videocamera",
    didascalia: "Dreamer Protocol #1",
    anno: "2026"
  },
  {
    foto: "assets/images/galleria/03.webp",
    miniatura: "assets/images/galleria/03-thumb.webp",
    larghezza: 394,
    altezza: 700,
    alt: "Fermo immagine verde: una figura in tuta bianca da laboratorio di spalle e un DJ al mixer dietro i teli",
    didascalia: "Dreamer Protocol #2",
    anno: "2026"
  }
];
