import assert from 'node:assert/strict';
import test from 'node:test';
import {
  expandHolidayDatesForMonth,
  getMonthHolidays,
  getSemesterForMonth,
  getTahunAjaranForMonth,
  HARI_LIBUR_PEMERINTAH,
  hitungStatistikBulan,
  mergeHariLibur,
} from '../data/hariLiburPemerintah';
import type { HariLiburItem } from '../types/sekolah';
import { validateHariLibur } from './adminValidation';

test('HARI_LIBUR_PEMERINTAH memuat daftar SKB 3 Menteri 2026 dan 2027 yang lengkap dan unik', () => {
  const ids = new Set(HARI_LIBUR_PEMERINTAH.map((h) => h.id));
  assert.equal(ids.size, HARI_LIBUR_PEMERINTAH.length);

  const l2026 = HARI_LIBUR_PEMERINTAH.filter((h) => h.tanggal.startsWith('2026-'));
  const l2027 = HARI_LIBUR_PEMERINTAH.filter((h) => h.tanggal.startsWith('2027-'));

  assert.equal(
    l2026.filter((h) => h.jenis === 'Libur Nasional').length,
    17
  );
  assert.equal(l2026.filter((h) => h.jenis === 'Cuti Bersama').length, 8);
  assert.equal(
    l2027.filter((h) => h.jenis === 'Libur Nasional').length,
    18
  );
  assert.equal(l2027.filter((h) => h.jenis === 'Cuti Bersama').length, 8);
});

test('mergeHariLibur menimpa jadwal pemerintah dan menambah libur manual dengan urutan rapi', () => {
  const overrides: HariLiburItem[] = [
    {
      id: 'gov-2026-12-24',
      tanggal: '2026-12-24',
      tanggalSelesai: '',
      nama: 'Cuti Bersama Natal (Revisi)',
      jenis: 'Cuti Bersama',
      sumber: 'Pemerintah',
      keterangan: 'Revisi SKB',
      aktif: false,
    },
    {
      id: 'lbr-manual-1',
      tanggal: '2026-12-21',
      tanggalSelesai: '2026-12-23',
      nama: 'Libur Akhir Semester Ganjil',
      jenis: 'Libur Sekolah',
      sumber: 'Manual',
      keterangan: 'Kalender sekolah',
      aktif: true,
    },
  ];

  const merged = mergeHariLibur(HARI_LIBUR_PEMERINTAH, overrides);
  const desemberAktif = getMonthHolidays(merged, 2026, 11, false);
  assert.equal(desemberAktif.length, 2); // Libur sekolah 21-23 + Natal 25 (cuti 24 nonaktif)
  assert.equal(desemberAktif[0].id, 'lbr-manual-1');
  assert.equal(desemberAktif[1].id, 'gov-2026-12-25');

  const desemberSemua = getMonthHolidays(merged, 2026, 11, true);
  assert.equal(desemberSemua.length, 3);
  assert.equal(desemberSemua[1].nama, 'Cuti Bersama Natal (Revisi)');
  assert.equal(desemberSemua[1].aktif, false);
});

test('expandHolidayDatesForMonth dan hitungStatistikBulan menghitung hari efektif Desember 2026 dengan tepat', () => {
  // Desember 2026: 31 hari, 4 hari Minggu (6, 13, 20, 27), 4 hari Sabtu (5, 12, 19, 26)
  // Libur SKB: 24 Des (Kamis) & 25 Des (Jumat)
  const holidayMap = expandHolidayDatesForMonth(
    HARI_LIBUR_PEMERINTAH,
    2026,
    11
  );
  assert.equal(holidayMap.size, 2);
  assert.ok(holidayMap.has('2026-12-24'));
  assert.ok(holidayMap.has('2026-12-25'));

  const stats6 = hitungStatistikBulan(2026, 11, holidayMap, true);
  assert.equal(stats6.totalHariKalender, 31);
  assert.equal(stats6.hariMinggu, 4);
  assert.equal(stats6.hariLiburEfektif, 2);
  assert.equal(stats6.hariEfektif, 25); // 31 - 4 Minggu - 2 Libur

  const stats5 = hitungStatistikBulan(2026, 11, holidayMap, false);
  assert.equal(stats5.hariSabtu, 4);
  assert.equal(stats5.hariEfektif, 21); // 31 - 4 Minggu - 4 Sabtu - 2 Libur
});

test('expandHolidayDatesForMonth memotong rentang libur lintas bulan dengan benar', () => {
  const crossMonth: HariLiburItem[] = [
    {
      id: 'lbr-lintas',
      tanggal: '2026-12-28',
      tanggalSelesai: '2027-01-03',
      nama: 'Libur Semester',
      jenis: 'Libur Sekolah',
      sumber: 'Manual',
      keterangan: '',
      aktif: true,
    },
  ];
  const desMap = expandHolidayDatesForMonth(crossMonth, 2026, 11);
  const janMap = expandHolidayDatesForMonth(crossMonth, 2027, 0);
  assert.equal(desMap.size, 4); // 28, 29, 30, 31 Des
  assert.equal(janMap.size, 3); // 1, 2, 3 Jan
});

test('getSemesterForMonth dan getTahunAjaranForMonth mengikuti pola kaldik Indonesia', () => {
  assert.equal(getSemesterForMonth(6), 'Ganjil'); // Juli
  assert.equal(getSemesterForMonth(11), 'Ganjil'); // Desember
  assert.equal(getSemesterForMonth(0), 'Genap'); // Januari
  assert.equal(getTahunAjaranForMonth(2026, 11), '2026/2027');
  assert.equal(getTahunAjaranForMonth(2027, 0), '2026/2027');
});

test('validateHariLibur memvalidasi input manual dan rentang tanggal', () => {
  assert.equal(
    validateHariLibur({
      tanggal: '2026-12-28',
      tanggalSelesai: '2026-12-30',
      nama: 'Libur Akhir Tahun',
      jenis: 'Libur Sekolah',
      sumber: 'Manual',
      keterangan: '',
      aktif: true,
    }),
    null
  );

  assert.ok(
    validateHariLibur({
      tanggal: '2026-12-30',
      tanggalSelesai: '2026-12-28',
      nama: 'Salah Urutan',
      jenis: 'Libur Sekolah',
      sumber: 'Manual',
      keterangan: '',
      aktif: true,
    })
  );

  assert.ok(
    validateHariLibur({
      tanggal: '2026-12-30',
      tanggalSelesai: '',
      nama: 'A',
      jenis: 'Libur Sekolah',
      sumber: 'Manual',
      keterangan: '',
      aktif: true,
    })
  );
});
