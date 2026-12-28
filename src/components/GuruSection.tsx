import { useMemo, useState } from 'react';
import type { FilterGuru, GuruTendik } from '../types/sekolah';
import { filterGuru, getInitials } from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface GuruSectionProps {
  daftarGuru: GuruTendik[];
}

const FILTER_OPTIONS: FilterGuru[] = [
  'Semua',
  'Pimpinan',
  'Guru Kelas',
  'Guru Mapel',
  'Tendik',
];

export function GuruSection({ daftarGuru }: GuruSectionProps) {
  const [kategoriAktif, setKategoriAktif] = useState<FilterGuru>('Semua');

  const hasilFilter = useMemo(
    () => filterGuru(daftarGuru, kategoriAktif),
    [daftarGuru, kategoriAktif]
  );

  return (
    <section
      id="guru"
      className="border-t border-emerald-950/10 bg-[#F5F7F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-emerald-700">
              Sumber Daya Pendidik
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
              Guru &amp; Tenaga Kependidikan
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#465A50]">
              Pendidik dan tenaga kependidikan yang mendampingi proses belajar peserta didik setiap hari.
            </p>
          </div>

          <p className="tabular-nums text-sm font-medium text-[#465A50]">
            Menampilkan {hasilFilter.length} dari {daftarGuru.length} orang
          </p>
        </div>

        {/* Kontrol filter kategori */}
        <div
          role="group"
          aria-label="Filter kategori guru dan tenaga kependidikan"
          className="mt-8 flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((opsi) => {
            const aktif = kategoriAktif === opsi;
            return (
              <button
                key={opsi}
                type="button"
                aria-pressed={aktif}
                onClick={() => setKategoriAktif(opsi)}
                className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 ${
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
        {hasilFilter.length === 0 ? (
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
                  className="flex items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-emerald-950/10 transition-colors duration-150 hover:ring-emerald-700/30"
                >
                  {person.fotoUrl ? (
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-emerald-50 ring-1 ring-emerald-950/10">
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
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-display text-base font-bold ${
                        isGold
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {inisial}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold leading-snug text-[#0F1F18]">
                      {person.nama}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-emerald-700">
                      {person.jabatan}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#465A50]">
                      {person.keterangan}
                    </p>
                    {(person.pangkatGolongan || person.nip) && (
                      <div className="mt-2 space-y-0.5 border-t border-emerald-950/10 pt-2 text-xs text-[#465A50]">
                        {person.pangkatGolongan && (
                          <p>
                            <span className="font-semibold text-[#2F443A]">
                              Pangkat/Gol:
                            </span>{' '}
                            {person.pangkatGolongan}
                          </p>
                        )}
                        {person.nip && (
                          <p className="tabular-nums">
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
