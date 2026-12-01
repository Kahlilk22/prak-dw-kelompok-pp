/* Landing page: tampilkan barang yang dilaporkan pengguna dan tandai barang yang sedang diklaim */
(function () {
  var grid = document.getElementById('daftar-barang');
  if (!grid || !window.Findora) return;

  function buat(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  function kartuBaru(b, nomor) {
    var kol = buat('div', 'col-sm-6 col-lg-4');
    kol.setAttribute('data-id', b.id);

    var kartu = buat('div', 'card item-card h-100');
    var thumb = buat('div', 'item-thumb tone-' + ((nomor % 6) + 1));
    if (b.foto) {
      var img = document.createElement('img');
      img.src = b.foto;
      img.alt = b.nama;
      thumb.appendChild(img);
    } else {
      thumb.appendChild(buat('span', 'item-thumb-kosong', b.kat || 'Barang'));
    }

    var body = buat('div', 'card-body');
    body.appendChild(buat('span', 'badge badge-tag', b.kat));
    body.appendChild(buat('h3', '', b.nama));

    var meta = buat('p', 'meta');
    meta.appendChild(document.createTextNode('Dilaporkan di ' + b.lokasi));
    meta.appendChild(document.createElement('br'));
    meta.appendChild(document.createTextNode(Findora.tanggal(b.tgl)));
    body.appendChild(meta);

    var aksi = buat('a', 'btn btn-petrol btn-sm w-100', 'Ajukan klaim');
    aksi.href = 'klaim.html?id=' + encodeURIComponent(b.id);
    body.appendChild(aksi);

    kartu.appendChild(thumb);
    kartu.appendChild(body);
    kol.appendChild(kartu);
    return kol;
  }

  // buang kartu bawaan yang dihapus
  var terhapus = Findora.dihapus();
  Array.prototype.forEach.call(grid.querySelectorAll('[data-id]'), function (kol) {
    if (terhapus.indexOf(kol.getAttribute('data-id')) !== -1) kol.parentNode.removeChild(kol);
  });

  // 1. Barang baru, tampil panling depan
  var frag = document.createDocumentFragment();
  Findora.barangBaru().forEach(function (b, i) { frag.appendChild(kartuBaru(b, i)); });
  grid.insertBefore(frag, grid.firstChild);

  // 2. barang yang di klam tidak bisa di ajukan klaim lagi
  Array.prototype.forEach.call(grid.querySelectorAll('[data-id]'), function (kol) {
    if (!Findora.sudahDiklaim(kol.getAttribute('data-id'))) return;

    var kartu = kol.querySelector('.item-card');
    var thumb = kol.querySelector('.item-thumb');
    var tombol = kol.querySelector('a.btn');
    kartu.classList.add('is-diklaim');

    if (thumb) thumb.appendChild(buat('span', 'badge badge-status status-overlay', Findora.STATUS_KLAIM));

    if (tombol) {
      var nonaktif = buat('button', 'btn btn-outline-secondary btn-sm w-100', 'Menunggu verifikasi');
      nonaktif.type = 'button';
      nonaktif.disabled = true;
      tombol.parentNode.replaceChild(nonaktif, tombol);

      var batal = buat('button', 'btn btn-link btn-sm w-100 mt-1', 'Batalkan klaim');
      batal.type = 'button';
      batal.addEventListener('click', function () {
        if (confirm('Batalkan klaim untuk barang ini?')) {
          Findora.batalkanKlaim(kol.getAttribute('data-id'));
          window.location.reload();
        }
      });
      nonaktif.parentNode.appendChild(batal);
    }
  });

  // 3. Tombol hapus setiap kartu
  Array.prototype.forEach.call(grid.querySelectorAll('[data-id]'), function (kol) {
    var id = kol.getAttribute('data-id');
    var judul = kol.querySelector('h3');
    var nama = judul ? judul.textContent : 'barang ini';
    var hapus = buat('button', 'btn btn-link btn-sm text-danger w-100 mt-1', 'Hapus barang');
    hapus.type = 'button';
    hapus.addEventListener('click', function () {
      if (confirm('Hapus "' + nama + '" dari daftar?')) {
        Findora.hapusBarang(id);
        window.location.reload();
      }
    });
    kol.querySelector('.card-body').appendChild(hapus);
  });

  // 4. Statistik di bagian atas ikut data
  function setStat(nama, nilai) {
    var el = document.querySelector('[data-stat="' + nama + '"]');
    if (el) el.textContent = nilai;
  }
  function dasar(nama) {
    var el = document.querySelector('[data-stat="' + nama + '"]');
    return el ? parseInt(el.getAttribute('data-dasar'), 10) || 0 : 0;
  }
  setStat('dicari', Math.max(0, dasar('dicari') - terhapus.length + Findora.barangBaru().length)); // tiap laporan baru = 1 barang sedang dicari
  setStat('serah', window.JUMLAH_TITIK_SERAH || dasar('serah'));
})();
