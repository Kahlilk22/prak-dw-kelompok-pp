/* Penyimpanan data Findora (sementara, di browser lewat localStorage)
   - Findora.barangBaru()   : barang yang dilaporkan lewat lapor.html
   - Findora.klaim()        : klaim yang sudah diajukan, per id barang
   Catatan: karena belum ada server, data hanya ada di browser ini. */
window.Findora = (function () {
  var KEY_BARANG = 'findora_barang';
  var KEY_KLAIM = 'findora_klaim';
  var KEY_HAPUS = 'findora_hapus'; // id barang bawaan (b1..b6) yang sudah dihapus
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

    /* Hapus barang apa pun (bawaan maupun yang dilaporkan lewat form), beserta klaimnya */
    hapusBarang: function (id) {
      var daftar = baca(KEY_BARANG, []).filter(function (b) { return b.id !== id; });
      var k = baca(KEY_KLAIM, {});
      delete k[id];
      var ok = tulis(KEY_BARANG, daftar) && tulis(KEY_KLAIM, k);
      if (/^b\d+$/.test(id)) {
        var h = baca(KEY_HAPUS, []);
        if (h.indexOf(id) === -1) h.push(id);
        ok = tulis(KEY_HAPUS, h) && ok;
      }
      return ok;
    },

    dihapus: function () { return baca(KEY_HAPUS, []); },

    batalkanKlaim: function (id) {
      var k = baca(KEY_KLAIM, {});
      delete k[id];
      return tulis(KEY_KLAIM, k);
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
