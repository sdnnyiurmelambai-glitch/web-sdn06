import { useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import type { DokumentasiKegiatan } from '../types/sekolah';
import { formatTanggalIndonesia } from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface DokumentasiModalProps {
  item: DokumentasiKegiatan | null;
  onClose: () => void;
}

export function DokumentasiModal({ item, onClose }: DokumentasiModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dokumentasi-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-950">
          <ResilientImage
            src={item.fotoUrl}
            alt={item.judul}
            fallbackTitle={item.judul}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup foto dokumentasi"
            className="absolute right-3 top-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-emerald-950/75 text-white backdrop-blur-xs transition-colors hover:bg-emerald-950"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <time dateTime={item.tanggal}>
              {formatTanggalIndonesia(item.tanggal)}
            </time>
          </p>
          <h3
            id="dokumentasi-modal-title"
            className="font-display mt-2 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl"
          >
            {item.judul}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-[#465A50]">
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
