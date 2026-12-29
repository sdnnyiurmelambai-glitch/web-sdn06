import type {
  AplikasiInternal,
  DokumentasiKegiatan,
  GuruTendik,
  HariEfektifBulanan,
  HariLiburItem,
  HariLiburJenis,
  HariLiburSumber,
  IzinOperasional,
  JadwalPentingItem,
  JadwalPentingKategori,
  KaldikAgenda,
  KaldikAgendaKategori,
  KategoriGuru,
  KategoriPengumuman,
  Pengumuman,
  PeranPengguna,
  SaprasItem,
  SaprasKategori,
  SaprasKondisi,
  SemesterType,
} from '../types/sekolah';

export const ADMIN_BOOTSTRAP_EMAIL = 'sdnnyiurmelambai@gmail.com';

export interface SchoolProfileDraft {
  nama: string;
  tagline: string;
  subjudulLokasi: string;
  deskripsiSingkat: string;
  tahunAjaran: string;
  npsn: string;
  akreditasi: string;
  email: string;
  kepalaNama: string;
  kepalaJabatan: string;
  kepalaSalam: string;
  kepalaKutipan: string;
  kepalaParagraf: string[];
  visi: string;
  misi: string[];
  statGuru: string;
  statGuruKet: string;
  statSiswa: string;
  statSiswaKet: string;
  statRombel: string;
  statRombelKet: string;
  alamatBaris1: string;
  alamatBaris2: string;
  jamLayanan: string;
  teleponTampil: string;
  whatsappNomor: string;
  whatsappPesanAwal: string;
  didikInUrl: string;
  sidiaUrl: string;
}

const NPSN_REGEX = /^[0-9]{8}$/;
const WA_REGEX = /^[0-9+\-\s]+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const HTTPS_REGEX = /^https:\/\/.+/;
const IMAGE_DATA_URL_REGEX = /^data:image\/(jpeg|png|webp);base64,.+/;

const VALID_KATEGORI_GURU: KategoriGuru[] = [
  'Pimpinan',
  'Guru Kelas',
  'Guru Mapel',
  'Tendik',
];

const VALID_KATEGORI_PENGUMUMAN: KategoriPengumuman[] = [
  'Info',
  'Libur',
  'Kegiatan',
];

export function normalizeLinesToList(raw: string, maxItems: number): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, maxItems)
    .map((line) => line.slice(0, 1000));
}

export function sanitizeDocId(input: string): string {
  const clean = input
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return clean || `item-${Date.now()}`;
}

export function isValidAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
}

export function validateSchoolProfile(draft: SchoolProfileDraft): string | null {
  if (draft.nama.trim().length < 2 || draft.nama.trim().length > 120) {
    return 'Nama sekolah wajib diisi (2–120 karakter).';
  }
  if (!NPSN_REGEX.test(draft.npsn.trim())) {
    return 'NPSN harus terdiri dari tepat 8 digit angka.';
  }
  if (draft.tagline.trim().length < 2 || draft.tagline.trim().length > 200) {
    return 'Tagline wajib diisi (2–200 karakter).';
  }
  if (draft.tahunAjaran.trim().length < 4 || draft.tahunAjaran.trim().length > 30) {
    return 'Tahun ajaran wajib diisi (4–30 karakter).';
  }
  if (draft.email.trim().length < 5 || draft.email.trim().length > 120 || !draft.email.includes('@')) {
    return 'Email sekolah tidak valid.';
  }
  if (draft.kepalaParagraf.length < 1 || draft.kepalaParagraf.length > 5) {
    return 'Sambutan kepala sekolah harus 1–5 paragraf.';
  }
  if (draft.visi.trim().length < 5 || draft.visi.trim().length > 400) {
    return 'Visi sekolah wajib diisi (5–400 karakter).';
  }
  if (draft.misi.length < 1 || draft.misi.length > 8) {
    return 'Misi sekolah harus terdiri dari 1–8 poin.';
  }
  if (!WA_REGEX.test(draft.whatsappNomor.trim()) || draft.whatsappNomor.trim().length < 8) {
    return 'Nomor WhatsApp tidak valid (minimal 8 digit angka).';
  }
  if (!HTTPS_REGEX.test(draft.didikInUrl.trim())) {
    return 'URL Didik.In wajib diawali dengan https://';
  }
  if (!HTTPS_REGEX.test(draft.sidiaUrl.trim())) {
    return 'URL SIDIA BERKAH wajib diawali dengan https://';
  }
  return null;
}

