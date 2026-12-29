import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  importSiswaBatch,
  removeSiswa,
  removeSiswaBatch,
  saveSiswa,
} from '../services/siswaStore';
import type { JenisKelamin, Siswa, SiswaDraft } from '../types/sekolah';
import {
  downloadSiswaTemplateXlsx,
  exportSiswaListXlsx,
  parseSiswaImportFile,
} from '../utils/siswaExcel';
import {
  filterAndSortSiswa,
  formatJenisKelaminLabel,
  getAvailableRombels,
  KELAS_OPTIONS,
  normalizeRombel,
  validateSiswaDraft,
  type ParsedSiswaResult,
} from '../utils/siswaUtils';

interface AdminRombelTabProps {
  adminUid: string;
  siswaList: Siswa[];
  onSiswaUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_FORM: SiswaDraft = {
  kelas: 6,
  rombel: '6 A',
  noUrut: 1,
  nama: '',
  jenisKelamin: 'L',
  tempatLahir: '',
  tanggalLahir: '',
  nis: '',
  nisn: '',
};

export function AdminRombelTab({
  adminUid,
  siswaList,
  onSiswaUpdated,
  onFeedback,
}: AdminRombelTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);

  // Filter daftar siswa di admin
  const [filterKelas, setFilterKelas] = useState<number | 'Semua'>('Semua');
  const [filterRombel, setFilterRombel] = useState<string>('Semua');

  // Impor Excel
  const [importFileName, setImportFileName] = useState('');
  const [importPreview, setImportPreview] = useState<ParsedSiswaResult | null>(
    null
  );
  const [replaceMatching, setReplaceMatching] = useState(false);

