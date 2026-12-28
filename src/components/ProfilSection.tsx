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
    <section id="profil" className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Bagian */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
            Profil Sekolah
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl">
            Sambutan &amp; Arah Pendidikan
          </h2>
        </div>

        {/* Kartu Statistik Ringkas */}
        <div className="mt-5 grid max-w-2xl grid-cols-3 gap-2.5 sm:gap-3">
          {statistik.map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-xl px-3 py-2.5 transition-colors sm:px-4 sm:py-3 ${
                idx === 1
                  ? 'bg-emerald-700 text-white'
                  : 'border border-emerald-950/10 bg-[#F5F7F5] text-[#0F1F18]'
              }`}
            >
              <p
                className={`text-[11px] font-medium sm:text-xs ${
                  idx === 1 ? 'text-amber-300' : 'text-emerald-700'
                }`}
              >
                {item.label}
              </p>
              <p
                className={`font-display tabular-nums mt-0.5 text-xl font-bold tracking-tight sm:text-2xl ${
                  idx === 1 ? 'text-white' : 'text-[#0F1F18]'
                }`}
              >
                {item.nilai}
              </p>
              <p
                className={`mt-0.5 line-clamp-2 text-[10px] leading-snug sm:text-[11px] ${
                  idx === 1 ? 'text-emerald-50/90' : 'text-[#465A50]'
                }`}
              >
                {item.keterangan}
              </p>
            </div>
          ))}
        </div>

        {/* Sambutan Kepala Sekolah */}
        <div className="mt-10 grid grid-cols-1 items-start gap-6 border-t border-emerald-950/10 pt-8 lg:grid-cols-12 lg:gap-8">
          <div className="mx-auto w-full max-w-[240px] lg:col-span-3 lg:mx-0 lg:max-w-none">
            {sambutan.foto ? (
              <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F5F7F5]">
                <ResilientImage
                  src={sambutan.foto}
                  alt={sambutan.fotoAlt}
                  fallbackTitle={sambutan.nama}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-5 text-center">
                <div className="font-display flex h-16 w-16 items-center justify-center rounded-full bg-emerald-800 text-2xl font-bold text-amber-300">
                  {getInitials(sambutan.nama)}
                </div>
                <p className="mt-3 text-sm font-bold text-[#0F1F18]">
                  {sambutan.nama}
                </p>
                <p className="mt-0.5 text-xs text-[#465A50]">
                  {sambutan.jabatan}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center lg:col-span-9">
            <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
              Sambutan Kepala Sekolah
            </p>
            <h3 className="font-display mt-1.5 text-xl font-bold text-[#0F1F18] sm:text-2xl">
              {sambutan.kutipanSingkat}
            </h3>

            <p className="mt-4 text-sm font-medium text-[#0F1F18]">
              {sambutan.salamPembuka}
            </p>

            <div className="mt-3 max-w-[68ch] space-y-3 text-sm leading-relaxed text-[#465A50]">
              {sambutan.paragraf.map((teks, index) => (
                <p key={index}>{teks}</p>
              ))}
            </div>

            <div className="mt-5 border-t border-emerald-950/10 pt-4">
              <p className="text-sm font-bold text-[#0F1F18]">{sambutan.nama}</p>
              <p className="mt-0.5 text-xs text-[#465A50]">{sambutan.jabatan}</p>
            </div>
          </div>
        </div>

        {/* Visi & Misi + Sudut Baca */}
        <div
          className={`mt-10 grid grid-cols-1 items-start gap-6 border-t border-emerald-950/10 pt-8 ${
            identitas.fotoSudutBaca ? 'lg:grid-cols-12 lg:gap-8' : ''
          }`}
        >
          <div
            className={`flex flex-col justify-between ${
              identitas.fotoSudutBaca ? 'lg:col-span-7' : 'max-w-3xl'
            }`}
          >
            <div>
              <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
                Visi
              </p>
              <p className="font-display mt-1.5 text-lg font-semibold leading-snug text-[#0F1F18] sm:text-xl">
                {visiMisi.visi}
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
                Misi Sekolah
              </p>
              <ol className="mt-2.5 divide-y divide-emerald-950/10">
                {visiMisi.misi.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 py-2.5 text-sm leading-relaxed text-[#2F443A]"
                  >
                    <span className="tabular-nums mt-0.5 shrink-0 font-display text-xs font-bold text-amber-700 sm:text-sm">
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
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F5F7F5]">
                <ResilientImage
                  src={identitas.fotoSudutBaca}
                  alt={identitas.fotoSudutBacaAlt}
                  fallbackTitle="Sudut Baca SDN 06 Nyiur Melambai"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#465A50]">
                Sudut baca terbuka di teras sekolah untuk menumbuhkan kebiasaan literasi harian siswa.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
