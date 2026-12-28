import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { removeDokumentasi, saveDokumentasi } from '../services/sekolahStore';
import type { DokumentasiKegiatan } from '../types/sekolah';
import { validateDokumentasi } from '../utils/adminValidation';
import {
  compressImageFileToDataUrl,
  estimateDataUrlBytes,
  formatBytesLabel,
} from '../utils/imageUpload';
import { formatTanggalIndonesia } from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface AdminDokumentasiTabProps {
  userId: string;
  dokumentasiList: DokumentasiKegiatan[];
  hasCloudDocs: boolean;
  onDataUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AdminDokumentasiTab({
  userId,
  dokumentasiList,
  hasCloudDocs,
  onDataUpdated,
  onFeedback,
}: AdminDokumentasiTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<DokumentasiKegiatan, 'id'>>({
    judul: '',
    keterangan: '',
    tanggal: getTodayIso(),
    fotoUrl: '',
  });

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const resetForm = () => {
    setEditingId(null);
    setForm({
      judul: '',
      keterangan: '',
      tanggal: getTodayIso(),
      fotoUrl: '',
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const startEdit = (item: DokumentasiKegiatan) => {
    setEditingId(item.id);
    setForm({
      judul: item.judul,
      keterangan: item.keterangan,
      tanggal: item.tanggal,
      fotoUrl: item.fotoUrl,
    });
    setConfirmDeleteId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setProcessingPhoto(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, fotoUrl: dataUrl }));
      onFeedback(
        'success',
        `Foto siap diunggah (${formatBytesLabel(estimateDataUrlBytes(dataUrl))}). Lengkapi judul & keterangan lalu simpan.`
      );
    } catch (error) {
      onFeedback(
        'error',
        error instanceof Error ? error.message : 'Gagal memproses file foto.'
      );
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationError = validateDokumentasi(form);
    if (validationError) {
      onFeedback('error', validationError);
      return;
    }

    setBusy(true);
    try {
      await saveDokumentasi(
        form,
        userId,
        editingId ?? undefined,
        editingId ? 10 : Math.max(1, dokumentasiList.length + 1)
      );
      await onDataUpdated();
      onFeedback(
        'success',
        editingId
          ? 'Dokumentasi kegiatan berhasil diperbarui.'
          : 'Foto dokumentasi kegiatan berhasil diunggah.'
      );
      resetForm();
    } catch {
      onFeedback(
        'error',
        'Gagal menyimpan dokumentasi ke cloud. Periksa ukuran foto dan coba lagi.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeDokumentasi(id);
      await onDataUpdated();
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      onFeedback('success', 'Dokumentasi kegiatan berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus dokumentasi kegiatan.');
    } finally {
      setBusy(false);
    }
  };

  const previewSizeLabel =
    form.fotoUrl.startsWith('data:image/')
      ? formatBytesLabel(estimateDataUrlBytes(form.fotoUrl))
      : null;

  return (
    <div className="mt-6 space-y-6">
      {!hasCloudDocs && dokumentasiList.length === 0 && (
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950 ring-1 ring-amber-200">
          Belum ada foto dokumentasi kegiatan. Unggah foto pertama Anda melalui
          formulir di bawah agar tampil di halaman Dokumentasi sekolah.
        </div>
      )}

      {/* Formulir Upload / Edit Dokumentasi */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
            {editingId ? (
              <>
                <Pencil className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Edit Dokumentasi</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Unggah Foto Kegiatan Baru</span>
              </>
            )}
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

        {/* Upload Foto */}
        <div>
          <span className={labelClass}>Foto Kegiatan (JPG, PNG, atau WebP)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            id="upload-foto-dokumentasi"
          />

          {form.fotoUrl ? (
            <div className="mt-2 overflow-hidden rounded-xl border border-emerald-950/10 bg-white">
              <div className="relative aspect-[16/10] w-full bg-emerald-950/5">
                <ResilientImage
                  src={form.fotoUrl}
                  alt="Pratinjau foto kegiatan"
                  fallbackTitle={form.judul || 'Foto Kegiatan'}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                <span className="text-xs font-medium text-[#465A50]">
                  {processingPhoto
                    ? 'Memproses foto...'
                    : previewSizeLabel
                      ? `Ukuran siap unggah: ${previewSizeLabel}`
                      : 'Foto aktif saat ini'}
                </span>
                <label
                  htmlFor="upload-foto-dokumentasi"
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ganti Foto</span>
                </label>
              </div>
            </div>
          ) : (
            <label
              htmlFor="upload-foto-dokumentasi"
              className="mt-2 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-emerald-700/40 bg-white px-4 py-6 text-center transition-colors hover:border-emerald-700 hover:bg-emerald-50/40"
            >
              <ImagePlus
                className="h-8 w-8 text-emerald-700"
                aria-hidden="true"
              />
              <span className="mt-2 text-sm font-semibold text-[#0F1F18]">
                {processingPhoto
                  ? 'Mengompresi foto...'
                  : 'Pilih Foto dari Perangkat / Kamera'}
              </span>
              <span className="mt-1 text-xs text-[#465A50]">
                Otomatis dikompresi agar cepat dibuka di layar HP (maks. 12 MB).
              </span>
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className={`${labelClass} sm:col-span-2`}>
            Judul Kegiatan
            <input
              className={inputClass}
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              placeholder="Mis. Upacara Bendera & Senam Pagi Bersama"
              maxLength={120}
              required
            />
          </label>
          <label className={labelClass}>
            Tanggal Kegiatan
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
              required
            />
          </label>
        </div>

        <label className={labelClass}>
          Keterangan Kegiatan
          <textarea
            className={`${inputClass} min-h-[88px] resize-y`}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Tuliskan deskripsi singkat mengenai kegiatan, peserta, atau momen penting pada foto ini."
            maxLength={400}
            required
          />
          <span className="mt-1 block text-right text-xs font-normal text-[#465A50]">
            {form.keterangan.length}/400 karakter
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-1">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={busy}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#465A50] ring-1 ring-emerald-950/15 hover:bg-emerald-50"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={busy || processingPhoto}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {busy
              ? 'Menyimpan...'
              : editingId
                ? 'Simpan Perubahan'
                : 'Unggah Dokumentasi'}
          </button>
        </div>
      </form>

      {/* Daftar Dokumentasi Saat Ini */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Dokumentasi Tersimpan ({dokumentasiList.length})
        </h3>

        {dokumentasiList.length === 0 && (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-6 text-center text-sm text-[#465A50]">
            Belum ada foto kegiatan yang diunggah.
          </p>
        )}

        {dokumentasiList.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 rounded-xl border border-emerald-950/10 bg-white p-3.5 sm:flex-row sm:items-center"
          >
            <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-emerald-950/5 sm:w-32">
              <ResilientImage
                src={item.fotoUrl}
                alt={item.judul}
                fallbackTitle={item.judul}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-emerald-700">
                {formatTanggalIndonesia(item.tanggal)}
              </p>
              <p className="truncate text-sm font-bold text-[#0F1F18]">
                {item.judul}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#465A50]">
                {item.keterangan}
              </p>
            </div>

            {hasCloudDocs && (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label={`Edit ${item.judul}`}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                {confirmDeleteId === item.id ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={busy}
                    className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Ya, Hapus
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Hapus ${item.judul}`}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
