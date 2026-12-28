import { readSheet } from 'read-excel-file/browser';
import writeXlsxFile, { type Row } from 'write-excel-file/browser';
import type { Siswa } from '../types/sekolah';
import {
  formatSafeExcelCell,
  parseCsvText,
  parseSiswaRows,
  type ParsedSiswaResult,
} from './siswaUtils';

const MAX_IMPORT_BYTES = 5 * 1024 * 1024; // 5 MB

export async function downloadSiswaTemplateXlsx(): Promise<void> {
  const headerStyle = {
    fontWeight: 'bold' as const,
    color: '#FFFFFF',
    backgroundColor: '#047857',
    align: 'center' as const,
  };

  const rows: Row[] = [
    [
      { value: 'Kelas', ...headerStyle },
      { value: 'Rombel', ...headerStyle },
      { value: 'No', ...headerStyle },
      { value: 'Nama Siswa', ...headerStyle },
      { value: 'Jenis Kelamin', ...headerStyle },
      { value: 'Tempat Lahir', ...headerStyle },
      { value: 'Tanggal Lahir', ...headerStyle },
      { value: 'NIS', ...headerStyle },
      { value: 'NISN', ...headerStyle },
    ],
    [
      { type: Number, value: 6 },
      { type: String, value: '6 A' },
      { type: Number, value: 1 },
      { type: String, value: 'Contoh Siswa Pertama' },
      { type: String, value: 'L' },
      { type: String, value: 'Manggar' },
      { type: String, value: '2015-04-12' },
      { type: String, value: '1001' },
      { type: String, value: '0151234567' },
    ],
    [
      { type: Number, value: 6 },
      { type: String, value: '6 B' },
      { type: Number, value: 1 },
      { type: String, value: 'Contoh Siswa Kedua' },
      { type: String, value: 'P' },
      { type: String, value: 'Lalang' },
      { type: String, value: '2015-08-21' },
      { type: String, value: '1002' },
      { type: String, value: '0157654321' },
    ],
  ];

  await writeXlsxFile(rows, {
    sheet: 'Data Siswa',
    columns: [
      { width: 9 },
      { width: 12 },
      { width: 7 },
      { width: 32 },
      { width: 16 },
      { width: 18 },
      { width: 16 },
      { width: 14 },
      { width: 16 },
    ],
  }).toFile('Template_Rombel_Siswa_SDN06.xlsx');
}

export async function exportSiswaListXlsx(siswaList: Siswa[]): Promise<void> {
  const headerStyle = {
    fontWeight: 'bold' as const,
    color: '#FFFFFF',
    backgroundColor: '#047857',
  };

  const rows: Row[] = [
    [
      { value: 'Kelas', ...headerStyle },
      { value: 'Rombel', ...headerStyle },
      { value: 'No', ...headerStyle },
      { value: 'Nama Siswa', ...headerStyle },
      { value: 'Jenis Kelamin', ...headerStyle },
      { value: 'Tempat Lahir', ...headerStyle },
      { value: 'Tanggal Lahir', ...headerStyle },
      { value: 'NIS', ...headerStyle },
      { value: 'NISN', ...headerStyle },
    ],
    ...siswaList.map((s) => [
      { type: Number, value: s.kelas },
      { type: String, value: formatSafeExcelCell(s.rombel) },
      { type: Number, value: s.noUrut },
      { type: String, value: formatSafeExcelCell(s.nama) },
      { type: String, value: s.jenisKelamin },
      { type: String, value: formatSafeExcelCell(s.tempatLahir) },
      { type: String, value: formatSafeExcelCell(s.tanggalLahir) },
      { type: String, value: formatSafeExcelCell(s.nis) },
      { type: String, value: formatSafeExcelCell(s.nisn) },
    ]),
  ];

  await writeXlsxFile(rows, {
    sheet: 'Data Siswa',
    columns: [
      { width: 9 },
      { width: 12 },
      { width: 7 },
      { width: 32 },
      { width: 16 },
      { width: 18 },
      { width: 16 },
      { width: 14 },
      { width: 16 },
    ],
  }).toFile('Data_Rombel_Siswa_SDN06.xlsx');
}

export async function parseSiswaImportFile(
  file: File,
  fallbackKelas?: number,
  fallbackRombel?: string
): Promise<ParsedSiswaResult> {
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error('Ukuran file maksimal 5 MB.');
  }

  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.xlsx')) {
    const rawRows = await readSheet(file);
    return parseSiswaRows(rawRows as unknown[][], fallbackKelas, fallbackRombel);
  }
  if (lowerName.endsWith('.csv')) {
    const text = await file.text();
    const rawRows = parseCsvText(text);
    return parseSiswaRows(rawRows, fallbackKelas, fallbackRombel);
  }

  throw new Error(
    'Format file tidak didukung. Gunakan file Excel (.xlsx) atau .csv.'
  );
}
