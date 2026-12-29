import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidAdminEmail,
  normalizeLinesToList,
  sanitizeDocId,
  validateAkunPenggunaCreate,
  validateAkunPenggunaUpdate,
  validateAplikasiInternal,
  validateDokumentasi,
  validateGuru,
  validateHariEfektif,
  validateIzinOperasional,
  validateJadwalPenting,
  validateKaldikAgenda,
  validatePengumuman,
  validateSaprasItem,
  validateSchoolProfile,
  type SchoolProfileDraft,
} from './adminValidation';
import { estimateDataUrlBytes, formatBytesLabel } from './imageUpload';

const VALID_PROFILE: SchoolProfileDraft = {
  nama: 'SDN 06 Nyiur Melambai',
  tagline: 'Cerdas Berkarakter, Asri Lingkungannya, Maju Digitalnya.',
  subjudulLokasi: 'Sekolah Dasar Negeri · Tahun Ajaran 2026/2027',
  deskripsiSingkat: 'Membangun fondasi literasi dan numerasi.',
  tahunAjaran: '2026/2027',
  npsn: '30100638',
  akreditasi: 'B',
  email: 'sdnnyiurmelambai@gmail.com',
  kepalaNama: 'Hj. Ratna Sari Dewi, S.Pd.SD',
  kepalaJabatan: 'Kepala SDN 06 Nyiur Melambai',
  kepalaSalam: 'Assalamu’alaikum warahmatullahi wabarakatuh.',
  kepalaKutipan: 'Setiap anak berhak tumbuh di sekolah yang hangat.',
  kepalaParagraf: ['Paragraf pembuka.'],
  visi: 'Terwujudnya peserta didik berakhlak mulia.',
  misi: ['Misi pertama'],
  statGuru: '12',
  statGuruKet: '10 pendidik & 2 tendik',
  statSiswa: '186',
  statSiswaKet: 'Kelas I–VI',
  statRombel: '6',
  statRombelKet: 'Satu rombel per kelas',
  alamatBaris1: 'Jl. Nyiur Melambai No. 06',
  alamatBaris2: 'Kec. Manggar, Belitung Timur',
  jamLayanan: 'Senin – Sabtu · 07.00 – 13.00 WIB',
  teleponTampil: '0812-7100-0606',
  whatsappNomor: '6281271000606',
  whatsappPesanAwal: 'Halo Admin',
  didikInUrl: 'https://sdn06nyiurmelambai.github.io/didik-in/',
  sidiaUrl: 'https://sdn06nyiurmelambai.github.io/sidia-berkah/',
};

test('validateSchoolProfile accepts valid NPSN 30100638 and rejects invalid NPSN or non-https URLs', () => {
  assert.equal(validateSchoolProfile(VALID_PROFILE), null);
  assert.notEqual(validateSchoolProfile({ ...VALID_PROFILE, npsn: '3010' }), null);
  assert.notEqual(validateSchoolProfile({ ...VALID_PROFILE, npsn: '3010ABCD' }), null);
  assert.notEqual(
    validateSchoolProfile({ ...VALID_PROFILE, didikInUrl: 'http://example.com' }),
    null
  );
  assert.notEqual(
    validateSchoolProfile({ ...VALID_PROFILE, sidiaUrl: 'javascript:alert(1)' }),
    null
  );
});

