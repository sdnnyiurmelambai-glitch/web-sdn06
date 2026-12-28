import type { JenisKelamin, Siswa, SiswaDraft } from '../types/sekolah';

export const KELAS_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

export function normalizeKelas(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const rounded = Math.round(raw);
    return rounded >= 1 && rounded <= 6 ? rounded : null;
  }
  const text = String(raw ?? '').trim();
  const match = text.match(/([1-6])/);
  if (!match) return null;
  const num = Number(match[1]);
  return num >= 1 && num <= 6 ? num : null;
}

export function normalizeRombel(raw: unknown, kelas: number): string {
  const text = String(raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
  if (!text) return `${kelas} A`;
  // Jika hanya menulis huruf seperti "A" atau "B", otomatis jadikan "6 A"
  if (/^[A-Z]$/.test(text)) {
    return `${kelas} ${text}`;
  }
  // Jika menulis "6A", otomatis jadikan "6 A"
  const compact = text.match(/^([1-6])([A-Z]{1,3})$/);
  if (compact) {
    return `${compact[1]} ${compact[2]}`;
  }
  return text.slice(0, 20);
}

export function normalizeJenisKelamin(raw: unknown): JenisKelamin | null {
  const text = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (!text) return null;
  if (
    text === 'l' ||
    text === 'lk' ||
    text === 'laki' ||
    text.startsWith('laki') ||
    text === 'male' ||
    text === 'm'
  ) {
    return 'L';
  }
  if (
    text === 'p' ||
    text === 'pr' ||
    text.startsWith('perempuan') ||
    text === 'female' ||
    text === 'f' ||
    text === 'w'
  ) {
    return 'P';
  }
  return null;
}

export function normalizeTanggalLahir(raw: unknown): string {
  if (raw === null || raw === undefined || raw === '') return '';

  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getFullYear();
    const m = String(raw.getMonth() + 1).padStart(2, '0');
    const d = String(raw.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // Serial tanggal Excel jika terbaca sebagai angka
  if (typeof raw === 'number' && raw > 1000 && raw < 80000) {
    const epoch = new Date(Date.UTC(1899, 11, 30));
    epoch.setUTCDate(epoch.getUTCDate() + Math.floor(raw));
    const y = epoch.getUTCFullYear();
    const m = String(epoch.getUTCMonth() + 1).padStart(2, '0');
    const d = String(epoch.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const text = String(raw).trim();
  // Format ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return text;
  }
  // Format DD/MM/YYYY atau DD-MM-YYYY
  const dmy = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const d = dmy[1].padStart(2, '0');
    const m = dmy[2].padStart(2, '0');
    const y = dmy[3];
    return `${y}-${m}-${d}`;
  }
  return text.slice(0, 20);
}

export function cleanIdCode(raw: unknown, maxLen: number): string {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return String(Math.trunc(raw)).slice(0, maxLen);
  }
  return String(raw)
    .trim()
    .replace(/^'+/, '')
    .slice(0, maxLen);
}

export function validateSiswaDraft(draft: SiswaDraft): string | null {
  if (!Number.isInteger(draft.kelas) || draft.kelas < 1 || draft.kelas > 6) {
    return 'Kelas harus berupa angka 1 sampai 6.';
  }
  if (draft.rombel.trim().length < 1 || draft.rombel.trim().length > 20) {
    return 'Rombel wajib diisi (maks. 20 karakter, contoh: 6 A).';
  }
  if (
    !Number.isFinite(draft.noUrut) ||
    draft.noUrut < 1 ||
    draft.noUrut > 999
  ) {
    return 'Nomor urut harus antara 1 sampai 999.';
  }
  if (draft.nama.trim().length < 2 || draft.nama.trim().length > 120) {
    return 'Nama siswa wajib diisi (2–120 karakter).';
  }
  if (draft.jenisKelamin !== 'L' && draft.jenisKelamin !== 'P') {
    return 'Jenis kelamin harus L (Laki-laki) atau P (Perempuan).';
  }
  if (draft.tempatLahir.trim().length > 80) {
    return 'Tempat lahir maksimal 80 karakter.';
  }
  if (draft.tanggalLahir.trim().length > 20) {
    return 'Tanggal lahir maksimal 20 karakter.';
  }
  if (draft.nis.trim().length > 30) {
    return 'NIS maksimal 30 karakter.';
  }
  if (draft.nisn.trim().length > 20) {
    return 'NISN maksimal 20 karakter.';
  }
  return null;
}

export function formatJenisKelaminLabel(jk: JenisKelamin): string {
  return jk === 'L' ? 'Laki-laki' : 'Perempuan';
}

export function formatSafeExcelCell(value: string): string {
  // Cegah formula injection saat dibuka kembali di Excel
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

export interface ParsedSiswaResult {
  valid: SiswaDraft[];
  errors: { rowNumber: number; reason: string }[];
}

function matchHeaderKey(header: string): string | null {
  const h = header
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (!h) return null;
  if (h === 'kelas' || h === 'tingkat') return 'kelas';
  if (h === 'rombel' || h === 'rombonganbelajar' || h === 'namarombel') {
    return 'rombel';
  }
  if (h === 'no' || h === 'nomor' || h === 'nourut') return 'noUrut';
  if (
    h === 'namasiswa' ||
    h === 'nama' ||
    h === 'namalengkap' ||
    h === 'namapesertadidik'
  ) {
    return 'nama';
  }
  if (h === 'jeniskelamin' || h === 'jk' || h === 'lp' || h === 'gender') {
    return 'jenisKelamin';
  }
  if (h === 'tempatlahir' || h === 'tempatlahit' || h === 'tmplahir') {
    return 'tempatLahir';
  }
  if (h === 'tanggallahir' || h === 'tgllahir' || h === 'ttl') {
    return 'tanggalLahir';
  }
  if (h === 'nis') return 'nis';
  if (h === 'nisn') return 'nisn';
  return null;
}

export function parseSiswaRows(
  rows: unknown[][],
  fallbackKelas?: number,
  fallbackRombel?: string
): ParsedSiswaResult {
  const valid: SiswaDraft[] = [];
  const errors: { rowNumber: number; reason: string }[] = [];

  if (rows.length === 0) {
    return { valid, errors };
  }

  // Deteksi baris header pada 5 baris pertama
  let headerRowIdx = 0;
  let colMap: Record<string, number> = {};

  for (let r = 0; r < Math.min(rows.length, 5); r++) {
    const candidate: Record<string, number> = {};
    const cells = rows[r] ?? [];
    cells.forEach((cell, idx) => {
      const key = matchHeaderKey(String(cell ?? ''));
      if (key && candidate[key] === undefined) {
        candidate[key] = idx;
      }
    });
    if (candidate.nama !== undefined) {
      headerRowIdx = r;
      colMap = candidate;
      break;
    }
  }

  // Jika header tidak ditemukan, gunakan urutan default template:
  // Kelas | Rombel | No | Nama Siswa | Jenis Kelamin | Tempat Lahir | Tanggal Lahir | NIS | NISN
  const hasDetectedHeader = colMap.nama !== undefined;
  const startRow = hasDetectedHeader ? headerRowIdx + 1 : 0;
  if (!hasDetectedHeader) {
    colMap = {
      kelas: 0,
      rombel: 1,
      noUrut: 2,
      nama: 3,
      jenisKelamin: 4,
      tempatLahir: 5,
      tanggalLahir: 6,
      nis: 7,
      nisn: 8,
    };
  }

  for (let r = startRow; r < rows.length; r++) {
    const row = rows[r] ?? [];
    const hasAnyValue = row.some((c) => String(c ?? '').trim() !== '');
    if (!hasAnyValue) continue;

    const getCell = (key: string) =>
      colMap[key] !== undefined ? row[colMap[key]] : undefined;

    const kelasVal =
      normalizeKelas(getCell('kelas')) ??
      (fallbackKelas ? normalizeKelas(fallbackKelas) : null);

    if (!kelasVal) {
      errors.push({
        rowNumber: r + 1,
        reason: 'Kolom Kelas tidak valid (gunakan angka 1–6).',
      });
      continue;
    }

    const rawRombel = getCell('rombel');
    const rombelVal =
      rawRombel !== undefined && String(rawRombel).trim() !== ''
        ? normalizeRombel(rawRombel, kelasVal)
        : fallbackRombel
          ? normalizeRombel(fallbackRombel, kelasVal)
          : `${kelasVal} A`;

    const namaVal = String(getCell('nama') ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 120);

    const jkVal = normalizeJenisKelamin(getCell('jenisKelamin'));
    if (!jkVal) {
      errors.push({
        rowNumber: r + 1,
        reason: `Jenis kelamin "${String(getCell('jenisKelamin') ?? '')}" tidak dikenali (gunakan L atau P).`,
      });
      continue;
    }

    const rawNo = Number(getCell('noUrut'));
    const noUrutVal =
      Number.isFinite(rawNo) && rawNo >= 1 && rawNo <= 999
        ? Math.round(rawNo)
        : valid.length + 1;

    const draft: SiswaDraft = {
      kelas: kelasVal,
      rombel: rombelVal,
      noUrut: noUrutVal,
      nama: namaVal,
      jenisKelamin: jkVal,
      tempatLahir: String(getCell('tempatLahir') ?? '').trim().slice(0, 80),
      tanggalLahir: normalizeTanggalLahir(getCell('tanggalLahir')),
      nis: cleanIdCode(getCell('nis'), 30),
      nisn: cleanIdCode(getCell('nisn'), 20),
    };

    const err = validateSiswaDraft(draft);
    if (err) {
      errors.push({ rowNumber: r + 1, reason: err });
      continue;
    }

    valid.push(draft);
  }

  return { valid, errors };
}

export function parseCsvText(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/)[0] ?? '';
  const delimiter =
    (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0)
      ? ';'
      : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

export function getAvailableRombels(
  siswaList: Siswa[],
  kelasFilter: number | 'Semua'
): string[] {
  const set = new Set<string>();
  siswaList.forEach((s) => {
    if (kelasFilter === 'Semua' || s.kelas === kelasFilter) {
      set.add(s.rombel);
    }
  });
  return Array.from(set).sort((a, b) =>
    a.localeCompare(b, 'id', { numeric: true })
  );
}

export function filterAndSortSiswa(
  siswaList: Siswa[],
  kelasFilter: number | 'Semua',
  rombelFilter: string,
  searchQuery: string
): Siswa[] {
  const q = searchQuery.trim().toLowerCase();
  const filtered = siswaList.filter((s) => {
    if (kelasFilter !== 'Semua' && s.kelas !== kelasFilter) return false;
    if (rombelFilter !== 'Semua' && s.rombel !== rombelFilter) return false;
    if (q) {
      const hay = `${s.nama} ${s.nis} ${s.nisn} ${s.tempatLahir} ${s.rombel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (a.kelas !== b.kelas) return a.kelas - b.kelas;
    const rombelCmp = a.rombel.localeCompare(b.rombel, 'id', { numeric: true });
    if (rombelCmp !== 0) return rombelCmp;
    if (a.noUrut !== b.noUrut) return a.noUrut - b.noUrut;
    return a.nama.localeCompare(b.nama, 'id');
  });
}
