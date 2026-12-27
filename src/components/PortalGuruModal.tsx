import { useEffect } from 'react';
import { ExternalLink, MessageCircle, ShieldCheck, X } from 'lucide-react';
import type { AplikasiInternal } from '../types/sekolah';

interface PortalGuruModalProps {
  open: boolean;
  onClose: () => void;
  onOpenAdmin: () => void;
  aplikasi: AplikasiInternal[];
  whatsappUrl: string;
}

export function PortalGuruModal({
  open,
  onClose,
  onOpenAdmin,
  aplikasi,
  whatsappUrl,
}: PortalGuruModalProps) {
  useEffect(() => {
    if (!open) return;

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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-emerald-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-portal-guru"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-emerald-700">
              Akses Cepat Pendidik
            </p>
            <h3
              id="judul-portal-guru"
              className="font-display mt-1 text-2xl font-bold text-[#0F1F18]"
            >
              Portal Guru &amp; Tendik
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Portal Guru"
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#465A50] transition-colors hover:bg-[#F5F7F5] hover:text-[#0F1F18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#465A50]">
          Pilih aplikasi internal SDN 06 Nyiur Melambai di bawah ini. Tautan akan terbuka di tab baru.
        </p>

        <div className="mt-6 space-y-3">
          {aplikasi.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-4 rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-4 transition-colors duration-150 hover:border-emerald-700/40 hover:bg-emerald-50/70"
            >
              <div className="min-w-0">
                <p className="text-base font-bold text-[#0F1F18]">{app.nama}</p>
                <p className="mt-0.5 text-sm font-medium text-emerald-700">
                  {app.labelSingkat}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#465A50]">
                  {app.deskripsi}
                </p>
              </div>
              <ExternalLink
                className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>

        <div className="mt-6 space-y-3 border-t border-emerald-950/10 pt-5">
          <p className="text-sm text-[#465A50]">
            Mengalami kendala akun atau lupa tautan? Hubungi operator sekolah:
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Hubungi Operator via WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAdmin();
            }}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-950/15 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Login Admin / Kelola Website</span>
          </button>
        </div>
      </div>
    </div>
  );
}