test('validateGuru and validatePengumuman reject invalid fields', () => {
  assert.equal(
    validateGuru({
      nama: 'Budi Santoso, S.Pd.',
      jabatan: 'Guru Kelas IV',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas IV',
      accent: 'emerald',
    }),
    null
  );
  assert.notEqual(
    validateGuru({
      nama: 'A',
      jabatan: 'Guru',
      kategori: 'Guru Kelas',
      keterangan: 'OK',
      accent: 'emerald',
    }),
    null
  );

  assert.equal(
    validatePengumuman({
      judul: 'Jadwal Masuk Sekolah',
      tanggal: '2027-01-04',
      kategori: 'Info',
      ringkasan: 'Masuk pukul 07.00 WIB.',
      isiLengkap: ['Isi lengkap pengumuman.'],
      penulis: 'Kepala Sekolah',
    }),
    null
  );
  assert.notEqual(
    validatePengumuman({
      judul: 'Jadwal',
      tanggal: '04-01-2027',
      kategori: 'Info',
      ringkasan: 'Ringkasan valid.',
      isiLengkap: ['Isi.'],
      penulis: 'Admin',
    }),
    null
  );
  assert.equal(
    validatePengumuman({
      judul: 'Surat Edaran Libur',
      tanggal: '2027-01-04',
      kategori: 'Libur',
      ringkasan: 'Lampiran surat resmi dalam bentuk PDF.',
      isiLengkap: ['Silakan unduh surat edaran pada tautan berikut.'],
      penulis: 'Kepala Sekolah',
      lampiranUrl: 'https://drive.google.com/file/d/1abcDEF234/view?usp=sharing',
    }),
    null
  );
  assert.equal(
    validatePengumuman({
      judul: 'Pengumuman Tanpa Lampiran',
      tanggal: '2027-01-04',
      kategori: 'Info',
      ringkasan: 'Tidak ada file lampiran.',
      isiLengkap: ['Isi pengumuman tanpa lampiran.'],
      penulis: 'Admin Sekolah',
      lampiranUrl: '',
    }),
    null
  );
  assert.notEqual(
    validatePengumuman({
      judul: 'Surat Edaran Tidak Aman',
      tanggal: '2027-01-04',
      kategori: 'Info',
      ringkasan: 'Ringkasan valid.',
      isiLengkap: ['Isi valid.'],
      penulis: 'Admin Sekolah',
      lampiranUrl: 'http://drive.google.com/file/d/1abc/view',
    }),
    null
  );
  assert.notEqual(
    validatePengumuman({
      judul: 'Surat Edaran Berbahaya',
      tanggal: '2027-01-04',
      kategori: 'Info',
      ringkasan: 'Ringkasan valid.',
      isiLengkap: ['Isi valid.'],
      penulis: 'Admin Sekolah',
      lampiranUrl: 'javascript:alert(1)',
    }),
    null
  );
  assert.notEqual(
    validatePengumuman({
      judul: 'Surat Edaran Terlalu Panjang',
      tanggal: '2027-01-04',
      kategori: 'Info',
      ringkasan: 'Ringkasan valid.',
      isiLengkap: ['Isi valid.'],
      penulis: 'Admin Sekolah',
      lampiranUrl: `https://drive.google.com/${'a'.repeat(500)}`,
    }),
    null
  );
});

test('normalizeLinesToList, sanitizeDocId, and isValidAdminEmail behave predictably', () => {
  assert.deepEqual(normalizeLinesToList(' Satu \n\n Dua \n Tiga ', 2), ['Satu', 'Dua']);
  assert.equal(sanitizeDocId('Guru Kelas IV / 2026!'), 'guru-kelas-iv-2026');
  assert.equal(isValidAdminEmail('sdnnyiurmelambai@gmail.com'), true);
  assert.equal(isValidAdminEmail('SDNNYIURMELAMBAI@GMAIL.COM'), true);
  assert.equal(isValidAdminEmail('other@gmail.com'), false);
});

test('validateAplikasiInternal accepts valid HTTPS app and rejects invalid fields', () => {
  assert.equal(
    validateAplikasiInternal({
      nama: 'Didik.In',
      labelSingkat: 'Absensi & Harian Guru',
      deskripsi: 'Portal presensi harian dan jurnal mengajar guru.',
      url: 'https://sdn06nyiurmelambai.github.io/didik-in/',
      aksiLabel: 'Buka Didik.In',
    }),
    null
  );
  assert.notEqual(
    validateAplikasiInternal({
      nama: 'A',
      labelSingkat: 'Absensi',
      deskripsi: 'Deskripsi valid.',
      url: 'https://example.com',
      aksiLabel: 'Buka',
    }),
    null
  );
  assert.notEqual(
    validateAplikasiInternal({
      nama: 'Aplikasi',
      labelSingkat: 'Absensi',
      deskripsi: 'Deskripsi valid.',
      url: 'http://insecure.example.com',
      aksiLabel: 'Buka',
    }),
    null
  );
});

