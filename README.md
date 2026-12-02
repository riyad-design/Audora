AUDORA — MY SONGS UPDATE (MP3 + AUDIO URL)
===========================================
<img width="1898" height="940" alt="image" src="https://github.com/user-attachments/assets/3c77fb53-77b8-4052-bd19-a1987c554803" />

ISI PAKET
---------
index.php              Halaman Audora dengan fitur My Songs.
style.css              Gaya Dark Luxury dan pemutar musik.
script.js              Interaksi My Songs, upload, URL, CRUD, dan audio player.
audora_songs.sql       SQL untuk membuat tabel songs.
song_helpers.php       Validasi, helper upload, dan helper API.
get_songs.php          Mengambil koleksi lagu.
create_song.php        Menambahkan lagu (MP3 atau URL).
edit_song.php          Mengubah data/sumber lagu.
delete_song.php        Menghapus lagu dan file MP3 lokal.
uploads/audio/.htaccess Mengurangi risiko eksekusi script pada folder audio.

PENTING: BACKUP SEBELUM MENGGANTI
---------------------------------
1. Tutup tab Audora.
2. Salin ffolder C:\xampp\htdocs\Audora ke folder backup, misalnya Audora_backup.
3. Ekstrak isi folder Audora_My_Songs_Update ke C:\xampp\htdocs\Audora.
4. Pilih Replace untuk index.php, style.css, script.js.
5. Salin file PHP baru (song_helpers.php, get_songs.php, create_song.php,
   edit_song.php, delete_song.php) ke folder utama Audora.
6. Pastikan folder uploads\audio ikut dibuat dan .htaccess berada di dalamnya.
7. Jangan hapusd koneksi.php, get_playlists.php, create_playlist.php,
   edit_playlist.php, delete_playlist.php, atau file playlist lainnya.

BUAT TABEL songs (WAJIB, SATU KALI SAJA)
-----------------------------------------
1. Jalankan Apache dan MySQL dari XAMPP.
2. Buka http://localhost/phpmyadmin
3. Pilih database audora_db.
4. Klik tab SQL.
5. Buka audora_songs.sql dengan Notepad/VS Code, salin seluruh SQL.
6. Tempelkan ke tab SQL phpMyAdmin dan klik Go/Kirim.
7. Pastikan tabel songs muncul di daftar tabel database audora_db.

KONFIGURASI UKURAN UPLOAD
-------------------------
Batas aplikasi: 15 MB per MP3.
Agar PHP menerima file sebesar itu, buka XAMPP Control Panel > Apache > Config > PHP (php.ini).
Cari dan sesuaikan (hapus tanda ; di awal jika ada):

upload_max_filesize = 16M
post_max_size = 18M
max_execution_time = 120
max_input_time = 120

Simpan php.ini, lalu Stop dan Start Apache kembali.
Jika konfigurasi hosting berbeda, gunakan nilai yang disediakan penyedia hosting.

CARA MENGUJI
------------
1. Buka http://localhost/Audora/index.php lalu tekan Ctrl+F5.
2. Klik My Songs.
3. Klik Add Song.
4. Isi judul dan artis.
5. Pilih Upload MP3 lalu pilih file .mp3 berukuran <= 15 MB, atau pilih URL Audio.
6. Untuk URL, masukkan direct link ke file/stream audio yang dapat diputar browser.
   Link halaman YouTube/Spotify biasa bukan direct audio URL.
7. Coba Play, Pause, Previous, Next, progress, Edit, dan Delete.

CATATAN URL AUDIO
-----------------
URL audio harus mengarah langsung ke sumber audio yang didukung browser (misalnya MP3).
URL halaman web biasa, halaman YouTube, dan halaman Spotify tidak dapat digunakan langsung
sebagai audio source. Saat website kelak memakai HTTPS, gunakan URL audio HTTPS agar browser
tidak memblokir mixed content.

CATATAN KEAMANAN
----------------
Fitur upload ini untuk pengujian lokal. API belum memiliki login, otorisasi pengguna,
atau perlindungan CSRF. Jangan publikasikan ke internet sebelum sistem autentikasi dan
perlindungan akses endpoint dipasang. Gunakan akun database khusus pada hosting, bukan root.
File MP3 diperiksa ekstensi, MIME hasil finfo, signature awal, dan ukuran, lalu disimpan
dengan nama acak di uploads/audio.

Paket ini tidak mengubah tabel playlists atau endpoint playlist yang sudah berjalan.