export function validateGuru(draft: Omit<GuruTendik, 'id'>): string | null {
  if (draft.nama.trim().length < 2 || draft.nama.trim().length > 120) {
    return 'Nama guru/tendik wajib diisi (2–120 karakter).';
  }
  if (draft.jabatan.trim().length < 2 || draft.jabatan.trim().length > 100) {
    return 'Jabatan wajib diisi (2–100 karakter).';
  }
  if (!VALID_KATEGORI_GURU.includes(draft.kategori)) {
    return 'Kategori guru tidak valid.';
  }
  if (draft.keterangan.trim().length < 1 || draft.keterangan.trim().length > 140) {
    return 'Keterangan wajib diisi (1–140 karakter).';
  }
  if (draft.pangkatGolongan && draft.pangkatGolongan.trim().length > 60) {
    return 'Pangkat/Golongan maksimal 60 karakter.';
  }
  if (draft.nip && draft.nip.trim().length > 30) {
    return 'NIP maksimal 30 karakter.';
  }
  if (draft.fotoUrl && draft.fotoUrl.trim().length > 0) {
    const foto = draft.fotoUrl.trim();
    if (foto.length > 300_000) {
      return 'Ukuran foto guru terlalu besar. Pilih foto yang lebih kecil.';
    }
    if (!IMAGE_DATA_URL_REGEX.test(foto) && !HTTPS_REGEX.test(foto)) {
      return 'Format foto guru tidak valid. Gunakan file JPG, PNG, atau WebP.';
    }
  }
  return null;
}

export function validatePengumuman(
  draft: Omit<Pengumuman, 'id'>
): string | null {
  if (draft.judul.trim().length < 3 || draft.judul.trim().length > 160) {
    return 'Judul pengumuman wajib diisi (3–160 karakter).';
  }
  if (!DATE_REGEX.test(draft.tanggal.trim())) {
    return 'Tanggal wajib menggunakan format YYYY-MM-DD.';
  }
  if (!VALID_KATEGORI_PENGUMUMAN.includes(draft.kategori)) {
    return 'Kategori pengumuman harus Info, Libur, atau Kegiatan.';
  }
  if (draft.ringkasan.trim().length < 5 || draft.ringkasan.trim().length > 320) {
    return 'Ringkasan wajib diisi (5–320 karakter).';
  }
  if (draft.isiLengkap.length < 1 || draft.isiLengkap.length > 10) {
    return 'Isi lengkap pengumuman harus terdiri dari 1–10 paragraf.';
  }
  if (draft.penulis.trim().length < 2 || draft.penulis.trim().length > 80) {
    return 'Penulis wajib diisi (2–80 karakter).';
  }
  if (draft.lampiranUrl && draft.lampiranUrl.trim().length > 0) {
    const lampiran = draft.lampiranUrl.trim();
    if (lampiran.length > 500) {
      return 'Link Google Drive/lampiran maksimal 500 karakter.';
    }
    if (!HTTPS_REGEX.test(lampiran)) {
      return 'Link Google Drive/lampiran wajib diawali dengan https://';
    }
  }
  return null;
}

export function validateAplikasiInternal(
  draft: Omit<AplikasiInternal, 'id'>
): string | null {
  if (draft.nama.trim().length < 2 || draft.nama.trim().length > 80) {
    return 'Nama aplikasi wajib diisi (2–80 karakter).';
  }
  if (draft.labelSingkat.trim().length < 2 || draft.labelSingkat.trim().length > 80) {
    return 'Label singkat wajib diisi (2–80 karakter).';
  }
  if (draft.deskripsi.trim().length < 5 || draft.deskripsi.trim().length > 260) {
    return 'Deskripsi aplikasi wajib diisi (5–260 karakter).';
  }
  if (!HTTPS_REGEX.test(draft.url.trim())) {
    return 'URL aplikasi wajib diawali dengan https://';
  }
  if (draft.aksiLabel.trim().length < 2 || draft.aksiLabel.trim().length > 50) {
    return 'Label tombol wajib diisi (2–50 karakter).';
  }
  return null;
}

