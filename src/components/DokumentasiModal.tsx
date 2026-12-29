import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { DokumentasiKegiatan } from '../types/sekolah';
import {
  formatTanggalIndonesia,
  getDokumentasiFotoList,
} from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface DokumentasiModalProps {
  item: DokumentasiKegiatan | null;
  onClose: () => void;
}

export function DokumentasiModal({ item, onClose }: DokumentasiModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const fotos = item ? getDokumentasiFotoList(item) : [];
  const total = fotos.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (total > 1 && event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % total);
      } else if (total > 1 && event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + total) % total);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose, total]);

  if (!item) return null;

  const safeIndex = Math.min(activeIndex, Math.max(0, total - 1));
  const currentFoto = fotos[safeIndex] ?? item.fotoUrl;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dokumentasi-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/75 p-2.5 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-950">
          <ResilientImage
            src={currentFoto}
            alt={`${item.judul}${total > 1 ? ` — Foto ${safeIndex + 1} dari ${total}` : ''}`}
            fallbackTitle={item.judul}
            className="h-full w-full object-contain"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup foto dokumentasi"
            className="absolute right-3 top-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-emerald-950/75 text-white backdrop-blur-xs transition-colors hover:bg-emerald-950"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Foto sebelumnya"
                className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-emerald-950/75 text-white backdrop-blur-xs transition-colors hover:bg-emerald-950"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Foto berikutnya"
                className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-emerald-950/75 text-white backdrop-blur-xs transition-colors hover:bg-emerald-950"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="tabular-nums absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                {safeIndex + 1} / {total}
              </span>
            </>
          )}
        </div>

        {total > 1 && (
          <div className="flex gap-2 overflow-x-auto border-b border-emerald-950/10 bg-[#F5F7F5] px-4 py-3 sm:px-6">
            {fotos.map((src, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={`${idx}-${src.slice(-16)}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Tampilkan foto ${idx + 1}`}
                  aria-pressed={active}
                  className={`relative aspect-[4/3] w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg transition-all ${
                    active
                      ? 'ring-2 ring-emerald-700 ring-offset-2'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <ResilientImage
                    src={src}
                    alt={`Thumbnail foto ${idx + 1}`}
                    fallbackTitle={`Foto ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="p-4 sm:p-8">
          {item.tanggal && (
            <p className="inline-flex flex-wrap items-center gap-1.5 text-xs font-medium text-emerald-700 sm:gap-2 sm:text-sm">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <time dateTime={item.tanggal}>
                {formatTanggalIndonesia(item.tanggal)}
              </time>
              {total > 1 && (
                <span className="text-[#465A50]">· {total} foto</span>
              )}
            </p>
          )}
          <h3
            id="dokumentasi-modal-title"
            className="font-display mt-2 text-xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl"
          >
            {item.judul}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#465A50] sm:mt-3 sm:text-base">
            {item.keterangan}
          </p>

          <div className="mt-6 flex justify-end border-t border-emerald-950/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
