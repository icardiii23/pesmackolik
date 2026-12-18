// Kadro, reyting, oyuncu istatistikleri ve oyuncu profili
let sonMac = '#';

// Mevki kodu: [görünen ad, istatistik grubu]  (huc = hücum, pas = pas, sav = savunma)
const MEVKI = {
  KL: ['Kaleci', 'sav'], STP: ['Stoper', 'sav'], SLB: ['Sol Bek', 'sav'], SGB: ['Sağ Bek', 'sav'],
  DOS: ['Defansif Orta Saha', 'pas'], OS: ['Orta Saha', 'pas'],
  OOS: ['On Numara', 'huc'], SLK: ['Sol Kanat', 'huc'], SGK: ['Sağ Kanat', 'huc'], SF: ['Santrfor', 'huc']
};
// [anahtar, ad, tür]  tür: 'c' = [başarılı, toplam], 'p' = yüzde, 'd' = 2 ondalık, boş = sayı
const GRUPLAR = {
  huc: ['Hücum', [['sut', 'Şut (İs/T)', 'c'], ['xg', 'Gol Beklentisi (xG)', 'd'], ['kacan_net', 'Kaçan Net Pozisyon'], ['aldigi_faul', 'Aldığı Faul'], ['ofsayt', 'Ofsayt']]],
  pas: ['Pas', [['topla_bulusma', 'Topla Buluşma'], ['pas', 'Pas (İs/T)', 'c'], ['pas_yuzde', 'Pas İsabeti (%)', 'p'], ['orta', 'Orta (İs/T)', 'c'], ['kilit_pas', 'Kilit Pas'], ['top_kaybi', 'Top Kaybı']]],
  sav: ['Savunma', [['uzaklastirma', 'Uzaklaştırma'], ['top_kapma', 'Top Kapma'], ['hava_topu', 'Hava Topu (Baş/T)', 'c'], ['yaptigi_faul', 'Yaptığı Faul'], ['gole_hata', 'Gole Neden Olan Hata'], ['suta_hata', 'Şuta Neden Olan Hata']]],
  kal: ['Kaleci', [['kurtaris', 'Toplam Kurtarış'], ['pas', 'Pas (İs/T)', 'c'], ['uzun_pas', 'Uzun Pas (İs/T)', 'c'], ['hava_alma', 'Hava Topu Alma'], ['gole_hata', 'Gole Neden Olan Hata'], ['suta_hata', 'Şuta Neden Olan Hata'], ['top_kaybi', 'Top Kaybı']]]
};
const oyuncu = id => (typeof OYUNCULAR !== 'undefined' ? OYUNCULAR : []).find(o => o.id === id) || { id, ad: id };
const kisaAd = ad => String(ad).trim().split(' ').slice(-1)[0];
const kisaTarih = t => t ? new Date(t + 'T00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }) : '';
const ilk = v => Array.isArray(v) ? v[0] : v;
const deg = (v, t) => t === 'c' ? `${v[0]}/${v[1]}` : t === 'p' ? '%' + v : t === 'd' ? Number(v).toFixed(2) : v;
const rc = r => r >= 8 ? 'rb' : r >= 7 ? 'rg' : r >= 6 ? 'ro' : 'rr';
const rt = (r, mo) => r == null ? '' : `<i class="rt ${rc(r)}${mo ? ' mo' : ''}">${r.toFixed(1)}</i>`;
const ikon = p => [p.gol ? '⚽' + (p.gol > 1 ? p.gol : '') : '', p.asist ? '🅰️' + (p.asist > 1 ? p.asist : '') : '', p.sari ? '🟨' : '', p.kirmizi ? '🟥' : ''].join('');
const link = (m, pid) => `#mac/${encodeURIComponent(m.id)}/kadro/${encodeURIComponent(pid)}`;

function girisler(m) {
  const l = [];
  ['ev', 'dep'].forEach(t => {
    const k = (m.kadro || {})[t]; if (!k) return;
    (k.ilk11 || []).forEach(p => l.push({ ...p, t, ilk: 1 }));
    (k.yedek || []).forEach(p => l.push({ ...p, t }));
  });
  return l;
}

function ist(p, k) {
  const s = p.ist || {};
  if (k === 'pas_yuzde' && s[k] == null && s.pas && s.pas[1]) return Math.round(s.pas[0] / s.pas[1] * 100);
  return s[k];
}

function enIyi(m) {
  const l = girisler(m).filter(p => p.reyting != null);
  return l.length ? l.reduce((a, b) => b.reyting > a.reyting ? b : a).o : null;
}

const sekmeler = (m, s) => `<div class="tabs"><a class="${s === 'kadro' ? '' : 'on'}" href="#mac/${encodeURIComponent(m.id)}">İstatistik</a><a class="${s === 'kadro' ? 'on' : ''}" href="#mac/${encodeURIComponent(m.id)}/kadro">Kadro</a></div>`;

function nokta(m, p, x, y, t, eb) {
  const o = oyuncu(p.o);
  return `<a class="oy ${t}" style="left:${x}%;top:${y}%" href="${link(m, p.o)}"><span class="no">${p.no ?? o.no ?? ''}</span>${rt(p.reyting, p.o === eb)}<b class="ik">${ikon(p)}</b><em>${esc(kisaAd(o.ad))}</em></a>`;
}

function saha(m) {
  const eb = enIyi(m); let h = '';
  ['ev', 'dep'].forEach(t => {
    const k = (m.kadro || {})[t]; if (!k || !k.ilk11) return;
    let d = [1, ...String(k.dizilis || '').split('-').map(Number)];
    if (d.some(isNaN) || d.reduce((a, b) => a + b, 0) !== k.ilk11.length) d = [1, k.ilk11.length - 1];
    let i = 0;
    d.forEach((n, ri) => {
      const y0 = 7 + ri * (38 / Math.max(d.length - 1, 1));
      for (let j = 0; j < n; j++) {
        const p = k.ilk11[i++]; if (!p) continue;
        let x = (j + 1) / (n + 1) * 100, y = y0;
        if (t === 'dep') { x = 100 - x; y = 100 - y; }
        h += nokta(m, p, x, y, t, eb);
      }
    });
  });
  return `<div class="saha">${h}</div>`;
}

function yedekler(m) {
  const eb = enIyi(m);
  return ['ev', 'dep'].map(t => {
    const y = ((m.kadro || {})[t] || {}).yedek || [];
    return `<h4 class="bas">${esc(m[t])} · Yedekler</h4>` + (y.map(p => {
      const o = oyuncu(p.o), mv = MEVKI[p.mevki || o.mevki];
      return `<a class="mac" href="${link(m, p.o)}"><span class="d">${p.no ?? o.no ?? ''}</span><span class="t">${esc(o.ad)} <small class="mu">${mv ? mv[0] : ''}</small></span><span class="ik">${ikon(p)}</span>${rt(p.reyting, p.o === eb)}</a>`;
    }).join('') || '<p class="bos" style="padding:14px">Yedek yok</p>');
  }).join('');
}

function kadro(m) {
  if (!m.kadro) return '<p class="bos">Bu maça kadro girilmemiş.</p>';
  return saha(m) + yedekler(m);
}

// Oyuncuya dokununca açılan, o maçtaki istatistik paneli
function sheet(m, pid) {
  const p = girisler(m).find(x => x.o === pid); if (!p) return '';
  const o = oyuncu(pid), mv = MEVKI[p.mevki || o.mevki];
  const sira = (p.mevki || o.mevki) === 'KL' ? ['kal'] : ['huc', 'pas', 'sav'];
  let h = '';
  sira.forEach(g => {
    let r = '';
    GRUPLAR[g][1].forEach(([k, ad, tur]) => {
      const v = ist(p, k); if (v == null) return;
      r += `<div class="sr"><span>${ad}</span><span>${deg(v, tur)}</span></div>`;
    });
    if (r) h += `<h5>${GRUPLAR[g][0]} İstatistikleri</h5>${r}`;
  });
  return `<a class="ort" href="#mac/${encodeURIComponent(m.id)}/kadro"></a><div class="sheet">
    <div class="sb"><span class="arma" style="border-color:var(--${p.t === 'ev' ? 'bl' : 'rd'})">${p.no ?? o.no ?? ''}</span>
    <div style="flex:1"><b>${esc(o.ad)}</b><br><small class="mu">${mv ? mv[0] : ''} · ${esc(m[p.t])}</small></div>${rt(p.reyting, pid === enIyi(m))}</div>
    ${pid === enIyi(m) ? '<p class="mo-t">⭐ Maçın oyuncusu</p>' : ''}${ikon(p) ? `<p class="mu" style="margin:6px 0">${ikon(p)}</p>` : ''}
    ${h || '<p class="mu">Bu oyuncu için istatistik girilmemiş.</p>'}
    <a class="btn" href="#oyuncu/${encodeURIComponent(pid)}">Oyuncu profili</a></div>`;
}

function profil(pid) {
  const o = oyuncu(pid);
  const ms = MACLAR.filter(m => girisler(m).some(p => p.o === pid)).sort((x, y) => ((y.tarih || '') + (y.saat || '')).localeCompare((x.tarih || '') + (x.saat || '')));
  if (!ms.length) return '<p class="bos">Bu oyuncu henüz hiçbir maçta yok.</p>';
  const T = { gol: 0, asist: 0, sari: 0, kirmizi: 0, rt: 0, n: 0 };
  const rows = ms.map(m => {
    const p = girisler(m).find(x => x.o === pid);
    T.gol += p.gol || 0; T.asist += p.asist || 0; T.sari += p.sari || 0; T.kirmizi += p.kirmizi ? 1 : 0;
    if (p.reyting != null) { T.rt += p.reyting; T.n++; }
    return `<a class="mac" href="${link(m, pid)}"><span class="d">${kisaTarih(m.tarih)}</span><span class="t e">${esc(m.ev)}</span><b class="s">${m.skor[0]} - ${m.skor[1]}</b><span class="t">${esc(m.dep)}</span><span class="ik">${ikon(p)}</span>${rt(p.reyting)}</a>`;
  }).join('');
  const son = girisler(ms[0]).find(x => x.o === pid), mv = MEVKI[son.mevki || o.mevki];
  const kutu = (s, a) => `<div><b>${s}</b><span>${a}</span></div>`;
  return `<div class="ust"><span class="arma" style="margin:0 auto;border-color:var(--bl)">${son.no ?? o.no ?? ''}</span>
    <div class="skor" style="font-size:22px;margin-top:8px">${esc(o.ad)}</div><small>${mv ? mv[0] : ''}</small></div>
    <div class="ozet">${kutu(ms.length, 'Maç')}${kutu(T.gol, 'Gol')}${kutu(T.asist, 'Asist')}${kutu(T.n ? (T.rt / T.n).toFixed(1) : '-', 'Ort. Reyting')}${kutu(T.sari, 'Sarı Kart')}${kutu(T.kirmizi, 'Kırmızı Kart')}</div>
    <div class="gun">Önceki maçlar</div>${rows}`;
}
