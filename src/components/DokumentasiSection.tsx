import { Calendar, Images, Maximize2 } from 'lucide-react';
import type { DokumentasiKegiatan } from '../types/sekolah';
import {
  formatTanggalIndonesia,
  getDokumentasiFotoList,
} from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface DokumentasiSectionProps {
  daftarDokumentasi: DokumentasiKegiatan[];
  onSelectItem: (item: DokumentasiKegiatan) => void;
  isLoading?: boolean;
}

export function DokumentasiSection({
  daftarDokumentasi,
  onSelectItem,
  isLoading = false,
}: DokumentasiSectionProps) {
  const totalFoto = daftarDokumentasi.reduce(
    (sum, item) => sum + getDokumentasiFotoList(item).length,
    0
  );

  return (
    <section
      id="dokumentasi"
      className="border-t border-emerald-950/10 bg-[#F5F7F5] py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
              Galeri Sekolah
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:mt-2 sm:text-3xl lg:text-4xl">
              Dokumentasi Kegiatan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#465A50] sm:mt-2.5 sm:text-base">
              Potret aktivitas belajar, pembiasaan karakter, dan kebersamaan warga SDN 06 Nyiur Melambai. Klik foto untuk melihat ukuran penuh dan seluruh foto kegiatan.
            </p>
          </div>
          {daftarDokumentasi.length > 0 && (
            <p className="tabular-nums shrink-0 text-xs font-medium text-[#465A50] sm:text-sm">
              {totalFoto > daftarDokumentasi.length
                ? `${daftarDokumentasi.length} kegiatan · ${totalFoto} foto`
                : `${totalFoto} foto kegiatan`}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-emerald-950/10 bg-white"
              >
                <div className="aspect-[4/3] animate-pulse bg-emerald-100/70" />
                <div className="animate-pulse space-y-2 p-3">
                  <div className="h-3 w-20 rounded bg-[#E7ECE9]" />
                  <div className="h-4 w-5/6 rounded bg-[#F0F4F1]" />
                </div>
              </div>
            ))}
          </div>
        ) : daftarDokumentasi.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-emerald-950/10 bg-white p-10 text-center">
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
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5"
          >
            {daftarDokumentasi.map((item) => {
              const fotos = getDokumentasiFotoList(item);
              const coverSrc = fotos[0] ?? item.fotoUrl;
              return (
                <article
                  key={item.id}
                  data-testid="dokumentasi-card"
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-emerald-950/10 bg-white transition-colors duration-150 hover:border-emerald-700/40"
                >
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    aria-label={`Lihat foto lengkap: ${item.judul}${fotos.length > 1 ? ` (${fotos.length} foto)` : ''}`}
                    className="flex h-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-emerald-950/5">
                      <ResilientImage
                        src={coverSrc}
                        alt={item.judul}
                        fallbackTitle={item.judul}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      {fotos.length > 1 && (
                        <span className="tabular-nums absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-emerald-950/80 px-1.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                          <Images className="h-3 w-3" aria-hidden="true" />
                          <span>{fotos.length}</span>
                        </span>
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-950/70 text-white opacity-0 backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-3">
                      <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <time dateTime={item.tanggal} className="truncate">
                          {formatTanggalIndonesia(item.tanggal)}
                        </time>
                      </p>
                      <h3 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug tracking-tight text-[#0F1F18] group-hover:text-emerald-800">
                        {item.judul}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#465A50]">
                        {item.keterangan}
                      </p>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
