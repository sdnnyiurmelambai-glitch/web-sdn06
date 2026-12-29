import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Wand2,
} from 'lucide-react';
import { KalenderHariLibur } from './KalenderHariLibur';
import {
  expandHolidayDatesForMonth,
  getSemesterForMonth,
  getTahunAjaranForMonth,
  getUrutanBulanSemester,
  HARI_LIBUR_PEMERINTAH,
  hitungStatistikBulan,
  isGovPresetId,
  mergeHariLibur,
  NAMA_BULAN_ID,
} from '../data/hariLiburPemerintah';
import {
  removeHariEfektif,
  removeHariLibur,
  saveHariEfektif,
  saveHariLibur,
} from '../services/kaldikStore';
import type {
  HariEfektifBulanan,
  HariLiburItem,
  HariLiburJenis,
  HariLiburSumber,
  SemesterType,
} from '../types/sekolah';
import {
  HARI_LIBUR_JENIS_OPTIONS,
  SEMESTER_OPTIONS,
  validateHariEfektif,
  validateHariLibur,
} from '../utils/adminValidation';
import { formatTanggalIndonesia } from '../utils/sekolah';

interface AdminHariEfektifTabProps {
  adminUid: string;
  defaultTahunAjaran: string;
  hariEfektifList: HariEfektifBulanan[];
  hariLiburOverrides: HariLiburItem[];
  onUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

export function AdminHariEfektifTab({
  adminUid,
  defaultTahunAjaran,
  hariEfektifList,
  hariLiburOverrides,
  onUpdated,
  onFeedback,
}: AdminHariEfektifTabProps) {
  const now = useMemo(() => new Date(), []);
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [enamHariKerja, setEnamHariKerja] = useState(true);

  const cloudIds = useMemo(
    () => new Set(hariLiburOverrides.map((h) => h.id)),
    [hariLiburOverrides]
  );

  const mergedHolidays = useMemo(
    () => mergeHariLibur(HARI_LIBUR_PEMERINTAH, hariLiburOverrides),
    [hariLiburOverrides]
  );

  // === State form Hari Libur / Cuti Bersama ===
  const emptyLiburForm = (tanggal = ''): Omit<HariLiburItem, 'id'> => ({
    tanggal,
    tanggalSelesai: '',
    nama: '',
    jenis: 'Libur Sekolah',
    sumber: 'Manual',
    keterangan: '',
    aktif: true,
  });

  const [liburBusy, setLiburBusy] = useState(false);
  const [editingLiburId, setEditingLiburId] = useState<string | null>(null);
  const [confirmDeleteLiburId, setConfirmDeleteLiburId] = useState<
    string | null
  >(null);
  const [liburForm, setLiburForm] = useState<Omit<HariLiburItem, 'id'>>(() =>
    emptyLiburForm()
  );

  // === State form Rekap Hari Efektif Bulanan ===
  const emptyForm = (): Omit<HariEfektifBulanan, 'id'> => ({
    semester: getSemesterForMonth(calMonth),
    tahunAjaran:
      defaultTahunAjaran || getTahunAjaranForMonth(calYear, calMonth),
    bulan: `${NAMA_BULAN_ID[calMonth]} ${calYear}`,
    jumlahHariEfektif: 20,
    jumlahHariLibur: 2,
    jumlahMingguEfektif: 4,
    keterangan: '',
    urutan: getUrutanBulanSemester(calMonth),
  });

  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<HariEfektifBulanan, 'id'>>(emptyForm);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  // === Handler Hari Libur ===
  const resetLiburForm = (tanggal = '') => {
    setEditingLiburId(null);
    setConfirmDeleteLiburId(null);
    setLiburForm(emptyLiburForm(tanggal));
  };

  const handleSelectCalendarDate = (isoDate: string) => {
    setEditingLiburId(null);
    setConfirmDeleteLiburId(null);
    setLiburForm({
      ...emptyLiburForm(isoDate),
      tanggal: isoDate,
    });
    const el = document.getElementById('form-hari-libur');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const startEditLibur = (item: HariLiburItem) => {
    setEditingLiburId(item.id);
    setConfirmDeleteLiburId(null);
    setLiburForm({
      tanggal: item.tanggal,
      tanggalSelesai: item.tanggalSelesai,
      nama: item.nama,
      jenis: item.jenis,
      sumber: item.sumber,
      keterangan: item.keterangan,
      aktif: item.aktif,
    });
    const el = document.getElementById('form-hari-libur');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleLiburSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateHariLibur(liburForm);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setLiburBusy(true);
    try {
      const existsInCloud = editingLiburId
        ? cloudIds.has(editingLiburId)
        : false;
      await saveHariLibur(
        {
          ...liburForm,
          id: editingLiburId ?? undefined,
        },
        adminUid,
        existsInCloud
      );
      await onUpdated();
      const [y, m] = liburForm.tanggal.split('-').map(Number);
      if (y && m) {
        setCalYear(y);
        setCalMonth(m - 1);
      }
      onFeedback(
        'success',
        editingLiburId
          ? 'Perubahan hari libur / cuti bersama berhasil disimpan.'
          : 'Hari libur tambahan berhasil ditambahkan ke kalender.'
      );
      resetLiburForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan data hari libur ke cloud.');
    } finally {
      setLiburBusy(false);
    }
  };

  const handleDeleteLibur = async (id: string) => {
    setLiburBusy(true);
    try {
      await removeHariLibur(id);
      if (editingLiburId === id) resetLiburForm();
      setConfirmDeleteLiburId(null);
      await onUpdated();
      onFeedback(
        'success',
        isGovPresetId(id)
          ? 'Tanggal berhasil dikembalikan ke jadwal pemerintah bawaan.'
          : 'Hari libur manual berhasil dihapus dari kalender.'
      );
    } catch {
      onFeedback('error', 'Gagal menghapus data hari libur.');
    } finally {
      setLiburBusy(false);
    }
  };

  // === Handler Rekap Hari Efektif ===
  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm());
  };

