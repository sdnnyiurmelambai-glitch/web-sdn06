import { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, FileText } from 'lucide-react';
import type {
  FilterPengumuman,
  KategoriPengumuman,
  Pengumuman,
} from '../types/sekolah';
import { filterPengumuman, formatTanggalIndonesia } from '../utils/sekolah';

interface PengumumanSectionProps {
  daftarPengumuman: Pengumuman[];
  onSelectPengumuman: (item: Pengumuman) => void;
  isLoading?: boolean;
}

const FILTER_KATEGORI: FilterPengumuman[] = [
  'Semua',
  'Info',
  'Libur',
  'Kegiatan',
];

function getKategoriClass(kategori: KategoriPengumuman): string {
  switch (kategori) {
    case 'Libur':
      return 'text-amber-800';
    case 'Kegiatan':
      return 'text-teal-800';
    case 'Info':
    default:
      return 'text-emerald-700';
  }
}

export function PengumumanSection({
  daftarPengumuman,
  onSelectPengumuman,
  isLoading = false,
}: PengumumanSectionProps) {
  const [kategoriAktif, setKategoriAktif] = useState<FilterPengumuman>('Semua');

  const hasilFilter = useMemo(
    () => filterPengumuman(daftarPengumuman, kategoriAktif),
    [daftarPengumuman, kategoriAktif]
  );

  return (
    <section
      id="pengumuman"
      className="border-t border-emerald-950/10 bg-white py-10 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
              Papan Informasi
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl">
              Pengumuman Terbaru
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#465A50]">
              Jadwal masuk, libur sekolah, dan ringkasan kegiatan bagi orang tua serta peserta didik.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter kategori pengumuman"
            className="flex flex-wrap gap-1 rounded-xl bg-[#F5F7F5] p-1"
          >
            {FILTER_KATEGORI.map((kategori) => {
              const aktif = kategoriAktif === kategori;
              return (
                <button
                  key={kategori}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setKategoriAktif(kategori)}
                  className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                    aktif
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-[#465A50] hover:text-[#0F1F18]'
                  }`}
                >
                  {kategori}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="mt-6 space-y-3 border-y border-emerald-950/10 py-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse space-y-2 py-2"
              >
                <div className="h-3 w-40 rounded bg-emerald-100" />
                <div className="h-5 w-3/4 rounded bg-[#E7ECE9]" />
                <div className="h-3.5 w-full rounded bg-[#F0F4F1]" />
              </div>
            ))}
          </div>
        ) : hasilFilter.length === 0 ? (
          <div className="mt-6 rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-8 text-center">
            <p className="text-sm font-medium text-[#0F1F18] sm:text-base">
              Belum ada pengumuman untuk kategori {kategoriAktif}.
            </p>
            <button
              type="button"
              onClick={() => setKategoriAktif('Semua')}
              className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 sm:text-sm"
            >
              Lihat Semua Pengumuman
            </button>
          </div>
        ) : (
          <div
            data-testid="pengumuman-list"
            className="mt-6 divide-y divide-emerald-950/10 border-y border-emerald-950/10"
          >
            {hasilFilter.map((item) => (
              <article
                key={item.id}
                data-testid="pengumuman-card"
                className="group py-4 transition-colors duration-150 sm:py-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <div className="min-w-0 flex-1">
                    {/* Metadata bersih tanpa pil */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className={`font-semibold ${getKategoriClass(item.kategori)}`}>
                        {item.kategori}
                      </span>
                      <span aria-hidden="true" className="text-[#465A50]/50">
                        ·
                      </span>
                      <time
                        dateTime={item.tanggal}
                        className="tabular-nums text-[#465A50]"
                      >
                        {formatTanggalIndonesia(item.tanggal)}
                      </time>
                      <span aria-hidden="true" className="hidden text-[#465A50]/50 sm:inline">
                        ·
                      </span>
                      <span className="hidden text-[#465A50] sm:inline">
                        {item.penulis}
                      </span>
                      {item.lampiranUrl && item.lampiranUrl.startsWith('https://') && (
                        <>
                          <span aria-hidden="true" className="text-[#465A50]/50">
                            ·
                          </span>
                          <a
                            href={item.lampiranUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Lampiran</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        </>
                      )}
                    </div>

                    <h3 className="font-display mt-1 text-base font-bold leading-snug text-[#0F1F18] transition-colors group-hover:text-emerald-800 sm:text-lg">
                      {item.judul}
                    </h3>

                    <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-[#465A50]">
                      {item.ringkasan}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectPengumuman(item)}
                      aria-label={`Baca selengkapnya: ${item.judul}`}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-xs font-semibold text-emerald-700 transition-colors hover:text-emerald-900 sm:bg-[#F5F7F5] sm:px-3.5 sm:py-1.5 sm:text-sm sm:hover:bg-emerald-50"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
