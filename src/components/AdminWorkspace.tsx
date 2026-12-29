import { useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AppWindow,
  ArrowLeft,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  Camera,
  CloudUpload,
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  Image,
  LogOut,
  Megaphone,
  Pencil,
  Phone,
  Plus,
  School,
  ShieldCheck,
  Trash2,
  Upload,
  UserCog,
  Users,
} from 'lucide-react';
import { AdminAkunTab } from './AdminAkunTab';
import { AdminAplikasiTab } from './AdminAplikasiTab';
import { AdminDokumentasiTab } from './AdminDokumentasiTab';
import { AdminHariEfektifTab } from './AdminHariEfektifTab';
import { AdminIzinOperasionalTab } from './AdminIzinOperasionalTab';
import { AdminJadwalPentingTab } from './AdminJadwalPentingTab';
import { AdminKaldikAgendaTab } from './AdminKaldikAgendaTab';
import { AdminMediaTab } from './AdminMediaTab';
import { AdminRombelTab } from './AdminRombelTab';
import { AdminSaprasTab } from './AdminSaprasTab';
import { ResilientImage } from './ResilientImage';
import { auth, googleProvider } from '../lib/firebase';
import {
  extractProfileDraft,
  removeGuru,
  removePengumuman,
  saveGuru,
  savePengumuman,
  saveSchoolProfile,
  seedInitialDataToCloud,
} from '../services/sekolahStore';
import type {
  AkunPengguna,
  DataSekolah,
  GuruTendik,
  HariEfektifBulanan,
  HariLiburItem,
  IzinOperasional,
  JadwalPentingItem,
  KaldikAgenda,
  KategoriGuru,
  KategoriPengumuman,
  Pengumuman,
  SaprasItem,
  SchoolMediaEntry,
  SchoolMediaSlot,
  Siswa,
} from '../types/sekolah';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  normalizeLinesToList,
  validateGuru,
  validatePengumuman,
  validateSchoolProfile,
  type SchoolProfileDraft,
} from '../utils/adminValidation';
import {
  compressAvatarFileToDataUrl,
  estimateDataUrlBytes,
  formatBytesLabel,
} from '../utils/imageUpload';
import { getInitials, partitionDokumentasi } from '../utils/sekolah';

interface AdminWorkspaceProps {
  onBackToSite: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  memberAccount: AkunPengguna | null;
  hasCloudProfile: boolean;
  hasCloudApps: boolean;
  hasCloudDocs: boolean;
  mediaOverrides: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>;
  schoolData: DataSekolah;
  siswaList: Siswa[];
  izinOperasional: IzinOperasional;
  saprasList: SaprasItem[];
  agendaList: KaldikAgenda[];
  hariEfektifList: HariEfektifBulanan[];
  hariLiburOverrides: HariLiburItem[];
  jadwalPentingList: JadwalPentingItem[];
  onDataUpdated: () => Promise<void>;
  onSiswaUpdated: () => Promise<void>;
  onProfilDetailUpdated: () => Promise<void>;
  onKaldikUpdated: () => Promise<void>;
}

type AdminTab =
  | 'profil'
  | 'izin'
  | 'sapras'
  | 'foto'
  | 'guru'
  | 'rombel'
  | 'kaldik-agenda'
  | 'kaldik-efektif'
  | 'kaldik-jadwal'
  | 'pengumuman'
  | 'dokumentasi'
  | 'aplikasi'
  | 'kontak'
  | 'akun';

interface NavGroup {
  title: string;
  items: { key: AdminTab; label: string; icon: typeof School }[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Sekolah & Profil',
    items: [
      { key: 'profil', label: 'Identitas & Profil', icon: School },
      { key: 'izin', label: 'Izin Operasional', icon: FileCheck2 },
      { key: 'sapras', label: 'Sapras', icon: Building2 },
      { key: 'foto', label: 'Foto Halaman', icon: Image },
    ],
  },
  {
    title: 'Warga Sekolah',
    items: [
      { key: 'guru', label: 'Guru & Tendik', icon: Users },
      { key: 'rombel', label: 'Rombel & Siswa', icon: GraduationCap },
    ],
  },
  {
    title: 'Kaldik & Jadwal',
    items: [
      { key: 'kaldik-agenda', label: 'Agenda Semester', icon: CalendarRange },
      { key: 'kaldik-efektif', label: 'Hari Efektif', icon: CalendarDays },
      { key: 'kaldik-jadwal', label: 'Kegiatan Penting', icon: CalendarClock },
    ],
  },
  {
    title: 'Publikasi & Layanan',
    items: [
      { key: 'pengumuman', label: 'Pengumuman', icon: Megaphone },
      { key: 'dokumentasi', label: 'Dokumentasi', icon: Camera },
      { key: 'aplikasi', label: 'Aplikasi Internal', icon: AppWindow },
      { key: 'kontak', label: 'Kontak', icon: Phone },
    ],
  },
  {
    title: 'Akses Sistem',
    items: [{ key: 'akun', label: 'Akun Pengguna', icon: UserCog }],
  },
];

const FLAT_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((g) => g.items);

const KATEGORI_GURU_OPTIONS: KategoriGuru[] = [
  'Pimpinan',
  'Guru Kelas',
  'Guru Mapel',
  'Tendik',
];

