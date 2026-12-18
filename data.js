/*
  MAÇ VERİLERİ — siteyi güncellerken sadece bu dosyayı değiştirirsin.

  Yeni maç eklemek için aşağıdaki bir maç bloğunu kopyalayıp listeye yapıştır
  (bloklar arasında virgül olmalı). Her istatistik [ev sahibi, deplasman] şeklinde yazılır.
  Bir istatistiği bilmiyorsan o satırı sil, sitede görünmez.

  id      : Her maç için benzersiz, boşluksuz bir isim (örn. 'maç-2'). Maç linkinde kullanılır.
  tarih   : 'YYYY-AA-GG' biçiminde (örn. '2026-12-18')
  saat    : İstersen 'SS:DD' (örn. '20:00'), istemezsen sil
  skor    : [ev sahibi golü, deplasman golü]
  evLogo / depLogo : İstersen takım logosu adresi veya dosya adı. Yazmazsan takımın baş harfi görünür.
*/

/*
  OYUNCULAR — her oyuncuyu burada bir kez tanımla (id: boşluksuz, küçük harf, benzersiz).
  Oyuncu profili, aynı id'nin geçtiği tüm maçlardan otomatik oluşur.

  MEVKİ KODLARI (panelde ve profilde mevki adı olarak görünür; KL yazılan oyuncuda kaleci istatistikleri çıkar):
    KL Kaleci · STP Stoper · SLB Sol Bek · SGB Sağ Bek · DOS Defansif Orta Saha · OS Orta Saha
    OOS On Numara · SLK Sol Kanat · SGK Sağ Kanat · SF Santrfor

  KADRO — maç bloğundaki kadro: { ev: {...}, dep: {...} }
    dizilis : '4-3-3' gibi (kaleci hariç, toplam ilk 11 oyuncu sayısı − 1 olmalı)
    ilk11   : sırayla kaleci, sonra her sıra soldan sağa (takımın kendi bakışıyla)
    yedek   : oynayan ya da kenarda kalan yedekler
    Oyuncu : { o:'id', no:forma no, mevki:'SF' (istersen), reyting:7.4, gol:1, asist:1, sari:1, kirmizi:1, ist:{...} }
    ist     : [başarılı, toplam] yazılanlar: sut, pas, orta, uzun_pas, hava_topu. Diğerleri tek sayı:
              Hücum   : xg, kacan_net, aldigi_faul, ofsayt
              Pas     : topla_bulusma, pas_yuzde (yazmazsan pastan hesaplanır), kilit_pas, top_kaybi
              Savunma : uzaklastirma, top_kapma, yaptigi_faul, gole_hata, suta_hata
              Kaleci (mevki KL): kurtaris, pas, uzun_pas, hava_alma, gole_hata, suta_hata, top_kaybi
    Bilmediğin istatistiği yazma, görünmez.
*/
const OYUNCULAR = [
  { id: 'ahmet',  ad: 'Ahmet Yılmaz', mevki: 'KL' },
  { id: 'mehmet', ad: 'Mehmet Kaya',  mevki: 'SLB' },
  { id: 'can',    ad: 'Can Demir',    mevki: 'SGB' },
  { id: 'emre',   ad: 'Emre Şahin',   mevki: 'OS' },
  { id: 'burak',  ad: 'Burak Aydın',  mevki: 'SF' },
  { id: 'selim',  ad: 'Selim Çelik',  mevki: 'OS' },
  { id: 'kaan',   ad: 'Kaan Öztürk',  mevki: 'KL' },
  { id: 'ali',    ad: 'Ali Koç',      mevki: 'SLB' },
  { id: 'veli',   ad: 'Veli Arslan',  mevki: 'SGB' },
  { id: 'deniz',  ad: 'Deniz Polat',  mevki: 'DOS' },
  { id: 'cem',    ad: 'Cem Yıldız',   mevki: 'SF' }
];

const MACLAR = [
  {
    id: 'ornek-1',   // ← Bu örnek maçı sil, kendi maçlarını ekle
    tarih: '2026-12-18',
    saat: '20:00',
    ev: 'Ev Sahibi',
    dep: 'Deplasman',
    skor: [0, 2],
    istatistik: {
      topla_oynama:           [25, 75],
      xg:                     [0.04, 2.06],
      toplam_sut:             [2, 30],
      isabetli_sut:           [0, 11],
      direkten_donen_sut:     [0, 0],
      kacan_net_pozisyon:     [0, 3],
      ceza_sahasinda_bulusma: [4, 41],
      korner:                 [1, 2],
      ofsayt:                 [3, 1],
      faul:                   [5, 12],
      sari_kart:              [1, 2],
      kirmizi_kart:           [0, 0],
      toplam_pas:             [210, 640],
      isabetli_pas:           [150, 560],
      isabetli_pas_yuzde:     [71, 88],
      toplam_orta:            [9, 22],
      isabetli_orta:          [2, 7],
      kazanilan_hava_topu:    [18, 11]
    },
    kadro: {
      ev: {
        dizilis: '2-1-1',
        ilk11: [
          { o: 'ahmet',  no: 1, reyting: 5.9, ist: { kurtaris: 7, pas: [8, 14], uzun_pas: [3, 9], hava_alma: 2, suta_hata: 1, top_kaybi: 4 } },
          { o: 'mehmet', no: 4, reyting: 6.2, ist: { uzaklastirma: 6, top_kapma: 3, hava_topu: [3, 6], yaptigi_faul: 2 } },
          { o: 'can',    no: 5, reyting: 5.8, sari: 1, ist: { uzaklastirma: 2, top_kapma: 1, hava_topu: [1, 4], yaptigi_faul: 3, suta_hata: 1 } },
          { o: 'emre',   no: 8, reyting: 6.4, ist: { topla_bulusma: 30, pas: [18, 25], orta: [1, 4], kilit_pas: 1, top_kaybi: 8 } },
          { o: 'burak',  no: 9, reyting: 6.0, ist: { sut: [1, 3], xg: 0.04, kacan_net: 0, aldigi_faul: 2, ofsayt: 3 } }
        ],
        yedek: [{ o: 'selim', no: 14, reyting: 6.1, ist: { topla_bulusma: 12, pas: [9, 11], kilit_pas: 1, top_kaybi: 2 } }]
      },
      dep: {
        dizilis: '2-1-1',
        ilk11: [
          { o: 'kaan',  no: 1, reyting: 7.0, ist: { kurtaris: 1, pas: [12, 16], uzun_pas: [4, 6], hava_alma: 3, top_kaybi: 2 } },
          { o: 'ali',   no: 3, reyting: 7.1, ist: { uzaklastirma: 4, top_kapma: 4, hava_topu: [5, 7], yaptigi_faul: 1 } },
          { o: 'veli',  no: 2, reyting: 6.8, ist: { uzaklastirma: 2, top_kapma: 2, hava_topu: [2, 3], yaptigi_faul: 4 } },
          { o: 'deniz', no: 6, reyting: 7.8, asist: 1, ist: { topla_bulusma: 48, pas: [42, 50], orta: [3, 6], kilit_pas: 4, top_kaybi: 3, top_kapma: 5 } },
          { o: 'cem',   no: 10, reyting: 8.6, gol: 2, ist: { sut: [5, 9], xg: 1.1, kacan_net: 2, aldigi_faul: 3, ofsayt: 1 } }
        ],
        yedek: []
      }
    }
  }
];
