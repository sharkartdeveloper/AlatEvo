(() => {
  const VERSI = '__VERSI__';
  const el = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html; document.body.appendChild(d); return d; };
  const layar = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;';

  // Splash: masuk 0,9 dtk, tampil, keluar 0,9 dtk (total 5 dtk)
  const s = el(layar + 'z-index:2147483647;background:#081a45', '<img src="sharkart.png" alt="SharkArt.evo" style="width:min(52vw,240px);opacity:0;transition:opacity .9s">');
  const g = s.firstChild;
  setTimeout(() => g.style.opacity = 1, 60);
  setTimeout(() => { s.style.transition = 'opacity .9s'; s.style.opacity = 0; }, 4100);
  setTimeout(() => { s.remove(); cekUpdate(); }, 5000);

  function tanya(judul, pesan, ya, aksi) {
    if (document.getElementById('ae-dialog')) return;
    const d = el(layar + 'z-index:2147483646;background:#0009;padding:24px',
      '<div style="background:#fff;color:#0b1b3f;border-radius:16px;padding:20px;max-width:320px;width:100%"><b></b><p></p><div style="display:flex;gap:8px;justify-content:flex-end"><button>Batal</button><button></button></div></div>');
    d.id = 'ae-dialog';
    const [batal, ok] = d.querySelectorAll('button');
    d.querySelector('b').textContent = judul;
    d.querySelector('p').textContent = pesan;
    ok.textContent = ya;
    for (const b of [batal, ok]) b.style.cssText = 'padding:10px 18px;border:0;border-radius:10px;background:#e6ebf5;color:#0b1b3f';
    ok.style.background = '#ffa319';
    batal.onclick = () => d.remove();
    ok.onclick = () => { d.remove(); aksi(); };
  }

  const cap = window.Capacitor;
  const App = cap?.Plugins?.App;
  if (App && cap.getPlatform() === 'android') App.addListener('backButton', ({ canGoBack }) => {
    const d = document.getElementById('ae-dialog');
    if (d) d.remove();
    else if (canGoBack) history.back();
    else tanya('Keluar dari AlatEvo?', 'Aplikasi akan ditutup.', 'Keluar', () => App.exitApp());
  });

  const angka = v => v.replace(/^v/, '').split('.').reduce((a, n) => a * 1000 + (parseInt(n) || 0), 0);
  async function cekUpdate() {
    try {
      const r = await (await fetch('https://api.github.com/repos/sharkartdeveloper/AlatEvo/releases/latest')).json();
      if (!r.tag_name || angka(r.tag_name) <= angka(VERSI)) return;
      const ua = navigator.userAgent;
      const cari = /Android/.test(ua) ? '.apk' : /iPhone|iPad/.test(ua) ? '.ipa' : /Windows/.test(ua) ? '.exe' : /Mac/.test(ua) ? '.dmg' : '';
      const file = cari && r.assets.find(a => a.name.endsWith(cari));
      tanya('Update tersedia', `Versi ${r.tag_name.replace(/^v/, '')} sudah rilis (Anda: ${VERSI}).`, 'Unduh',
        () => window.open(file ? file.browser_download_url : r.html_url, '_blank'));
    } catch { /* offline: lewati */ }
  }
})();
