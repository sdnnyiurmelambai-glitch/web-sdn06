import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ImagePlus,
  Images,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { removeDokumentasi, saveDokumentasi } from '../services/sekolahStore';
import type { DokumentasiKegiatan } from '../types/sekolah';
import { validateDokumentasi } from '../utils/adminValidation';
import {
  MAX_DOKUMENTASI_FOTOS,
  compressDokumentasiMultiPhotoToDataUrl,
  estimateDataUrlBytes,
  formatBytesLabel,
  recompressDataUrlForMultiPhoto,
} from '../utils/imageUpload';
import {
  formatTanggalIndonesia,
  getDokumentasiFotoList,
} from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface AdminDokumentasiTabProps {
  userId: string;
  dokumentasiList: DokumentasiKegiatan[];
  hasCloudDocs: boolean;
  onDataUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
  mode?: 'kegiatan' | 'sapras';
}

interface DokumentasiFormState {
  judul: string;
  keterangan: string;
  tanggal: string;
  fotos: string[];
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
  mode = 'kegiatan',
}: AdminDokumentasiTabProps) {
  const isSapras = mode === 'sapras';
  const idPrefix = isSapras ? 'sapras-foto' : 'dok';
  const inputId = `upload-foto-dokumentasi-${mode}`;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<DokumentasiFormState>({
    judul: '',
    keterangan: '',
    tanggal: getTodayIso(),
    fotos: [],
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
      fotos: [],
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
      fotos: getDokumentasiFotoList(item),
    });
    setConfirmDeleteId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (selectedFiles.length === 0) return;

    const remaining = MAX_DOKUMENTASI_FOTOS - form.fotos.length;
    if (remaining <= 0) {
      onFeedback(
        'error',
        `Maksimal ${MAX_DOKUMENTASI_FOTOS} foto per kegiatan. Hapus salah satu foto terlebih dahulu bila ingin mengganti.`
      );
      return;
    }

    const filesToProcess = selectedFiles.slice(0, remaining);
    const ignoredCount = selectedFiles.length - filesToProcess.length;

    setProcessingPhoto(true);
    try {
      // Bila sebelumnya sudah ada foto lama berukuran besar dan kini menjadi >1 foto,
      // kompresi ulang otomatis agar tetap muat dalam 1 dokumen Firestore (< 1 MiB).
      const preparedExisting =
        form.fotos.length + filesToProcess.length > 1
          ? await Promise.all(
              form.fotos.map((src) => recompressDataUrlForMultiPhoto(src))
            )
          : form.fotos;

      const added: string[] = [];
      const errors: string[] = [];
      for (const file of filesToProcess) {
        try {
          const dataUrl = await compressDokumentasiMultiPhotoToDataUrl(file);
          added.push(dataUrl);
        } catch (err) {
          errors.push(
            err instanceof Error
              ? `${file.name}: ${err.message}`
              : `${file.name}: Gagal memproses foto.`
          );
        }
      }

      if (added.length > 0) {
        const nextFotos = [...preparedExisting, ...added].slice(
          0,
          MAX_DOKUMENTASI_FOTOS
        );
        setForm((prev) => ({ ...prev, fotos: nextFotos }));

        const noteParts: string[] = [
          `${added.length} foto ditambahkan (${nextFotos.length}/${MAX_DOKUMENTASI_FOTOS} foto siap disimpan).`,
        ];
        if (ignoredCount > 0) {
          noteParts.push(
            `${ignoredCount} foto dilewati karena batas maksimal ${MAX_DOKUMENTASI_FOTOS} foto per kegiatan.`
          );
        }
        if (errors.length > 0) {
          noteParts.push(`Sebagian gagal: ${errors.join(' ')}`);
        }
        onFeedback(errors.length > 0 ? 'error' : 'success', noteParts.join(' '));
      } else if (errors.length > 0) {
        onFeedback('error', errors.join(' '));
      }
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setForm((prev) => ({
      ...prev,
      fotos: prev.fotos.filter((_, idx) => idx !== index),
    }));
  };

  const handleSetAsCover = (index: number) => {
    if (index <= 0) return;
    setForm((prev) => {
      const next = [...prev.fotos];
      const [picked] = next.splice(index, 1);
      if (!picked) return prev;
      next.unshift(picked);
      return { ...prev, fotos: next };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload: Omit<DokumentasiKegiatan, 'id'> = {
      judul: form.judul,
      keterangan: form.keterangan,
      tanggal: form.tanggal,
      fotoUrl: form.fotos[0] ?? '',
      fotoUrls: form.fotos,
    };

    const validationError = validateDokumentasi(payload);
    if (validationError) {
      onFeedback('error', validationError);
      return;
    }

    setBusy(true);
    try {
      await saveDokumentasi(
        payload,
        userId,
        editingId ?? undefined,
        editingId ? 10 : Math.max(1, dokumentasiList.length + 1),
        idPrefix
      );
      await onDataUpdated();
      onFeedback(
        'success',
        editingId
          ? isSapras
            ? 'Foto sekolah berhasil diperbarui.'
            : 'Dokumentasi kegiatan berhasil diperbarui.'
          : isSapras
            ? `${form.fotos.length} foto sekolah berhasil diunggah.`
            : `${form.fotos.length} foto dokumentasi kegiatan berhasil diunggah.`
      );
      resetForm();
    } catch {
      onFeedback(
        'error',
        isSapras
          ? 'Gagal menyimpan foto sekolah ke cloud. Periksa ukuran foto dan coba lagi.'
          : 'Gagal menyimpan dokumentasi ke cloud. Periksa ukuran foto dan coba lagi.'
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
      onFeedback(
        'success',
        isSapras
          ? 'Foto sekolah berhasil dihapus.'
          : 'Dokumentasi kegiatan berhasil dihapus.'
      );
    } catch {
      onFeedback(
        'error',
        isSapras
          ? 'Gagal menghapus foto sekolah.'
          : 'Gagal menghapus dokumentasi kegiatan.'
      );
    } finally {
      setBusy(false);
    }
  };

  const remainingSlots = MAX_DOKUMENTASI_FOTOS - form.fotos.length;
  const totalBytes = form.fotos.reduce(
    (sum, src) => sum + (src.startsWith('data:image/') ? estimateDataUrlBytes(src) : 0),
    0
  );

  return (
    <div className="mt-6 space-y-6">
      {!isSapras && !hasCloudDocs && dokumentasiList.length === 0 && (
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950 ring-1 ring-amber-200">
          Belum ada foto dokumentasi kegiatan. Unggah 1 hingga{' '}
          {MAX_DOKUMENTASI_FOTOS} foto per kegiatan melalui formulir di bawah
          agar tampil di halaman Dokumentasi sekolah.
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
                <span>
                  {isSapras ? 'Edit Foto Sekolah' : 'Edit Dokumentasi'}
                </span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>
                  {isSapras
                    ? 'Unggah Foto Sekolah / Fasilitas Baru'
                    : 'Unggah Foto Kegiatan Baru'}
                </span>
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

        {/* Upload 1–5 Foto */}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className={labelClass}>
              {isSapras ? 'Foto Sekolah / Fasilitas' : 'Foto Kegiatan'} (
              {form.fotos.length}/{MAX_DOKUMENTASI_FOTOS})
            </span>
            {totalBytes > 0 && (
              <span className="tabular-nums text-xs font-medium text-[#465A50]">
                Total ukuran siap unggah: {formatBytesLabel(totalBytes)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-[#465A50]">
            Anda dapat mengunggah 1 hingga {MAX_DOKUMENTASI_FOTOS} foto dalam
            satu {isSapras ? 'album lokasi/fasilitas' : 'kegiatan'} (JPG, PNG, atau WebP). Foto pertama menjadi sampul.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
            disabled={processingPhoto || remainingSlots <= 0}
            className="sr-only"
            id={inputId}
          />

          {form.fotos.length === 0 ? (
            <label
              htmlFor={inputId}
              className="mt-2.5 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-emerald-700/40 bg-white px-4 py-6 text-center transition-colors hover:border-emerald-700 hover:bg-emerald-50/40"
            >
              <ImagePlus
                className="h-8 w-8 text-emerald-700"
                aria-hidden="true"
              />
              <span className="mt-2 text-sm font-semibold text-[#0F1F18]">
                {processingPhoto
                  ? 'Mengompresi foto...'
                  : `Pilih 1–${MAX_DOKUMENTASI_FOTOS} Foto dari Perangkat / Kamera`}
              </span>
              <span className="mt-1 text-xs text-[#465A50]">
                Bisa pilih beberapa foto sekaligus. Otomatis dikompresi agar
                cepat dibuka di layar HP.
              </span>
            </label>
          ) : (
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
              {form.fotos.map((src, idx) => (
                <div
                  key={`${idx}-${src.slice(-16)}`}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-emerald-950/10 bg-white"
                >
                  <div className="relative aspect-[4/3] w-full bg-emerald-950/5">
                    <ResilientImage
                      src={src}
                      alt={`Foto kegiatan ke-${idx + 1}`}
                      fallbackTitle={`Foto ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded-md bg-emerald-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {idx === 0 ? 'Sampul' : `Foto ${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      aria-label={`Hapus foto ke-${idx + 1}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-red-600/90 text-white shadow-xs transition-colors hover:bg-red-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                    <span className="tabular-nums text-[10px] text-[#465A50]">
                      {src.startsWith('data:image/')
                        ? formatBytesLabel(estimateDataUrlBytes(src))
                        : 'Link'}
                    </span>
                    {idx > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleSetAsCover(idx)}
                        title="Jadikan foto sampul"
                        className="inline-flex cursor-pointer items-center gap-0.5 text-[10px] font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        <Star className="h-3 w-3" aria-hidden="true" />
                        <span>Sampul</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-700">
                        Utama
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {remainingSlots > 0 && (
                <label
                  htmlFor={inputId}
                  className="flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-emerald-700/40 bg-white px-2 py-3 text-center transition-colors hover:border-emerald-700 hover:bg-emerald-50/40"
                >
                  <ImagePlus
                    className="h-6 w-6 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span className="mt-1.5 text-xs font-semibold text-[#0F1F18]">
                    {processingPhoto ? 'Memproses...' : 'Tambah Foto'}
                  </span>
                  <span className="mt-0.5 text-[10px] text-[#465A50]">
                    Sisa {remainingSlots} slot
                  </span>
                </label>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className={`${labelClass} sm:col-span-2`}>
            {isSapras ? 'Judul Foto / Nama Fasilitas' : 'Judul Kegiatan'}
            <input
              className={inputClass}
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              placeholder={
                isSapras
                  ? 'Mis. Gedung Utama & Halaman Sekolah'
                  : 'Mis. Upacara Bendera & Senam Pagi Bersama'
              }
              maxLength={120}
              required
            />
          </label>
          <label className={labelClass}>
            {isSapras ? 'Tanggal Pengambilan Foto' : 'Tanggal Kegiatan'}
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
          {isSapras ? 'Keterangan Foto / Fasilitas' : 'Keterangan Kegiatan'}
          <textarea
            className={`${inputClass} min-h-[88px] resize-y`}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder={
              isSapras
                ? 'Tuliskan deskripsi singkat mengenai ruang, fasilitas, atau area sekolah pada foto-foto ini.'
                : 'Tuliskan deskripsi singkat mengenai kegiatan, peserta, atau momen penting pada foto-foto ini.'
            }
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
                : isSapras
                  ? 'Unggah Foto Sekolah'
                  : 'Unggah Dokumentasi'}
          </button>
        </div>
      </form>

      {/* Daftar Dokumentasi Saat Ini */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          {isSapras
            ? `Daftar Foto Sekolah Tersimpan (${dokumentasiList.length})`
            : `Daftar Dokumentasi Tersimpan (${dokumentasiList.length})`}
        </h3>

        {dokumentasiList.length === 0 && (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-6 text-center text-sm text-[#465A50]">
            {isSapras
              ? 'Belum ada foto sekolah yang diunggah dari menu Sapras.'
              : 'Belum ada foto kegiatan yang diunggah.'}
          </p>
        )}

        {dokumentasiList.map((item) => {
          const fotos = getDokumentasiFotoList(item);
          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-emerald-950/10 bg-white p-3.5 sm:flex-row sm:items-center"
            >
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg bg-emerald-950/5 sm:w-32">
                <ResilientImage
                  src={fotos[0] ?? item.fotoUrl}
                  alt={item.judul}
                  fallbackTitle={item.judul}
                  className="h-full w-full object-cover"
                />
                {fotos.length > 1 && (
                  <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-emerald-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    <Images className="h-3 w-3" aria-hidden="true" />
                    <span>{fotos.length}</span>
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-emerald-700">
                  {formatTanggalIndonesia(item.tanggal)}
                  {fotos.length > 1 && (
                    <span className="text-[#465A50]">
                      {' '}
                      · {fotos.length} foto
                    </span>
                  )}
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
          );
        })}
      </div>
    </div>
  );
}