const KATEGORI_PENGUMUMAN_OPTIONS: KategoriPengumuman[] = [
  'Info',
  'Libur',
  'Kegiatan',
];

export function AdminWorkspace({
  onBackToSite,
  user,
  authReady,
  isAdmin,
  memberAccount,
  hasCloudProfile,
  hasCloudApps,
  hasCloudDocs,
  mediaOverrides,
  schoolData,
  siswaList,
  izinOperasional,
  saprasList,
  agendaList,
  hariEfektifList,
  hariLiburOverrides,
  jadwalPentingList,
  onDataUpdated,
  onSiswaUpdated,
  onProfilDetailUpdated,
  onKaldikUpdated,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('profil');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Draft profil & kontak
  const [draft, setDraft] = useState<SchoolProfileDraft>(() =>
    extractProfileDraft(schoolData)
  );
  const [paragrafText, setParagrafText] = useState(() =>
    schoolData.sambutanKepalaSekolah.paragraf.join('\n')
  );
  const [misiText, setMisiText] = useState(() =>
    schoolData.visiMisi.misi.join('\n')
  );

  // Editor guru
  const [editingGuruId, setEditingGuruId] = useState<string | null>(null);
  const [processingGuruPhoto, setProcessingGuruPhoto] = useState(false);
  const [guruForm, setGuruForm] = useState<Omit<GuruTendik, 'id'>>({
    nama: '',
    jabatan: '',
    kategori: 'Guru Kelas',
    keterangan: '',
    pangkatGolongan: '',
    nip: '',
    accent: 'emerald',
    fotoUrl: '',
  });
  const [confirmDeleteGuruId, setConfirmDeleteGuruId] = useState<string | null>(
    null
  );

  // Editor pengumuman
  const [editingPengumumanId, setEditingPengumumanId] = useState<string | null>(
    null
  );
  const [pengumumanForm, setPengumumanForm] = useState({
    judul: '',
    tanggal: '2026-12-29',
    kategori: 'Info' as KategoriPengumuman,
    ringkasan: '',
    isiText: '',
    penulis: 'Admin Sekolah',
    lampiranUrl: '',
  });
  const [confirmDeletePengumumanId, setConfirmDeletePengumumanId] = useState<
    string | null
  >(null);

  useEffect(() => {
    setDraft(extractProfileDraft(schoolData));
    setParagrafText(schoolData.sambutanKepalaSekolah.paragraf.join('\n'));
    setMisiText(schoolData.visiMisi.misi.join('\n'));
  }, [schoolData]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleFeedback = useCallback(
    (type: 'success' | 'error', text: string) => {
      setFeedback({ type, text });
    },
    []
  );

  const showSuccess = (text: string) => setFeedback({ type: 'success', text });
  const showError = (text: string) => setFeedback({ type: 'error', text });

  const activeNavMeta =
    FLAT_NAV_ITEMS.find((item) => item.key === activeTab) ?? FLAT_NAV_ITEMS[0];

  const { kegiatan: dokumentasiKegiatanList, fotoSekolah: fotoSekolahList } =
    partitionDokumentasi(schoolData.dokumentasi);

  const handleGoogleLogin = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      showError(
        error instanceof Error && error.message.includes('popup-closed')
          ? 'Jendela login Google ditutup sebelum selesai.'
          : 'Gagal masuk dengan Google. Pastikan popup diizinkan dan coba lagi.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      setFeedback(null);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCloud = async () => {
    if (!user) return;
    setBusy(true);
    setFeedback(null);
    try {
      await seedInitialDataToCloud(schoolData, user.uid);
      await onDataUpdated();
      showSuccess('Seluruh data awal sekolah berhasil disimpan ke cloud.');
    } catch {
      showError(
        'Gagal menyimpan data awal ke cloud. Pastikan Anda masuk sebagai admin resmi.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const prepared: SchoolProfileDraft = {
      ...draft,
      kepalaParagraf: normalizeLinesToList(paragrafText, 5),
      misi: normalizeLinesToList(misiText, 8),
    };

    const validationError = validateSchoolProfile(prepared);
    if (validationError) {
      showError(validationError);
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await saveSchoolProfile(prepared, user.uid);
      await onDataUpdated();
      showSuccess('Perubahan profil & kontak berhasil disimpan.');
    } catch {
      showError('Gagal menyimpan perubahan profil. Periksa kembali isian Anda.');
    } finally {
      setBusy(false);
    }
  };

  const startEditGuru = (guru: GuruTendik) => {
    setEditingGuruId(guru.id);
    setGuruForm({
      nama: guru.nama,
      jabatan: guru.jabatan,
      kategori: guru.kategori,
      keterangan: guru.keterangan,
      pangkatGolongan: guru.pangkatGolongan ?? '',
      nip: guru.nip ?? '',
      accent: guru.accent ?? 'emerald',
      fotoUrl: guru.fotoUrl ?? '',
    });
    setConfirmDeleteGuruId(null);
    setFeedback(null);
  };

  const resetGuruForm = () => {
    setEditingGuruId(null);
    setGuruForm({
      nama: '',
      jabatan: '',
      kategori: 'Guru Kelas',
      keterangan: '',
      pangkatGolongan: '',
      nip: '',
      accent: 'emerald',
      fotoUrl: '',
    });
  };

  const handleGuruPhotoChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setProcessingGuruPhoto(true);
    try {
      const dataUrl = await compressAvatarFileToDataUrl(file);
      setGuruForm((prev) => ({ ...prev, fotoUrl: dataUrl }));
      showSuccess(
        `Foto guru siap disimpan (${formatBytesLabel(estimateDataUrlBytes(dataUrl))}). Klik "${editingGuruId ? 'Simpan Perubahan' : 'Tambah Guru'}" untuk menyimpan.`
      );
    } catch (error) {
      showError(
        error instanceof Error ? error.message : 'Gagal memproses foto guru.'
      );
    } finally {
      setProcessingGuruPhoto(false);
    }
  };

  const handleSaveGuru = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const validationError = validateGuru(guruForm);
    if (validationError) {
      showError(validationError);
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await saveGuru(
        {
          ...guruForm,
          id: editingGuruId ?? undefined,
          urutan: schoolData.guruDanTendik.length + 1,
        },
        user.uid
      );
      await onDataUpdated();
      showSuccess(
        editingGuruId
          ? 'Data guru berhasil diperbarui.'
          : 'Data guru baru berhasil ditambahkan.'
      );
      resetGuruForm();
    } catch {
      showError(
        'Gagal menyimpan data guru. Jika data belum ada di cloud, klik "Simpan Data Awal ke Cloud" terlebih dahulu.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGuru = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await removeGuru(id);
      setConfirmDeleteGuruId(null);
      await onDataUpdated();
      showSuccess('Data guru berhasil dihapus.');
    } catch {
      showError('Gagal menghapus data guru.');
    } finally {
      setBusy(false);
    }
  };

  const startEditPengumuman = (item: Pengumuman) => {
    setEditingPengumumanId(item.id);
    setPengumumanForm({
      judul: item.judul,
      tanggal: item.tanggal,
      kategori: item.kategori,
      ringkasan: item.ringkasan,
      isiText: item.isiLengkap.join('\n'),
      penulis: item.penulis,
      lampiranUrl: item.lampiranUrl ?? '',
    });
    setConfirmDeletePengumumanId(null);
    setFeedback(null);
  };

  const resetPengumumanForm = () => {
    setEditingPengumumanId(null);
    setPengumumanForm({
      judul: '',
      tanggal: '2026-12-29',
      kategori: 'Info',
      ringkasan: '',
      isiText: '',
      penulis: 'Admin Sekolah',
      lampiranUrl: '',
    });
  };

  const handleSavePengumuman = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const prepared: Omit<Pengumuman, 'id'> = {
      judul: pengumumanForm.judul,
      tanggal: pengumumanForm.tanggal,
      kategori: pengumumanForm.kategori,
      ringkasan: pengumumanForm.ringkasan,
      isiLengkap: normalizeLinesToList(pengumumanForm.isiText, 10),
      penulis: pengumumanForm.penulis,
      lampiranUrl: pengumumanForm.lampiranUrl.trim(),
    };

    const validationError = validatePengumuman(prepared);
    if (validationError) {
      showError(validationError);
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await savePengumuman(
        {
          ...prepared,
          id: editingPengumumanId ?? undefined,
        },
        user.uid
      );
      await onDataUpdated();
      showSuccess(
        editingPengumumanId
          ? 'Pengumuman berhasil diperbarui.'
          : 'Pengumuman baru berhasil diterbitkan.'
      );
      resetPengumumanForm();
    } catch {
      showError('Gagal menyimpan pengumuman.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePengumuman = async (id: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      await removePengumuman(id);
      setConfirmDeletePengumumanId(null);
      await onDataUpdated();
      showSuccess('Pengumuman berhasil dihapus.');
    } catch {
      showError('Gagal menghapus pengumuman.');
    } finally {
      setBusy(false);
    }
  };

  const handleSelectTab = (key: AdminTab) => {
    setActiveTab(key);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F5F7F5] text-[#0F1F18]">
      {/* Bar Atas Statis (Non-Floating) */}
      <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-emerald-950/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#2F443A] transition-colors hover:bg-emerald-50 hover:text-emerald-800 sm:gap-1.5 sm:px-3 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Kembali ke Website</span>
              <span className="sm:hidden">Kembali</span>
            </button>
            <div className="min-w-0 border-l border-emerald-950/10 pl-2 sm:pl-3">
              <p className="truncate text-[11px] font-semibold text-emerald-700">
                {schoolData.identitas.nama}
              </p>
              <h1 className="font-display truncate text-sm font-bold text-[#0F1F18] sm:text-lg">
                Panel Admin Sekolah
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user && isAdmin && !hasCloudProfile && (
              <button
                type="button"
                onClick={handleSeedCloud}
                disabled={busy}
                className="hidden min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-emerald-950 transition-colors hover:bg-amber-300 disabled:opacity-60 md:inline-flex"
              >
                <CloudUpload className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Data Awal</span>
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={busy}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-emerald-950/15 px-2.5 py-1.5 text-xs font-semibold text-[#2F443A] transition-colors hover:bg-[#F5F7F5] sm:gap-1.5 sm:px-3 sm:text-sm"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Isi Halaman Penuh Admin */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        {!authReady ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-12 text-center text-sm text-[#465A50]">
            Memeriksa status login...
          </div>
        ) : !user ? (
          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-emerald-950/10 bg-white p-8 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="font-display mt-4 text-2xl font-bold text-[#0F1F18]">
              Masuk sebagai Admin
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#465A50]">
              Gunakan akun Google resmi sekolah (
              <strong className="font-semibold text-[#0F1F18]">
                {ADMIN_BOOTSTRAP_EMAIL}
              </strong>
              ) untuk mengelola seluruh data profil, guru, rombel, kaldik &amp; jadwal, pengumuman, dokumentasi, dan kontak.
            </p>

            {feedback && (
              <div
                role="alert"
                className={`mt-5 rounded-xl px-4 py-3 text-left text-sm font-medium ${
                  feedback.type === 'error'
                    ? 'bg-red-50 text-red-800 ring-1 ring-red-200'
                    : 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={busy}
              className="mt-6 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              <span>{busy ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-emerald-950/10 bg-white p-8 text-center shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#0F1F18]">
              Akses Khusus Admin
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#465A50]">
              {memberAccount ? (
                <>
                  Halo{' '}
                  <strong className="text-[#0F1F18]">
                    {memberAccount.displayName}
                  </strong>{' '}
                  (peran{' '}
                  <strong className="text-emerald-800">
                    {memberAccount.peran}
                  </strong>
                  ). Akun ini tidak memiliki izin untuk mengubah pengaturan website. Pengelolaan penuh khusus untuk akun admin{' '}
                  <strong className="text-[#0F1F18]">
                    {ADMIN_BOOTSTRAP_EMAIL}
                  </strong>
                  .
                </>
              ) : (
                <>
                  Akun <strong className="text-[#0F1F18]">{user.email}</strong>{' '}
                  tidak terdaftar sebagai pengelola SDN 06 Nyiur Melambai. Silakan masuk menggunakan akun resmi{' '}
                  <strong className="text-[#0F1F18]">
                    {ADMIN_BOOTSTRAP_EMAIL}
                  </strong>
                  .
                </>
              )}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Keluar / Ganti Akun
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-emerald-950/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#2F443A] hover:bg-[#F5F7F5]"
              >
                Kembali ke Website
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[248px_minmax(0,1fr)]">
            {/* Sidebar Navigasi Desktop */}
            <aside
              aria-label="Menu pengelolaan admin"
              className="hidden lg:sticky lg:top-22 lg:block lg:space-y-5 lg:rounded-2xl lg:border lg:border-emerald-950/10 lg:bg-white lg:p-4"
            >
              <div className="border-b border-emerald-950/10 pb-3">
                <p className="text-[11px] font-medium text-[#465A50]">
                  Masuk sebagai admin
                </p>
                <p className="truncate text-xs font-bold text-[#0F1F18]">
                  {user.email}
                </p>
              </div>

              {ADMIN_NAV_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="px-2.5 text-[11px] font-bold uppercase tracking-wider text-[#465A50]/80">
                    {group.title}
                  </p>
                  <div className="mt-1.5 flex flex-col gap-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => handleSelectTab(item.key)}
                          className={`flex min-h-[38px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                            isActive
                              ? 'bg-emerald-700 font-semibold text-white'
                              : 'font-medium text-[#2F443A] hover:bg-emerald-50 hover:text-emerald-900'
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-amber-300' : 'text-emerald-700'
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </aside>

            {/* Navigasi Mobile (Horizontal Scroll) */}
            <div
              role="tablist"
              aria-label="Bagian pengelolaan website"
              className="flex gap-1.5 overflow-x-auto rounded-xl border border-emerald-950/10 bg-white p-1.5 lg:hidden"
            >
              {FLAT_NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTab(item.key)}
                    className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'text-[#465A50] hover:bg-emerald-50 hover:text-emerald-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Area Konten Utama Admin (Lega & Penuh) */}
            <div className="min-w-0 rounded-2xl border border-emerald-950/10 bg-white p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col gap-3 border-b border-emerald-950/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F1F18] sm:text-2xl">
                    {activeNavMeta.label}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#465A50]">
                    Setiap perubahan akan langsung tersimpan ke database sekolah dan tampil di website publik.
                  </p>
                </div>

                {!hasCloudProfile && (
                  <button
                    type="button"
                    onClick={handleSeedCloud}
                    disabled={busy}
                    className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-amber-300 disabled:opacity-60 md:hidden"
                  >
                    <CloudUpload className="h-4 w-4" aria-hidden="true" />
                    <span>Simpan Data Awal ke Cloud</span>
                  </button>
                )}
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`mt-5 rounded-xl px-4 py-3 text-sm font-medium ${
                    feedback.type === 'error'
                      ? 'bg-red-50 text-red-800 ring-1 ring-red-200'
                      : 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="mt-6">
                {/* Tab: Identitas & Profil */}
                {activeTab === 'profil' && (
                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className={labelClass}>
                        Nama Sekolah
                        <input
                          className={inputClass}
                          value={draft.nama}
                          onChange={(e) =>
                            setDraft({ ...draft, nama: e.target.value })
                          }
                          required
                        />
                      </label>
                      <label className={labelClass}>
                        NPSN (8 digit angka)
                        <input
                          className={`${inputClass} tabular-nums`}
                          value={draft.npsn}
                          maxLength={8}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              npsn: e.target.value.replace(/\D/g, ''),
                            })
                          }
                          required
                        />
                      </label>
                      <label className={labelClass}>
                        Tahun Ajaran
                        <input
                          className={inputClass}
                          value={draft.tahunAjaran}
                          onChange={(e) =>
                            setDraft({ ...draft, tahunAjaran: e.target.value })
                          }
                          required
                        />
                      </label>
                      <label className={labelClass}>
                        Akreditasi
                        <input
                          className={inputClass}
                          value={draft.akreditasi}
                          onChange={(e) =>
                            setDraft({ ...draft, akreditasi: e.target.value })
                          }
                          required
                        />
                      </label>
                    </div>

                    <label className={labelClass}>
                      Tagline Beranda
                      <input
                        className={inputClass}
                        value={draft.tagline}
                        onChange={(e) =>
                          setDraft({ ...draft, tagline: e.target.value })
                        }
                        required
                      />
                    </label>

                    <label className={labelClass}>
                      Subjudul Atas Beranda
                      <input
                        className={inputClass}
                        value={draft.subjudulLokasi}
                        onChange={(e) =>
                          setDraft({ ...draft, subjudulLokasi: e.target.value })
                        }
                        required
                      />
                    </label>

                    <label className={labelClass}>
                      Deskripsi Singkat Beranda
                      <textarea
                        rows={2}
                        className={inputClass}
                        value={draft.deskripsiSingkat}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            deskripsiSingkat: e.target.value,
                          })
                        }
                        required
                      />
                    </label>

                    <div className="border-t border-emerald-950/10 pt-5">
                      <h3 className="font-display text-lg font-bold text-[#0F1F18]">
                        Statistik Ringkas
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <label className={labelClass}>
                          Jumlah Guru &amp; Tendik
                          <input
                            className={`${inputClass} tabular-nums`}
                            value={draft.statGuru}
                            onChange={(e) =>
                              setDraft({ ...draft, statGuru: e.target.value })
                            }
                          />
                          <input
                            className={`${inputClass} mt-2 text-xs`}
                            placeholder="Keterangan singkat"
                            value={draft.statGuruKet}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                statGuruKet: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className={labelClass}>
                          Jumlah Siswa Aktif
                          <input
                            className={`${inputClass} tabular-nums`}
                            value={draft.statSiswa}
                            onChange={(e) =>
                              setDraft({ ...draft, statSiswa: e.target.value })
                            }
                          />
                          <input
                            className={`${inputClass} mt-2 text-xs`}
                            placeholder="Keterangan singkat"
                            value={draft.statSiswaKet}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                statSiswaKet: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className={labelClass}>
                          Jumlah Rombel
                          <input
                            className={`${inputClass} tabular-nums`}
                            value={draft.statRombel}
                            onChange={(e) =>
                              setDraft({ ...draft, statRombel: e.target.value })
                            }
                          />
                          <input
                            className={`${inputClass} mt-2 text-xs`}
                            placeholder="Keterangan singkat"
                            value={draft.statRombelKet}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                statRombelKet: e.target.value,
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-4 border-t border-emerald-950/10 pt-5">
                      <h3 className="font-display text-lg font-bold text-[#0F1F18]">
                        Sambutan Kepala Sekolah, Visi &amp; Misi
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                          Nama Kepala Sekolah
                          <input
                            className={inputClass}
                            value={draft.kepalaNama}
                            onChange={(e) =>
                              setDraft({ ...draft, kepalaNama: e.target.value })
                            }
                          />
                        </label>
                        <label className={labelClass}>
                          Jabatan
                          <input
                            className={inputClass}
                            value={draft.kepalaJabatan}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                kepalaJabatan: e.target.value,
                              })
                            }
                          />
                        </label>
                      </div>
                      <label className={labelClass}>
                        Kutipan Utama Sambutan
                        <input
                          className={inputClass}
                          value={draft.kepalaKutipan}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              kepalaKutipan: e.target.value,
                            })
                          }
                        />
                      </label>
                      <label className={labelClass}>
                        Paragraf Sambutan (pisahkan dengan Enter, maks 5 paragraf)
                        <textarea
                          rows={4}
                          className={inputClass}
                          value={paragrafText}
                          onChange={(e) => setParagrafText(e.target.value)}
                        />
                      </label>
                      <label className={labelClass}>
                        Visi Sekolah
                        <textarea
                          rows={2}
                          className={inputClass}
                          value={draft.visi}
                          onChange={(e) =>
                            setDraft({ ...draft, visi: e.target.value })
                          }
                        />
                      </label>
                      <label className={labelClass}>
                        Misi Sekolah (satu poin per baris, maks 8 poin)
                        <textarea
                          rows={4}
                          className={inputClass}
                          value={misiText}
                          onChange={(e) => setMisiText(e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                      >
                        {busy ? 'Menyimpan...' : 'Simpan Profil Sekolah'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Tab: Izin Operasional */}
                {activeTab === 'izin' && (
                  <AdminIzinOperasionalTab
                    adminUid={user.uid}
                    izinOperasional={izinOperasional}
                    onUpdated={onProfilDetailUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Sapras */}
                {activeTab === 'sapras' && (
                  <AdminSaprasTab
                    adminUid={user.uid}
                    saprasList={saprasList}
                    fotoSekolahList={fotoSekolahList}
                    hasCloudDocs={hasCloudDocs}
                    onUpdated={onProfilDetailUpdated}
                    onDataUpdated={onDataUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Foto Halaman */}
                {activeTab === 'foto' && (
                  <AdminMediaTab
                    userId={user.uid}
                    schoolData={schoolData}
                    mediaOverrides={mediaOverrides}
                    onDataUpdated={onDataUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Guru & Tendik */}
                {activeTab === 'guru' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSaveGuru}
                      className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-5"
                    >
                      <h3 className="font-display text-lg font-bold text-[#0F1F18]">
                        {editingGuruId
                          ? 'Edit Data Guru / Tendik'
                          : 'Tambah Guru / Tendik Baru'}
                      </h3>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className={labelClass}>
                          Nama Lengkap &amp; Gelar
                          <input
                            className={inputClass}
                            value={guruForm.nama}
                            onChange={(e) =>
                              setGuruForm({ ...guruForm, nama: e.target.value })
                            }
                            required
                          />
                        </label>
                        <label className={labelClass}>
                          Jabatan
                          <input
                            className={inputClass}
                            value={guruForm.jabatan}
                            onChange={(e) =>
                              setGuruForm({
                                ...guruForm,
                                jabatan: e.target.value,
                              })
                            }
                            required
                          />
                        </label>
                        <label className={labelClass}>
                          Kategori
                          <select
                            className={inputClass}
                            value={guruForm.kategori}
                            onChange={(e) =>
                              setGuruForm({
                                ...guruForm,
                                kategori: e.target.value as KategoriGuru,
                              })
                            }
                          >
                            {KATEGORI_GURU_OPTIONS.map((k) => (
                              <option key={k} value={k}>
                                {k}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={labelClass}>
                          Pangkat / Golongan (Opsional)
                          <input
                            className={inputClass}
                            value={guruForm.pangkatGolongan ?? ''}
                            maxLength={60}
                            placeholder="Mis. Penata / III-c"
                            onChange={(e) =>
                              setGuruForm({
                                ...guruForm,
                                pangkatGolongan: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className={labelClass}>
                          NIP (Opsional)
                          <input
                            className={`${inputClass} tabular-nums`}
                            value={guruForm.nip ?? ''}
                            maxLength={30}
                            placeholder="Mis. 19850101 201001 1 001"
                            onChange={(e) =>
                              setGuruForm({
                                ...guruForm,
                                nip: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label className={labelClass}>
                          Warna Avatar Inisial
                          <select
                            className={inputClass}
                            value={guruForm.accent ?? 'emerald'}
                            onChange={(e) =>
                              setGuruForm({
                                ...guruForm,
                                accent: e.target.value as 'emerald' | 'gold',
                              })
                            }
                          >
                            <option value="emerald">Hijau Emerald</option>
                            <option value="gold">Emas Lembut</option>
                          </select>
                        </label>
                      </div>
                      <label className={`${labelClass} mt-4`}>
                        Keterangan Singkat
                        <input
                          className={inputClass}
                          value={guruForm.keterangan}
                          onChange={(e) =>
                            setGuruForm({
                              ...guruForm,
                              keterangan: e.target.value,
                            })
                          }
                          required
                        />
                      </label>

                      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-emerald-950/10 bg-white p-3.5">
                        {guruForm.fotoUrl ? (
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-950/10">
                            <ResilientImage
                              src={guruForm.fotoUrl}
                              alt="Pratinjau foto guru"
                              fallbackTitle={guruForm.nama || 'Guru'}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                        ) : (
                          <div className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-800">
                            {guruForm.nama ? getInitials(guruForm.nama) : 'GR'}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#0F1F18]">
                            Foto Guru (Opsional)
                          </p>
                          <p className="text-xs text-[#465A50]">
                            JPG, PNG, atau WebP — otomatis diperkecil untuk avatar.
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <input
                            id="upload-foto-guru"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleGuruPhotoChange}
                            disabled={processingGuruPhoto}
                            className="sr-only"
                          />
                          <label
                            htmlFor="upload-foto-guru"
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {processingGuruPhoto
                                ? 'Memproses...'
                                : guruForm.fotoUrl
                                  ? 'Ganti Foto'
                                  : 'Unggah Foto'}
                            </span>
                          </label>
                          {guruForm.fotoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setGuruForm((prev) => ({
                                  ...prev,
                                  fotoUrl: '',
                                }))
                              }
                              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Hapus Foto</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={busy || processingGuruPhoto}
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {editingGuruId
                              ? 'Simpan Perubahan'
                              : 'Tambah Guru'}
                          </span>
                        </button>
                        {editingGuruId && (
                          <button
                            type="button"
                            onClick={resetGuruForm}
                            className="inline-flex min-h-[42px] cursor-pointer items-center rounded-lg border border-emerald-950/15 bg-white px-4 py-2 text-sm font-semibold text-[#2F443A] hover:bg-emerald-50"
                          >
                            Batal Edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="divide-y divide-emerald-950/10 rounded-2xl border border-emerald-950/10 bg-white">
                      {schoolData.guruDanTendik.map((guru) => (
                        <div
                          key={guru.id}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {guru.fotoUrl ? (
                              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-950/10">
                                <ResilientImage
                                  src={guru.fotoUrl}
                                  alt={`Foto ${guru.nama}`}
                                  fallbackTitle={guru.nama}
                                  className="h-full w-full object-cover object-top"
                                />
                              </div>
                            ) : (
                              <div className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
                                {getInitials(guru.nama)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#0F1F18]">
                                {guru.nama}
                              </p>
                              <p className="text-xs text-[#465A50]">
                                {guru.jabatan} · {guru.kategori}
                              </p>
                              {(guru.pangkatGolongan || guru.nip) && (
                                <p className="tabular-nums mt-0.5 truncate text-[11px] text-[#465A50]/90">
                                  {[
                                    guru.pangkatGolongan,
                                    guru.nip ? `NIP ${guru.nip}` : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditGuru(guru)}
                              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Edit</span>
                            </button>

                            {confirmDeleteGuruId === guru.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteGuru(guru.id)}
                                disabled={busy}
                                className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                Ya, Hapus
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteGuruId(guru.id)}
                                aria-label={`Hapus ${guru.nama}`}
                                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Rombel & Siswa */}
                {activeTab === 'rombel' && (
                  <AdminRombelTab
                    adminUid={user.uid}
                    siswaList={siswaList}
                    onSiswaUpdated={onSiswaUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Kaldik & Jadwal - Agenda Semester */}
                {activeTab === 'kaldik-agenda' && (
                  <AdminKaldikAgendaTab
                    adminUid={user.uid}
                    defaultTahunAjaran={schoolData.identitas.tahunAjaran}
                    agendaList={agendaList}
                    onUpdated={onKaldikUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Kaldik & Jadwal - Hari Efektif */}
                {activeTab === 'kaldik-efektif' && (
                  <AdminHariEfektifTab
                    adminUid={user.uid}
                    defaultTahunAjaran={schoolData.identitas.tahunAjaran}
                    hariEfektifList={hariEfektifList}
                    hariLiburOverrides={hariLiburOverrides}
                    onUpdated={onKaldikUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Kaldik & Jadwal - Jadwal Kegiatan Penting */}
                {activeTab === 'kaldik-jadwal' && (
                  <AdminJadwalPentingTab
                    adminUid={user.uid}
                    jadwalList={jadwalPentingList}
                    onUpdated={onKaldikUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Pengumuman */}
                {activeTab === 'pengumuman' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSavePengumuman}
                      className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-5"
                    >
                      <h3 className="font-display text-lg font-bold text-[#0F1F18]">
                        {editingPengumumanId
                          ? 'Edit Pengumuman'
                          : 'Buat Pengumuman Baru'}
                      </h3>
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className={`${labelClass} sm:col-span-2`}>
                          Judul Pengumuman
                          <input
                            className={inputClass}
                            value={pengumumanForm.judul}
                            onChange={(e) =>
                              setPengumumanForm({
                                ...pengumumanForm,
                                judul: e.target.value,
                              })
                            }
                            required
                          />
                        </label>
                        <label className={labelClass}>
                          Tanggal
                          <input
                            type="date"
                            className={`${inputClass} tabular-nums`}
                            value={pengumumanForm.tanggal}
                            onChange={(e) =>
                              setPengumumanForm({
                                ...pengumumanForm,
                                tanggal: e.target.value,
                              })
                            }
                            required
                          />
                        </label>
                        <label className={labelClass}>
                          Kategori
                          <select
                            className={inputClass}
                            value={pengumumanForm.kategori}
                            onChange={(e) =>
                              setPengumumanForm({
                                ...pengumumanForm,
                                kategori: e.target.value as KategoriPengumuman,
                              })
                            }
                          >
                            {KATEGORI_PENGUMUMAN_OPTIONS.map((k) => (
                              <option key={k} value={k}>
                                {k}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={`${labelClass} sm:col-span-2`}>
                          Penulis / Sumber
                          <input
                            className={inputClass}
                            value={pengumumanForm.penulis}
                            onChange={(e) =>
                              setPengumumanForm({
                                ...pengumumanForm,
                                penulis: e.target.value,
                              })
                            }
                            required
                          />
                        </label>
                        <label className={`${labelClass} sm:col-span-2`}>
                          Ringkasan Singkat
                          <textarea
                            rows={2}
                            className={inputClass}
                            value={pengumumanForm.ringkasan}
                            onChange={(e) =>
                              setPengumumanForm({
                                ...pengumumanForm,
                                ringkasan: e.target.value,
                              })
                            }
                            required
                          />
                        </label>
                        <label className={`${labelClass} sm:col-span-2`}>
                          Isi Lengkap (satu paragraf per baris, maks 10 paragraf)
                          <textarea
                            rows={4}
                            className={inputClass}
                            value={pengumumanForm.isiText}
                            onChange={(e) =>
                              setPengumumanForm({
                                ...pengumumanForm,
                                isiText: e.target.value,
                              })
                            }
                            required
                          />
                        </label>
                        <div className="sm:col-span-2">
                          <label className={labelClass}>
                            Link Google Drive / Lampiran PDF (Opsional)
                            <input
                              type="url"
                              inputMode="url"
                              maxLength={500}
                              placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                              className={inputClass}
                              value={pengumumanForm.lampiranUrl}
                              onChange={(e) =>
                                setPengumumanForm({
                                  ...pengumumanForm,
                                  lampiranUrl: e.target.value,
                                })
                              }
                            />
                          </label>
                          <p className="mt-1.5 text-xs text-[#465A50]">
                            Kosongkan bila tidak ada lampiran. Gunakan tautan Google Drive (diawali https://) dan pastikan akses file diatur ke &ldquo;Siapa saja yang memiliki link&rdquo;.
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {editingPengumumanId
                              ? 'Simpan Perubahan'
                              : 'Terbitkan Pengumuman'}
                          </span>
                        </button>
                        {editingPengumumanId && (
                          <button
                            type="button"
                            onClick={resetPengumumanForm}
                            className="inline-flex min-h-[42px] cursor-pointer items-center rounded-lg border border-emerald-950/15 bg-white px-4 py-2 text-sm font-semibold text-[#2F443A] hover:bg-emerald-50"
                          >
                            Batal Edit
                          </button>
                        )}
                      </div>
                    </form>

                    <div className="divide-y divide-emerald-950/10 rounded-2xl border border-emerald-950/10 bg-white">
                      {schoolData.pengumuman.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0F1F18]">
                              {item.judul}
                            </p>
                            <p className="tabular-nums text-xs text-[#465A50]">
                              {item.kategori} · {item.tanggal} · {item.penulis}
                            </p>
                            {item.lampiranUrl &&
                              item.lampiranUrl.startsWith('https://') && (
                                <a
                                  href={item.lampiranUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
                                >
                                  <FileText
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>Lihat Lampiran</span>
                                  <ExternalLink
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                </a>
                              )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditPengumuman(item)}
                              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Edit</span>
                            </button>

                            {confirmDeletePengumumanId === item.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeletePengumuman(item.id)}
                                disabled={busy}
                                className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                Ya, Hapus
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDeletePengumumanId(item.id)
                                }
                                aria-label={`Hapus ${item.judul}`}
                                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                              >
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Dokumentasi */}
                {activeTab === 'dokumentasi' && (
                  <AdminDokumentasiTab
                    userId={user.uid}
                    dokumentasiList={dokumentasiKegiatanList}
                    hasCloudDocs={hasCloudDocs}
                    onDataUpdated={onDataUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Aplikasi Internal */}
                {activeTab === 'aplikasi' && (
                  <AdminAplikasiTab
                    userId={user.uid}
                    aplikasiList={schoolData.aplikasiInternal}
                    hasCloudApps={hasCloudApps}
                    onDataUpdated={onDataUpdated}
                    onFeedback={handleFeedback}
                  />
                )}

                {/* Tab: Kontak */}
                {activeTab === 'kontak' && (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <label className={labelClass}>
                      Alamat Baris 1
                      <input
                        className={inputClass}
                        value={draft.alamatBaris1}
                        onChange={(e) =>
                          setDraft({ ...draft, alamatBaris1: e.target.value })
                        }
                        required
                      />
                    </label>
                    <label className={labelClass}>
                      Alamat Baris 2 (Kecamatan / Kabupaten / Provinsi)
                      <input
                        className={inputClass}
                        value={draft.alamatBaris2}
                        onChange={(e) =>
                          setDraft({ ...draft, alamatBaris2: e.target.value })
                        }
                        required
                      />
                    </label>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className={labelClass}>
                        Jam Layanan
                        <input
                          className={inputClass}
                          value={draft.jamLayanan}
                          onChange={(e) =>
                            setDraft({ ...draft, jamLayanan: e.target.value })
                          }
                          required
                        />
                      </label>
                      <label className={labelClass}>
                        Email Resmi
                        <input
                          type="email"
                          className={inputClass}
                          value={draft.email}
                          onChange={(e) =>
                            setDraft({ ...draft, email: e.target.value })
                          }
                          required
                        />
                      </label>
                      <label className={labelClass}>
                        Nomor Telepon Tampil
                        <input
                          className={`${inputClass} tabular-nums`}
                          value={draft.teleponTampil}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              teleponTampil: e.target.value,
                            })
                          }
                          required
                        />
                      </label>
                      <label className={labelClass}>
                        Nomor WhatsApp (awalan 62)
                        <input
                          className={`${inputClass} tabular-nums`}
                          value={draft.whatsappNomor}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              whatsappNomor: e.target.value,
                            })
                          }
                          required
                        />
                      </label>
                    </div>
                    <label className={labelClass}>
                      Pesan Awal WhatsApp
                      <input
                        className={inputClass}
                        value={draft.whatsappPesanAwal}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            whatsappPesanAwal: e.target.value,
                          })
                        }
                        required
                      />
                    </label>
                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
                      >
                        {busy ? 'Menyimpan...' : 'Simpan Kontak Sekolah'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Tab: Akun Pengguna */}
                {activeTab === 'akun' && (
                  <AdminAkunTab
                    adminUid={user.uid}
                    onFeedback={handleFeedback}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
