import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type {
  FilterPengumuman,
  KategoriPengumuman,
  Pengumuman,
} from '../types/sekolah';
import { filterPengumuman, formatTanggalIndonesia } from '../utils/sekolah';

interface PengumumanSectionProps {
  daftarPengumuman: Pengumuman[];
  onSelectPengumuman: (item: Pengumuman) => void;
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
}: PengumumanSectionProps) {
  const [kategoriAktif, setKategoriAktif] = useState<FilterPengumuman>('Semua');

  const hasilFilter = useMemo(
    () => filterPengumuman(daftarPengumuman, kategoriAktif),
    [daftarPengumuman, kategoriAktif]
  );

  return (
    <section
      id="pengumuman"
      className="border-t border-emerald-950/10 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-emerald-700">
              Papan Informasi
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
              Pengumuman Terbaru
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#465A50]">
              Jadwal masuk, libur sekolah, dan ringkasan kegiatan bagi orang tua serta peserta didik.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter kategori pengumuman"
            className="flex flex-wrap gap-1.5 rounded-xl bg-[#F5F7F5] p-1"
          >
            {FILTER_KATEGORI.map((kategori) => {
              const aktif = kategoriAktif === kategori;
              return (
                <button
                  key={kategori}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setKategoriAktif(kategori)}
                  className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-150 ${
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

        {hasilFilter.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-10 text-center">
            <p className="text-base font-medium text-[#0F1F18]">
              Belum ada pengumuman untuk kategori {kategoriAktif}.
            </p>
            <button
              type="button"
              onClick={() => setKategoriAktif('Semua')}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Lihat Semua Pengumuman
            </button>
          </div>
        ) : (
          <div
            data-testid="pengumuman-list"
            className="mt-10 divide-y divide-emerald-950/10 border-y border-emerald-950/10"
          >
            {hasilFilter.map((item) => (
              <article
                key={item.id}
                data-testid="pengumuman-card"
                className="group py-6 transition-colors duration-150 sm:py-7"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                  <div className="min-w-0 flex-1">
                    {/* Metadata bersih tanpa pil */}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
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
                    </div>

                    <h3 className="font-display mt-2 text-xl font-bold leading-snug text-[#0F1F18] transition-colors group-hover:text-emerald-800 sm:text-2xl">
                      {item.judul}
                    </h3>

                    <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-[#465A50]">
                      {item.ringkasan}
                    </p>
                  </div>

                  <div className="shrink-0 sm:pt-7">
                    <button
                      type="button"
                      onClick={() => onSelectPengumuman(item)}
                      aria-label={`Baca selengkapnya: ${item.judul}`}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-1 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900 sm:rounded-lg sm:bg-[#F5F7F5] sm:px-4 sm:py-2 sm:hover:bg-emerald-50"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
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