  // Form manual
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteRombel, setConfirmDeleteRombel] = useState(false);
  const [form, setForm] = useState<SiswaDraft>(EMPTY_FORM);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3 py-2 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-xs font-semibold text-[#0F1F18]';

  const rombelOptions = useMemo(
    () => getAvailableRombels(siswaList, filterKelas),
    [siswaList, filterKelas]
  );

  const filteredList = useMemo(
    () => filterAndSortSiswa(siswaList, filterKelas, filterRombel, ''),
    [siswaList, filterKelas, filterRombel]
  );

  const handleDownloadTemplate = async () => {
    setBusy(true);
    try {
      await downloadSiswaTemplateXlsx();
      onFeedback(
        'success',
        'Template Excel (Template_Rombel_Siswa_SDN06.xlsx) berhasil diunduh.'
      );
    } catch {
      onFeedback('error', 'Gagal membuat file template Excel.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCurrent = async () => {
    if (filteredList.length === 0) {
      onFeedback('error', 'Belum ada data siswa untuk diekspor.');
      return;
    }
    setBusy(true);
    try {
      await exportSiswaListXlsx(filteredList);
      onFeedback(
        'success',
        `${filteredList.length} data siswa berhasil diekspor ke Excel.`
      );
    } catch {
      onFeedback('error', 'Gagal mengekspor data siswa ke Excel.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusy(true);
    setImportPreview(null);
    setImportFileName(file.name);
    try {
      const parsed = await parseSiswaImportFile(
        file,
        filterKelas === 'Semua' ? form.kelas : filterKelas,
        filterRombel === 'Semua' ? form.rombel : filterRombel
      );
      setImportPreview(parsed);
      if (parsed.valid.length === 0) {
        onFeedback(
          'error',
          'Tidak ada baris siswa valid yang ditemukan. Pastikan header sesuai template Excel.'
        );
      } else {
        onFeedback(
          'success',
          `Ditemukan ${parsed.valid.length} siswa siap diimpor${parsed.errors.length ? ` (${parsed.errors.length} baris dilewati)` : ''}. Periksa pratinjau lalu klik "Simpan Hasil Impor".`
        );
      }
    } catch (error) {
      onFeedback(
        'error',
        error instanceof Error
          ? error.message
          : 'Gagal membaca file Excel/CSV.'
      );
      setImportFileName('');
    } finally {
      setBusy(false);
    }
  };

  const handleCommitImport = async () => {
    if (!importPreview || importPreview.valid.length === 0) return;
    setBusy(true);
    try {
      const count = await importSiswaBatch(
        importPreview.valid,
        adminUid,
        replaceMatching,
        siswaList
      );
      await onSiswaUpdated();
      setImportPreview(null);
      setImportFileName('');
      onFeedback(
        'success',
        `${count} data siswa berhasil diimpor dan langsung tampil di menu Rombel.`
      );
    } catch {
      onFeedback(
        'error',
        'Gagal menyimpan hasil impor siswa ke cloud. Coba lagi beberapa saat.'
      );
    } finally {
      setBusy(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      kelas: filterKelas === 'Semua' ? 6 : filterKelas,
      rombel:
        filterRombel === 'Semua'
          ? `${filterKelas === 'Semua' ? 6 : filterKelas} A`
          : filterRombel,
      noUrut: filteredList.length + 1,
    });
  };

  const startEdit = (siswa: Siswa) => {
    setEditingId(siswa.id);
    setConfirmDeleteId(null);
    setForm({
      kelas: siswa.kelas,
      rombel: siswa.rombel,
      noUrut: siswa.noUrut,
      nama: siswa.nama,
      jenisKelamin: siswa.jenisKelamin,
      tempatLahir: siswa.tempatLahir,
      tanggalLahir: siswa.tanggalLahir,
      nis: siswa.nis,
      nisn: siswa.nisn,
    });
  };

  const handleSubmitManual = async (event: FormEvent) => {
    event.preventDefault();
    const prepared: SiswaDraft = {
      ...form,
      rombel: normalizeRombel(form.rombel, form.kelas),
      noUrut: Math.max(1, Math.min(999, Math.round(Number(form.noUrut) || 1))),
    };

    const err = validateSiswaDraft(prepared);
    if (err) {
      onFeedback('error', err);
      return;
    }

    setBusy(true);
    try {
      await saveSiswa(prepared, adminUid, editingId ?? undefined);
      await onSiswaUpdated();
      onFeedback(
        'success',
        editingId
          ? 'Data siswa berhasil diperbarui.'
          : 'Data siswa baru berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan data siswa ke cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteOne = async (id: string) => {
    setBusy(true);
    try {
      await removeSiswa(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await onSiswaUpdated();
      onFeedback('success', 'Data siswa berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus data siswa.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRombel = async () => {
    if (filteredList.length === 0) return;
    setBusy(true);
    try {
      await removeSiswaBatch(filteredList.map((s) => s.id));
      setConfirmDeleteRombel(false);
      await onSiswaUpdated();
      onFeedback(
        'success',
        `${filteredList.length} data siswa berhasil dihapus dari pilihan ini.`
      );
    } catch {
      onFeedback('error', 'Gagal menghapus data siswa rombel.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {/* Bagian 1: Download Template & Impor Excel */}
      <div className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
              <FileSpreadsheet
                className="h-5 w-5 text-emerald-700"
                aria-hidden="true"
              />
              <span>Template &amp; Impor Excel</span>
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#465A50]">
              Format kolom:{' '}
              <strong>
                Kelas | Rombel | No | Nama Siswa | Jenis Kelamin | Tempat Lahir | Tanggal Lahir | NIS | NISN
              </strong>
              . Mendukung file <strong>.xlsx</strong> dan <strong>.csv</strong>.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              disabled={busy}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-700/30 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Template Excel</span>
            </button>

            <input
              ref={fileInputRef}
              id="import-excel-siswa"
              type="file"
              accept=".xlsx,.csv"
              onChange={handleFileChange}
              disabled={busy}
              className="sr-only"
            />
            <label
              htmlFor="import-excel-siswa"
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 ${
                busy ? 'pointer-events-none opacity-60' : ''
              }`}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Impor Template</span>
            </label>
          </div>
        </div>

        {/* Pratinjau Hasil Impor */}
        {importPreview && (
          <div className="mt-4 space-y-3 rounded-xl border border-emerald-700/20 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#0F1F18]">
                Pratinjau: {importFileName} ({importPreview.valid.length} valid
                {importPreview.errors.length > 0
                  ? `, ${importPreview.errors.length} dilewati`
                  : ''}
                )
              </p>
              <button
                type="button"
                onClick={() => {
                  setImportPreview(null);
                  setImportFileName('');
                }}
                className="cursor-pointer text-xs font-semibold text-[#465A50] underline-offset-4 hover:underline"
              >
                Batalkan
              </button>
            </div>

            {importPreview.errors.length > 0 && (
              <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-950 ring-1 ring-amber-200">
                <p className="font-semibold">
                  Beberapa baris dilewati karena belum sesuai format:
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {importPreview.errors.slice(0, 5).map((e) => (
                    <li key={`${e.rowNumber}-${e.reason}`}>
                      Baris {e.rowNumber}: {e.reason}
                    </li>
                  ))}
                  {importPreview.errors.length > 5 && (
                    <li>
                      ...dan {importPreview.errors.length - 5} baris lainnya.
                    </li>
                  )}
                </ul>
              </div>
            )}

            {importPreview.valid.length > 0 && (
              <>
                <div className="max-h-56 overflow-auto rounded-lg border border-emerald-950/10">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="sticky top-0 bg-emerald-800 text-white">
                      <tr>
                        <th className="px-2.5 py-2">No</th>
                        <th className="px-2.5 py-2 text-center">Kelas</th>
                        <th className="px-2.5 py-2">Rombel</th>
                        <th className="px-2.5 py-2">Nama Siswa</th>
                        <th className="px-2.5 py-2">JK</th>
                        <th className="px-2.5 py-2">Tempat, Tgl Lahir</th>
                        <th className="px-2.5 py-2">NIS / NISN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-950/10">
                      {importPreview.valid.slice(0, 20).map((s, idx) => (
                        <tr key={`${s.nama}-${idx}`}>
                          <td className="tabular-nums px-2.5 py-1.5">{s.noUrut}</td>
                          <td className="tabular-nums whitespace-nowrap px-2.5 py-1.5 text-center font-semibold text-[#0F1F18]">
                            {s.kelas}
                          </td>
                          <td className="whitespace-nowrap px-2.5 py-1.5 font-semibold text-cyan-800">
                            {s.rombel}
                          </td>
                          <td className="px-2.5 py-1.5 font-medium text-[#0F1F18]">
                            {s.nama}
                          </td>
                          <td className="px-2.5 py-1.5">{s.jenisKelamin}</td>
                          <td className="whitespace-nowrap px-2.5 py-1.5 text-[#465A50]">
                            {[s.tempatLahir, s.tanggalLahir]
                              .filter(Boolean)
                              .join(', ') || '-'}
                          </td>
                          <td className="tabular-nums whitespace-nowrap px-2.5 py-1.5 text-[#465A50]">
                            {[s.nis || '-', s.nisn || '-'].join(' / ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#2F443A]">
                  <input
                    type="checkbox"
                    checked={replaceMatching}
                    onChange={(e) => setReplaceMatching(e.target.checked)}
                    className="h-4 w-4 rounded border-emerald-950/20 text-emerald-700"
                  />
                  <span>
                    Ganti data siswa lama pada Kelas &amp; Rombel yang sama
                    (kosongkan centang untuk menambahkan)
                  </span>
                </label>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCommitImport}
                    disabled={busy}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {busy
                        ? 'Menyimpan...'
                        : `Simpan Hasil Impor (${importPreview.valid.length} Siswa)`}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bagian 2: Input Manual / Edit Satu Siswa */}
      <form
        onSubmit={handleSubmitManual}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#0F1F18]">
            {editingId ? 'Edit Data Siswa' : 'Tambah Siswa Manual'}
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className={labelClass}>
            Kelas
            <select
              className={inputClass}
              value={String(form.kelas)}
              onChange={(e) => {
                const nextKelas = Number(e.target.value);
                setForm((prev) => ({
                  ...prev,
                  kelas: nextKelas,
                  rombel: normalizeRombel(
                    prev.rombel.replace(/^[1-6]\s*/, '') || 'A',
                    nextKelas
                  ),
                }));
              }}
            >
              {KELAS_OPTIONS.map((k) => (
                <option key={k} value={String(k)}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Rombel (contoh: 1 A, 6 B)
            <input
              className={inputClass}
              value={form.rombel}
              onChange={(e) => setForm({ ...form, rombel: e.target.value })}
              placeholder={`${form.kelas} A`}
              maxLength={20}
              required
            />
          </label>

          <label className={labelClass}>
            No Urut
            <input
              type="number"
              min={1}
              max={999}
              className={`${inputClass} tabular-nums`}
              value={form.noUrut}
              onChange={(e) =>
                setForm({ ...form, noUrut: Number(e.target.value) || 1 })
              }
              required
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className={`${labelClass} sm:col-span-2`}>
            Nama Siswa
            <input
              className={inputClass}
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Nama lengkap siswa"
              maxLength={120}
              required
            />
          </label>

          <label className={labelClass}>
            Jenis Kelamin
            <select
              className={inputClass}
              value={form.jenisKelamin}
              onChange={(e) =>
                setForm({
                  ...form,
                  jenisKelamin: e.target.value as JenisKelamin,
                })
              }
            >
              <option value="L">L (Laki-laki)</option>
              <option value="P">P (Perempuan)</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className={labelClass}>
            Tempat Lahir
            <input
              className={inputClass}
              value={form.tempatLahir}
              onChange={(e) =>
                setForm({ ...form, tempatLahir: e.target.value })
              }
              placeholder="Contoh: Manggar"
              maxLength={80}
            />
          </label>

          <label className={labelClass}>
            Tanggal Lahir
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={form.tanggalLahir}
              onChange={(e) =>
                setForm({ ...form, tanggalLahir: e.target.value })
              }
            />
          </label>

          <label className={labelClass}>
            NIS
            <input
              className={`${inputClass} tabular-nums`}
              value={form.nis}
              onChange={(e) => setForm({ ...form, nis: e.target.value })}
              placeholder="Nomor induk sekolah"
              maxLength={30}
            />
          </label>

          <label className={labelClass}>
            NISN
            <input
              className={`${inputClass} tabular-nums`}
              value={form.nisn}
              onChange={(e) => setForm({ ...form, nisn: e.target.value })}
              placeholder="10 digit NISN"
              maxLength={20}
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={busy}
              className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#465A50] ring-1 ring-emerald-950/15 hover:bg-emerald-50"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {busy
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Tambah Siswa'}
            </span>
          </button>
        </div>
      </form>

      {/* Bagian 3: Daftar & Filter Siswa Tersimpan */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <label className="text-xs font-semibold text-[#0F1F18]">
              Filter Kelas
              <select
                value={filterKelas === 'Semua' ? 'Semua' : String(filterKelas)}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilterKelas(val === 'Semua' ? 'Semua' : Number(val));
                  setFilterRombel('Semua');
                  setConfirmDeleteRombel(false);
                }}
                className="ml-2 rounded-lg border border-emerald-950/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F1F18]"
              >
                <option value="Semua">Semua</option>
                {KELAS_OPTIONS.map((k) => (
                  <option key={k} value={String(k)}>
                    {k}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-[#0F1F18]">
              Rombel
              <select
                value={filterRombel}
                onChange={(e) => {
                  setFilterRombel(e.target.value);
                  setConfirmDeleteRombel(false);
                }}
                className="ml-2 rounded-lg border border-emerald-950/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F1F18]"
              >
                <option value="Semua">Semua</option>
                {rombelOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCurrent}
              disabled={busy || filteredList.length === 0}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekspor ({filteredList.length})</span>
            </button>

            {filterRombel !== 'Semua' &&
              filteredList.length > 0 &&
              (confirmDeleteRombel ? (
                <button
                  type="button"
                  onClick={handleDeleteRombel}
                  disabled={busy}
                  className="inline-flex min-h-[34px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Ya, Hapus Rombel {filterRombel}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteRombel(true)}
                  disabled={busy}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus Rombel {filterRombel}</span>
                </button>
              ))}
          </div>
        </div>

        {filteredList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-6 text-center text-sm text-[#465A50]">
            Belum ada data siswa tersimpan. Unduh template Excel lalu impor
            atau tambah manual melalui formulir di atas.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-emerald-950/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead className="bg-[#F5F7F5] text-[#0F1F18]">
                  <tr className="border-b border-emerald-950/10">
                    <th className="px-3 py-2.5 text-center font-semibold">No</th>
                    <th className="px-3 py-2.5 text-center font-semibold">Kelas</th>
                    <th className="px-3 py-2.5 font-semibold">Rombel</th>
                    <th className="px-3 py-2.5 font-semibold">Nama Siswa</th>
                    <th className="px-3 py-2.5 font-semibold">JK</th>
                    <th className="px-3 py-2.5 font-semibold">Tempat / Tgl Lahir</th>
                    <th className="px-3 py-2.5 font-semibold">NIS / NISN</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10">
                  {filteredList.map((s, idx) => (
                    <tr key={s.id}>
                      <td className="tabular-nums px-3 py-2 text-center text-[#465A50]">
                        {idx + 1}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-3 py-2 text-center font-semibold text-[#0F1F18]">
                        {s.kelas}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-semibold text-cyan-800">
                        {s.rombel}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 font-semibold text-[#0F1F18]">
                        {s.nama}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">
                        {formatJenisKelaminLabel(s.jenisKelamin)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-[#465A50]">
                        {[s.tempatLahir, s.tanggalLahir]
                          .filter(Boolean)
                          .join(', ') || '-'}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-3 py-2 text-[#465A50]">
                        {[s.nis || '-', s.nisn || '-'].join(' / ')}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            aria-label={`Edit ${s.nama}`}
                            className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-md bg-[#F5F7F5] px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          {confirmDeleteId === s.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteOne(s.id)}
                              disabled={busy}
                              className="inline-flex min-h-[30px] cursor-pointer items-center rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                            >
                              Ya
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(s.id)}
                              aria-label={`Hapus ${s.nama}`}
                              className="inline-flex min-h-[30px] cursor-pointer items-center rounded-md bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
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
