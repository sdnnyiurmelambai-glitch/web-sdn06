import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortSiswa,
  formatSafeExcelCell,
  getAvailableRombels,
  normalizeJenisKelamin,
  normalizeKelas,
  normalizeRombel,
  normalizeTanggalLahir,
  parseCsvText,
  parseSiswaRows,
  validateSiswaDraft,
} from './siswaUtils';
import type { Siswa } from '../types/sekolah';

test('normalizeKelas, normalizeRombel, and normalizeJenisKelamin handle Indonesian Excel variations', () => {
  assert.equal(normalizeKelas(6), 6);
  assert.equal(normalizeKelas('Kelas 6'), 6);
  assert.equal(normalizeKelas('6 B'), 6);
  assert.equal(normalizeKelas(9), null);

  assert.equal(normalizeRombel('6a', 6), '6 A');
  assert.equal(normalizeRombel('B', 6), '6 B');
  assert.equal(normalizeRombel('  6   b  ', 6), '6 B');
  assert.equal(normalizeRombel('', 4), '4 A');

  assert.equal(normalizeJenisKelamin('Laki-laki'), 'L');
  assert.equal(normalizeJenisKelamin('l'), 'L');
  assert.equal(normalizeJenisKelamin('Perempuan'), 'P');
  assert.equal(normalizeJenisKelamin('PR'), 'P');
  assert.equal(normalizeJenisKelamin('X'), null);
});

test('normalizeTanggalLahir converts Date, Excel serial, and DD/MM/YYYY cleanly', () => {
  assert.equal(normalizeTanggalLahir('2015-04-12'), '2015-04-12');
  assert.equal(normalizeTanggalLahir('12/04/2015'), '2015-04-12');
  assert.equal(normalizeTanggalLahir('5-8-2016'), '2016-08-05');
  assert.equal(normalizeTanggalLahir(new Date(2015, 3, 12)), '2015-04-12');
  assert.equal(normalizeTanggalLahir(''), '');
});

test('parseSiswaRows parses template headers including Indonesian typos and reports invalid rows', () => {
  const rows = [
    ['Kelas', 'Rombel', 'No', 'Nama Siswa', 'Jenis Kelamin', 'Tempat Lahit', 'Tanggal Lahir', 'NIS', 'NISN'],
    [6, '6 A', 1, 'Ahmad Fauzi', 'L', 'Manggar', '2015-04-12', '1001', '0151234567'],
    ['Kelas 6', '6b', 2, 'Siti Aminah', 'Perempuan', 'Lalang', '21/08/2015', 1002, '0157654321'],
    [6, '6 A', 3, 'Tanpa JK', 'Tidak Jelas', 'Manggar', '2015-01-01', '', ''],
  ];

  const result = parseSiswaRows(rows);
  assert.equal(result.valid.length, 2);
  assert.equal(result.errors.length, 1);
  assert.equal(result.valid[0].rombel, '6 A');
  assert.equal(result.valid[1].rombel, '6 B');
  assert.equal(result.valid[1].jenisKelamin, 'P');
  assert.equal(result.valid[1].tanggalLahir, '2015-08-21');
  assert.equal(result.valid[1].nis, '1002');
});

test('parseCsvText handles semicolon delimiters from Indonesian Excel exports', () => {
  const csv = 'Kelas;Rombel;No;Nama Siswa;Jenis Kelamin;Tempat Lahir;Tanggal Lahir;NIS;NISN\n6;6 A;1;"Budi, S";L;Manggar;2015-02-03;101;0150001111';
  const rows = parseCsvText(csv);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][3], 'Budi, S');
});

test('filterAndSortSiswa and getAvailableRombels filter accurately', () => {
  const sample: Siswa[] = [
    {
      id: '1',
      kelas: 6,
      rombel: '6 B',
      noUrut: 1,
      nama: 'Zahra',
      jenisKelamin: 'P',
      tempatLahir: 'Manggar',
      tanggalLahir: '2015-03-01',
      nis: '201',
      nisn: '0150000201',
    },
    {
      id: '2',
      kelas: 6,
      rombel: '6 A',
      noUrut: 2,
      nama: 'Bima',
      jenisKelamin: 'L',
      tempatLahir: 'Lalang',
      tanggalLahir: '2015-01-10',
      nis: '102',
      nisn: '0150000102',
    },
    {
      id: '3',
      kelas: 6,
      rombel: '6 A',
      noUrut: 1,
      nama: 'Adit',
      jenisKelamin: 'L',
      tempatLahir: 'Manggar',
      tanggalLahir: '2015-02-15',
      nis: '101',
      nisn: '0150000101',
    },
  ];

  assert.deepEqual(getAvailableRombels(sample, 6), ['6 A', '6 B']);
  assert.deepEqual(
    filterAndSortSiswa(sample, 6, '6 A', '').map((s) => s.nama),
    ['Adit', 'Bima']
  );
  assert.deepEqual(
    filterAndSortSiswa(sample, 'Semua', 'Semua', '0150000201').map((s) => s.nama),
    ['Zahra']
  );
});

test('validateSiswaDraft and formatSafeExcelCell enforce safety', () => {
  assert.equal(formatSafeExcelCell('=CMD()'), "'=CMD()");
  assert.equal(formatSafeExcelCell('Manggar'), 'Manggar');
  assert.notEqual(
    validateSiswaDraft({
      kelas: 7,
      rombel: '7 A',
      noUrut: 1,
      nama: 'Invalid Kelas',
      jenisKelamin: 'L',
      tempatLahir: '',
      tanggalLahir: '',
      nis: '',
      nisn: '',
    }),
    null
  );
});
