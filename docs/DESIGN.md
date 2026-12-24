# Design system: holymountstudio.com

Fase 2 della guida. Valori **ricavati da `index.html` com'è oggi** (18 dic 2026), non inventati. Serve a far restare coerente ogni modifica: le nuove regole CSS usano questi token; il codice esistente non va riscritto solo per allinearlo. Contesto e obiettivi in `docs/BRIEF.md`.

Stile: **neubrutalismo cartoon**. Bordi neri spessi, ombre piene senza sfumatura, colori pieni del badge, pillole, onde, mascotte montagna-occhio.

## Palette
Variabili in `:root` (inizio del `<style>`), più i colori delle sezioni (blocco `/* Colori delle sezioni */`).

| Token | Valore | Uso |
|---|---|---|
| `--ink` | `#000` | Testo, bordi, ombre, sezioni scure (`#lavori`, footer) |
| `--paper` | `#FFFFFF` | Card, barra in alto, bottoni chiari |
| `--snow` | `#D5FEFF` | Testo su nero, ombre su fondo scuro |
| `--sun` | `#FCE614` | CTA principale, `#preventivo`, pillola della barra, `html.cur-bg` iOS |
| `--sky` | `#29AAE1` | Fondo pagina e hero, `#video` |
| `--iris` | `#B508A2` | Accento, focus, puntini, card "Produzione" |
| `--rock` | `#897A63` | Montagna, `#affitto` |
| orange | `#FFA24C` | `#mix-master` |
| lilac | `#B6A8FF` | `#studio`, `#faq` |
| mint | `#9BE7C0` | `#chi-siamo` |
| WhatsApp | `#25D366` | Solo icona/pulsante WhatsApp |

