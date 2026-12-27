import type { DataSekolah } from '../types/sekolah';
import { getInitials } from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface ProfilSectionProps {
  identitas: DataSekolah['identitas'];
  sambutan: DataSekolah['sambutanKepalaSekolah'];
  visiMisi: DataSekolah['visiMisi'];
  statistik: DataSekolah['statistik'];
}

export function ProfilSection({
  identitas,
  sambutan,
  visiMisi,
  statistik,
}: ProfilSectionProps) {
  return (
    <section id="profil" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Bagian */}
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-emerald-700">Profil Sekolah</p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
            Sambutan &amp; Arah Pendidikan
          </h2>
        </div>

        {/* Kartu Statistik Ringkas (Full-width row) */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {statistik.map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-2xl p-6 transition-colors ${
                idx === 1
                  ? 'bg-emerald-700 text-white'
                  : 'border border-emerald-950/10 bg-[#F5F7F5] text-[#0F1F18]'
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  idx === 1 ? 'text-amber-300' : 'text-emerald-700'
                }`}
              >
                {item.label}
              </p>
              <p
                className={`font-display tabular-nums mt-2 text-4xl font-bold tracking-tight sm:text-5xl ${
                  idx === 1 ? 'text-white' : 'text-[#0F1F18]'
                }`}
              >
                {item.nilai}
              </p>
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  idx === 1 ? 'text-emerald-50/90' : 'text-[#465A50]'
                }`}
              >
                {item.keterangan}
              </p>
            </div>
          ))}
        </div>

        {/* Sambutan Kepala Sekolah */}
        <div className="mt-16 grid grid-cols-1 items-stretch gap-8 border-t border-emerald-950/10 pt-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            {sambutan.foto ? (
              <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#F5F7F5] lg:h-full">
                <ResilientImage
                  src={sambutan.foto}
                  alt={sambutan.fotoAlt}
                  fallbackTitle={sambutan.nama}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-6 text-center lg:h-full">
                <div className="font-display flex h-24 w-24 items-center justify-center rounded-full bg-emerald-800 text-3xl font-bold text-amber-300">
                  {getInitials(sambutan.nama)}
                </div>
                <p className="mt-4 text-sm font-bold text-[#0F1F18]">
                  {sambutan.nama}
                </p>
                <p className="mt-0.5 text-xs text-[#465A50]">
                  {sambutan.jabatan}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center lg:col-span-8">
            <p className="text-sm font-semibold text-emerald-700">
              Sambutan Kepala Sekolah
            </p>
            <h3 className="font-display mt-2 text-2xl font-bold text-[#0F1F18] sm:text-3xl">
              {sambutan.kutipanSingkat}
            </h3>

            <p className="mt-6 text-base font-medium text-[#0F1F18]">
              {sambutan.salamPembuka}
            </p>

            <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-[#465A50]">
              {sambutan.paragraf.map((teks, index) => (
                <p key={index}>{teks}</p>
              ))}
            </div>

            <div className="mt-8 border-t border-emerald-950/10 pt-5">
              <p className="text-base font-bold text-[#0F1F18]">{sambutan.nama}</p>
              <p className="mt-0.5 text-sm text-[#465A50]">{sambutan.jabatan}</p>
            </div>
          </div>
        </div>

        {/* Visi & Misi + Sudut Baca */}
        <div
          className={`mt-16 grid grid-cols-1 items-stretch gap-10 border-t border-emerald-950/10 pt-14 ${
            identitas.fotoSudutBaca ? 'lg:grid-cols-12 lg:gap-12' : ''
          }`}
        >
          <div
            className={`flex flex-col justify-between ${
              identitas.fotoSudutBaca ? 'lg:col-span-7' : 'max-w-3xl'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-emerald-700">Visi</p>
              <p className="font-display mt-2 text-2xl font-semibold leading-snug text-[#0F1F18] sm:text-[26px]">
                {visiMisi.visi}
              </p>
            </div>

            <div className="mt-10">
              <p className="text-sm font-semibold text-emerald-700">Misi Sekolah</p>
              <ol className="mt-4 divide-y divide-emerald-950/10">
                {visiMisi.misi.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-4 py-3.5 text-base leading-relaxed text-[#2F443A]"
                  >
                    <span className="tabular-nums mt-0.5 shrink-0 font-display text-sm font-bold text-amber-700">
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {identitas.fotoSudutBaca && (
            <div className="flex flex-col lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F5F7F5] lg:h-full">
                <ResilientImage
                  src={identitas.fotoSudutBaca}
                  alt={identitas.fotoSudutBacaAlt}
                  fallbackTitle="Sudut Baca SDN 06 Nyiur Melambai"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <p className="mt-3 text-sm text-[#465A50]">
                Sudut baca terbuka di teras sekolah untuk menumbuhkan kebiasaan literasi harian siswa.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
