import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidAdminEmail,
  normalizeLinesToList,
  sanitizeDocId,
  validateAplikasiInternal,
  validateGuru,
  validatePengumuman,
  validateSchoolProfile,
  type SchoolProfileDraft,
} from './adminValidation';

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
