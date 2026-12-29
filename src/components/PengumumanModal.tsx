import { useEffect } from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';
import type { Pengumuman } from '../types/sekolah';
import { formatTanggalIndonesia } from '../utils/sekolah';

interface PengumumanModalProps {
  pengumuman: Pengumuman | null;
  onClose: () => void;
}

export function PengumumanModal({
  pengumuman,
  onClose,
}: PengumumanModalProps) {
  useEffect(() => {
    if (!pengumuman) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [pengumuman, onClose]);

  if (!pengumuman) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-emerald-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-modal-pengumuman"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-2 text-sm">
            <span
              className={`font-semibold ${
                pengumuman.kategori === 'Libur'
                  ? 'text-amber-800'
                  : pengumuman.kategori === 'Kegiatan'
                    ? 'text-teal-800'
                    : 'text-emerald-700'
              }`}
            >
              {pengumuman.kategori}
            </span>
            <span aria-hidden="true" className="text-[#465A50]/50">
              ·
            </span>
            <time
              dateTime={pengumuman.tanggal}
              className="tabular-nums text-[#465A50]"
            >
              {formatTanggalIndonesia(pengumuman.tanggal)}
            </time>
            <span aria-hidden="true" className="text-[#465A50]/50">
              ·
            </span>
            <span className="text-[#465A50]">{pengumuman.penulis}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pengumuman"
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#465A50] transition-colors hover:bg-[#F5F7F5] hover:text-[#0F1F18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <h3
          id="judul-modal-pengumuman"
          className="font-display mt-3 text-2xl font-bold leading-snug text-[#0F1F18]"
        >
          {pengumuman.judul}
        </h3>

        <div className="mt-5 space-y-4 text-base leading-relaxed text-[#2F443A]">
          {pengumuman.isiLengkap.map((paragraf, idx) => (
            <p key={idx}>{paragraf}</p>
          ))}
        </div>

        {pengumuman.lampiranUrl && pengumuman.lampiranUrl.startsWith('https://') && (
          <div className="mt-6 rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F1F18]">
                    Lampiran Dokumen
                  </p>
                  <p className="text-xs text-[#465A50]">
                    Buka PDF atau dokumen pengumuman di Google Drive.
                  </p>
                </div>
              </div>
              <a
                href={pengumuman.lampiranUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                <span>Buka Lampiran</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-end border-t border-emerald-950/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 sm:w-auto"
          >
            Tutup Pengumuman
          </button>
        </div>
      </div>
    </div>
  );
}
