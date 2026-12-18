// İstatistik listesi: [anahtar, görünen ad, tür]  (tür: 'p' = yüzde, 'd' = 2 ondalık, boş = tam sayı)
const ISTATISTIKLER = [
  ['topla_oynama', 'Topla Oynama', 'p'],
  ['xg', 'Gol Beklentisi (xG)', 'd'],
  ['toplam_sut', 'Toplam Şut'],
  ['isabetli_sut', 'İsabetli Şut'],
  ['direkten_donen_sut', 'Direkten Dönen Şut'],
  ['kacan_net_pozisyon', 'Kaçan Net Pozisyon'],
  ['ceza_sahasinda_bulusma', 'Rakip Ceza Sahasında Topla Buluşma'],
  ['korner', 'Korner'],
  ['ofsayt', 'Ofsayt'],
  ['faul', 'Faul'],
  ['sari_kart', 'Sarı kart'],
  ['kirmizi_kart', 'Kırmızı Kart'],
  ['toplam_pas', 'Toplam Pas'],
  ['isabetli_pas', 'İsabetli Pas'],
  ['isabetli_pas_yuzde', 'İsabetli Pas (%)', 'p'],
  ['toplam_orta', 'Toplam Orta'],
  ['isabetli_orta', 'İsabetli Orta'],
  ['kazanilan_hava_topu', 'Kazanılan Hava Topu']
];

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tarihYaz = t => t ? new Date(t + 'T00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }) : 'Tarihsiz';

function deger(n, tur) {
  if (tur === 'p') return '%' + (Number.isInteger(n) ? n : n.toFixed(1));
  if (tur === 'd') return n.toFixed(2);
  return String(n);
}

function satir(ad, a, b, tur) {
  const toplam = a + b;
  const kazanan = a === b ? -1 : (a > b ? 0 : 1);
  const pay = toplam ? (a / toplam) * 100 : 0;
  const kalin = tur === 'p' && ad === 'Topla Oynama' ? ' kalin' : '';
  return `<div class="st"><div class="ust-s">
    <span class="v ${kazanan === 0 ? 'pb' : ''}">${deger(a, tur)}</span>
    <span class="l">${ad}</span>
    <span class="v e ${kazanan === 1 ? 'pr' : ''}">${deger(b, tur)}</span>
  </div><div class="b${kalin}${toplam ? '' : ' z'}"><i style="width:${pay}%"></i><u></u></div></div>`;
}

function arma(ad, logo) {
  return logo ? `<span class="arma"><img src="${esc(logo)}" alt=""></span>` : `<span class="arma">${esc(ad.trim().charAt(0).toUpperCase())}</span>`;
}

function liste() {
  const sirali = [...MACLAR].sort((x, y) => ((y.tarih || '') + (y.saat || '')).localeCompare((x.tarih || '') + (x.saat || '')));
  if (!sirali.length) return '<p class="bos">Henüz maç eklenmedi.</p>';
  let h = '', gun = null;
  sirali.forEach(m => {
    if (m.tarih !== gun) { gun = m.tarih; h += `<div class="gun">${tarihYaz(gun)}</div>`; }
    h += `<a class="mac" href="#${encodeURIComponent(m.id)}"><span class="d">MS</span><span class="t e">${esc(m.ev)}</span><b class="s">${m.skor[0]} - ${m.skor[1]}</b><span class="t">${esc(m.dep)}</span></a>`;
  });
  return h;
}

function detay(m, sekme) {
  let r = '';
  ISTATISTIKLER.forEach(([k, ad, tur]) => {
    const v = (m.istatistik || {})[k];
    if (!v || v.length < 2) return;
    r += satir(ad, Number(v[0]) || 0, Number(v[1]) || 0, tur);
  });
  return `<div class="ust"><small>${tarihYaz(m.tarih)}${m.saat ? ' · ' + esc(m.saat) : ''}</small>
    <div class="tak">
      <div class="k e">${arma(m.ev, m.evLogo)}<span>${esc(m.ev)}</span></div>
      <div><div class="skor">${m.skor[0]} - ${m.skor[1]}</div><span class="ms">Maç sonu</span></div>
      <div class="k d">${arma(m.dep, m.depLogo)}<span>${esc(m.dep)}</span></div>
    </div></div>
    <div class="iki s-${sekme}">${sekmeler(m, sekme)}<div class="p-ist"><div class="is">${r || '<p class="bos">Bu maça istatistik girilmemiş.</p>'}</div></div><div class="p-kad">${kadro(m)}</div></div>`;
}

function ciz() {
  const p = location.hash.slice(1).split('/').map(decodeURIComponent);
  const id = p[0] === 'mac' ? p[1] : p[0];
  const m = p[0] === 'oyuncu' ? null : MACLAR.find(x => x.id === id);
  const kadroda = !!m && p[0] === 'mac' && p[2] === 'kadro';
  const panel = kadroda && p[3];
  let html = liste(), baslik = 'Maçlar', geri = '#';
  if (p[0] === 'oyuncu') { html = profil(p[1]); baslik = 'Oyuncu profili'; geri = sonMac; }
  else if (m) {
    sonMac = '#mac/' + encodeURIComponent(m.id) + '/kadro';
    html = detay(m, kadroda ? 'kadro' : 'ist') + (panel ? sheet(m, p[3]) : '');
    baslik = 'Maç detayı';
    if (panel) geri = sonMac;
  }
  document.body.classList.toggle('detay', baslik !== 'Maçlar');
  $('#geri').href = geri;
  $('#baslik').textContent = baslik;
  $('#app').innerHTML = html;
  if (!panel) scrollTo(0, 0);
}

addEventListener('hashchange', ciz);
ciz();