  const applyCalendarMonthToRekap = () => {
    const holidayMap = expandHolidayDatesForMonth(
      mergedHolidays,
      calYear,
      calMonth
    );
    const stats = hitungStatistikBulan(
      calYear,
      calMonth,
      holidayMap,
      enamHariKerja
    );
    const monthHolidays = Array.from(
      new Set(
        Array.from(holidayMap.values())
          .flat()
          .map((h) => h.nama)
      )
    );
    const ket =
      monthHolidays.length > 0
        ? `Libur/Cuti: ${monthHolidays.slice(0, 3).join(', ')}${monthHolidays.length > 3 ? ` (+${monthHolidays.length - 3})` : ''}`
        : `Pola ${enamHariKerja ? '6' : '5'} hari sekolah per minggu`;

    setEditingId(null);
    setForm({
      semester: getSemesterForMonth(calMonth),
      tahunAjaran: getTahunAjaranForMonth(calYear, calMonth),
      bulan: `${NAMA_BULAN_ID[calMonth]} ${calYear}`,
      jumlahHariEfektif: stats.hariEfektif,
      jumlahHariLibur: stats.hariLiburEfektif,
      jumlahMingguEfektif: stats.mingguEfektif,
      keterangan: ket.slice(0, 260),
      urutan: getUrutanBulanSemester(calMonth),
    });
    onFeedback(
      'success',
      `Hitungan otomatis ${NAMA_BULAN_ID[calMonth]} ${calYear} dimasukkan ke form rekap (${stats.hariEfektif} hari efektif, ${stats.hariLiburEfektif} libur). Klik "Tambah Bulan" untuk menyimpan.`
    );
  };

