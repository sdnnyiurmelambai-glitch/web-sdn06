import { useMemo, useState } from 'react';
import type { FilterGuru, GuruTendik } from '../types/sekolah';
import { filterGuru, getInitials } from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface GuruSectionProps {
  daftarGuru: GuruTendik[];
  isLoading?: boolean;
}

const FILTER_OPTIONS: FilterGuru[] = [
  'Semua',
  'Pimpinan',
  'Guru Kelas',
  'Guru Mapel',
  'Tendik',
];

export function GuruSection({ daftarGuru, isLoading = false }: GuruSectionProps) {
  const [kategoriAktif, setKategoriAktif] = useState<FilterGuru>('Semua');

  const hasilFilter = useMemo(
    () => filterGuru(daftarGuru, kategoriAktif),
    [daftarGuru, kategoriAktif]
  );

  return (
    <section
      id="guru"
      className="border-t border-emerald-950/10 bg-[#F5F7F5] py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
              Sumber Daya Pendidik
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:mt-2 sm:text-3xl lg:text-4xl">
              Guru &amp; Tenaga Kependidikan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#465A50] sm:mt-3 sm:text-base">
              Pendidik dan tenaga kependidikan yang mendampingi proses belajar peserta didik setiap hari.
            </p>
          </div>

          {!isLoading && (
            <p className="tabular-nums text-xs font-medium text-[#465A50] sm:text-sm">
              Menampilkan {hasilFilter.length} dari {daftarGuru.length} orang
            </p>
          )}
        </div>

        {/* Kontrol filter kategori */}
        <div
          role="group"
          aria-label="Filter kategori guru dan tenaga kependidikan"
          className="mt-6 flex flex-wrap gap-1.5 sm:mt-8 sm:gap-2"
        >
          {FILTER_OPTIONS.map((opsi) => {
            const aktif = kategoriAktif === opsi;
            return (
              <button
                key={opsi}
                type="button"
                aria-pressed={aktif}
                onClick={() => setKategoriAktif(opsi)}
                className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 sm:min-h-[44px] sm:px-4 sm:py-2 sm:text-sm ${
                  aktif
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-[#2F443A] ring-1 ring-emerald-950/10 hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                {opsi}
              </button>
            );
          })}
        </div>

        {/* Grid kartu guru responsif */}
        {isLoading ? (
          <div
            aria-label="Memuat daftar guru"
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex animate-pulse items-start gap-3.5 rounded-2xl bg-white p-4 ring-1 ring-emerald-950/10 sm:gap-4 sm:p-5"
              >
                <div className="h-12 w-12 shrink-0 rounded-full bg-emerald-100 sm:h-14 sm:w-14" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 w-3/4 rounded bg-emerald-100" />
                  <div className="h-3 w-1/2 rounded bg-[#E7ECE9]" />
                  <div className="h-3 w-5/6 rounded bg-[#F0F4F1]" />
                </div>
              </div>
            ))}
          </div>
        ) : hasilFilter.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center ring-1 ring-emerald-950/10">
            <p className="text-base font-medium text-[#0F1F18]">
              Belum ada data pada kategori ini.
            </p>
            <button
              type="button"
              onClick={() => setKategoriAktif('Semua')}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Tampilkan Semua
            </button>
          </div>
        ) : (
          <div
            data-testid="guru-grid"
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          >
            {hasilFilter.map((person) => {
              const inisial = getInitials(person.nama);
              const isGold = person.accent === 'gold';

              return (
                <article
                  key={person.id}
                  data-testid="guru-card"
                  className="flex min-w-0 items-start gap-3.5 rounded-2xl bg-white p-4 ring-1 ring-emerald-950/10 transition-colors duration-150 hover:ring-emerald-700/30 sm:gap-4 sm:p-5"
                >
                  {person.fotoUrl ? (
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-950/10 sm:h-14 sm:w-14">
                      <ResilientImage
                        src={person.fotoUrl}
                        alt={`Foto ${person.nama}`}
                        fallbackTitle={person.nama}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold sm:h-14 sm:w-14 sm:text-base ${
                        isGold
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {inisial}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 break-words">
                    <h3 className="text-sm font-bold leading-snug text-[#0F1F18] sm:text-base">
                      {person.nama}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-emerald-700 sm:text-sm">
                      {person.jabatan}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#465A50] sm:text-sm">
                      {person.keterangan}
                    </p>
                    {(person.pangkatGolongan || person.nip) && (
                      <div className="mt-2 space-y-0.5 border-t border-emerald-950/10 pt-2 text-xs text-[#465A50]">
                        {person.pangkatGolongan && (
                          <p className="break-words">
                            <span className="font-semibold text-[#2F443A]">
                              Pangkat/Gol:
                            </span>{' '}
                            {person.pangkatGolongan}
                          </p>
                        )}
                        {person.nip && (
                          <p className="tabular-nums break-words">
                            <span className="font-semibold text-[#2F443A]">
                              NIP:
                            </span>{' '}
                            {person.nip}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