export function validateDokumentasi(
  draft: Omit<DokumentasiKegiatan, 'id'>
): string | null {
  if (draft.judul.trim().length < 2 || draft.judul.trim().length > 120) {
    return 'Judul kegiatan wajib diisi (2–120 karakter).';
  }
  if (draft.keterangan.trim().length < 5 || draft.keterangan.trim().length > 400) {
    return 'Keterangan kegiatan wajib diisi (5–400 karakter).';
  }
  if (!DATE_REGEX.test(draft.tanggal.trim())) {
    return 'Tanggal kegiatan wajib menggunakan format YYYY-MM-DD.';
  }
  const fotoList =
    Array.isArray(draft.fotoUrls) && draft.fotoUrls.length > 0
      ? draft.fotoUrls.map((f) => f.trim()).filter(Boolean)
      : draft.fotoUrl.trim()
        ? [draft.fotoUrl.trim()]
        : [];
  if (fotoList.length === 0) {
    return 'Foto kegiatan wajib diunggah minimal 1 foto.';
  }
  if (fotoList.length > 5) {
    return 'Maksimal 5 foto dalam satu kegiatan.';
  }
  for (let i = 0; i < fotoList.length; i += 1) {
    const foto = fotoList[i];
    if (foto.length < 20) {
      return `Foto ke-${i + 1} tidak valid. Silakan unggah ulang.`;
    }
    if (foto.length > 750_000) {
      return `Ukuran foto ke-${i + 1} terlalu besar. Pilih foto yang lebih ringan.`;
    }
    if (!IMAGE_DATA_URL_REGEX.test(foto) && !HTTPS_REGEX.test(foto)) {
      return `Format foto ke-${i + 1} tidak valid. Gunakan file JPG, PNG, atau WebP.`;
    }
  }
  if (fotoList.length > 1) {
    const totalLength =
      fotoList[0].length + fotoList.reduce((sum, f) => sum + f.length, 0);
    if (totalLength > 880_000) {
      return 'Total ukuran gabungan foto melebihi batas penyimpanan (maks. ~850 KB). Kurangi jumlah foto atau pilih foto lebih kecil.';
    }
  }
  return null;
}

const VALID_PERAN_PENGGUNA: PeranPengguna[] = [
  'Guru',
  'Tendik',
  'Operator',
  'Pengguna',
];

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface AkunPenggunaCreateDraft {
  displayName: string;
  email: string;
  password: string;
  peran: PeranPengguna;
  keterangan: string;
}

export interface AkunPenggunaUpdateDraft {
  displayName: string;
  peran: PeranPengguna;
  keterangan: string;
  aktif: boolean;
}

export function validateAkunPenggunaCreate(
  draft: AkunPenggunaCreateDraft
): string | null {
  const nama = draft.displayName.trim();
  const email = draft.email.trim().toLowerCase();
  if (nama.length < 2 || nama.length > 120) {
    return 'Nama lengkap wajib diisi (2–120 karakter).';
  }
  if (!SIMPLE_EMAIL_REGEX.test(email) || email.length > 120) {
    return 'Format email tidak valid.';
  }
  if (email === ADMIN_BOOTSTRAP_EMAIL) {
    return 'Email tersebut sudah terdaftar sebagai admin utama sekolah.';
  }
  if (draft.password.length < 6 || draft.password.length > 64) {
    return 'Kata sandi awal minimal 6 karakter dan maksimal 64 karakter.';
  }
  if (!VALID_PERAN_PENGGUNA.includes(draft.peran)) {
    return 'Peran pengguna harus Guru, Tendik, Operator, atau Pengguna.';
  }
  if (draft.keterangan.trim().length > 140) {
    return 'Keterangan maksimal 140 karakter.';
  }
  return null;
}

export function validateAkunPenggunaUpdate(
  draft: AkunPenggunaUpdateDraft
): string | null {
  const nama = draft.displayName.trim();
  if (nama.length < 2 || nama.length > 120) {
    return 'Nama lengkap wajib diisi (2–120 karakter).';
  }
  if (!VALID_PERAN_PENGGUNA.includes(draft.peran)) {
    return 'Peran pengguna harus Guru, Tendik, Operator, atau Pengguna.';
  }
  if (draft.keterangan.trim().length > 140) {
    return 'Keterangan maksimal 140 karakter.';
  }
  return null;
}

export const SAPRAS_KATEGORI_OPTIONS: SaprasKategori[] = [
  'Ruang Kelas',
  'Perpustakaan',
  'Laboratorium',
  'Ibadah',
  'Olahraga',
  'Sanitasi',
  'Kantor',
  'Teknologi',
  'Lainnya',
];