  const startEdit = (item: HariEfektifBulanan) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setForm({
      semester: item.semester,
      tahunAjaran: item.tahunAjaran,
      bulan: item.bulan,
      jumlahHariEfektif: item.jumlahHariEfektif,
      jumlahHariLibur: item.jumlahHariLibur,
      jumlahMingguEfektif: item.jumlahMingguEfektif,
      keterangan: item.keterangan,
      urutan: item.urutan,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateHariEfektif(form);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setBusy(true);
    try {
      await saveHariEfektif(
        {
          ...form,
          id: editingId ?? undefined,
        },
        adminUid
      );
      await onUpdated();
      onFeedback(
        'success',
        editingId
          ? 'Rekap hari efektif berhasil diperbarui.'
          : 'Rekap hari efektif bulanan berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan data hari efektif ke cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeHariEfektif(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await onUpdated();
      onFeedback('success', 'Data hari efektif berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus data hari efektif.');
    } finally {
      setBusy(false);
    }
  };

  const customOrOverriddenList = useMemo(
    () =>
      [...hariLiburOverrides].sort((a, b) =>
        a.tanggal.localeCompare(b.tanggal)
      ),
    [hariLiburOverrides]
  );

  return (
    <div className="space-y-6">
      {/* 1. Kalender Hari Libur Nasional & Cuti Bersama Interaktif */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F1F18]">
              Kalender Hari Libur &amp; Cuti Bersama (SKB 3 Menteri 2026–2027)
            </h3>
            <p className="text-xs text-[#465A50]">
              Sudah terisi jadwal resmi pemerintah 2026–2027. Klik tanggal untuk menambahkan libur manual atau klik &ldquo;Ubah&rdquo; jika ada revisi.
            </p>
          </div>
          <button
            type="button"
            onClick={applyCalendarMonthToRekap}
            className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-emerald-950 hover:bg-amber-300"
          >
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            <span>Isi Rekap {NAMA_BULAN_ID[calMonth]} Otomatis</span>
          </button>
        </div>

        <KalenderHariLibur
          items={mergedHolidays}
          year={calYear}
          monthIndex={calMonth}
          onChangeMonth={(yr, mo) => {
            setCalYear(yr);
            setCalMonth(mo);
          }}
          enamHariKerja={enamHariKerja}
          onToggleEnamHariKerja={setEnamHariKerja}
          editable
          cloudIds={cloudIds}
          onSelectDate={handleSelectCalendarDate}
          onEditItem={startEditLibur}
        />
      </div>

      {/* 2. Form Tambah / Ubah Hari Libur / Cuti Bersama Manual */}
      <form
        id="form-hari-libur"
        onSubmit={handleLiburSubmit}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
            <CalendarPlus
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              {editingLiburId
                ? isGovPresetId(editingLiburId)
                  ? 'Sesuaikan Jadwal Libur Pemerintah'
                  : 'Edit Hari Libur Manual'
                : 'Tambah Hari Libur / Cuti Bersama Manual'}
            </span>
          </h3>
          {editingLiburId && (
            <button
              type="button"
              onClick={() => resetLiburForm()}
              className="cursor-pointer text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className={labelClass}>
            Tanggal Mulai
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={liburForm.tanggal}
              onChange={(e) =>
                setLiburForm({ ...liburForm, tanggal: e.target.value })
              }
              required
            />
          </label>
          <label className={labelClass}>
            Tanggal Selesai (Opsional)
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={liburForm.tanggalSelesai}
              min={liburForm.tanggal || undefined}
              onChange={(e) =>
                setLiburForm({ ...liburForm, tanggalSelesai: e.target.value })
              }
            />
          </label>
          <label className={labelClass}>
            Jenis Libur
            <select
              className={inputClass}
              value={liburForm.jenis}
              onChange={(e) =>
                setLiburForm({
                  ...liburForm,
                  jenis: e.target.value as HariLiburJenis,
                })
              }
            >
              {HARI_LIBUR_JENIS_OPTIONS.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass}>
            Sumber
            <select
              className={inputClass}
              value={liburForm.sumber}
              onChange={(e) =>
                setLiburForm({
                  ...liburForm,
                  sumber: e.target.value as HariLiburSumber,
                })
              }
            >
              <option value="Manual">Manual / Sekolah</option>
              <option value="Pemerintah">Pemerintah (SKB)</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Nama Hari Libur / Kegiatan
            <input
              className={inputClass}
              value={liburForm.nama}
              onChange={(e) =>
                setLiburForm({ ...liburForm, nama: e.target.value })
              }
              placeholder="Mis. Libur Akhir Semester Ganjil / Perubahan Cuti Bersama"
              maxLength={140}
              required
            />
          </label>
          <label className={labelClass}>
            Keterangan (Opsional)
            <input
              className={inputClass}
              value={liburForm.keterangan}
              onChange={(e) =>
                setLiburForm({ ...liburForm, keterangan: e.target.value })
              }
              placeholder="Mis. Surat edaran Dinas Pendidikan"
              maxLength={260}
            />
          </label>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#0F1F18]">
            <input
              type="checkbox"
              checked={liburForm.aktif}
              onChange={(e) =>
                setLiburForm({ ...liburForm, aktif: e.target.checked })
              }
              className="h-4 w-4 rounded border-emerald-950/30 text-emerald-700 focus:ring-emerald-700"
            />
            <span>Aktif (tampil di website &amp; dihitung mengurangi hari efektif)</span>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {editingLiburId && cloudIds.has(editingLiburId) && (
              <button
                type="button"
                onClick={() => handleDeleteLibur(editingLiburId)}
                disabled={liburBusy}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
              >
                {isGovPresetId(editingLiburId) ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kembalikan ke Bawaan</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </>
                )}
              </button>
            )}
            <button
              type="submit"
              disabled={liburBusy}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {liburBusy
                  ? 'Menyimpan...'
                  : editingLiburId
                    ? 'Simpan Perubahan'
                    : 'Tambah Hari Libur'}
              </span>
            </button>
          </div>
        </div>

        {/* Daftar penyesuaian manual & perubahan jadwal yang tersimpan di cloud */}
        {customOrOverriddenList.length > 0 && (
          <div className="border-t border-emerald-950/10 pt-4">
            <p className="text-xs font-bold text-[#2F443A]">
              Daftar Libur Manual &amp; Penyesuaian Tersimpan ({customOrOverriddenList.length})
            </p>
            <ul className="mt-2 divide-y divide-emerald-950/10 rounded-xl border border-emerald-950/10 bg-white">
              {customOrOverriddenList.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold text-[#0F1F18] ${
                        !item.aktif ? 'line-through opacity-65' : ''
                      }`}
                    >
                      {item.nama}
                    </p>
                    <p className="tabular-nums text-xs text-[#465A50]">
                      {formatTanggalIndonesia(item.tanggal)}
                      {item.tanggalSelesai &&
                      item.tanggalSelesai !== item.tanggal
                        ? ` – ${formatTanggalIndonesia(item.tanggalSelesai)}`
                        : ''}{' '}
                      · {item.jenis} ·{' '}
                      {isGovPresetId(item.id)
                        ? item.aktif
                          ? 'Revisi Pemerintah'
                          : 'Dinonaktifkan'
                        : 'Manual'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditLibur(item)}
                      className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ubah</span>
                    </button>
                    {confirmDeleteLiburId === item.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteLibur(item.id)}
                        disabled={liburBusy}
                        className="inline-flex min-h-[32px] cursor-pointer items-center rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        {isGovPresetId(item.id) ? 'Ya, Reset' : 'Ya, Hapus'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteLiburId(item.id)}
                        className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        {isGovPresetId(item.id) ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reset</span>
                          </>
                        ) : (
                          <>
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>

      {/* 3. Rekap Hari Efektif Bulanan (tersimpan di Firestore) */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
            <CalendarDays
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              {editingId
                ? 'Edit Rekap Hari Efektif'
                : 'Tambah Rekap Hari Efektif'}
            </span>
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <label className={labelClass}>
            Semester
            <select
              className={inputClass}
              value={form.semester}
              onChange={(e) =>
                setForm({
                  ...form,
                  semester: e.target.value as SemesterType,
                })
              }
            >
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Tahun Ajaran
            <input
              className={inputClass}
              value={form.tahunAjaran}
              onChange={(e) =>
                setForm({ ...form, tahunAjaran: e.target.value })
              }
              placeholder="2026/2027"
              maxLength={30}
              required
            />
          </label>

          <label className={labelClass}>
            Nama Bulan
            <input
              className={inputClass}
              value={form.bulan}
              onChange={(e) => setForm({ ...form, bulan: e.target.value })}
              placeholder="Mis. Juli 2026"
              maxLength={30}
              required
            />
          </label>

          <label className={labelClass}>
            Urutan Bulan
            <input
              type="number"
              min={1}
              max={99}
              className={`${inputClass} tabular-nums`}
              value={form.urutan}
              onChange={(e) =>
                setForm({
                  ...form,
                  urutan: Math.max(1, Math.min(99, Number(e.target.value) || 1)),
                })
              }
              required
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className={labelClass}>
            Jumlah Hari Efektif
            <input
              type="number"
              min={0}
              max={31}
              className={`${inputClass} tabular-nums`}
              value={form.jumlahHariEfektif}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlahHariEfektif: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>

          <label className={labelClass}>
            Jumlah Minggu Efektif
            <input
              type="number"
              min={0}
              max={6}
              className={`${inputClass} tabular-nums`}
              value={form.jumlahMingguEfektif}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlahMingguEfektif: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>

          <label className={labelClass}>
            Jumlah Hari Libur
            <input
              type="number"
              min={0}
              max={31}
              className={`${inputClass} tabular-nums`}
              value={form.jumlahHariLibur}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlahHariLibur: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>
        </div>

        <label className={labelClass}>
          Keterangan (Opsional)
          <input
            className={inputClass}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Mis. Termasuk libur HUT RI atau libur akhir semester"
            maxLength={260}
          />
        </label>

        <div className="flex justify-end gap-2 pt-1">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={busy}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#465A50] ring-1 ring-emerald-950/15 hover:bg-emerald-50"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {busy
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Tambah Bulan'}
            </span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Rekap Hari Efektif ({hariEfektifList.length} bulan)
        </h3>

        {hariEfektifList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-8 text-center text-sm text-[#465A50]">
            Belum ada rekap hari efektif yang ditambahkan.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead className="bg-[#F5F7F5] text-[#0F1F18]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Semester</th>
                    <th className="px-4 py-3 font-semibold">Bulan</th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Hari Efektif
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Minggu
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Libur
                    </th>
                    <th className="px-4 py-3 font-semibold">Keterangan</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10">
                  {hariEfektifList.map((item) => (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                        {item.semester} ({item.tahunAjaran})
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#0F1F18]">
                        {item.bulan}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center font-bold text-emerald-800">
                        {item.jumlahHariEfektif}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-[#0F1F18]">
                        {item.jumlahMingguEfektif}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-amber-800">
                        {item.jumlahHariLibur}
                      </td>
                      <td className="px-4 py-3 text-[#465A50]">
                        {item.keterangan || '-'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              disabled={busy}
                              className="inline-flex min-h-[34px] cursor-pointer items-center rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Ya, Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
