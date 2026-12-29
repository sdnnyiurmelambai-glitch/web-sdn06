import type {
  DokumentasiKegiatan,
  FilterGuru,
  FilterPengumuman,
  GuruTendik,
  Pengumuman,
  SectionId,
} from '../types/sekolah';

const TITLE_PREFIX_PATTERN = /^(h\.?|hj\.?|drs\.?|dra\.?|ir\.?|prof\.?)\s+/i;

const NAMA_BULAN_ID = [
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
];

/**
 * Mengambil 2 huruf inisial dari nama lengkap tanpa gelar akademik maupun gelar keagamaan.
 */
export function getInitials(namaLengkap: string): string {
  const tanpaGelarBelakang = namaLengkap.split(',')[0].trim();
  let bersih = tanpaGelarBelakang;

  while (TITLE_PREFIX_PATTERN.test(bersih)) {
    bersih = bersih.replace(TITLE_PREFIX_PATTERN, '').trim();
  }

  const kata = bersih.split(/\s+/).filter(Boolean);
  if (kata.length === 0) return 'SD';
  if (kata.length === 1) return kata[0].slice(0, 2).toUpperCase();

  return `${kata[0][0]}${kata[1][0]}`.toUpperCase();
}

/**
 * Memfilter daftar guru & tenaga kependidikan berdasarkan kategori.
 */
export function filterGuru(
  daftar: GuruTendik[],
  kategori: FilterGuru
): GuruTendik[] {
  if (kategori === 'Semua') {
    return daftar;
  }
  return daftar.filter((item) => item.kategori === kategori);
}

/**
 * Memfilter daftar pengumuman berdasarkan kategori dan mengurutkan dari tanggal terbaru.
 */
export function filterPengumuman(
  daftar: Pengumuman[],
  kategori: FilterPengumuman
): Pengumuman[] {
  const hasil =
    kategori === 'Semua'
      ? [...daftar]
      : daftar.filter((item) => item.kategori === kategori);

  return hasil.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

/**
 * Mengubah format tanggal ISO (YYYY-MM-DD) menjadi format Indonesia (mis. 24 Desember 2026).
 */
export function formatTanggalIndonesia(isoDate: string): string {
  const bagian = isoDate.split('-').map((val) => Number(val));
  if (bagian.length !== 3 || bagian.some((n) => Number.isNaN(n))) {
    return isoDate;
  }

  const [tahun, bulan, hari] = bagian;
  if (bulan < 1 || bulan > 12 || hari < 1 || hari > 31) {
    return isoDate;
  }

  return `${hari} ${NAMA_BULAN_ID[bulan - 1]} ${tahun}`;
}

/**
 * Mengubah nomor WhatsApp Indonesia (08xx / +628xx / 628xx) menjadi tautan wa.me resmi.
 */
export function buildWhatsAppUrl(nomor: string, pesan: string): string {
  let digit = nomor.replace(/\D/g, '');
  if (digit.startsWith('0')) {
    digit = `62${digit.slice(1)}`;
  } else if (digit.startsWith('8')) {
    digit = `62${digit}`;
  }

  const encodedMessage = encodeURIComponent(pesan.trim());
  return encodedMessage
    ? `https://wa.me/${digit}?text=${encodedMessage}`
    : `https://wa.me/${digit}`;
}

export const SECTION_IDS: SectionId[] = [
  'beranda',
  'profil',
  'guru',
  'rombel',
  'kaldik',
  'pengumuman',
  'dokumentasi',
  'aplikasi',
  'kontak',
];

/**
 * Mengubah hash URL (mis. "#profil") menjadi SectionId yang valid, default "beranda".
 */
export function parseSectionId(hash: string): SectionId {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if ((SECTION_IDS as string[]).includes(clean)) {
    return clean as SectionId;
  }
  return 'beranda';
}

/**
 * Mengembalikan daftar lengkap foto (1–5) pada satu item dokumentasi kegiatan
 * dengan tetap mendukung data lama yang hanya menyimpan fotoUrl tunggal.
 */
export function getDokumentasiFotoList(
  item: Pick<DokumentasiKegiatan, 'fotoUrl' | 'fotoUrls'>
): string[] {
  if (Array.isArray(item.fotoUrls) && item.fotoUrls.length > 0) {
    const valid = item.fotoUrls
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter(Boolean)
      .slice(0, 5);
    if (valid.length > 0) return valid;
  }
  const single = item.fotoUrl?.trim();
  return single ? [single] : [];
}

export const SAPRAS_FOTO_PREFIX = 'sapras-foto-';

/**
 * Menandai apakah item dokumentasi adalah foto sekolah / sarana & prasarana
 * yang dikelola dari Portal Admin → Sapras (tetap memakai koleksi dokumentasi).
 */
export function isFotoSekolahSapras(
  item: Pick<DokumentasiKegiatan, 'id'>
): boolean {
  return item.id.startsWith(SAPRAS_FOTO_PREFIX);
}

/**
 * Memisahkan foto dokumentasi kegiatan dengan foto-foto sekolah (Sapras).
 */
export function partitionDokumentasi(items: DokumentasiKegiatan[]): {
  kegiatan: DokumentasiKegiatan[];
  fotoSekolah: DokumentasiKegiatan[];
} {
  const kegiatan: DokumentasiKegiatan[] = [];
  const fotoSekolah: DokumentasiKegiatan[] = [];
  for (const item of items) {
    if (isFotoSekolahSapras(item)) {
      fotoSekolah.push(item);
    } else {
      kegiatan.push(item);
    }
  }
  return { kegiatan, fotoSekolah };
}



