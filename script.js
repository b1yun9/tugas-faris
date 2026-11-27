(() => {
  'use strict';
  const JSON_FILE = 'data.json';
  const STORE_KEY = 'inventaris_lab_tkj_faris';
  const $ = (id) => document.getElementById(id);
  const KELILING = 2 * Math.PI * 48;

  // Data default cadangan (13 item perangkat Lab TKJ)
  const DEFAULT_ITEMS = [
    { id: "brg_001", nama: "Router RB951Ui-2HnD", kategori: "Router", kondisi: "Baik", merk: "MikroTik", tahun: 2022 },
    { id: "brg_002", nama: "Switch Catalyst 2960", kategori: "Switch", kondisi: "Baik", merk: "Cisco", tahun: 2021 },
    { id: "brg_003", nama: "Access Point UniFi AC Lite", kategori: "Access Point", kondisi: "Rusak Ringan", merk: "Ubiquiti", tahun: 2020 },
    { id: "brg_004", nama: "Server Proxmox R620", kategori: "Server", kondisi: "Baik", merk: "Dell", tahun: 2019 },
    { id: "brg_005", nama: "Kabel UTP Cat6 (Roll 305m)", kategori: "Kabel & Konektor", kondisi: "Baik", merk: "Belden", tahun: 2023 },
    { id: "brg_006", nama: "Konektor RJ45 Cat6 (Box 100)", kategori: "Kabel & Konektor", kondisi: "Baik", merk: "AMP", tahun: 2023 },
    { id: "brg_007", nama: "Patch Panel 24 Port Cat6", kategori: "Kabel & Konektor", kondisi: "Baik", merk: "Schneider", tahun: 2021 },
    { id: "brg_008", nama: "PC Client Lab", kategori: "Komputer", kondisi: "Baik", merk: "Lenovo", tahun: 2021 },
    { id: "brg_009", nama: "Crimping Tool RJ45", kategori: "Tools", kondisi: "Rusak Berat", merk: "Krisbow", tahun: 2018 },
    { id: "brg_010", nama: "LAN Tester Digital", kategori: "Tools", kondisi: "Baik", merk: "Net Tester", tahun: 2023 },
    { id: "brg_011", nama: "Optical Power Meter (OPM)", kategori: "Tools", kondisi: "Baik", merk: "Joinwit", tahun: 2022 },
    { id: "brg_012", nama: "Fusion Splicer Fiber Optik", kategori: "Tools", kondisi: "Baik", merk: "Fujikura", tahun: 2020 },
    { id: "brg_013", nama: "Firewall Fortigate 60F", kategori: "Firewall", kondisi: "Rusak Ringan", merk: "Fortinet", tahun: 2022 }
  ];

  let items = [];
  let hapusId = null;

  const kelas = { 'Baik': 'k-baik', 'Rusak Ringan': 'k-ringan', 'Rusak Berat': 'k-berat' };

  // Kategori sesuai referensi siswa TKJ
  const KATEGORI_STANDAR = [
    'Router',
    'Switch',
    'Access Point',
    'Kabel & Konektor',
    'Komputer',
    'Tools',
    'Server',
    'Firewall'
  ];
  const LAIN = '__lain__';

  const ikonKategori = (k) => {
    k = (k || '').toLowerCase();
    const map = [
      ['router', 'fa-route'],
      ['switch', 'fa-diagram-project'],
      ['access', 'fa-wifi'],
      ['wireless', 'fa-wifi'],
      ['kabel', 'fa-network-wired'],
      ['konektor', 'fa-plug'],
      ['komputer', 'fa-desktop'],
      ['pc', 'fa-desktop'],
      ['laptop', 'fa-laptop'],
      ['tool', 'fa-screwdriver-wrench'],
      ['crimping', 'fa-wrench'],
      ['tester', 'fa-gauge-high'],
      ['splicer', 'fa-bolt'],
      ['meter', 'fa-gauge-high'],
      ['patch', 'fa-grip'],
      ['fiber', 'fa-circle-nodes'],
      ['server', 'fa-server'],
      ['firewall', 'fa-shield-halved'],
      ['cctv', 'fa-camera'],
      ['ups', 'fa-battery-full']
    ];
    const m = map.find(([key]) => k.includes(key));
    return m ? m[1] : 'fa-microchip';
  };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  const persist = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(items));
    } catch (e) {}
  };

  function isiOpsiKategori(pilih) {
    const sel = $('fKategori');
    const semua = [...new Set([...KATEGORI_STANDAR, ...items.map((i) => i.kategori).filter(Boolean)])];
    sel.innerHTML = semua.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('') +
      `<option value="${LAIN}">Lainnya</option>`;

    if (pilih && semua.includes(pilih)) {
      sel.value = pilih;
      $('lblKategoriLain').hidden = true;
      $('fKategoriLain').value = '';
    } else if (pilih) {
      sel.value = LAIN;
      $('lblKategoriLain').hidden = false;
      $('fKategoriLain').value = pilih;
    } else {
      sel.value = semua[0] || 'Router';
      $('lblKategoriLain').hidden = true;
      $('fKategoriLain').value = '';
    }
  }

  // Muat data awal secara aman (default 13 item)
  async function load() {
    let loaded = null;
    try {
      const s = localStorage.getItem(STORE_KEY);
      if (s) {
        const parsed = JSON.parse(s);
        // Jika client sudah ada data dan minimal 13 item, pakai data client
        if (Array.isArray(parsed) && parsed.length >= 13) {
          loaded = parsed;
        }
      }
    } catch (e) {}

    if (!loaded) {
      try {
        const r = await fetch(JSON_FILE + '?t=' + Date.now());
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d) && d.length >= 13) loaded = d;
        }
      } catch (e) {}
    }

    items = (loaded && loaded.length > 0) ? loaded : DEFAULT_ITEMS.map((x) => ({ ...x }));
    persist();
    isiFilterKategori();
    render();
  }

  function unduhJson() {
    const blob = new Blob([JSON.stringify(items, null, 4)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('data.json diunduh');
  }

  function resetData() {
    if (!confirm('Kembalikan inventaris ke 13 data default? Semua perubahan tambahan akan direset.')) return;
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    items = DEFAULT_ITEMS.map((x) => ({ ...x }));
    persist();
    isiFilterKategori();
    render();
    toast('Data inventaris berhasil direset ke 13 perangkat default');
  }

  function isiFilterKategori() {
    const sel = $('filterKategori');
    const cur = sel.value;
    const kats = [...new Set(items.map((i) => i.kategori))].sort();
    sel.innerHTML = '<option value="">Semua Kategori</option>' +
      kats.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    sel.value = kats.includes(cur) ? cur : '';
  }

  let firstRender = true;
  function animateCounter(el, target, duration = 650) {
    if (!el) return;
    if (!firstRender) {
      el.textContent = target;
      return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      el.textContent = Math.floor(progress * target);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };
    window.requestAnimationFrame(step);
  }

  function animatePercentage(el, target, duration = 650) {
    if (!el) return;
    if (!firstRender) {
      el.textContent = target + '%';
      return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      el.textContent = Math.floor(progress * target) + '%';
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target + '%';
      }
    };
    window.requestAnimationFrame(step);
  }

  function statistik() {
    const n = items.length;
    const c = (k) => items.filter((i) => i.kondisi === k).length;
    const baik = c('Baik'), ringan = c('Rusak Ringan'), berat = c('Rusak Berat');
    const persenBaik = n ? Math.round(baik / n * 100) : 0;

    animateCounter($('statTotal'), n);
    animateCounter($('statBaik'), baik);
    animateCounter($('statRingan'), ringan);
    animateCounter($('statBerat'), berat);
    animatePercentage($('ringText'), persenBaik);

    const seg = (id, val, offset) => {
      const len = n ? (val / n) * KELILING : 0;
      const el = $(id);
      if (el) {
        el.style.strokeDasharray = `${len} ${KELILING - len}`;
        el.style.strokeDashoffset = -offset;
      }
    };
    const lb = n ? (baik / n) * KELILING : 0;
    const lr = n ? (ringan / n) * KELILING : 0;
    seg('segBaik', baik, 0);
    seg('segRingan', ringan, lb);
    seg('segBerat', berat, lb + lr);

    firstRender = false;
  }

  function render() {
    statistik();
    const q = $('cari').value.trim().toLowerCase();
    const fk = $('filterKondisi').value;
    const fc = $('filterKategori').value;
    const list = items.filter((i) =>
      (!fk || i.kondisi === fk) &&
      (!fc || i.kategori === fc) &&
      (!q || [i.nama, i.kategori, i.merk, i.tahun].join(' ').toLowerCase().includes(q)));

    $('empty').hidden = list.length > 0;
    $('grid').innerHTML = list.map((i, idx) => `
      <article class="card glass ${kelas[i.kondisi] || ''}" style="animation-delay:${Math.min(idx, 12) * 40}ms">
        <div class="card-top">
          <span class="card-icon"><i class="fa-solid ${ikonKategori(i.kategori)}"></i></span>
          <div>
            <h3>${esc(i.nama)}</h3>
            <span class="kat">${esc(i.kategori)}</span>
          </div>
        </div>
        <span class="badge">${esc(i.kondisi)}</span>
        <ul class="meta">
          <li><i class="fa-solid fa-tag"></i><span>${esc(i.merk || '-')}</span></li>
          <li><i class="fa-solid fa-calendar-days"></i><span>Pengadaan ${esc(i.tahun)}</span></li>
        </ul>
        <div class="card-actions">
          <button class="btn btn-ghost" data-edit="${esc(i.id)}"><i class="fa-solid fa-pen"></i> Edit</button>
          <button class="btn btn-ghost" data-del="${esc(i.id)}"><i class="fa-solid fa-trash"></i> Hapus</button>
        </div>
      </article>`).join('');
  }

  // Modal Popup Form
  function bukaForm(item) {
    const isEdit = !!item;
    $('modalTitle').textContent = isEdit ? 'Edit Data Perangkat' : 'Tambah Data Perangkat';
    
    // Set alert box
    const alertBox = $('modalAlert');
    if (alertBox) {
      alertBox.classList.remove('error');
      $('alertMsg').textContent = isEdit
        ? `Mengedit data perangkat "${item.nama}". Ubah field lalu simpan.`
        : 'Pastikan semua field bertanda * terisi dengan benar.';
    }

    $('fId').value = item?.id || '';
    $('fNama').value = item?.nama || '';
    isiOpsiKategori(item?.kategori || '');
    $('fMerk').value = item?.merk || '';
    $('fTahun').value = item?.tahun || new Date().getFullYear();
    $('fKondisi').value = item?.kondisi || 'Baik';

    $('modal').hidden = false;
    setTimeout(() => $('fNama').focus(), 50);
  }

  const tutupForm = () => {
    $('modal').hidden = true;
  };

  function simpan(e) {
    e.preventDefault();
    const nama = $('fNama').value.trim();
    const katVal = $('fKategori').value;
    const kategori = (katVal === LAIN ? $('fKategoriLain').value : katVal).trim();
    const merk = $('fMerk').value.trim();
    const tahun = parseInt($('fTahun').value, 10);
    const kondisi = $('fKondisi').value;
    const id = $('fId').value;

    // Validasi
    let pesanError = '';
    if (!nama) pesanError = 'Nama Alat wajib diisi.';
    else if (!kategori) pesanError = 'Kategori wajib dipilih atau diisi.';
    else if (!merk) pesanError = 'Merk / Brand wajib diisi.';
    else if (!tahun || tahun < 1990 || tahun > 2100) pesanError = 'Tahun pengadaan harus antara 1990 dan 2100.';

    if (pesanError) {
      const alertBox = $('modalAlert');
      if (alertBox) {
        alertBox.classList.add('error');
        $('alertMsg').textContent = pesanError;
      }
      return;
    }

    const itemBaru = { id, nama, kategori, kondisi, merk, tahun };

    const idx = items.findIndex((i) => i.id === id);
    if (idx >= 0) {
      items[idx] = itemBaru;
    } else {
      itemBaru.id = 'brg_' + Date.now().toString(36);
      items.unshift(itemBaru);
    }

    persist();
    tutupForm();
    toast(idx >= 0 ? 'Data perangkat berhasil diperbarui' : 'Perangkat baru berhasil ditambahkan');
    isiFilterKategori();
    render();
  }

  function hapus() {
    items = items.filter((i) => i.id !== hapusId);
    persist();
    $('modalHapus').hidden = true;
    toast('Perangkat berhasil dihapus');
    isiFilterKategori();
    render();
  }

  // Export Excel
  function unduhExcel() {
    const warna = { 'Baik': '#d9f0e3', 'Rusak Ringan': '#fdf0d5', 'Rusak Berat': '#f8d9d9' };
    const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const th = 'style="background:#2563eb;color:#ffffff;font-weight:bold;border:1px solid #000;text-align:center;height:30px"';
    const td = 'border:1px solid #000;padding:6px 10px;';
    const rows = items.map((i, n) => `<tr>
      <td style="${td}text-align:center">${n + 1}</td>
      <td style="${td}">${esc(i.nama)}</td>
      <td style="${td}">${esc(i.kategori)}</td>
      <td style="${td}text-align:center;background:${warna[i.kondisi] || '#fff'}">${esc(i.kondisi)}</td>
      <td style="${td}">${esc(i.merk || '-')}</td>
      <td style="${td}text-align:center">${esc(i.tahun)}</td>
    </tr>`).join('');
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8">
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Inventaris TKJ</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
</head><body>
<table style="border-collapse:collapse;font-family:Calibri,Arial;font-size:11pt">
  <colgroup><col width="45"><col width="280"><col width="160"><col width="130"><col width="140"><col width="90"></colgroup>
  <tr><td colspan="6" style="font-size:16pt;font-weight:bold;text-align:center">INVENTARIS LAB JARINGAN TKJ</td></tr>
  <tr><td colspan="6" style="text-align:center">Mochammad Hilmy Faris - XII TKJ 2 (18)</td></tr>
  <tr><td colspan="6" style="text-align:center">Dicetak: ${tgl} &nbsp;|&nbsp; Total: ${items.length} alat</td></tr>
  <tr><td colspan="6"></td></tr>
  <tr><th ${th}>No</th><th ${th}>Nama Alat</th><th ${th}>Kategori</th><th ${th}>Kondisi</th><th ${th}>Merk</th><th ${th}>Tahun</th></tr>
  ${rows}
</table></body></html>`;
    const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'inventaris-lab-tkj.xls';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('File Excel berhasil diunduh');
  }

  // Export CSV
  function unduhCsv() {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [['No', 'Nama Alat', 'Kategori', 'Kondisi', 'Merk', 'Tahun']]
      .concat(items.map((i, idx) => [idx + 1, i.nama, i.kategori, i.kondisi, i.merk, i.tahun]));
    const blob = new Blob(['\ufeff' + rows.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'inventaris-lab-tkj.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('File CSV berhasil diunduh');
  }

  // Event Listeners
  $('btnTambah').onclick = () => bukaForm();
  
  $('fKategori').addEventListener('change', () => {
    const isLain = $('fKategori').value === LAIN;
    $('lblKategoriLain').hidden = !isLain;
    if (isLain) $('fKategoriLain').focus();
  });

  $('btnImport').onclick = () => $('fileImport').click();
  $('fileImport').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!Array.isArray(d)) throw new Error();
      items = d.map((x, i) => ({
        id: x.id || 'brg_' + Date.now().toString(36) + i,
        nama: String(x.nama || '').trim(),
        kategori: String(x.kategori || '').trim() || 'Lainnya',
        kondisi: ['Baik', 'Rusak Ringan', 'Rusak Berat'].includes(x.kondisi) ? x.kondisi : 'Baik',
        merk: String(x.merk || '-').trim(),
        tahun: parseInt(x.tahun, 10) || new Date().getFullYear(),
      })).filter((x) => x.nama);
      persist();
      isiFilterKategori();
      render();
      toast(`${items.length} data berhasil diimpor`);
    } catch (err) {
      toast('Gagal mengimpor file JSON (format salah)');
    }
  });

  $('btnExport').onclick = (e) => {
    e.stopPropagation();
    $('menuExport').hidden = !$('menuExport').hidden;
  };
  document.addEventListener('click', () => {
    const m = $('menuExport');
    if (m) m.hidden = true;
  });
  $('menuExport').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.exp === 'json') unduhJson();
    else if (b.dataset.exp === 'xls') unduhExcel();
    else unduhCsv();
  });

  $('btnReset').onclick = resetData;
  $('btnTutup').onclick = tutupForm;
  $('btnBatal').onclick = tutupForm;
  $('form').addEventListener('submit', simpan);

  $('hapusBatal').onclick = () => ($('modalHapus').hidden = true);
  $('hapusOk').onclick = hapus;

  ['cari', 'filterKondisi', 'filterKategori'].forEach((id) => {
    $(id).addEventListener('input', render);
  });

  document.querySelectorAll('.modal-overlay').forEach((o) => {
    o.addEventListener('mousedown', (e) => {
      if (e.target === o) o.hidden = true;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay').forEach((o) => (o.hidden = true));
    }
  });

  $('grid').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.edit) {
      const it = items.find((i) => i.id === b.dataset.edit);
      if (it) bukaForm(it);
    }
    if (b.dataset.del) {
      hapusId = b.dataset.del;
      const it = items.find((i) => i.id === hapusId);
      if (it) {
        $('hapusText').textContent = `"${it.nama}" akan dihapus permanen dari inventaris.`;
        $('modalHapus').hidden = false;
      }
    }
  });

  // Jam Realtime WIB
  function tick() {
    try {
      const now = new Date();
      const el = $('jam');
      if (el) {
        el.textContent = now.toLocaleTimeString('id-ID', { hour12: false, timeZone: 'Asia/Jakarta' }).replace(/\./g, ':') + ' WIB';
      }
    } catch (e) {}
  }
  tick();
  setInterval(tick, 1000);

  // Animasi Splash Screen saat Buka Web / Reload
  function initSplashScreen() {
    const splash = $('splashScreen');
    const fill = $('splashFill');
    const percent = $('splashPercent');
    const status = $('splashStatus');
    if (!splash) {
      document.body.classList.add('loaded');
      return;
    }

    const steps = [
      { p: 25, s: 'Memuat modul inventaris...' },
      { p: 55, s: 'Menghubungkan data Lab TKJ...' },
      { p: 85, s: 'Memverifikasi 13 perangkat...' },
      { p: 100, s: 'Sistem Siap!' }
    ];

    let current = 0;
    const interval = setInterval(() => {
      current++;
      const pct = Math.min(current * 2, 100);
      if (fill) fill.style.width = pct + '%';
      if (percent) percent.textContent = pct + '%';

      const match = steps.slice().reverse().find(st => pct >= st.p);
      if (match && status) status.textContent = match.s;

      if (pct >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          splash.classList.add('hide');
          document.body.classList.add('loaded');
        }, 220);
      }
    }, 15);

    // Safeguard proteksi jika interval tertunda
    setTimeout(() => {
      if (!splash.classList.contains('hide')) {
        splash.classList.add('hide');
        document.body.classList.add('loaded');
      }
    }, 1200);
  }

  // Inisialisasi aplikasi
  load();
  initSplashScreen();
})();
