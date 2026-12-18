# Brief: holymountstudio.com

Fase 0 della guida "Come creare un sito complesso e animato con Claude Code". Da leggere insieme a `CLAUDE.md` (regole tecniche) e `docs/DESIGN.md` (stile e movimento). Ricavato dal sito online il 18 dicembre 2026: le parti segnate **[da confermare]** aspettano Francesco.

## 1. Obiettivo
- **Azione principale:** chiedere un preventivo (form in fondo, sezione `#preventivo`).
- **Azioni secondarie:** scrivere su WhatsApp, ascoltare i lavori (cover, video, Spotify), seguire Instagram.
- **Successo:** richieste di preventivo e contatti WhatsApp al mese; posizionamento locale su "studio di registrazione Roma" e "mix e master online" (vedi lavoro SEO). **[da confermare: numeri obiettivo]**

## 2. Pubblico e tono
- **Chi:** artisti emergenti e produttori, soprattutto rap/hip hop, indie, punk rock, elettronica, pop, R&B. A Roma (Montesacro, Conca d'Oro, metro B1) e in tutta Italia per mix e master online. Secondari: manager ed etichette.
- **Tono:** diretto, informale (si dà del tu), concreto, con una punta di ironia. Frasi corte, niente gergo da agenzia. Esempi reali: "Porta il tuo brano in cima.", "Mix e master, ovunque tu sia.", "Usciti da qui."
- **Lingue:** italiano (principale) ed EN, stesso contenuto. Ogni testo va scritto in tutte e due.
- I testi esistenti non si riscrivono senza richiesta di Francesco.

## 3. Riferimenti visivi
- Già nel codice: **Super Hello** (base chiara, card colorate con bordo e ombra piena). Lo stile è neubrutalista e cartoon, costruito sul badge del logo (montagna con l'occhio, aureola, nuvole).
- **[da confermare]** 3-5 siti che piacciono a Francesco, con una riga su cosa piace (ritmo, tipografia, transizioni, uso del video).

## 4. Contenuti reali (già pronti)
- Logo e badge (SVG), mascotte montagna-occhio, wordmark HOLYMOUNT (Coolvetica, solo come disegno).
- Foto dello studio `img/studio-01..11`, cover `img/cover-*`, grafiche `img/grafica-1..5`, ritratti `commi`/`argo`.
- Video reel `video/reel-1..3.mp4` (con poster `img/reel-*`), video su Vimeo/YouTube, Spotify.
- Pacchetti mix e master con revisioni incluse, FAQ, recensioni, dati aziendali.

## 5. Struttura (one-page, nell'ordine)
| Sezione | id | Scopo |
|---|---|---|
| Intro | `.intro` | Animazione del logo all'apertura, saltabile |
| Hero | `#inizio` | Claim, servizi in una frase, due CTA (preventivo, lavori) |
| Strisce | `.ribbons` | Generi e servizi che scorrono |
| Mix e master | `#mix-master` | Pacchetti online con prezzo/revisioni |
| Studio | `#studio` | Registrare a Roma, foto a pellicola |
| Lavori | `#lavori` | Cover e artisti passati di qui |
| Video e grafiche | `#video` | Videoclip, cover, grafiche (con Commando Creativo) |
| Affitto | `#affitto` | Affitto sala |
| Chi siamo | `#chi-siamo` | Commi e Argo, recensioni |
| FAQ | `#faq` | Domande frequenti (anche in JSON-LD) |
| Preventivo | `#preventivo` | Form (Web3Forms + riserva) |
| Footer | `#contatti` | Contatti, mappa, social, scritta HOLYMOUNT liquida |

Versione inglese indicizzabile su `/en` (vedi `CLAUDE.md`).

## 6. Vincoli
- Un solo file `index.html` senza build, immagini in `img/`, hosting Vercel Hobby, dominio holymountstudio.com.
- Nessuna libreria nuova senza chiedere a Francesco.
- Browser: Safari iOS (prioritario, menu a sipario e barre colorate delicate), Chrome Android, Chrome/Safari/Firefox desktop. Fedeltà identica su mobile e desktop.
- Peso: oggi ~0,47 MB di HTML (font inclusi in base64) più immagini. Obiettivo Lighthouse mobile sopra 90 **[da confermare]**.
- Il form deve funzionare sempre e arrivare a entrambi gli indirizzi.

## 7. Concetto di movimento
Giocoso, elastico, "cartone animato su carta": le cose entrano con un piccolo rimbalzo, la mascotte vive (fluttua, salta, guarda), lo sfondo si muove piano (nuvole, onde, strisce). Il movimento serve a dare personalità e a guidare verso il preventivo, mai a rallentare la lettura. Chi chiede poco movimento vede il sito fermo e completo. Regole e valori in `docs/DESIGN.md`.

## Domande aperte per Francesco
1. 3-5 siti di riferimento e cosa ti piace di ciascuno.
2. Cosa ti piace di più del sito di oggi e cosa cambieresti.
3. Il movimento deve restare giocoso e rimbalzante o diventare più cinematografico in qualche punto?
4. Obiettivi numerici (richieste al mese, punteggio Lighthouse).
