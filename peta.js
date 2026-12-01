/* Peta Findora (Leaflet + OpenStreetMap)
   Koordinat titik di dalam kampus adalah perkiraan, silakan sesuaikan. */
(function () {
  var PUSAT = [-6.3388, 106.8336]; // Universitas Pancasila, Srengseng Sawah

  var BARANG = [
    { nama: 'Dompet kulit hitam',            lokasi: 'Perpustakaan Farmasi', tgl: '20 Oktober 2026', kat: 'Dompet',     pos: [-6.3379, 106.8328] },
    { nama: 'Kunci motor gantungan biru',    lokasi: 'Parkiran Fakultas Ekonomi dan Bisnis', tgl: '19 Oktober 2026', kat: 'Kunci', pos: [-6.3404, 106.8324] },
    { nama: 'Ponsel casing transparan',      lokasi: 'Kantin Teknik',        tgl: '18 Oktober 2026', kat: 'Elektronik', pos: [-6.3393, 106.8334] },
    { nama: 'Tas ransel putih',              lokasi: 'Ruang Kelas 307',      tgl: '17 Oktober 2026', kat: 'Tas',        pos: [-6.3387, 106.8324] },
    { nama: 'Kartu e-money',                 lokasi: 'Halte Kampus',         tgl: '16 Oktober 2026', kat: 'Kartu',      pos: [-6.3401, 106.8330] },
    { nama: 'Botol minum stainless hijau',   lokasi: 'Lapangan Hukum',       tgl: '15 Oktober 2026', kat: 'Lainnya',    pos: [-6.3375, 106.8337] }
  ];

  // Beri id tetap pada barang bawaan (b1..b6), lalu tambahkan barang yang dilaporkan lewat form
  BARANG.forEach(function (b, i) { b.id = 'b' + (i + 1); });
  if (window.Findora) {
    var terhapus = Findora.dihapus();
    for (var i = BARANG.length - 1; i >= 0; i--) {
      if (terhapus.indexOf(BARANG[i].id) !== -1) BARANG.splice(i, 1);
    }
  }
  if (window.Findora) {
    Findora.barangBaru().slice().reverse().forEach(function (b) {
      if (!b.pos) return; // tanpa titik peta -> tidak ada penanda
      BARANG.push({ id: b.id, nama: b.nama, lokasi: b.lokasi, tgl: Findora.tanggal(b.tgl), kat: b.kat, pos: b.pos });
    });
  }

  var TITIK_SERAH = [
    { nama: 'Pos Satpam Gerbang Utama', jam: 'Setiap hari, 07.00 - 21.00', pos: [-6.3404, 106.8333] },
    { nama: 'Resepsionis Perpustakaan', jam: 'Senin - Jumat, 08.00 - 16.00', pos: [-6.3382, 106.8332] },
    { nama: 'Sekretariat Fakultas Teknik', jam: 'Senin - Jumat, 08.00 - 16.00', pos: [-6.3390, 106.8329] }
  ];

  window.JUMLAH_TITIK_SERAH = TITIK_SERAH.length;

  function ikon(kelas, teks) {
    return L.divIcon({
      className: '',
      html: '<span class="pin ' + kelas + '"><b>' + teks + '</b></span>',
      iconSize: [34, 42],
      iconAnchor: [17, 40],
      popupAnchor: [0, -36]
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function buatPeta(el, zoom) {
    var peta = L.map(el, { scrollWheelZoom: false }).setView(PUSAT, zoom || 17);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(peta);
    peta.on('focus', function () { peta.scrollWheelZoom.enable(); });
    peta.on('blur', function () { peta.scrollWheelZoom.disable(); });
    return peta;
  }

  /* ---------- Landing page: peta barang temuan ---------- */
  var elPeta = document.getElementById('peta-temuan');
  if (elPeta) {
    var peta = buatPeta(elPeta, 17);
    var markers = [];
    var daftar = document.getElementById('daftar-peta');
    var itemBarang = [];
    var itemSerah = [];

    BARANG.forEach(function (b, i) {
      var m = L.marker(b.pos, { icon: ikon('pin-barang', i + 1), title: b.nama }).addTo(peta);
      var diklaim = window.Findora && Findora.sudahDiklaim(b.id);
      var aksi = diklaim
        ? '<span class="badge badge-status mt-2">' + esc(Findora.STATUS_KLAIM) + '</span>'
        : '<a class="btn btn-petrol btn-sm mt-2" href="klaim.html?id=' + encodeURIComponent(b.id) + '">Ajukan klaim</a>';
      m.bindPopup(
        '<strong>' + esc(b.nama) + '</strong><br>' +
        '<span class="text-muted">' + esc(b.lokasi) + ' &middot; ' + esc(b.tgl) + '</span><br>' + aksi
      );
      m.kat = b.kat;
      markers.push(m);

      var li = document.createElement('button');
      li.type = 'button';
      li.className = 'peta-item';
      li.innerHTML = '<span class="peta-no">' + (i + 1) + '</span><span><strong>' + esc(b.nama) +
        '</strong><small>' + esc(b.lokasi) + '</small></span>';
      li.addEventListener('click', function () {
        peta.flyTo(b.pos, 18, { duration: 0.6 });
        m.openPopup();
      });
      daftar.appendChild(li);
      itemBarang.push({ data: b, marker: m, li: li });
    });

    TITIK_SERAH.forEach(function (t) {
      var m = L.marker(t.pos, { icon: ikon('pin-serah', '&#9733;'), title: t.nama }).addTo(peta);
      m.bindPopup('<strong>' + esc(t.nama) + '</strong><br>Titik serah terima<br><span class="text-muted">' + esc(t.jam) + '</span>');
      markers.push(m);

      var li = document.createElement('button');
      li.type = 'button';
      li.className = 'peta-item peta-item--serah';
      li.innerHTML = '<span class="peta-no">&#9733;</span><span><strong>' + esc(t.nama) +
        '</strong><small>Titik serah &middot; ' + esc(t.jam) + '</small></span>';
      li.addEventListener('click', function () {
        peta.flyTo(t.pos, 18, { duration: 0.6 });
        m.openPopup();
      });
      daftar.appendChild(li);
      itemSerah.push({ marker: m, li: li });
    });

    peta.fitBounds(L.featureGroup(markers).getBounds().pad(0.2));

    /* Dipakai cari.js: tampilkan hanya barang yang lolos fungsi cocok(data) */
    window.findoraPeta = {
      data: BARANG,
      filter: function (cocok) {
        var tampil = itemSerah.map(function (s) { return s.marker; });
        itemBarang.forEach(function (it) {
          var ok = cocok(it.data);
          it.li.hidden = !ok;
          if (ok) { it.marker.addTo(peta); tampil.push(it.marker); }
          else { peta.removeLayer(it.marker); }
        });
        peta.fitBounds(L.featureGroup(tampil).getBounds().pad(0.2));
      }
    };

    var btnLokasi = document.getElementById('btn-lokasi-saya');
    if (btnLokasi && navigator.geolocation) {
      btnLokasi.addEventListener('click', function () {
        navigator.geolocation.getCurrentPosition(function (p) {
          var ll = [p.coords.latitude, p.coords.longitude];
          L.circleMarker(ll, { radius: 8, color: '#6C4CF1', fillOpacity: 0.8 }).addTo(peta).bindPopup('Lokasimu').openPopup();
          peta.flyTo(ll, 17);
        }, function () {
          alert('Lokasi tidak bisa diakses. Periksa izin lokasi di browser.');
        });
      });
    } else if (btnLokasi) {
      btnLokasi.hidden = true;
    }
  }

  /* ---------- Form lapor: pilih lokasi di peta ---------- */
  var elPilih = document.getElementById('peta-pilih');
  if (elPilih) {
    var pp = buatPeta(elPilih, 17);
    var pin = null;
    var inLat = document.getElementById('lat');
    var inLng = document.getElementById('lng');
    var info = document.getElementById('koordinat-info');

    TITIK_SERAH.forEach(function (t) {
      L.marker(t.pos, { icon: ikon('pin-serah', '&#9733;'), title: t.nama, interactive: true })
        .addTo(pp).bindTooltip(t.nama + ' (titik serah)');
    });

    function setPin(ll) {
      if (!pin) {
        pin = L.marker(ll, { draggable: true, icon: ikon('pin-barang', '?') }).addTo(pp);
        pin.on('dragend', function () { setPin(pin.getLatLng()); });
      } else {
        pin.setLatLng(ll);
      }
      inLat.value = ll.lat.toFixed(6);
      inLng.value = ll.lng.toFixed(6);
      info.textContent = 'Titik dipilih: ' + inLat.value + ', ' + inLng.value;
    }

    pp.on('click', function (e) { setPin(e.latlng); });

    var hapus = document.getElementById('btn-hapus-pin');
    if (hapus) hapus.addEventListener('click', function () {
      if (pin) { pp.removeLayer(pin); pin = null; }
      inLat.value = inLng.value = '';
      info.textContent = 'Belum ada titik dipilih. Klik peta untuk menandai lokasi.';
    });

    var form = document.getElementById('form-lapor');
    if (form) form.addEventListener('reset', function () { if (hapus) hapus.click(); });
  }
})();
