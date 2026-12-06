# 🦷 DentaSphere 3D - Web Animasi Edukasi Kesehatan Gigi

Aplikasi web interaktif 3D modern untuk edukasi kesehatan gigi dan mulut bagi masyarakat umum. Dibuat murni menggunakan **HTML5, CSS3, dan Vanilla JavaScript** dengan rendering 3D berbasis **Three.js (r128)**.

Seluruh model 3D dibangun secara prosedural lewat kode dan seluruh efek suara dibuat dengan Web Audio API, sehingga aplikasi **tidak memerlukan file model maupun file audio eksternal**. Library Three.js dan font juga disimpan lokal, sehingga aplikasi **tetap berjalan tanpa koneksi internet**.

---

## 🌟 Fitur Utama

### 1. 🦷 Kerangka Rahang 3D & 4 Jenis Gigi (Halaman Awal)
- Model lengkung rahang atas & bawah dengan **32 gigi dewasa**, berputar otomatis 360°.
- Sorot (hover) atau klik gigi untuk menandai **4 jenis utama gigi manusia**: Gigi Seri (8), Gigi Taring (4), Geraham Kecil/Premolar (8), dan Geraham Besar/Molar (12).
- Memilih salah satu jenis gigi membuka mode Anatomi 3D untuk jenis gigi tersebut.

### 2. 🔍 Eksplorasi Anatomi Gigi 3D
- Model anatomi spesifik untuk **Seri, Taring, Premolar, dan Molar**: email, dentin, pulpa & saluran akar, akar gigi, gusi (*gingiva*), tulang rahang (*alveolar*), serta saraf rahang bawah (*kanalis mandibulae*).
- **Dual View Mode:** Tampilan Utuh dan Penampang Melintang.
- **Interaksi Klik (Raycasting):** mengklik bagian gigi memfokuskan kamera ke bagian tersebut dan membuka panel edukasi (fungsi, masalah kesehatan umum, tips perawatan).
- **3D Hotspot Pins:** penanda melayang yang menunjukkan lokasi tiap bagian anatomi.

### 3. 🦠 Simulasi Tahap Perkembangan Karies Gigi (Stadium 0 s/d 3)
- **Stadium 0 (Sehat):** email utuh dan ruang pulpa sehat.
- **Stadium 1 (Karies Email):** demineralisasi di celah kunyah (*fissure*) tanpa gejala ngilu.
- **Stadium 2 (Karies Dentin):** lubang menembus dentin, memicu ngilu saat terkena dingin, panas, atau manis.
- **Stadium 3 (Pulpitis & Abses Periapikal):** infeksi mencapai pulpa & saluran akar hingga membentuk abses berdenyut di ujung akar.
- Berlaku untuk keempat jenis gigi (abses ganda Mesial & Distal pada molar).

### 4. 🪥 Simulasi Interaktif Membersihkan Plak
- Noda plak tersebar di permukaan gigi dan leher gusi; seret kursor/jari untuk menyikatnya.
- Efek partikel busa, suara gesekan sikat prosedural, indikator kebersihan 0–100%, dan dialog keberhasilan.

### 5. ⏱️ Panduan Menyikat Gigi 2 Menit dengan Sikat 3D
- Timer 2 menit yang dibagi ke 4 kuadran mulut (Kanan Atas, Kiri Atas, Kiri Bawah, Kanan Bawah & Lidah), masing-masing 30 detik.
- **Model sikat gigi 3D animasi** memperagakan kemiringan bulu **45°** (Teknik Bass), gerakan memutar di perbatasan gusi-gigi, permukaan kunyah, serta sapuan lidah.
- Kanan/Kiri kuadran mengikuti **sudut pandang pasien** (konvensi kedokteran gigi / FDI): model rahang menghadap pengguna, sehingga sisi kanan pasien tampil di sisi kiri layar.
- Transisi kamera otomatis (atau klik manual kotak kuadran) dan bunyi *chime* saat pergantian kuadran.

### 6. 🎯 Kuis Anatomi 3D Interaktif
- Bank soal **40 pertanyaan** (10 per jenis gigi); setiap sesi mengambil **6 soal acak** sesuai jenis gigi yang dipilih.
- Jawab dengan mengklik langsung bagian model gigi 3D atau titik pin. Nama bagian pada pin disembunyikan selama kuis agar tidak membocorkan jawaban.
- Dilengkapi skor, petunjuk (*hint*), penjelasan jawaban, dan efek suara umpan balik.

### 7. 💡 Pojok Mitos vs Fakta
- Meluruskan 6 kekeliruan umum seputar kesehatan gigi (menyikat terlalu keras, gigi susu berlubang, obat kumur, pencabutan gigi & saraf mata, flossing, gusi berdarah).

### 8. 🔊 Sistem Audio & Narasi Suara
- **Web Audio API Prosedural:** suara klik, hover, whoosh kamera, gesekan sikat, sparkle, dan jingle kemenangan tanpa file MP3.
- **Web Speech API:** fitur *"Dengarkan Penjelasan"* membacakan materi dalam Bahasa Indonesia (bergantung pada suara id-ID yang tersedia di perangkat/browser).
- Tombol Mute/Unmute efek suara dan narasi di navigasi atas.

---

## 🚀 Cara Menjalankan Aplikasi

Tidak memerlukan instalasi Node.js atau npm, dan tidak memerlukan koneksi internet.

### Cara 1: Jalankan `start.bat` (Direkomendasikan, Windows)
Klik ganda `start.bat`. Skrip akan menjalankan server lokal Python dan membuka `http://localhost:8080` di browser.

### Cara 2: Local Web Server Manual
1. Buka terminal/PowerShell di folder proyek ini.
2. Jalankan:
   ```bash
   python -m http.server 8080
   ```
3. Buka browser dan akses `http://localhost:8080`.

### Cara 3: Buka Langsung di Browser
Klik ganda `index.html` untuk membukanya di Google Chrome, Microsoft Edge, atau browser modern lainnya.

---

## 📁 Struktur Berkas

```
├── index.html                # Struktur antarmuka web, viewport 3D, HUD & modal
├── README.md                 # Dokumentasi proyek
├── start.bat                 # Menjalankan server lokal & membuka browser
├── css/
│   └── style.css             # Desain glassmorphism, layout responsif & aksesibilitas
├── fonts/                    # Font Plus Jakarta Sans (lokal, variable font)
├── js/
│   ├── lib/
│   │   ├── three.min.js      # Three.js r128 (lokal)
│   │   └── OrbitControls.js  # Kontrol kamera orbit Three.js r128 (lokal)
│   ├── data.js               # Materi anatomi, 4 jenis gigi, karies, panduan, mitos & 40 soal kuis
│   ├── audio.js              # Efek suara Web Audio API & narasi Web Speech API
│   ├── scene3d.js            # Engine 3D: model prosedural, raycasting, karies, plak, sikat 3D
│   └── app.js                # Controller utama penghubung antarmuka dan scene 3D
└── ss/                       # Screenshot aplikasi pembanding (referensi penelitian)
```

---

## ℹ️ Catatan Teknis
- Dibangun dengan Three.js **r128** (versi lama yang masih menyediakan `examples/js/`); tidak disarankan memperbarui file di `js/lib/` tanpa menyesuaikan kode.
- Narasi suara memerlukan browser yang mendukung Web Speech API; kualitas suara Bahasa Indonesia bergantung pada sistem operasi.