test('validateDokumentasi accepts valid data URL or HTTPS image and rejects invalid inputs', () => {
  const sampleDataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/';
  assert.equal(
    validateDokumentasi({
      judul: 'Jumat Bersih & Penataan Sudut Baca',
      keterangan: 'Kegiatan gotong royong membersihkan taman sekolah bersama siswa.',
      tanggal: '2026-12-11',
      fotoUrl: sampleDataUrl,
    }),
    null
  );
  assert.equal(
    validateDokumentasi({
      judul: 'Upacara Hari Senin',
      keterangan: 'Seluruh siswa mengikuti upacara bendera dengan tertib.',
      tanggal: '2027-01-04',
      fotoUrl: 'https://example.com/foto-upacara.jpg',
    }),
    null
  );
  assert.notEqual(
    validateDokumentasi({
      judul: 'A',
      keterangan: 'Keterangan valid kegiatan.',
      tanggal: '2026-12-11',
      fotoUrl: sampleDataUrl,
    }),
    null
  );
  assert.notEqual(
    validateDokumentasi({
      judul: 'Kegiatan Valid',
      keterangan: 'Keterangan valid kegiatan.',
      tanggal: '11-12-2026',
      fotoUrl: sampleDataUrl,
    }),
    null
  );
  assert.notEqual(
    validateDokumentasi({
      judul: 'Kegiatan Valid',
      keterangan: 'Keterangan valid kegiatan.',
      tanggal: '2026-12-11',
      fotoUrl: 'javascript:alert(1)',
    }),
    null
  );
  assert.notEqual(
    validateDokumentasi({
      judul: 'Kegiatan Valid',
      keterangan: 'Keterangan valid kegiatan.',
      tanggal: '2026-12-11',
      fotoUrl: '',
    }),
    null
  );
  assert.equal(
    validateDokumentasi({
      judul: 'Pentas Seni Sekolah',
      keterangan: 'Lima dokumentasi foto kegiatan pentas seni bersama.',
      tanggal: '2026-12-20',
      fotoUrl: sampleDataUrl,
      fotoUrls: [
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
      ],
    }),
    null
  );
  assert.notEqual(
    validateDokumentasi({
      judul: 'Terlalu Banyak Foto',
      keterangan: 'Lebih dari 5 foto tidak diperbolehkan.',
      tanggal: '2026-12-20',
      fotoUrl: sampleDataUrl,
      fotoUrls: [
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
        sampleDataUrl,
      ],
    }),
    null
  );
  assert.notEqual(
    validateDokumentasi({
      judul: 'Foto Kedua Tidak Valid',
      keterangan: 'Elemen ke-2 mengandung javascript URL.',
      tanggal: '2026-12-20',
      fotoUrl: sampleDataUrl,
      fotoUrls: [sampleDataUrl, 'javascript:alert(1)'],
    }),
    null
  );
  const bigChunk = `data:image/jpeg;base64,${'A'.repeat(220_000)}`;
  assert.notEqual(
    validateDokumentasi({
      judul: 'Total Ukuran Melebihi Batas',
      keterangan: 'Total gabungan foto melewati anggaran 1 MiB Firestore.',
      tanggal: '2026-12-20',
      fotoUrl: bigChunk,
      fotoUrls: [bigChunk, bigChunk, bigChunk, bigChunk],
    }),
    null
  );
});

test('estimateDataUrlBytes and formatBytesLabel return accurate readable sizes', () => {
  assert.equal(estimateDataUrlBytes('data:image/jpeg;base64,YWJj'), 3);
  assert.equal(estimateDataUrlBytes('invalid'), 0);
  assert.equal(formatBytesLabel(512), '512 B');
  assert.equal(formatBytesLabel(2048), '2 KB');
  assert.equal(formatBytesLabel(1572864), '1.5 MB');
});

test('validateGuru validates optional fotoUrl safely', () => {
  assert.equal(
    validateGuru({
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru PAI',
      kategori: 'Guru Mapel',
      keterangan: 'Kelas I–VI',
      accent: 'gold',
      fotoUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/',
    }),
    null
  );
  assert.equal(
    validateGuru({
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru PAI',
      kategori: 'Guru Mapel',
      keterangan: 'Kelas I–VI',
      accent: 'gold',
      fotoUrl: '',
    }),
    null
  );
  assert.notEqual(
    validateGuru({
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru PAI',
      kategori: 'Guru Mapel',
      keterangan: 'Kelas I–VI',
      accent: 'gold',
      fotoUrl: 'javascript:alert(1)',
    }),
    null
  );
  assert.equal(
    validateGuru({
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru PAI',
      kategori: 'Guru Mapel',
      keterangan: 'Kelas I–VI',
      pangkatGolongan: 'Penata / III-c',
      nip: '19850101 201001 2 001',
      accent: 'gold',
    }),
    null
  );
  assert.notEqual(
    validateGuru({
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru PAI',
      kategori: 'Guru Mapel',
      keterangan: 'Kelas I–VI',
      pangkatGolongan: 'A'.repeat(61),
      accent: 'gold',
    }),
    null
  );
  assert.notEqual(
    validateGuru({
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru PAI',
      kategori: 'Guru Mapel',
      keterangan: 'Kelas I–VI',
      nip: '1'.repeat(31),
      accent: 'gold',
    }),
    null
  );
});

test('validateAkunPenggunaCreate and validateAkunPenggunaUpdate enforce safe non-admin account rules', () => {
  assert.equal(
    validateAkunPenggunaCreate({
      displayName: 'Budi Santoso, S.Pd.SD',
      email: 'budi.guru@sdn06.sch.id',
      password: 'password123',
      peran: 'Guru',
      keterangan: 'Wali Kelas IV',
    }),
    null
  );
  assert.notEqual(
    validateAkunPenggunaCreate({
      displayName: 'Admin Duplikat',
      email: 'sdnnyiurmelambai@gmail.com',
      password: 'password123',
      peran: 'Operator',
      keterangan: '',
    }),
    null
  );
  assert.notEqual(
    validateAkunPenggunaCreate({
      displayName: 'Siti',
      email: 'siti@sdn06.sch.id',
      password: '123',
      peran: 'Guru',
      keterangan: '',
    }),
    null
  );
  assert.equal(
    validateAkunPenggunaUpdate({
      displayName: 'Siti Rahmah, S.Ag.',
      peran: 'Tendik',
      keterangan: 'Tata Usaha',
      aktif: false,
    }),
    null
  );
  assert.notEqual(
    validateAkunPenggunaUpdate({
      displayName: 'A',
      peran: 'Pengguna',
      keterangan: '',
      aktif: true,
    }),
    null
  );
});

