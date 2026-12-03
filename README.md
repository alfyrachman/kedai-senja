# Kedai Senja

Website profil dan menu **Kedai Senja**, kedai kopi di **Jl. Braga No. 45, Bandung**. Website statis yang dibangun dengan **HTML, CSS, dan JavaScript murni** — tanpa framework dan tanpa build step — berisi katalog menu kopi dan roti, keranjang belanja di sisi klien, pencarian menu, dan formulir reservasi meja.

## Fitur

**Pengunjung**
- Halaman utama dengan hero, cerita kedai, menu unggulan, produk roti & camilan, alasan berkunjung, dan formulir reservasi.
- Katalog menu kopi: Espresso, Cappuccino, Caffè Latte, Macchiato, Biscoff Affogato, dan Caramel Latte — lengkap dengan harga.
- Produk roti & camilan: Bagel, Croissant, Sandwich, dan Burger & Fries.
- Detail produk dalam modal (foto, deskripsi, rating, harga).
- Pencarian menu langsung dari panel pencarian.
- Keranjang belanja (drawer) yang tersimpan di `localStorage`, dengan subtotal otomatis dan checkout di kasir.
- Reservasi meja: nama, nomor HP, tanggal, jam, jumlah orang, pilihan area, dan catatan.
- Halaman Tentang Kami: profil kedai, nilai yang dijaga, dan perjalanan kedai.
- Halaman Kontak: alamat, jam buka (setiap hari 08.00–22.00), email, formulir pesan, FAQ, dan peta Google Maps.

**Pengalaman pengguna**
- Desain responsif dengan navigasi mobile.
- Ikon Lucide, tipografi Fraunces + Plus Jakarta Sans.
- Notifikasi toast, tombol kembali ke atas, dan header yang berubah saat scroll.

## Teknologi

- HTML5 semantik (3 halaman: `index.html`, `about.html`, `contact.html`)
- CSS murni (`css/style.css`, ±2.200 baris)
- JavaScript murni (`js/script.js`) — keranjang, modal, pencarian, reservasi
- `localStorage` untuk menyimpan keranjang
- Lucide Icons (CDN) dan Google Fonts

## Cara Menjalankan

Website ini statis, tidak perlu server atau proses build.

**Opsi A — buka langsung:**

Buka file `index.html` di browser.

**Opsi B — local server (disarankan, agar seluruh halaman dan aset termuat sama seperti di hosting):**

```bash
# Python
python -m http.server 8000

# atau Node.js
npx serve .
```

Lalu buka `http://localhost:8000`.

## Struktur Singkat

```text
index.html          Halaman utama: hero, menu kopi, produk, reservasi
about.html          Tentang kami
contact.html        Kontak, formulir pesan, FAQ, dan peta
css/
  style.css         Seluruh gaya situs
js/
  script.js         Keranjang, modal produk, pencarian, reservasi, toast
img/
  menu/             Foto menu kopi
  products/         Foto roti & camilan
```

## Catatan

- Keranjang dan checkout berjalan sepenuhnya di sisi klien (demo): checkout menampilkan konfirmasi dan mengosongkan keranjang, pembayaran dilakukan di kasir.
- Formulir reservasi dan kontak menampilkan konfirmasi di halaman (belum terhubung ke backend).

## Lisensi

Proyek ini dibuat untuk keperluan pembelajaran dan portofolio.