export const SAPRAS_KONDISI_OPTIONS: SaprasKondisi[] = [
  'Baik',
  'Rusak Ringan',
  'Rusak Berat',
];

export function validateIzinOperasional(draft: IzinOperasional): string | null {
  if (draft.nomorSk.trim().length > 120) {
    return 'Nomor SK maksimal 120 karakter.';
  }
  if (draft.tanggalSk.trim().length > 20) {
    return 'Tanggal SK maksimal 20 karakter.';
  }
  if (draft.penerbit.trim().length > 160) {
    return 'Instansi penerbit maksimal 160 karakter.';
  }
  if (draft.status.trim().length > 80) {
    return 'Status izin operasional maksimal 80 karakter.';
  }
  if (draft.keterangan.trim().length > 600) {
    return 'Keterangan maksimal 600 karakter.';
  }
  if (draft.dokumenUrl && draft.dokumenUrl.trim().length > 0) {
    const docUrl = draft.dokumenUrl.trim();
    if (docUrl.length > 500) {
      return 'Link dokumen SK maksimal 500 karakter.';
    }
    if (!HTTPS_REGEX.test(docUrl)) {
      return 'Link dokumen SK wajib diawali dengan https://';
    }
  }
  return null;
}

export function validateSaprasItem(
  draft: Omit<SaprasItem, 'id'>
): string | null {
  if (draft.nama.trim().length < 2 || draft.nama.trim().length > 120) {
    return 'Nama sarana/prasarana wajib diisi (2–120 karakter).';
  }
  if (!SAPRAS_KATEGORI_OPTIONS.includes(draft.kategori)) {
    return 'Kategori sapras tidak valid.';
  }
  if (
    !Number.isFinite(draft.jumlah) ||
    draft.jumlah < 0 ||
    draft.jumlah > 99999
  ) {
    return 'Jumlah harus berupa angka antara 0 dan 99.999.';
  }
  if (draft.satuan.trim().length < 1 || draft.satuan.trim().length > 30) {
    return 'Satuan wajib diisi (contoh: Ruang, Unit, Set).';
  }
  if (!SAPRAS_KONDISI_OPTIONS.includes(draft.kondisi)) {
    return 'Kondisi harus Baik, Rusak Ringan, atau Rusak Berat.';
  }
  if (draft.keterangan.trim().length > 260) {
    return 'Keterangan maksimal 260 karakter.';
  }
  return null;
}

export const SEMESTER_OPTIONS: SemesterType[] = ['Ganjil', 'Genap'];

export const KALDIK_AGENDA_KATEGORI_OPTIONS: KaldikAgendaKategori[] = [
  'Akademik',
  'Ujian',
  'Libur',
  'Pembagian Rapor',
  'Lainnya',
];

export const JADWAL_PENTING_KATEGORI_OPTIONS: JadwalPentingKategori[] = [
  'Upacara',
  'Asesmen',
  'Rapat',
  'Lomba',
  'Perayaan',
  'Lainnya',
];

export function validateKaldikAgenda(
  draft: Omit<KaldikAgenda, 'id'>
): string | null {
  if (!SEMESTER_OPTIONS.includes(draft.semester)) {
    return 'Semester harus Ganjil atau Genap.';
  }
  if (
    draft.tahunAjaran.trim().length < 4 ||
    draft.tahunAjaran.trim().length > 30
  ) {
    return 'Tahun ajaran wajib diisi (4–30 karakter).';
  }
  if (draft.bulan.trim().length < 2 || draft.bulan.trim().length > 30) {
    return 'Bulan wajib diisi (mis. Juli 2026).';
  }
  if (!DATE_REGEX.test(draft.tanggalMulai.trim())) {
    return 'Tanggal mulai wajib diisi dengan format YYYY-MM-DD.';
  }
  const selesai = draft.tanggalSelesai.trim();
  if (selesai && !DATE_REGEX.test(selesai)) {
    return 'Tanggal selesai harus berformat YYYY-MM-DD atau dikosongkan.';
  }
  if (selesai && selesai < draft.tanggalMulai.trim()) {
    return 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.';
  }
  if (draft.kegiatan.trim().length < 2 || draft.kegiatan.trim().length > 160) {
    return 'Nama kegiatan wajib diisi (2–160 karakter).';
  }
  if (!KALDIK_AGENDA_KATEGORI_OPTIONS.includes(draft.kategori)) {
    return 'Kategori agenda tidak valid.';
  }
  if (draft.keterangan.trim().length > 300) {
    return 'Keterangan maksimal 300 karakter.';
  }
  return null;
}

