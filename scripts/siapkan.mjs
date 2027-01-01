// Mengambil situs AlatEvo dan pustakanya agar ikut terpasang di aplikasi (offline)
import fs from 'fs';
const SITUS = 'https://alatevo.blogspot.com/?m=0';
const UA = { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130 Safari/537.36' } };
const ambil = async u => { const r = await fetch(u, UA); if (!r.ok) throw new Error(r.status + ' ' + u); return r; };
const POLA = /https:\/\/(?:cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com\/css)[^"'`\s)<>\\]*/g;
fs.mkdirSync('www/vendor', { recursive: true });
let html = fs.existsSync('site/index.html') ? fs.readFileSync('site/index.html', 'utf8') : await (await ambil(SITUS)).text();
let n = 0;
const gagal = [];
for (const url of [...new Set(html.match(POLA) || [])].sort((a, b) => b.length - a.length)) {
  const asli = url.replaceAll('&amp;', '&');
  const font = asli.includes('fonts.googleapis');
  const ext = font || /\.css(\?|$)/.test(asli) ? 'css' : /\.m?js(\?|$)/.test(asli) ? (asli.includes('.mjs') ? 'mjs' : 'js') : null;
  if (!ext) continue;
  try {
    const nama = `lib${++n}.${ext}`;
    let isi = Buffer.from(await (await ambil(asli)).arrayBuffer());
    if (ext === 'css') {
      let css = isi.toString();
      for (const [, ref] of [...css.matchAll(/url\(["']?(?!data:)([^"')]+)["']?\)/g)]) {
        const f = `f${++n}.${ref.split(/[?#]/)[0].split('.').pop().slice(0, 5)}`;
        fs.writeFileSync('www/vendor/' + f, Buffer.from(await (await ambil(new URL(ref, asli))).arrayBuffer()));
        css = css.replaceAll(ref, f);
      }
      isi = css;
    }
    fs.writeFileSync('www/vendor/' + nama, isi);
    html = html.replaceAll(url, './vendor/' + nama);
  } catch (e) { gagal.push(e.message); }
}
const versi = JSON.parse(fs.readFileSync('package.json')).version;
html = html.replace(/<script[^>]*googlesyndication[^>]*>\s*<\/script>/g, '')
  .replace(/\s(integrity|crossorigin)=(['"])[^'"]*\2/g, '')
  .replace(/<\/body>(?![\s\S]*<\/body>)/, () => '<script src="shell.js"></script></body>');
if (!html.includes('shell.js')) throw new Error('Tag </body> tidak ditemukan');
fs.writeFileSync('www/index.html', html);
fs.writeFileSync('www/shell.js', fs.readFileSync('app/shell.js', 'utf8').replace('__VERSI__', versi));
fs.copyFileSync('app/sharkart.png', 'www/sharkart.png');
console.log('Pustaka offline:', n, 'Gagal:', gagal);
