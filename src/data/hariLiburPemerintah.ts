import type {
  HariLiburItem,
  HariLiburJenis,
  SemesterType,
} from '../types/sekolah';

export const NAMA_BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const NAMA_HARI_SINGKAT_ID = [
  'Sen',
  'Sel',
  'Rab',
  'Kam',
  'Jum',
  'Sab',
  'Min',
] as const;

/**
 * Daftar Hari Libur Nasional & Cuti Bersama resmi Pemerintah RI (SKB 3 Menteri)
 * untuk tahun 2026 dan 2027. Admin dapat menyesuaikan, menonaktifkan, atau
 * menambahkan libur manual melalui Portal Admin → Hari Efektif.
 */
export const HARI_LIBUR_PEMERINTAH: HariLiburItem[] = [
  // === TAHUN 2026 — 17 Libur Nasional + 8 Cuti Bersama ===
  {
    id: 'gov-2026-01-01',
    tanggal: '2026-01-01',
    tanggalSelesai: '',
    nama: 'Tahun Baru 2026 Masehi',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-01-16',
    tanggal: '2026-01-16',
    tanggalSelesai: '',
    nama: 'Isra Mikraj Nabi Muhammad SAW',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-02-16',
    tanggal: '2026-02-16',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Tahun Baru Imlek 2577 Kongzili',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-02-17',
    tanggal: '2026-02-17',
    tanggalSelesai: '',
    nama: 'Tahun Baru Imlek 2577 Kongzili',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-18',
    tanggal: '2026-03-18',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Suci Nyepi (Tahun Baru Saka 1948)',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-19',
    tanggal: '2026-03-19',
    tanggalSelesai: '',
    nama: 'Hari Suci Nyepi (Tahun Baru Saka 1948)',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-20',
    tanggal: '2026-03-20',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Idulfitri 1447 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-21',
    tanggal: '2026-03-21',
    tanggalSelesai: '',
    nama: 'Hari Raya Idulfitri 1447 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-22',
    tanggal: '2026-03-22',
    tanggalSelesai: '',
    nama: 'Hari Raya Idulfitri 1447 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-23',
    tanggal: '2026-03-23',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Idulfitri 1447 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-03-24',
    tanggal: '2026-03-24',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Idulfitri 1447 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-04-03',
    tanggal: '2026-04-03',
    tanggalSelesai: '',
    nama: 'Wafat Yesus Kristus',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-04-05',
    tanggal: '2026-04-05',
    tanggalSelesai: '',
    nama: 'Kebangkitan Yesus Kristus (Paskah)',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-05-01',
    tanggal: '2026-05-01',
    tanggalSelesai: '',
    nama: 'Hari Buruh Internasional',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-05-14',
    tanggal: '2026-05-14',
    tanggalSelesai: '',
    nama: 'Kenaikan Yesus Kristus',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-05-15',
    tanggal: '2026-05-15',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Kenaikan Yesus Kristus',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-05-27',
    tanggal: '2026-05-27',
    tanggalSelesai: '',
    nama: 'Hari Raya Iduladha 1447 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-05-28',
    tanggal: '2026-05-28',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Iduladha 1447 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-05-31',
    tanggal: '2026-05-31',
    tanggalSelesai: '',
    nama: 'Hari Raya Waisak 2570 BE',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-06-01',
    tanggal: '2026-06-01',
    tanggalSelesai: '',
    nama: 'Hari Lahir Pancasila',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-06-16',
    tanggal: '2026-06-16',
    tanggalSelesai: '',
    nama: '1 Muharam Tahun Baru Islam 1448 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-08-17',
    tanggal: '2026-08-17',
    tanggalSelesai: '',
    nama: 'Proklamasi Kemerdekaan RI',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-08-25',
    tanggal: '2026-08-25',
    tanggalSelesai: '',
    nama: 'Maulid Nabi Muhammad SAW',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-12-24',
    tanggal: '2026-12-24',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Kelahiran Yesus Kristus (Natal)',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },
  {
    id: 'gov-2026-12-25',
    tanggal: '2026-12-25',
    tanggalSelesai: '',
    nama: 'Kelahiran Yesus Kristus (Natal)',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2026',
    aktif: true,
  },

  // === TAHUN 2027 — 18 Libur Nasional + 8 Cuti Bersama ===
  {
    id: 'gov-2027-01-01',
    tanggal: '2027-01-01',
    tanggalSelesai: '',
    nama: 'Tahun Baru 2027 Masehi',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-01-05',
    tanggal: '2027-01-05',
    tanggalSelesai: '',
    nama: 'Isra Mikraj Nabi Muhammad SAW 1448 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-02-05',
    tanggal: '2027-02-05',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Tahun Baru Imlek 2578 Kongzili',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-02-06',
    tanggal: '2027-02-06',
    tanggalSelesai: '',
    nama: 'Tahun Baru Imlek 2578 Kongzili',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-08',
    tanggal: '2027-03-08',
    tanggalSelesai: '',
    nama: 'Hari Suci Nyepi (Tahun Baru Saka 1949)',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-09',
    tanggal: '2027-03-09',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Idulfitri 1448 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-10',
    tanggal: '2027-03-10',
    tanggalSelesai: '',
    nama: 'Hari Raya Idulfitri 1448 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-11',
    tanggal: '2027-03-11',
    tanggalSelesai: '',
    nama: 'Hari Raya Idulfitri 1448 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-12',
    tanggal: '2027-03-12',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Idulfitri 1448 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-15',
    tanggal: '2027-03-15',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Idulfitri 1448 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-25',
    tanggal: '2027-03-25',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Wafat Yesus Kristus',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-26',
    tanggal: '2027-03-26',
    tanggalSelesai: '',
    nama: 'Wafat Yesus Kristus',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-03-28',
    tanggal: '2027-03-28',
    tanggalSelesai: '',
    nama: 'Kebangkitan Yesus Kristus (Paskah)',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-05-01',
    tanggal: '2027-05-01',
    tanggalSelesai: '',
    nama: 'Hari Buruh Internasional',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-05-06',
    tanggal: '2027-05-06',
    tanggalSelesai: '',
    nama: 'Kenaikan Yesus Kristus',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-05-17',
    tanggal: '2027-05-17',
    tanggalSelesai: '',
    nama: 'Hari Raya Iduladha 1448 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-05-18',
    tanggal: '2027-05-18',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Iduladha 1448 H',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-05-19',
    tanggal: '2027-05-19',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Hari Raya Waisak 2571 BE',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-05-20',
    tanggal: '2027-05-20',
    tanggalSelesai: '',
    nama: 'Hari Raya Waisak 2571 BE',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-06-01',
    tanggal: '2027-06-01',
    tanggalSelesai: '',
    nama: 'Hari Lahir Pancasila',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-06-06',
    tanggal: '2027-06-06',
    tanggalSelesai: '',
    nama: '1 Muharam Tahun Baru Islam 1449 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-08-15',
    tanggal: '2027-08-15',
    tanggalSelesai: '',
    nama: 'Maulid Nabi Muhammad SAW 1449 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-08-17',
    tanggal: '2027-08-17',
    tanggalSelesai: '',
    nama: 'Proklamasi Kemerdekaan RI',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-12-24',
    tanggal: '2027-12-24',
    tanggalSelesai: '',
    nama: 'Cuti Bersama Kelahiran Yesus Kristus (Natal)',
    jenis: 'Cuti Bersama',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-12-25',
    tanggal: '2027-12-25',
    tanggalSelesai: '',
    nama: 'Kelahiran Yesus Kristus (Natal)',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
  {
    id: 'gov-2027-12-26',
    tanggal: '2027-12-26',
    tanggalSelesai: '',
    nama: 'Isra Mikraj Nabi Muhammad SAW 1449 H',
    jenis: 'Libur Nasional',
    sumber: 'Pemerintah',
    keterangan: 'SKB 3 Menteri Tahun 2027',
    aktif: true,
  },
];

const JENIS_PRIORITY: Record<HariLiburJenis, number> = {
  'Libur Nasional': 1,
  'Cuti Bersama': 2,
  'Libur Sekolah': 3,
  'Perubahan/Lainnya': 4,
};

export function isGovPresetId(id: string): boolean {
  return id.startsWith('gov-');
}

export function formatIsoDate(
  year: number,
  monthIndex: number,
  day: number
): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function mergeHariLibur(
  presets: HariLiburItem[],
  cloudItems: HariLiburItem[]
): HariLiburItem[] {
  const byId = new Map<string, HariLiburItem>();
  for (const item of presets) {
    byId.set(item.id, item);
  }
  for (const item of cloudItems) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values()).sort((a, b) => {
    if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
    const pa = JENIS_PRIORITY[a.jenis] ?? 9;
    const pb = JENIS_PRIORITY[b.jenis] ?? 9;
    if (pa !== pb) return pa - pb;
    return a.nama.localeCompare(b.nama, 'id');
  });
}

function parseIsoUtc(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  return Date.UTC(y, m, d);
}

/**
 * Mengembalikan peta tanggal ISO ('YYYY-MM-DD') → daftar HariLiburItem aktif
 * khusus untuk bulan & tahun yang diminta.
 */
export function expandHolidayDatesForMonth(
  items: HariLiburItem[],
  year: number,
  monthIndex: number
): Map<string, HariLiburItem[]> {
  const map = new Map<string, HariLiburItem[]>();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const monthStart = Date.UTC(year, monthIndex, 1);
  const monthEnd = Date.UTC(year, monthIndex, daysInMonth);
  const dayMs = 24 * 60 * 60 * 1000;

  for (const item of items) {
    if (!item.aktif) continue;
    const startMs = parseIsoUtc(item.tanggal);
    if (startMs === null) continue;
    const endRaw = item.tanggalSelesai ? parseIsoUtc(item.tanggalSelesai) : startMs;
    const endMs = endRaw !== null && endRaw >= startMs ? endRaw : startMs;

    if (endMs < monthStart || startMs > monthEnd) continue;

    const clampedStart = Math.max(startMs, monthStart);
    const clampedEnd = Math.min(endMs, monthEnd);

    for (let t = clampedStart; t <= clampedEnd; t += dayMs) {
      const dt = new Date(t);
      const iso = formatIsoDate(
        dt.getUTCFullYear(),
        dt.getUTCMonth(),
        dt.getUTCDate()
      );
      const existing = map.get(iso);
      if (existing) {
        existing.push(item);
      } else {
        map.set(iso, [item]);
      }
    }
  }

  return map;
}

export function getMonthHolidays(
  items: HariLiburItem[],
  year: number,
  monthIndex: number,
  includeInactive = false
): HariLiburItem[] {
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const monthStartStr = formatIsoDate(year, monthIndex, 1);
  const monthEndStr = formatIsoDate(year, monthIndex, daysInMonth);

  return items
    .filter((item) => {
      if (!includeInactive && !item.aktif) return false;
      const end =
        item.tanggalSelesai && item.tanggalSelesai >= item.tanggal
          ? item.tanggalSelesai
          : item.tanggal;
      return item.tanggal <= monthEndStr && end >= monthStartStr;
    })
    .sort((a, b) => {
      if (a.tanggal !== b.tanggal) return a.tanggal.localeCompare(b.tanggal);
      const pa = JENIS_PRIORITY[a.jenis] ?? 9;
      const pb = JENIS_PRIORITY[b.jenis] ?? 9;
      if (pa !== pb) return pa - pb;
      return a.nama.localeCompare(b.nama, 'id');
    });
}

export interface StatistikBulanEfektif {
  totalHariKalender: number;
  hariMinggu: number;
  hariSabtu: number;
  hariLiburEfektif: number;
  hariLiburTotalTanggal: number;
  hariEfektif: number;
  mingguEfektif: number;
}

export function hitungStatistikBulan(
  year: number,
  monthIndex: number,
  holidayMap: Map<string, HariLiburItem[]>,
  enamHariKerja = true
): StatistikBulanEfektif {
  const totalHariKalender = new Date(
    Date.UTC(year, monthIndex + 1, 0)
  ).getUTCDate();
  let hariMinggu = 0;
  let hariSabtu = 0;
  let hariLiburEfektif = 0;
  let hariLiburTotalTanggal = 0;
  let hariEfektif = 0;

  // Hitung hari efektif per minggu (Senin–Minggu)
  const effectivePerWeek: number[] = [];
  let currentWeekEffective = 0;

  for (let day = 1; day <= totalHariKalender; day++) {
    const dt = new Date(Date.UTC(year, monthIndex, day));
    const dow = dt.getUTCDay(); // 0 = Min, 6 = Sab
    const iso = formatIsoDate(year, monthIndex, day);
    const hasHoliday = (holidayMap.get(iso)?.length ?? 0) > 0;
    const isOffWeekend = dow === 0 || (!enamHariKerja && dow === 6);

    if (dow === 0) hariMinggu++;
    if (dow === 6) hariSabtu++;
    if (hasHoliday) hariLiburTotalTanggal++;

    if (!isOffWeekend) {
      if (hasHoliday) {
        hariLiburEfektif++;
      } else {
        hariEfektif++;
        currentWeekEffective++;
      }
    }

    if (dow === 0 || day === totalHariKalender) {
      effectivePerWeek.push(currentWeekEffective);
      currentWeekEffective = 0;
    }
  }

  const minEffectiveForWeek = enamHariKerja ? 3 : 3;
  const mingguEfektif = Math.min(
    6,
    effectivePerWeek.filter((count) => count >= minEffectiveForWeek).length
  );

  return {
    totalHariKalender,
    hariMinggu,
    hariSabtu,
    hariLiburEfektif,
    hariLiburTotalTanggal,
    hariEfektif,
    mingguEfektif,
  };
}

export function getSemesterForMonth(monthIndex: number): SemesterType {
  return monthIndex >= 6 ? 'Ganjil' : 'Genap';
}

export function getTahunAjaranForMonth(
  year: number,
  monthIndex: number
): string {
  return monthIndex >= 6 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
}

export function getUrutanBulanSemester(monthIndex: number): number {
  return monthIndex >= 6 ? monthIndex - 5 : monthIndex + 1;
}
