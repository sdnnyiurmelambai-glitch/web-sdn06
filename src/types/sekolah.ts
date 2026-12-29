export type KategoriGuru = 'Pimpinan' | 'Guru Kelas' | 'Guru Mapel' | 'Tendik';
export type FilterGuru = 'Semua' | KategoriGuru;

export type KategoriPengumuman = 'Info' | 'Libur' | 'Kegiatan';
export type FilterPengumuman = 'Semua' | KategoriPengumuman;

export interface GuruTendik {
  id: string;
  nama: string;
  jabatan: string;
  kategori: KategoriGuru;
  keterangan: string;
  pangkatGolongan?: string;
  nip?: string;
  accent?: 'emerald' | 'gold';
  fotoUrl?: string;
}

export type SchoolMediaSlot = 'hero' | 'kepala' | 'sudut-baca';

export interface SchoolMediaEntry {
  fotoUrl: string;
  hidden: boolean;
}

export type SchoolMediaMap = Record<SchoolMediaSlot, SchoolMediaEntry>;

export interface Pengumuman {
  id: string;
  judul: string;
  tanggal: string; // Format ISO: YYYY-MM-DD
  kategori: KategoriPengumuman;
  ringkasan: string;
  isiLengkap: string[];
  penulis: string;
  lampiranUrl?: string;
}

export interface StatistikSekolah {
  label: string;
  nilai: string;
  keterangan: string;
}

export interface AplikasiInternal {
  id: string;
  nama: string;
  labelSingkat: string;
  deskripsi: string;
  url: string;
  aksiLabel: string;
}

export interface DokumentasiKegiatan {
  id: string;
  judul: string;
  keterangan: string;
  tanggal: string; // Format ISO: YYYY-MM-DD
  fotoUrl: string;
  fotoUrls?: string[];
}

export interface DataSekolah {
  identitas: {
    nama: string;
    tagline: string;
    subjudulLokasi: string;
    deskripsiSingkat: string;
    tahunAjaran: string;
    npsn: string;
    akreditasi: string;
    email: string;
    fotoHero: string;
    fotoHeroAlt: string;
    fotoSudutBaca: string;
    fotoSudutBacaAlt: string;
  };
  sambutanKepalaSekolah: {
    nama: string;
    jabatan: string;
    foto: string;
    fotoAlt: string;
    salamPembuka: string;
    paragraf: string[];
    kutipanSingkat: string;
  };
  visiMisi: {
    visi: string;
    misi: string[];
  };
  statistik: StatistikSekolah[];
  guruDanTendik: GuruTendik[];
  pengumuman: Pengumuman[];
  kontak: {
    alamatBaris1: string;
    alamatBaris2: string;
    jamLayanan: string;
    teleponTampil: string;
    whatsappNomor: string;
    whatsappPesanAwal: string;
    email: string;
  };
  aplikasiInternal: AplikasiInternal[];
  dokumentasi: DokumentasiKegiatan[];
}

export type SectionId =
  | 'beranda'
  | 'profil'
  | 'guru'
  | 'rombel'
  | 'kaldik'
  | 'pengumuman'
  | 'dokumentasi'
  | 'aplikasi'
  | 'kontak';

export type PeranPengguna = 'Guru' | 'Tendik' | 'Operator' | 'Pengguna';

export interface AkunPengguna {
  id: string;
  email: string;
  displayName: string;
  peran: PeranPengguna;
  keterangan: string;
  aktif: boolean;
}

export type JenisKelamin = 'L' | 'P';

export interface Siswa {
  id: string;
  kelas: number; // 1–6
  rombel: string; // mis. '6 A', '6 B'
  noUrut: number;
  nama: string;
  jenisKelamin: JenisKelamin;
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD atau teks terformat
  nis: string;
  nisn: string;
}

export type SiswaDraft = Omit<Siswa, 'id'>;

export type ProfilTab =
  | 'sambutan'
  | 'visi-misi'
  | 'izin-operasional'
  | 'sapras';

export interface IzinOperasional {
  nomorSk: string;
  tanggalSk: string;
  penerbit: string;
  status: string;
  keterangan: string;
  dokumenUrl?: string;
}

export type SaprasKategori =
  | 'Ruang Kelas'
  | 'Perpustakaan'
  | 'Laboratorium'
  | 'Ibadah'
  | 'Olahraga'
  | 'Sanitasi'
  | 'Kantor'
  | 'Teknologi'
  | 'Lainnya';

export type SaprasKondisi = 'Baik' | 'Rusak Ringan' | 'Rusak Berat';

export interface SaprasItem {
  id: string;
  nama: string;
  kategori: SaprasKategori;
  jumlah: number;
  satuan: string;
  kondisi: SaprasKondisi;
  keterangan: string;
}

export type KaldikTab = 'agenda' | 'hari-efektif' | 'kegiatan-penting';
export type SemesterType = 'Ganjil' | 'Genap';

export type KaldikAgendaKategori =
  | 'Akademik'
  | 'Ujian'
  | 'Libur'
  | 'Pembagian Rapor'
  | 'Lainnya';

export interface KaldikAgenda {
  id: string;
  semester: SemesterType;
  tahunAjaran: string;
  bulan: string;
  tanggalMulai: string; // YYYY-MM-DD
  tanggalSelesai: string; // YYYY-MM-DD atau ''
  kegiatan: string;
  kategori: KaldikAgendaKategori;
  keterangan: string;
  urutan: number;
}

export interface HariEfektifBulanan {
  id: string;
  semester: SemesterType;
  tahunAjaran: string;
  bulan: string;
  jumlahHariEfektif: number;
  jumlahHariLibur: number;
  jumlahMingguEfektif: number;
  keterangan: string;
  urutan: number;
}

export type JadwalPentingKategori =
  | 'Upacara'
  | 'Asesmen'
  | 'Rapat'
  | 'Lomba'
  | 'Perayaan'
  | 'Lainnya';

export interface JadwalPentingItem {
  id: string;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string;
  lokasi: string;
  peserta: string;
  kategori: JadwalPentingKategori;
  penanggungJawab: string;
  keterangan: string;
}

export type HariLiburJenis =
  | 'Libur Nasional'
  | 'Cuti Bersama'
  | 'Libur Sekolah'
  | 'Perubahan/Lainnya';

export type HariLiburSumber = 'Pemerintah' | 'Manual';

export interface HariLiburItem {
  id: string;
  tanggal: string; // YYYY-MM-DD
  tanggalSelesai: string; // YYYY-MM-DD atau ''
  nama: string;
  jenis: HariLiburJenis;
  sumber: HariLiburSumber;
  keterangan: string;
  aktif: boolean;
}

