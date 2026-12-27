# Zox Studio Website — tahap 1

Website statis (HTML, CSS, JavaScript) untuk pusat informasi mod Minecraft Java dan Bedrock.

## Isi
- `index.html` — halaman utama dan katalog awal
- `styles.css` — desain dark responsive
- `script.js` — menu mobile dan filter Java/Bedrock
- `assets/favicon.svg` — ikon website

## Menjalankan secara lokal di Termux
Masuk ke folder hasil ekstrak, lalu jalankan:

```sh
python -m http.server 8080
```

Buka browser Android dan kunjungi `http://127.0.0.1:8080`.

## Publikasi gratis dengan GitHub + Cloudflare Pages
1. Buat akun GitHub jika belum punya.
2. Buat repository baru bernama `zox-studio-website`.
3. Upload seluruh isi folder ini ke repository (pastikan `index.html` berada di root).
4. Buka Cloudflare Pages: https://pages.cloudflare.com/
5. Pilih **Create a project** → **Connect to Git**.
6. Hubungkan repository `zox-studio-website`.
7. Untuk website statis ini, biarkan **Build command** kosong dan **Build output directory** isi `/` atau `.` sesuai pilihan dashboard.
8. Deploy. Cloudflare akan memberikan alamat `*.pages.dev`.

## Catatan
- Website tahap 1 belum memiliki login admin, database, atau sistem upload otomatis.
- Status proyek dan changelog masih berupa konten contoh/placeholder.
- File mod belum disediakan untuk diunduh sampai rilisnya siap.
- Minecraft adalah merek Mojang/Microsoft; Zox Studio merupakan proyek independen.


## Admin Dashboard (tahap 2)
Buka `admin.html` melalui server lokal yang sama. Dashboard demo menyimpan data di `localStorage` browser dan dapat mengekspor backup JSON. Data belum tersinkron ke website publik dan belum memiliki autentikasi; jangan gunakan sebagai panel publik sebelum backend dan login aman ditambahkan.


## Tahap 3 — Automatic Release Feed

### Cara kerja
Website membaca GitHub Releases dari repository publik melalui GitHub API. Saat kamu menerbitkan release baru, feed di halaman **Latest Updates** akan menampilkannya otomatis (browser mengecek ulang setiap 5 menit). File yang dilampirkan pada GitHub Release menjadi tombol download.

### Setup pertama
1. Buat repository GitHub publik khusus rilis, misalnya `zox-studio-releases`.
2. Buka `config.js`, ganti `GITHUB_USERNAME` dengan username GitHub kamu. Pastikan `githubRepo` sesuai nama repository.
3. Upload/commit website ke repository website dan deploy ke Cloudflare Pages.
4. Di repository rilis, buka **Releases → Draft a new release**.
5. Isi tag versi (contoh `zox-audio-v1.0.0`), judul, dan changelog. Lampirkan file `.jar`, `.mcaddon`, atau `.mcpack`, lalu **Publish release**.
6. Website publik akan membaca rilis itu otomatis. Tidak perlu mengedit HTML setiap kali rilis.

### Aturan tag yang disarankan
Gunakan nama tag unik dan konsisten:
- `java-zox-audio-v1.0.0`
- `bedrock-example-addon-v1.0.0`

### Penting
- Repository rilis harus **Public** agar website dapat membaca release tanpa token.
- Jangan pernah menaruh GitHub Personal Access Token di `config.js`, HTML, JavaScript, atau browser.
- File feed saat ini menampilkan semua release dari satu repository. Untuk skala berikutnya, kita akan menambahkan metadata platform/mod agar katalog dapat difilter otomatis per proyek.
- Workflow `.github/workflows/release-deploy.yml` opsional. Jika ingin trigger deploy Cloudflare ketika release diterbitkan, buat Deploy Hook di Cloudflare Pages lalu simpan URL sebagai GitHub Actions secret bernama `CLOUDFLARE_DEPLOY_HOOK`.
- Sistem ini otomatis menampilkan rilis; proses build dan pengujian mod tetap perlu dilakukan sebelum menekan Publish.
- Dashboard admin lokal belum menerbitkan release ke GitHub. Ini disengaja agar token rahasia tidak disimpan di browser. Integrasi publish aman membutuhkan backend/serverless function dan autentikasi pada tahap selanjutnya.
