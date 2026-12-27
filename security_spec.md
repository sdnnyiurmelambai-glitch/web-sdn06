# Security Spec — SDN 06 Nyiur Melambai Admin CMS

## 1. Data Invariants
- Seluruh konten publik sekolah (`/schoolConfig/profile`, `/guru/{guruId}`, `/pengumuman/{pengumumanId}`) dapat dibaca oleh pengunjung tanpa login, tetapi **hanya** dapat dibuat, diubah, atau dihapus oleh admin terverifikasi (`email_verified == true` dan terdaftar di `/admins/{uid}` atau email admin utama `sdnnyiurmelambai@gmail.com`).
- Dokumen `/admins/{userId}` berisi PII (email, nama tampilan) sehingga **dilarang** dibaca publik atau oleh pengguna non-admin yang bukan pemilik UID tersebut.
- Setiap field string memiliki batas ukuran eksplisit (`.size()`), NPSN tepat 8 digit angka (`^[0-9]{8}$`), tanggal pengumuman `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`, URL aplikasi internal wajib diawali `https://`.
- Semua field `createdAt` dan `authorId` bersifat immutable setelah dokumen dibuat.
- Semua timestamp (`createdAt`, `updatedAt`) wajib sama dengan `request.time`.
- Tidak ada daftar/array tanpa batas (`kepalaParagraf.size() <= 5`, `misi.size() <= 8`, `isiLengkap.size() <= 10`).

## 2. "Dirty Dozen" Payloads (Semua Harus Ditolak `PERMISSION_DENIED`)
1. Pengunjung anonim membuat `/pengumuman/p99` tanpa autentikasi.
2. Akun Google non-admin terverifikasi mencoba `update` NPSN pada `/schoolConfig/profile`.
3. Akun dengan `email: "sdnnyiurmelambai@gmail.com"` tetapi `email_verified: false` mencoba menulis `/schoolConfig/profile`.
4. Admin mencoba menyisipkan *shadow field* `isSuperAdmin: true` pada `/guru/g99`.
5. Admin mencoba mengisi `npsn: "1234"` (kurang dari 8 digit) atau huruf.
6. Admin mencoba mengisi `didikInUrl: "javascript:alert(1)"` (bukan `https://`).
7. Admin mencoba mengisi `authorId` dengan UID milik orang lain saat `create` `/pengumuman/p99`.
8. Admin mencoba memalsukan `createdAt` dengan tanggal client (bukan `request.time`).
9. Pengguna non-admin mencoba membuat dokumen `/admins/{uid}` untuk menaikkan hak akses sendiri (privilege escalation).
10. Pengguna non-admin mencoba `get` `/admins/{adminUid}` untuk mencuri daftar email admin.
11. Admin mencoba menggunakan ID dokumen tidak valid (`../etc/passwd` atau >128 karakter) pada `/guru/{guruId}`.
12. Admin mencoba mengirim `isiLengkap` sebanyak 25 paragraf (> batas 10 paragraf) pada `/pengumuman/p99`.

## 3. Audit Matrix
- **Identity Spoofing**: Diblokir oleh `isVerified()` + `data.authorId == request.auth.uid` + `updatedBy == request.auth.uid`.
- **Privilege Escalation**: Diblokir karena `/admins/{uid}` hanya boleh ditulis oleh `isAdmin()` dan `role` harus `'admin'`.
- **State/Schema Poisoning**: Diblokir oleh `isValidSchoolProfile`, `isValidGuru`, `isValidPengumuman`, dan `isValidAdminUser` pada `create` dan `update` lengkap dengan `hasAll`, `hasOnly`, `affectedKeys().hasOnly(...)`, tipe data, batas `.size()`, dan regex.
- **PII Leakage**: `/admins/{userId}` hanya bisa dibaca `isOwner(userId)` atau `isAdmin()`.
