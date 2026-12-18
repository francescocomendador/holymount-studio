// Versione inglese indicizzabile (holymountstudio.com/en).
// Serve lo stesso index.html con lingua, title, description, canonical e Open Graph in inglese;
// i testi della pagina passano in inglese dal JS (oggetto i18n), come con il pulsante EN.
const fs = require("fs");
const path = require("path");

const T = "Recording studio in Rome (Montesacro) | Holymount Studio";
const D = "Recording studio in Rome, Montesacro area (Conca d'Oro metro): recording, online mixing and mastering, music production, studio hire and music videos.";
const URL_EN = "https://holymountstudio.com/en";

let html = null;
function build() {
  let s = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
  const rep = (re, v) => { s = s.replace(re, v); };
  rep(/<html lang="it"/, '<html lang="en"');
  rep(/<title>[^<]*<\/title>/, `<title>${T}</title>`);
  rep(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${D}"`);
  rep(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${T}"`);
  rep(/<meta property="og:locale" content="it_IT">/, '<meta property="og:locale" content="en_GB">');
  rep(/<meta property="og:locale:alternate" content="en_GB">/, '<meta property="og:locale:alternate" content="it_IT">');
  rep(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${URL_EN}">`);
  rep(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${URL_EN}">`);
  rep(/(<meta property="og:image:alt" content=")[^"]*"/, '$1Holymount Studio, recording studio in Rome"');
  return s;
}

module.exports = (req, res) => {
  try {
    html = html || build();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800");
    res.end(html);
  } catch (e) {
    res.statusCode = 302;
    res.setHeader("Location", "/");
    res.end();
  }
};
