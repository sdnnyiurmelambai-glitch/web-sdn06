import { Calendar, Maximize2 } from 'lucide-react';
import type { DokumentasiKegiatan } from '../types/sekolah';
import { formatTanggalIndonesia } from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface DokumentasiSectionProps {
  daftarDokumentasi: DokumentasiKegiatan[];
  onSelectItem: (item: DokumentasiKegiatan) => void;
}

export function DokumentasiSection({
  daftarDokumentasi,
  onSelectItem,
}: DokumentasiSectionProps) {
  return (
    <section
      id="dokumentasi"
      className="border-t border-emerald-950/10 bg-[#F5F7F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-emerald-700">
              Galeri Sekolah
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
              Dokumentasi Kegiatan
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#465A50]">
              Potret aktivitas belajar, pembiasaan karakter, dan kebersamaan warga SDN 06 Nyiur Melambai.
            </p>
          </div>
          {daftarDokumentasi.length > 0 && (
            <p className="tabular-nums shrink-0 text-sm font-medium text-[#465A50]">
              {daftarDokumentasi.length} foto kegiatan
            </p>
          )}
        </div>

        {daftarDokumentasi.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-emerald-950/10 bg-white p-10 text-center">
            <p className="text-base font-medium text-[#0F1F18]">
              Belum ada foto dokumentasi kegiatan.
            </p>
            <p className="mt-1 text-sm text-[#465A50]">
              Admin dapat mengunggah foto dan keterangan kegiatan melalui Panel Admin Sekolah.
            </p>
          </div>
        ) : (
          <div
            data-testid="dokumentasi-grid"
            className={`mt-10 grid grid-cols-1 gap-6 ${
              daftarDokumentasi.length === 1
                ? 'max-w-xl'
                : daftarDokumentasi.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {daftarDokumentasi.map((item) => (
              <article
                key={item.id}
                data-testid="dokumentasi-card"
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white transition-colors duration-150 hover:border-emerald-700/35"
              >
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  aria-label={`Lihat foto lengkap: ${item.judul}`}
                  className="flex h-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-emerald-950/5">
                    <ResilientImage
                      src={item.fotoUrl}
                      alt={item.judul}
                      fallbackTitle={item.judul}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-950/70 text-white opacity-90 backdrop-blur-xs transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <time dateTime={item.tanggal}>
                        {formatTanggalIndonesia(item.tanggal)}
                      </time>
                    </p>
                    <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-[#0F1F18] group-hover:text-emerald-800">
                      {item.judul}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#465A50]">
                      {item.keterangan}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
