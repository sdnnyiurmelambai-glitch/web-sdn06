import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  filterGuru,
  filterPengumuman,
  formatTanggalIndonesia,
  getInitials,
  isFotoSekolahSapras,
  parseSectionId,
  partitionDokumentasi,
} from './sekolah';
import type {
  DokumentasiKegiatan,
  GuruTendik,
  Pengumuman,
} from '../types/sekolah';

const SAMPLE_GURU: GuruTendik[] = [
  {
    id: '1',
    nama: 'Hj. Ratna Sari Dewi, S.Pd.SD',
    jabatan: 'Kepala Sekolah',
    kategori: 'Pimpinan',
    keterangan: 'Pembina Utama Muda',
  },
  {
    id: '2',
    nama: 'Budi Santoso, S.Pd.',
    jabatan: 'Guru Kelas IV',
    kategori: 'Guru Kelas',
    keterangan: 'Wali Kelas IV',
  },
  {
    id: '3',
    nama: 'Siti Rahmah, S.Ag.',
    jabatan: 'Guru Pendidikan Agama Islam',
    kategori: 'Guru Mapel',
    keterangan: 'Kelas I–VI',
  },
  {
    id: '4',
    nama: 'Andi Saputra, S.Kom.',
    jabatan: 'Operator Sekolah',
    kategori: 'Tendik',
    keterangan: 'Dapodik & Administrasi',
  },
];

const SAMPLE_PENGUMUMAN: Pengumuman[] = [
  {
    id: 'p1',
    judul: 'Libur Semester Ganjil',
    tanggal: '2026-12-20',
    kategori: 'Libur',
    ringkasan: 'Jadwal libur akhir semester.',
    isiLengkap: ['Isi pengumuman libur.'],
    penulis: 'Tata Usaha',
  },
  {
    id: 'p2',
    judul: 'Persiapan Semester Genap',
    tanggal: '2026-12-27',
    kategori: 'Info',
    ringkasan: 'Info daftar ulang dan masuk sekolah.',
    isiLengkap: ['Isi info semester genap.'],
    penulis: 'Kepala Sekolah',
  },
  {
    id: 'p3',
    judul: 'Kerja Bakti Jumat Bersih',
    tanggal: '2026-12-22',
    kategori: 'Kegiatan',
    ringkasan: 'Kegiatan kebersihan halaman sekolah.',
    isiLengkap: ['Isi kegiatan.'],
    penulis: 'Koordinator Adiwiyata',
  },
];

test('getInitials strips Indonesian academic and religious titles accurately', () => {
  assert.equal(getInitials('Hj. Ratna Sari Dewi, S.Pd.SD'), 'RS');
  assert.equal(getInitials('H. Ahmad Fauzi, M.Pd.'), 'AF');
  assert.equal(getInitials('Drs. Hendra Gunawan'), 'HG');
  assert.equal(getInitials('Siti, S.Pd.'), 'SI');
  assert.equal(getInitials(''), 'SD');
});

test('filterGuru returns all or only matching category', () => {
  assert.equal(filterGuru(SAMPLE_GURU, 'Semua').length, 4);
  assert.deepEqual(
    filterGuru(SAMPLE_GURU, 'Guru Kelas').map((g) => g.id),
    ['2']
  );
  assert.deepEqual(
    filterGuru(SAMPLE_GURU, 'Tendik').map((g) => g.id),
    ['4']
  );
});

test('filterPengumuman filters by category and sorts newest first', () => {
  const allSorted = filterPengumuman(SAMPLE_PENGUMUMAN, 'Semua');
  assert.deepEqual(
    allSorted.map((p) => p.id),
    ['p2', 'p3', 'p1']
  );
  assert.deepEqual(
    filterPengumuman(SAMPLE_PENGUMUMAN, 'Libur').map((p) => p.id),
    ['p1']
  );
});

test('formatTanggalIndonesia converts ISO dates into readable Indonesian format', () => {
  assert.equal(formatTanggalIndonesia('2026-12-27'), '27 Desember 2026');
  assert.equal(formatTanggalIndonesia('2027-01-04'), '4 Januari 2027');
  assert.equal(formatTanggalIndonesia('invalid'), 'invalid');
});

test('buildWhatsAppUrl normalizes Indonesian local and international numbers', () => {
  assert.equal(
    buildWhatsAppUrl('0812-3456-7890', 'Halo SDN 06'),
    'https://wa.me/6281234567890?text=Halo%20SDN%2006'
  );
  assert.equal(
    buildWhatsAppUrl('+62 812 3456 7890', 'Selamat pagi'),
    'https://wa.me/6281234567890?text=Selamat%20pagi'
  );
});

test('parseSectionId maps valid hashes and defaults unknown hashes to beranda', () => {
  assert.equal(parseSectionId('#beranda'), 'beranda');
  assert.equal(parseSectionId('#PROFIL'), 'profil');
  assert.equal(parseSectionId('#rombel'), 'rombel');
  assert.equal(parseSectionId('#kaldik'), 'kaldik');
  assert.equal(parseSectionId('dokumentasi'), 'dokumentasi');
  assert.equal(parseSectionId('#aplikasi'), 'aplikasi');
  assert.equal(parseSectionId('#kontak'), 'kontak');
  assert.equal(parseSectionId(''), 'beranda');
  assert.equal(parseSectionId('#tidak-ada'), 'beranda');
});

test('partitionDokumentasi memisahkan foto sekolah Sapras dari dokumentasi kegiatan', () => {
  const items: DokumentasiKegiatan[] = [
    {
      id: 'dok-2026-12-01-upacara-abc',
      judul: 'Upacara Bendera',
      keterangan: 'Kegiatan rutin Senin pagi',
      tanggal: '2026-12-01',
      fotoUrl: 'https://example.com/upacara.jpg',
    },
    {
      id: 'sapras-foto-2026-12-02-perpustakaan-xyz',
      judul: 'Ruang Perpustakaan',
      keterangan: 'Fasilitas baca siswa',
      tanggal: '2026-12-02',
      fotoUrl: 'https://example.com/perpus.jpg',
    },
  ];
  assert.equal(isFotoSekolahSapras(items[0]), false);
  assert.equal(isFotoSekolahSapras(items[1]), true);

  const { kegiatan, fotoSekolah } = partitionDokumentasi(items);
  assert.deepEqual(
    kegiatan.map((d) => d.id),
    ['dok-2026-12-01-upacara-abc']
  );
  assert.deepEqual(
    fotoSekolah.map((d) => d.id),
    ['sapras-foto-2026-12-02-perpustakaan-xyz']
  );
});

