/* Pencarian barang temuan (landing page)
   - Memfilter kartu "Barang temuan terbaru" dan penanda di peta.
   - Setiap kata kunci harus cocok dengan nama, kategori, atau lokasi barang,
     jadi "dompet" hanya menampilkan dompet, dan "dompet hitam" lebih spesifik lagi. */
(function () {
  var form = document.getElementById('form-cari');
  var input = document.getElementById('input-cari');
  if (!form || !input) return;

  var kartu = Array.prototype.slice.call(document.querySelectorAll('#barang .item-card'));
  var kosong = document.getElementById('cari-kosong');
  var info = document.getElementById('cari-info');

  // Kata lain yang sering dipakai untuk barang yang sama
  var SINONIM = {
    hp: 'ponsel', handphone: 'ponsel', telepon: 'ponsel', smartphone: 'ponsel',
    kartu: 'kartu', emoney: 'e-money', 'e-money': 'emoney', ransel: 'tas',
    tumbler: 'botol', 'kunci': 'kunci'
  };

  function normal(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function teksKartu(el) {
    var nama = (el.querySelector('h3') || {}).textContent;
    var kat = (el.querySelector('.badge-tag') || {}).textContent;
    var meta = (el.querySelector('.meta') || {}).textContent;
    var alt = (el.querySelector('img') || {}).alt;
    return normal([nama, kat, meta, alt].join(' '));
  }

  function cocokTeks(haystack, kata) {
    var token = normal(kata).split(' ').filter(Boolean);
    return token.every(function (t) {
      return haystack.indexOf(t) !== -1 || (SINONIM[t] && haystack.indexOf(SINONIM[t]) !== -1);
    });
  }

  var teks = kartu.map(teksKartu);

  function cari() {
    var kata = input.value;
    var aktif = normal(kata) !== '';
    var jumlah = 0;

    kartu.forEach(function (el, i) {
      var ok = !aktif || cocokTeks(teks[i], kata);
      var kolom = el.closest('[class*="col-"]') || el;
      kolom.hidden = !ok;
      if (ok) jumlah++;
    });

    kosong.hidden = jumlah !== 0;
    info.hidden = !aktif || jumlah === 0;
    if (aktif && jumlah) info.textContent = jumlah + ' barang cocok dengan "' + kata.trim() + '".';

    if (window.findoraPeta) {
      window.findoraPeta.filter(function (b) {
        return !aktif || cocokTeks(normal([b.nama, b.kat, b.lokasi].join(' ')), kata);
      });
    }
  }

  input.addEventListener('input', cari);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    cari();
    document.getElementById('barang').scrollIntoView({ behavior: 'smooth' });
  });
})();
