# Holymount Studio — sito (holymountstudio.com)

Leggi questo file per intero prima di toccare qualsiasi cosa. Chi scrive è un'altra sessione di Claude, 4 dicembre 2026, giorno del lancio pubblico.

## Cos'è
Sito one-page bilingue (IT/EN, toggle in alto) di **Holymount Studio**, studio di registrazione/mix/master/produzione a Roma (Conca d'Oro, zona Montesacro). Soci: Francesco Comendador ("Commi", proprietario dell'account) e Gabriele Vaccarella ("Argo"). P.IVA 17691131001. Video/foto con Commando Creativo.
Il proprietario scrive in italiano: rispondi in italiano, breve, senza giri.

## Struttura del repo
- `index.html` — TUTTO il sito (HTML + CSS + JS in un solo file, ~0,5 MB, nessun build). Contenuti e traduzioni sono nel JS (oggetto i18n: chiavi IT/EN, es. "priv.body", "res.sent"). Ogni testo va modificato in entrambe le lingue.
- `img/` — tutte le immagini (studio-01..11, cover-*, grafica-1..5, commi, argo, og-image.jpg 1200x630, favicon.png, apple-touch-icon.png).
- `robots.txt`, `sitemap.xml` — puntano a https://holymountstudio.com/.
- `api/en.js` + `vercel.json` — versione inglese indicizzabile su **/en** (dic 2026): una funzione Vercel serve lo stesso `index.html` riscrivendo solo `lang`, title, description, canonical e Open Graph in inglese; il JS apre la pagina in EN se l'indirizzo è `/en` e il pulsante IT/EN aggiorna indirizzo e titolo. Se cambi title/description in `index.html`, aggiorna anche `api/en.js` e le due stringhe di `document.title` in `applyLang`. `hreflang` it/en/x-default nell'head e nella sitemap. `trailingSlash: false` serve ai percorsi relativi `img/...` su `/en`.
- `fonts/` — Alte Haas Grotesk 400/700 come file (dal 24/12/2026 non più base64 nell'HTML), con preload nell'head.
- `404.html` — pagina per gli indirizzi sbagliati, scritta dal generatore delle pagine dei servizi.
- `.vercelignore` — `CLAUDE.md` e `docs/` restano nel repo ma non vanno online.
- `CLAUDE.md` — questo file.
- `docs/BRIEF.md` — obiettivo, pubblico, tono, struttura, vincoli, concetto di movimento. Leggilo prima di cambiare contenuti o layout.
- `docs/DESIGN.md` — palette, tipografia, spaziature, componenti e sistema di movimento (durate, easing, ingresso, poco movimento). Ogni nuovo stile o animazione usa questi valori.

## Hosting e pubblicazione
- Repo: `francescocomendador/holymount-studio` (GitHub, account nuovo di Francesco), branch `main`.
- Vercel (account `francescocomendador`, piano Hobby, progetto `holymount-studio`, framework "Other", nessun build): ogni push su `main` va online da solo in ~15 s.
- Dominio **holymountstudio.com** comprato su **Spaceship**; DNS: A `@` → 216.198.79.1, CNAME `www` → 9e8c0564eadd15fd.vercel-dns-017.com. `www` fa redirect 308 verso il dominio senza www (che è quello canonico).
- Flusso consigliato: crea un branch, modifica, apri una PR e fai subito merge su `main`; controlla poi https://holymountstudio.com.
- Vecchio account/repo (`holymountstudio/holymount-studio` e relativo progetto Vercel): non più usati. Se ancora esistono, NON toccarli e non pubblicarci: il sito vero segue solo il repo nuovo.
- Non gestire mai password o token di Francesco: se serve un accesso, chiedigli di farlo lui.

## Form preventivo
- Invio principale: **Web3Forms** (`https://api.web3forms.com/submit`), due richieste in parallelo con due access key (una per destinatario): studio `holymountstudio141@gmail.com` e Francesco `francescocomendador@gmail.com`. Le chiavi sono nel JS (`W3F_KEYS`). Basta che una vada a buon fine. Tempo reale: ~2 s.
- Riserva silenziosa: FormSubmit (`sendFS`), lento (1–80 s), solo se Web3Forms fallisce su entrambe.
- Se tutto fallisce, la scheda risultato offre mail precompilata (mailto con cc) e WhatsApp (393485652052), più il testo da copiare.
- Il form deve SEMPRE funzionare e la richiesta deve arrivare a entrambi gli indirizzi. Non rimettere timeout brevi né retry aggressivi (creano mail doppie).
- Stati UI del risultato: `res.dataset.state` = sending / sent / manual. Logo che si "riempie" con anello continuo durante l'invio, spunta a invio riuscito.
- L'informativa privacy (dialog IT/EN nel JS) cita Web3Forms e FormSubmit: aggiornala se cambi servizio. Nella pagina non ci sono video incorporati di Vimeo o YouTube: sono file nostri in `video/`. `/#privacy` apre la home già sull'informativa (link nel footer delle pagine dei servizi).

## Cose delicate (non rompere)
- **Menu a sipario su telefono** (`@media (hover:none)`): il laptop ha il menu circolare `#menu`. Su iPhone/Safari le barre del browser si colorano in base a ciò che c'è sotto; per evitare bande al tornare in cima si sposta la pagina di 1 px all'apertura e si forza `html.cur-bg` giallo (#FCE614). Non ritoccare senza provarlo su un iPhone vero. Non ripristinare varianti "fade" (già provate e scartate).
- **Browser interni (Instagram, Facebook, TikTok)**: la loro barra in alto non si può togliere e si tinge con lo sfondo di `<html>`; con il nero diventa bianca. Solo lì (`html.inapp`, riconosciuto dallo user agent) lo sfondo prende il colore della sezione che sta passando; sulle sezioni nere resta quello della sezione prima. Safari e Chrome non passano da questo codice.
- **Scritta HOLYMOUNT nel footer**: shader WebGL liquido (`Liquid`). Su touch usa una maschera 2D del path SVG come texture; ha fallback CSS (`flowFallback`) se il dispositivo è lento (media >45 ms su 120 frame), perde il contesto o manca highp. Non verificato su Android reale.
- Immagini sempre in `img/` (non base64 nell'HTML). OG image e favicon già impostate.
- SEO: canonical, Open Graph, Twitter card, JSON-LD LocalBusiness e FAQPage, tutto con dominio holymountstudio.com.
- Tono di voce e contenuti: non riscrivere i testi senza che Francesco lo chieda. Fedeltà identica su mobile e desktop.

## Come testare
- Playwright/Chromium è in genere installato nella sessione cloud: emulazione iPhone/Pixel, controllo overflow orizzontale a 320–1920 px, errori console, menu, privacy, FAQ, galleria, validazione form, cambio lingua.
- Playwright NON riproduce Safari iOS (bande delle barre, WebGL touch): per quelle cose serve il Mac/iPhone di Francesco (computer collegato dall'app desktop) o un suo video.
- Per provare il form vero: da una pagina su holymountstudio.com si può chiamare Web3Forms con `fetch`; arrivano mail reali ai due indirizzi, avvisa Francesco di ignorarle/cancellarle.

## Pendenze note
- Verificare il menu dalla hero su iPhone Safari reale e la scritta WebGL su Android reale.
- Decidere se cancellare il vecchio repo/progetto sull'account `holymountstudio` (solo con sua conferma esplicita).