Regole: testo sempre nero su colore (bianco/snow solo su nero). Ogni sezione ha un colore pieno con `--edge` uguale, per le onde. Due sezioni vicine mai dello stesso colore. Nessuna sfumatura decorativa (eccezioni: strisce barber della barra di avanzamento, bagliore dell'aureola).

## Tipografia
- **Unica famiglia di testo:** Alte Haas Grotesk 400 e 700 (woff2 in base64 nell'HTML, `font-display:swap`). Ripiego: Helvetica Neue, Helvetica, Arial.
- Coolvetica solo come wordmark disegnato (licenza non web). Per usare altri font serve comprare la licenza webfont.
- Il font non ha pesi intermedi: lo spessore si aumenta con `-webkit-text-stroke` (corpo `.45px`, titoli `.035em`).

| Ruolo | Classe | Dimensione | Interlinea / spaziatura |
|---|---|---|---|
| Titolo hero | `.hero__title` | `clamp(48px,6.6vw,112px)` (43 px a 390, 95 px a 1440) | `.93`, `-.035em`, 700 |
| Titolo sezione | `.h2` | `clamp(40px,5.6vw,88px)` (varianti 64-72 px max) | `.93`, `-.035em`, 700 |
| Titolo blocco | `.block-title` | `clamp(24px,2.3vw,34px)` | `1`, 700 |
| Lede | `.lede` | `clamp(18px,.6vw+15px,22px)` | `1.45`, max `46ch` |
| Corpo | `body` | `clamp(16px,.35vw+14.5px,19px)` | `1.55` |
| Etichette, barra | — | 13-16 px | 700 |

Titoli con `text-wrap:balance`. Le dimensioni fluide si fanno con `clamp()`, mai con salti per breakpoint.

## Spaziature e layout
- `--gutter: clamp(16px,4vw,56px)` (margini laterali), `--max: 1320px` (larghezza massima, classe `.wrap`).
- Sezioni: circa 115 px sopra e sotto su desktop, 26/40 px su mobile.
- Distanze interne con `clamp(min, vw, max)`, tipicamente 14-36 px tra elementi, `gap` 14 px tra bottoni.
- `scroll-margin-top: 150px` sulle sezioni (barra fissa).
- Breakpoint usati: **559/560**, **700/701**, **800/801**, **900/901** px; `(hover:none)` = telefono/tablet (menu a sipario). Nuove regole: riusare questi, non aggiungerne altri.

## Forme, bordi, ombre
| Token | Valore | Uso |
|---|---|---|
| `--line` | `3px` | Bordo standard (2 px per elementi piccoli) |
| `--r` | `20px` | Card; barra in alto 26 px |
| pillola | `999px` | Bottoni, etichette, chip, lingua |
| cerchio | `50%` | Puntini, avatar, vinile |
| `--sh` | `5px 5px 0 var(--ink)` | Card, barra |
| `--sh-lg` | `9px 9px 0 var(--ink)` | Elementi in evidenza |
| ombra piccola | `3px 3px 0` / `4px 4px 0` | Bottoni, chip, ticker |

Ombre sempre piene, spostate in basso a destra, mai sfocate. Su fondo nero l'ombra è `--snow`.

## Componenti
- **Bottone `.btn`**: pillola, bordo 3 px, ombra 4 px, min 50 px (`--sm` 42 px). Varianti `--sun` (CTA principale), `--ink`, `--sky`, bianco. Hover: sale di 3 px e l'ombra si divide in nero, ciano, magenta. Click: scende e perde l'ombra.
- **Barra in alto `.top`**: card bianca appiccicosa con logo, IT/EN, Instagram, WhatsApp, Preventivo, menu; sotto, barra delle sezioni con pillola gialla che segue lo scroll e barra di avanzamento a strisce.
- **Card pacchetto**: card colorata con bordo, ombra, numero revisioni in cerchio, lista con puntini, CTA in fondo.
- **Ticker / etichette**: pillola bianca con puntino magenta pulsante.
- **Chip**: pillole colorate a rotazione (sun, sky, ...) con leggera inclinazione (`--rot`).
- **Sezione `.sec.band--*`** con bordi a onda animati (`.wave`) e mascotte nel titolo.
- **Strisce `.ribbons`**: due nastri incrociati inclinati che scorrono.
- **FAQ**: fisarmonica. **Form**: campi con bordo e stati `sending / sent / manual`. **Footer** nero con scritta HOLYMOUNT liquida (WebGL, con ripiego CSS).

## Sistema di movimento
Il carattere del sito è il **rimbalzo** (overshoot): si codifica, non si toglie. Le nuove animazioni usano solo questi valori (in CSS come variabili, o in JS/GSAP con gli stessi numeri).

### Durate
| Token | Valore | Uso |
|---|---|---|
| `--dur-micro` | `150ms` | Hover, press, colore, piccoli spostamenti |
| `--dur-base` | `300ms` | Comparse, cambi di stato, pannelli piccoli |
| `--dur-pop` | `500ms` | Entrate con rimbalzo (chip, pin, icone, pillola barra) |
| `--dur-hero` | `850ms` | Entrate grandi (testi hero, blocchi interi). Massimo per un singolo elemento |
| loop | 3-8 s (fluttuare, onde), 40-90 s (strisce, pellicola) | Movimento di sfondo continuo |

Uscite: circa il 75% dell'entrata.

### Curve
| Token | Valore | Carattere |
|---|---|---|
| `--ease-pop` | `cubic-bezier(.3,1.6,.5,1)` | Rimbalzo deciso. Predefinita per entrate e hover giocosi |
| `--ease-soft` | `cubic-bezier(.2,.8,.2,1)` | Uscita morbida senza rimbalzo: testi lunghi, elementi grandi, scroll |
| `--ease-wipe` | `cubic-bezier(.7,0,.2,1)` | Entra e esce deciso: tendine, `clip-path`, menu |
| `linear` / `ease-in-out` | — | Solo loop (scorrimento lineare, fluttuare ease-in-out) |

Le varianti già presenti (`.3,1.35…1.7,.5,1`, `.2,1.4,.4,1`, `.65,0,.35,1` ...) sono gradazioni delle tre sopra: si lasciano dove sono, ma il nuovo codice usa i token.

### Ingresso e scaglionamento
- Distanza di ingresso: **24 px** su mobile, **36 px** su desktop (come `introrise`), solo verso l'alto (`translateY`). Rotazione al massimo 2-10° per elementi "adesivo".
- Ritardo tra elementi: **80 ms** (liste, card), **120 ms** (righe di testo grandi). Scaglionamento totale di un gruppo entro **500 ms**, su telefono **160 ms**: si scorre veloce e il contenuto non deve arrivare in ritardo. Sempre su telefono l'ingresso parte un attimo prima che l'elemento entri nello schermo. Le schede si animano intere, mai righe che compaiono dentro una scheda vuota.
- Elementi grandi più lenti e con meno rimbalzo, elementi piccoli più rapidi e con più rimbalzo.
- Prima di una rivelazione forte (logo, claim) una pausa di 0,3-0,75 s.

### Regole
- Animare solo `transform` e `opacity` (più `clip-path` per le tendine). Mai `width`, `height`, `top`, `left`.
- Un solo effetto pesante visibile per volta. Le animazioni fuori schermo si mettono in pausa (classe `.is-off`, già presente).
- 60 fps su telefono di fascia media; provare su iPhone vero quanto tocca menu, barre e WebGL.
- Ogni movimento ha uno scopo (guidare, dare risposta a un'azione, dare vita alla mascotte); se non lo ha, si toglie.

### Poco movimento (`prefers-reduced-motion: reduce`)
- Nessun rimbalzo, parallasse, scroll fluido o loop: gli elementi compaiono già al loro posto, al massimo con un `opacity` di `--dur-base` lineare.
- Strisce, nuvole, onde, mascotte e pellicola fermi in una posa leggibile; intro del logo saltata.
- Hover e focus restano visibili (cambio colore o ombra, senza spostamenti grandi).
- Il contenuto deve essere completo e uguale: nessuna informazione solo nell'animazione.

## Accessibilità
Focus `3px solid var(--iris)` (giallo su fondi scuri), link sottolineati, testo nero su colori pieni (contrasto alto), bersagli tattili almeno 42 px, testi alternativi su tutte le immagini.
