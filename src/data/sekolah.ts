/**
 * =============================================================================
 * FILE DATA UTAMA SDN 06 NYIUR MELAMBAI
 * =============================================================================
 * Semua informasi profil sekolah, sambutan kepala sekolah, visi-misi, statistik,
 * daftar guru & tenaga kependidikan, pengumuman, kontak, dan tautan aplikasi
 * internal (Didik.In & SIDIA BERKAH) dapat diedit langsung di file ini tanpa
 * menyentuh kode tampilan/komponen.
 *
 * Pastikan URL aplikasi eksternal, alamat, dan nomor WhatsApp diperbarui sesuai
 * data resmi sekolah sebelum deploy ke GitHub Pages.
 */

import heroSekolahImg from '../assets/images/hero_sdn_nyiur_1798388781054.jpg';
import kepalaSekolahImg from '../assets/images/kepala_sekolah_portrait_1798388782688.jpg';
import sudutBacaImg from '../assets/images/sudut_baca_sekolah_1798388779802.jpg';
import type { DataSekolah } from '../types/sekolah';

export const DATA_SEKOLAH: DataSekolah = {
  identitas: {
    nama: 'SDN 06 Nyiur Melambai',
    tagline: 'Cerdas Berkarakter, Asri Lingkungannya, Maju Digitalnya.',
    subjudulLokasi: 'Sekolah Dasar Negeri · Tahun Ajaran 2026/2027',
    deskripsiSingkat:
      'Membangun fondasi literasi, numerasi, dan budi pekerti luhur di lingkungan belajar yang hijau, aman, dan didukung layanan sekolah digital.',
    tahunAjaran: '2026/2027',
    npsn: '30100638',
    akreditasi: 'B',
    email: 'sdnnyiurmelambai@gmail.com',
    fotoHero: heroSekolahImg,
    fotoHeroAlt:
      'Gedung SDN 06 Nyiur Melambai berwarna putih bersih dengan atap hijau dikelilingi pohon kelapa di pagi hari',
    fotoSudutBaca: sudutBacaImg,
    fotoSudutBacaAlt:
      'Sudut baca terbuka SDN 06 Nyiur Melambai yang teduh dengan bangku kayu dan rak buku cerita anak',
  },

  sambutanKepalaSekolah: {
    nama: 'Hj. Ratna Sari Dewi, S.Pd.SD',
    jabatan: 'Kepala SDN 06 Nyiur Melambai',
    foto: kepalaSekolahImg,
    fotoAlt: 'Foto Hj. Ratna Sari Dewi, S.Pd.SD, Kepala SDN 06 Nyiur Melambai',
    salamPembuka: 'Assalamu’alaikum warahmatullahi wabarakatuh, salam sejahtera untuk kita semua.',
    paragraf: [
      'Selamat datang di portal profil resmi SDN 06 Nyiur Melambai. Website ringan ini kami hadirkan sebagai jembatan informasi yang jelas, cepat, dan mudah diakses oleh orang tua, peserta didik, maupun masyarakat langsung dari layar ponsel.',
      'Di tengah lingkungan sekolah yang rindang dan bersahabat, seluruh pendidik berkomitmen menumbuhkan semangat belajar, kebiasaan membaca sejak dini, serta karakter saling menghormati. Kami juga terus memperkuat tata kelola dan kehadiran harian secara tertib melalui layanan Didik.In dan SIDIA BERKAH.',
    ],
    kutipanSingkat:
      'Setiap anak berhak tumbuh di sekolah yang hangat, bersih, dan penuh dorongan untuk mencoba hal baik.',
  },

  visiMisi: {
    visi: 'Terwujudnya peserta didik yang berakhlak mulia, terampil berliterasi dan bernumerasi, peduli lingkungan, serta siap menghadapi perkembangan zaman.',
    misi: [
      'Menyelenggarakan pembelajaran aktif, menyenangkan, dan berpihak pada kebutuhan perkembangan setiap peserta didik.',
      'Menanamkan pembiasaan ibadah, disiplin, sopan santun, dan gotong royong dalam keseharian warga sekolah.',
      'Mengembangkan budaya baca melalui pojok literasi kelas dan sudut baca terbuka yang nyaman.',
      'Merawat sekolah yang bersih, hijau, sehat, dan aman dari perundungan.',
      'Memanfaatkan aplikasi internal sekolah secara tertib untuk mendukung pelayanan pendidikan yang transparan.',
    ],
  },

  statistik: [
    {
      label: 'Guru & Tendik',
      nilai: '12',
      keterangan: '10 pendidik & 2 tenaga kependidikan',
    },
    {
      label: 'Siswa Aktif',
      nilai: '186',
      keterangan: 'Tersebar merata dari Kelas I sampai VI',
    },
    {
      label: 'Rombel',
      nilai: '6',
      keterangan: 'Satu rombongan belajar per tingkat kelas',
    },
  ],

  guruDanTendik: [
    {
      id: 'g-01',
      nama: 'Hj. Ratna Sari Dewi, S.Pd.SD',
      jabatan: 'Kepala Sekolah',
      kategori: 'Pimpinan',
      keterangan: 'Pembinaan Kurikulum & Manajemen',
      accent: 'gold',
    },
    {
      id: 'g-02',
      nama: 'Nurhayati, S.Pd.SD',
      jabatan: 'Guru Kelas I',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas I · Fondasi Literasi Awal',
      accent: 'emerald',
    },
    {
      id: 'g-03',
      nama: 'Dewi Anggraini, S.Pd.',
      jabatan: 'Guru Kelas II',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas II · Literasi & Numerasi',
      accent: 'emerald',
    },
    {
      id: 'g-04',
      nama: 'Hendra Wijaya, S.Pd.',
      jabatan: 'Guru Kelas III',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas III · Koordinator Literasi',
      accent: 'emerald',
    },
    {
      id: 'g-05',
      nama: 'Budi Santoso, S.Pd.SD',
      jabatan: 'Guru Kelas IV',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas IV · Pembina Pramuka',
      accent: 'emerald',
    },
    {
      id: 'g-06',
      nama: 'Rina Kurniawati, S.Pd.',
      jabatan: 'Guru Kelas V',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas V · Koordinator UKS',
      accent: 'emerald',
    },
    {
      id: 'g-07',
      nama: 'M. Yusuf Pratama, S.Pd.',
      jabatan: 'Guru Kelas VI',
      kategori: 'Guru Kelas',
      keterangan: 'Wali Kelas VI · Persiapan Kelulusan',
      accent: 'emerald',
    },
    {
      id: 'g-08',
      nama: 'Siti Rahmah, S.Ag.',
      jabatan: 'Guru Pendidikan Agama Islam',
      kategori: 'Guru Mapel',
      keterangan: 'Mengampu Kelas I – VI',
      accent: 'gold',
    },
    {
      id: 'g-09',
      nama: 'Fajar Hidayat, S.Pd.',
      jabatan: 'Guru PJOK',
      kategori: 'Guru Mapel',
      keterangan: 'Pendidikan Jasmani & Olahraga',
      accent: 'gold',
    },
    {
      id: 'g-10',
      nama: 'Lestari Wulandari, S.Pd.',
      jabatan: 'Guru Bahasa Inggris',
      kategori: 'Guru Mapel',
      keterangan: 'Muatan Lokal & Keterampilan Bahasa',
      accent: 'gold',
    },
    {
      id: 'g-11',
      nama: 'Andi Saputra, S.Kom.',
      jabatan: 'Operator Sekolah',
      kategori: 'Tendik',
      keterangan: 'Dapodik, Didik.In & SIDIA BERKAH',
      accent: 'emerald',
    },
    {
      id: 'g-12',
      nama: 'Samsul Bahri',
      jabatan: 'Penjaga & Sarpras',
      kategori: 'Tendik',
      keterangan: 'Kebersihan, Keamanan & Taman Sekolah',
      accent: 'emerald',
    },
  ],

  pengumuman: [
    {
      id: 'p-01',
      judul: 'Jadwal Masuk Semester Genap Tahun Ajaran 2026/2027',
      tanggal: '2026-12-26',
      kategori: 'Info',
      ringkasan:
        'Kegiatan belajar mengajar semester genap dimulai kembali pada Senin, 4 Januari 2027 pukul 07.00 WIB dengan upacara bendera.',
      isiLengkap: [
        'Sehubungan dengan berakhirnya masa libur semester ganjil, seluruh peserta didik kelas I sampai VI dijadwalkan masuk kembali pada Senin, 4 Januari 2027 pukul 07.00 WIB.',
        'Peserta didik dimohon mengenakan seragam lengkap merah-putih beserta topi, dasi, dan sepatu hitam untuk mengikuti upacara bendera pembukaan semester genap.',
        'Orang tua atau wali murid dapat mengonfirmasi informasi jadwal pelajaran masing-masing kelas melalui grup paguyuban kelas atau langsung menghubungi wali kelas.',
      ],
      penulis: 'Kepala Sekolah',
    },
    {
      id: 'p-02',
      judul: 'Libur Akhir Semester Ganjil & Tahun Baru 2027',
      tanggal: '2026-12-19',
      kategori: 'Libur',
      ringkasan:
        'Libur semester ganjil berlangsung hingga 3 Januari 2027. Layanan administrasi tatap muka tutup sementara pada tanggal merah.',
      isiLengkap: [
        'Masa libur semester ganjil bagi peserta didik SDN 06 Nyiur Melambai berlangsung mulai 21 Desember 2026 hingga 3 Januari 2027.',
        'Selama masa libur, peserta didik dianjurkan menjaga kesehatan, membantu orang tua di rumah, dan tetap meluangkan waktu 15 menit setiap hari untuk membaca buku pilihan.',
        'Layanan administrasi sekolah tetap dapat dihubungi melalui WhatsApp resmi pada hari kerja pukul 08.00–12.00 WIB kecuali hari libur nasional.',
      ],
      penulis: 'Tata Usaha',
    },
    {
      id: 'p-03',
      judul: 'Kegiatan Jumat Bersih & Penataan Sudut Baca',
      tanggal: '2026-12-11',
      kategori: 'Kegiatan',
      ringkasan:
        'Seluruh siswa dan guru bergotong royong merapikan taman pohon kelapa serta menambah koleksi buku cerita di sudut baca teras.',
      isiLengkap: [
        'Dalam rangka menjaga kenyamanan lingkungan sekolah yang asri, kegiatan Jumat Bersih pekan ini dilaksanakan bersama oleh guru, tenaga kependidikan, dan seluruh peserta didik.',
        'Fokus kegiatan meliputi pembersihan saluran air, penyiraman tanaman pelindung, serta penataan rak buku cerita anak di Sudut Baca terbuka.',
        'Terima kasih kepada komite sekolah dan orang tua murid yang turut menyumbangkan buku bacaan anak layak pakai untuk memperkaya koleksi literasi sekolah.',
      ],
      penulis: 'Koordinator Literasi',
    },
    {
      id: 'p-04',
      judul: 'Pembagian Rapor Semester Ganjil Kepada Orang Tua',
      tanggal: '2026-12-18',
      kategori: 'Info',
      ringkasan:
        'Pengambilan rapor semester ganjil dilaksanakan di ruang kelas masing-masing mulai pukul 08.00 WIB hingga 11.00 WIB.',
      isiLengkap: [
        'Orang tua atau wali peserta didik diharapkan hadir tepat waktu sesuai jadwal kelas untuk menerima Laporan Hasil Belajar Semester Ganjil sekaligus berdiskusi singkat dengan wali kelas.',
        'Mohon memeriksa kelengkapan buku penghubung serta catatan perkembangan belajar anak agar pendampingan di rumah pada semester genap berjalan semakin selaras.',
      ],
      penulis: 'Wali Kelas I–VI',
    },
    {
      id: 'p-05',
      judul: 'Peringatan Hari Guru & Pentas Seni Sederhana Siswa',
      tanggal: '2026-11-25',
      kategori: 'Kegiatan',
      ringkasan:
        'Siswa kelas I–VI menampilkan pembacaan puisi, paduan suara, dan tari daerah di halaman sekolah dengan penuh semangat.',
      isiLengkap: [
        'Memperingati Hari Guru Nasional, SDN 06 Nyiur Melambai menggelar upacara bersama yang dilanjutkan dengan pentas seni sederhana karya peserta didik.',
        'Kegiatan ini menjadi ruang apresiasi atas dedikasi seluruh guru dan tenaga kependidikan sekaligus melatih keberanian serta rasa percaya diri anak tampil di depan umum.',
      ],
      penulis: 'Panitia Kegiatan',
    },
  ],

  kontak: {
    alamatBaris1: 'Jl. Nyiur Melambai No. 06, Desa Lalang',
    alamatBaris2: 'Kec. Manggar, Kab. Belitung Timur, Kepulauan Bangka Belitung 33511',
    jamLayanan: 'Senin – Sabtu · 07.00 – 13.00 WIB',
    teleponTampil: '0812-7100-0606',
    whatsappNomor: '6281271000606',
    whatsappPesanAwal:
      'Halo Admin SDN 06 Nyiur Melambai, saya ingin menanyakan informasi sekolah.',
    email: 'sdnnyiurmelambai@gmail.com',
  },

  aplikasiInternal: [
    {
      id: 'app-didikin',
      nama: 'Didik.In',
      labelSingkat: 'Absensi & Harian Guru',
      deskripsi:
        'Portal presensi harian, jurnal mengajar, serta pemantauan kehadiran pendidik dan peserta didik secara terpusat.',
      url: 'https://sdn06nyiurmelambai.github.io/didik-in/',
      aksiLabel: 'Buka Didik.In',
    },
    {
      id: 'app-sidia',
      nama: 'SIDIA BERKAH',
      labelSingkat: 'Data & Administrasi',
      deskripsi:
        'Sistem informasi data, arsip kegiatan, dan administrasi sekolah untuk mendukung pelaporan yang rapi dan transparan.',
      url: 'https://sdn06nyiurmelambai.github.io/sidia-berkah/',
      aksiLabel: 'Buka SIDIA BERKAH',
    },
  ],

  dokumentasi: [
    {
      id: 'dok-suasana-pagi',
      judul: 'Suasana Pagi & Kedatangan Siswa',
      keterangan:
        'Aktivitas pagi di halaman SDN 06 Nyiur Melambai yang teduh dan asri sebelum kegiatan belajar mengajar dimulai bersama bapak dan ibu guru.',
      tanggal: '2026-12-26',
      fotoUrl: heroSekolahImg,
    },
    {
      id: 'dok-sudut-baca',
      judul: 'Pojok Literasi & Sudut Baca Terbuka',
      keterangan:
        'Siswa memanfaatkan sudut baca terbuka di teras sekolah untuk membaca buku cerita pilihan dan menumbuhkan kebiasaan literasi setiap hari.',
      tanggal: '2026-12-11',
      fotoUrl: sudutBacaImg,
    },
  ],
};