export function validateHariEfektif(
  draft: Omit<HariEfektifBulanan, 'id'>
): string | null {
  if (!SEMESTER_OPTIONS.includes(draft.semester)) {
    return 'Semester harus Ganjil atau Genap.';
  }
  if (
    draft.tahunAjaran.trim().length < 4 ||
    draft.tahunAjaran.trim().length > 30
  ) {
    return 'Tahun ajaran wajib diisi (4–30 karakter).';
  }
  if (draft.bulan.trim().length < 2 || draft.bulan.trim().length > 30) {
    return 'Nama bulan wajib diisi (mis. Juli).';
  }
  if (
    !Number.isFinite(draft.jumlahHariEfektif) ||
    draft.jumlahHariEfektif < 0 ||
    draft.jumlahHariEfektif > 31
  ) {
    return 'Jumlah hari efektif harus angka 0 sampai 31.';
  }
  if (
    !Number.isFinite(draft.jumlahHariLibur) ||
    draft.jumlahHariLibur < 0 ||
    draft.jumlahHariLibur > 31
  ) {
    return 'Jumlah hari libur harus angka 0 sampai 31.';
  }
  if (
    !Number.isFinite(draft.jumlahMingguEfektif) ||
    draft.jumlahMingguEfektif < 0 ||
    draft.jumlahMingguEfektif > 6
  ) {
    return 'Jumlah minggu efektif harus angka 0 sampai 6.';
  }
  if (draft.keterangan.trim().length > 260) {
    return 'Keterangan maksimal 260 karakter.';
  }
  return null;
}

export function validateJadwalPenting(
  draft: Omit<JadwalPentingItem, 'id'>
): string | null {
  if (draft.judul.trim().length < 2 || draft.judul.trim().length > 160) {
    return 'Judul kegiatan penting wajib diisi (2–160 karakter).';
  }
  if (!DATE_REGEX.test(draft.tanggal.trim())) {
    return 'Tanggal kegiatan wajib berformat YYYY-MM-DD.';
  }
  if (draft.waktu.trim().length > 40) {
    return 'Waktu maksimal 40 karakter.';
  }
  if (draft.lokasi.trim().length > 120) {
    return 'Lokasi maksimal 120 karakter.';
  }
  if (draft.peserta.trim().length > 120) {
    return 'Peserta maksimal 120 karakter.';
  }
  if (!JADWAL_PENTING_KATEGORI_OPTIONS.includes(draft.kategori)) {
    return 'Kategori kegiatan penting tidak valid.';
  }
  if (draft.penanggungJawab.trim().length > 100) {
    return 'Penanggung jawab maksimal 100 karakter.';
  }
  if (draft.keterangan.trim().length > 320) {
    return 'Keterangan maksimal 320 karakter.';
  }
  return null;
}

export const HARI_LIBUR_JENIS_OPTIONS: HariLiburJenis[] = [
  'Libur Nasional',
  'Cuti Bersama',
  'Libur Sekolah',
  'Perubahan/Lainnya',
];

export const HARI_LIBUR_SUMBER_OPTIONS: HariLiburSumber[] = [
  'Pemerintah',
  'Manual',
];

export function validateHariLibur(
  draft: Omit<HariLiburItem, 'id'>
): string | null {
  const mulai = draft.tanggal.trim();
  const selesai = draft.tanggalSelesai.trim();
  if (!DATE_REGEX.test(mulai)) {
    return 'Tanggal mulai wajib berformat YYYY-MM-DD.';
  }
  if (selesai && !DATE_REGEX.test(selesai)) {
    return 'Tanggal selesai harus berformat YYYY-MM-DD atau dikosongkan.';
  }
  if (selesai && selesai < mulai) {
    return 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.';
  }
  if (draft.nama.trim().length < 2 || draft.nama.trim().length > 140) {
    return 'Nama hari libur wajib diisi (2–140 karakter).';
  }
  if (!HARI_LIBUR_JENIS_OPTIONS.includes(draft.jenis)) {
    return 'Jenis hari libur tidak valid.';
  }
  if (!HARI_LIBUR_SUMBER_OPTIONS.includes(draft.sumber)) {
    return 'Sumber hari libur tidak valid.';
  }
  if (draft.keterangan.trim().length > 260) {
    return 'Keterangan maksimal 260 karakter.';
  }
  return null;
}

