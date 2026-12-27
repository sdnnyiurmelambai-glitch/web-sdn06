import { useState, type ChangeEvent } from 'react';
import { ImageOff, RotateCcw, Trash2, Upload } from 'lucide-react';
import { resetSchoolMedia, saveSchoolMedia } from '../services/sekolahStore';
import type {
  DataSekolah,
  SchoolMediaEntry,
  SchoolMediaSlot,
} from '../types/sekolah';
import {
  compressImageFileToDataUrl,
  estimateDataUrlBytes,
  formatBytesLabel,
} from '../utils/imageUpload';
import { ResilientImage } from './ResilientImage';

interface AdminMediaTabProps {
  userId: string;
  schoolData: DataSekolah;
  mediaOverrides: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>;
  onDataUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

interface SlotMeta {
  slot: SchoolMediaSlot;
  title: string;
  description: string;
  aspectClass: string;
  objectPosClass: string;
  deleteHint: string;
}

const SLOT_ITEMS: SlotMeta[] = [
  {
    slot: 'hero',
    title: 'Foto Beranda (Hero)',
    description:
      'Latar belakang utama pada bagian paling atas website. Gunakan foto lanskap sekolah agar terlihat lebar dan tajam.',
    aspectClass: 'aspect-[16/9]',
    objectPosClass: 'object-center',
    deleteHint:
      'Jika dihapus, bagian Beranda akan menampilkan latar belakang hijau emerald polos.',
  },
  {
    slot: 'kepala',
    title: 'Foto Kepala Sekolah',
    description:
      'Ditampilkan pada bagian Sambutan Kepala Sekolah. Gunakan foto potret tegak (wajah di bagian atas).',
    aspectClass: 'aspect-[3/4] max-w-[200px]',
    objectPosClass: 'object-top',
    deleteHint:
      'Jika dihapus, foto akan digantikan lingkaran inisial nama Kepala Sekolah.',
  },
  {
    slot: 'sudut-baca',
    title: 'Foto Sudut Baca',
    description:
      'Ditampilkan mendampingi bagian Visi & Misi sekolah. Gunakan foto lanskap atau rasio 4:3.',
    aspectClass: 'aspect-[4/3]',
    objectPosClass: 'object-center',
    deleteHint:
      'Jika dihapus, foto Sudut Baca disembunyikan sehingga Visi & Misi tampil penuh.',
  },
];

export function AdminMediaTab({
  userId,
  schoolData,
  mediaOverrides,
  onDataUpdated,
  onFeedback,
}: AdminMediaTabProps) {
  const [busySlot, setBusySlot] = useState<SchoolMediaSlot | null>(null);
  const [confirmDeleteSlot, setConfirmDeleteSlot] =
    useState<SchoolMediaSlot | null>(null);

  const getCurrentSrc = (slot: SchoolMediaSlot): string => {
    if (slot === 'hero') return schoolData.identitas.fotoHero;
    if (slot === 'kepala') return schoolData.sambutanKepalaSekolah.foto;
    return schoolData.identitas.fotoSudutBaca;
  };

  const handleUpload = async (
    slot: SchoolMediaSlot,
    title: string,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusySlot(slot);
    setConfirmDeleteSlot(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      await saveSchoolMedia(slot, dataUrl, false, userId);
      await onDataUpdated();
      onFeedback(
        'success',
        `${title} berhasil diperbarui (${formatBytesLabel(estimateDataUrlBytes(dataUrl))}).`
      );
    } catch (error) {
      onFeedback(
        'error',
        error instanceof Error
          ? error.message
          : `Gagal memperbarui ${title}. Coba gunakan foto lain.`
      );
    } finally {
      setBusySlot(null);
    }
  };

  const handleHideDelete = async (slot: SchoolMediaSlot, title: string) => {
    setBusySlot(slot);
    try {
      await saveSchoolMedia(slot, '', true, userId);
      await onDataUpdated();
      setConfirmDeleteSlot(null);
      onFeedback('success', `${title} berhasil dihapus dari tampilan.`);
    } catch {
      onFeedback('error', `Gagal menghapus ${title}.`);
    } finally {
      setBusySlot(null);
    }
  };

  const handleRestoreDefault = async (slot: SchoolMediaSlot, title: string) => {
    setBusySlot(slot);
    setConfirmDeleteSlot(null);
    try {
      await resetSchoolMedia(slot);
      await onDataUpdated();
      onFeedback('success', `${title} dikembalikan ke foto bawaan.`);
    } catch {
      onFeedback('error', `Gagal mengembalikan ${title} ke bawaan.`);
    } finally {
      setBusySlot(null);
    }
  };

  return (
    <div className="mt-6 space-y-5">
      <p className="text-sm leading-relaxed text-[#465A50]">
        Unggah foto langsung dari perangkat atau kamera (JPG, PNG, atau WebP).
        Semua foto otomatis dikompresi agar website tetap ringan di layar HP.
      </p>

      <div className="space-y-4">
        {SLOT_ITEMS.map((meta) => {
          const override = mediaOverrides[meta.slot];
          const currentSrc = getCurrentSrc(meta.slot);
          const isBusy = busySlot === meta.slot;
          const isHidden = override?.hidden === true;
          const isCustom = Boolean(override && !override.hidden && override.fotoUrl);
          const statusLabel = isHidden
            ? 'Dihapus / Disembunyikan'
            : isCustom
              ? 'Foto kustom aktif'
              : 'Menggunakan foto bawaan';

          const inputId = `media-upload-${meta.slot}`;

          return (
            <div
              key={meta.slot}
              className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="w-full shrink-0 sm:w-56">
                  {currentSrc ? (
                    <div
                      className={`${meta.aspectClass} w-full overflow-hidden rounded-xl border border-emerald-950/10 bg-white`}
                    >
                      <ResilientImage
                        src={currentSrc}
                        alt={meta.title}
                        fallbackTitle={meta.title}
                        className={`h-full w-full object-cover ${meta.objectPosClass}`}
                      />
                    </div>
                  ) : (
                    <div
                      className={`${meta.aspectClass} flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-emerald-950/20 bg-white p-4 text-center text-[#465A50]`}
                    >
                      <ImageOff className="h-6 w-6 text-emerald-700/60" aria-hidden="true" />
                      <span className="mt-1.5 text-xs font-medium">
                        Tidak ada foto
                      </span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-emerald-700">
                    {statusLabel}
                  </p>
                  <h3 className="font-display mt-0.5 text-lg font-bold text-[#0F1F18]">
                    {meta.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#465A50]">
                    {meta.description}
                  </p>
                  <p className="mt-1.5 text-xs text-[#465A50]/85">
                    {meta.deleteHint}
                  </p>

                  <input
                    id={inputId}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleUpload(meta.slot, meta.title, e)}
                    disabled={isBusy}
                    className="sr-only"
                  />

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={inputId}
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 ${
                        isBusy ? 'pointer-events-none opacity-60' : ''
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isBusy
                          ? 'Memproses...'
                          : currentSrc
                            ? 'Ganti Foto'
                            : 'Unggah Foto'}
                      </span>
                    </label>

                    {!isHidden && (
                      confirmDeleteSlot === meta.slot ? (
                        <button
                          type="button"
                          onClick={() => handleHideDelete(meta.slot, meta.title)}
                          disabled={isBusy}
                          className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          Ya, Hapus Foto
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlot(meta.slot)}
                          disabled={isBusy}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus Foto</span>
                        </button>
                      )
                    )}

                    {override && (
                      <button
                        type="button"
                        onClick={() => handleRestoreDefault(meta.slot, meta.title)}
                        disabled={isBusy}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#2F443A] hover:bg-emerald-50 disabled:opacity-60"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Gunakan Bawaan</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
