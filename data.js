/* Penyimpanan data Findora (sementara, di browser lewat localStorage)
   - Findora.barangBaru()   : barang yang dilaporkan lewat lapor.html
   - Findora.klaim()        : klaim yang sudah diajukan, per id barang
   Catatan: karena belum ada server, data hanya ada di browser ini. */
window.Findora = (function () {
  var KEY_BARANG = 'findora_barang';
  var KEY_KLAIM = 'findora_klaim';
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli',
               'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function baca(key, awal) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v == null ? awal : v;
    } catch (e) { return awal; }
  }
  function tulis(key, nilai) {
    try { localStorage.setItem(key, JSON.stringify(nilai)); return true; }
    catch (e) { return false; }
  }

  return {
    barangBaru: function () { return baca(KEY_BARANG, []); },

    tambahBarang: function (b) {
      var daftar = baca(KEY_BARANG, []);
      daftar.unshift(b); // terbaru di depan
      return tulis(KEY_BARANG, daftar);
    },

    klaim: function () { return baca(KEY_KLAIM, {}); },

    sudahDiklaim: function (id) { return !!baca(KEY_KLAIM, {})[id]; },

    ajukanKlaim: function (id, data) {
      var k = baca(KEY_KLAIM, {});
      k[id] = { status: 'diverifikasi', pengklaim: data.pengklaim || '', waktu: Date.now() };
      return tulis(KEY_KLAIM, k);
    },

    /* '2026-11-30' -> '30 November 2026' */
    tanggal: function (iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
      return m ? (parseInt(m[3], 10) + ' ' + BULAN[parseInt(m[2], 10) - 1] + ' ' + m[1]) : (iso || '');
    },

    STATUS_KLAIM: 'Klaim sedang diverifikasi'
  };
})();