test('validateIzinOperasional and validateSaprasItem enforce safe bounds', () => {
  assert.equal(
    validateIzinOperasional({
      nomorSk: '421.2/123/DISDIK/2020',
      tanggalSk: '2020-05-12',
      penerbit: 'Dinas Pendidikan Kabupaten Belitung Timur',
      status: 'Aktif / Berlaku Tetap',
      keterangan: 'SK pendirian dan operasional sekolah.',
      dokumenUrl: 'https://drive.google.com/file/d/abc/view',
    }),
    null
  );
  assert.notEqual(
    validateIzinOperasional({
      nomorSk: '123',
      tanggalSk: '',
      penerbit: '',
      status: '',
      keterangan: '',
      dokumenUrl: 'javascript:alert(1)',
    }),
    null
  );
  assert.equal(
    validateSaprasItem({
      nama: 'Ruang Kelas I',
      kategori: 'Ruang Kelas',
      jumlah: 6,
      satuan: 'Ruang',
      kondisi: 'Baik',
      keterangan: 'Lengkap meja, kursi, dan papan tulis.',
    }),
    null
  );
  assert.notEqual(
    validateSaprasItem({
      nama: 'A',
      kategori: 'Ruang Kelas',
      jumlah: 1,
      satuan: 'Ruang',
      kondisi: 'Baik',
      keterangan: '',
    }),
    null
  );
  assert.notEqual(
    validateSaprasItem({
      nama: 'Ruang Komputer',
      kategori: 'Teknologi',
      jumlah: -2,
      satuan: 'Unit',
      kondisi: 'Baik',
      keterangan: '',
    }),
    null
  );
});

test('validateKaldikAgenda, validateHariEfektif, and validateJadwalPenting enforce safe bounds', () => {
  assert.equal(
    validateKaldikAgenda({
      semester: 'Ganjil',
      tahunAjaran: '2026/2027',
      bulan: 'Juli 2026',
      tanggalMulai: '2026-07-13',
      tanggalSelesai: '2026-07-15',
      kegiatan: 'Hari Pertama Sekolah & MPLS',
      kategori: 'Akademik',
      keterangan: 'Pengenalan lingkungan sekolah.',
      urutan: 1,
    }),
    null
  );
  assert.notEqual(
    validateKaldikAgenda({
      semester: 'Ganjil',
      tahunAjaran: '2026/2027',
      bulan: 'Juli 2026',
      tanggalMulai: '2026-07-15',
      tanggalSelesai: '2026-07-13',
      kegiatan: 'Tanggal terbalik',
      kategori: 'Akademik',
      keterangan: '',
      urutan: 1,
    }),
    null
  );
  assert.equal(
    validateHariEfektif({
      semester: 'Ganjil',
      tahunAjaran: '2026/2027',
      bulan: 'Agustus',
      jumlahHariEfektif: 24,
      jumlahHariLibur: 1,
      jumlahMingguEfektif: 4,
      keterangan: 'Libur HUT RI',
      urutan: 2,
    }),
    null
  );
  assert.notEqual(
    validateHariEfektif({
      semester: 'Ganjil',
      tahunAjaran: '2026/2027',
      bulan: 'Agustus',
      jumlahHariEfektif: 40,
      jumlahHariLibur: 1,
      jumlahMingguEfektif: 4,
      keterangan: '',
      urutan: 2,
    }),
    null
  );
  assert.equal(
    validateJadwalPenting({
      judul: 'Upacara Hari Kemerdekaan',
      tanggal: '2026-08-17',
      waktu: '07.30 – 09.00 WIB',
      lokasi: 'Halaman Sekolah',
      peserta: 'Seluruh Guru & Siswa',
      kategori: 'Upacara',
      penanggungJawab: 'Kepala Sekolah',
      keterangan: 'Menggunakan seragam lengkap.',
    }),
    null
  );
  assert.notEqual(
    validateJadwalPenting({
      judul: 'A',
      tanggal: '17-08-2026',
      waktu: '',
      lokasi: '',
      peserta: '',
      kategori: 'Upacara',
      penanggungJawab: '',
      keterangan: '',
    }),
    null
  );
});

