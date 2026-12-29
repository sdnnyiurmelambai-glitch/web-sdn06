import type { DataSekolah } from '../types/sekolah';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  identitas: DataSekolah['identitas'];
}

export function HeroSection({ identitas }: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-emerald-900 text-white"
    >
      {/* Latar belakang foto dengan scrim terukur agar teks kontras tinggi */}
      <div className="absolute inset-0">
        {identitas.fotoHero ? (
          <>
            <ResilientImage
              src={identitas.fotoHero}
              alt={identitas.fotoHeroAlt}
              fallbackTitle={identitas.nama}
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-emerald-950/95 via-emerald-950/80 to-emerald-950/65 md:bg-gradient-to-r md:from-emerald-950/92 md:via-emerald-950/74 md:to-emerald-950/32"
            />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800"
          />
        )}
      </div>

      {/* Konten utama */}
      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-20">
        <div className="max-w-2xl">
          <img
            src={`${import.meta.env.BASE_URL}logo-sdn06.png`}
            alt={`Logo resmi ${identitas.nama}`}
            width={112}
            height={147}
            className="mb-4 h-20 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)] sm:mb-5 sm:h-28 lg:h-32"
          />

          <p className="text-xs font-medium tracking-wide text-amber-300 sm:text-sm">
            Selamat Datang di Website Resmi
          </p>

          <h1 className="font-display mt-2 text-[clamp(1.85rem,5.2vw,3.75rem)] font-bold leading-[1.1] tracking-tight text-white">
            {identitas.nama}
          </h1>

          <p className="mt-3 text-base font-medium leading-snug text-emerald-50 sm:mt-4 sm:text-xl">
            {identitas.tagline}
          </p>

          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-emerald-100/90 sm:mt-4 sm:text-base">
            {identitas.deskripsiSingkat}
          </p>
        </div>
      </div>

      {/* Pita identitas ringkas */}
      <div className="relative border-t border-white/15 bg-emerald-950/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-xs text-emerald-100 sm:gap-x-8 sm:px-6 sm:py-3.5 sm:text-sm lg:px-8">
          <span className="whitespace-nowrap">
            NPSN <strong className="tabular-nums font-semibold text-white">{identitas.npsn}</strong>
          </span>
          <span aria-hidden="true" className="hidden text-emerald-500/60 sm:inline">
            ·
          </span>
          <span className="whitespace-nowrap">
            Akreditasi <strong className="font-semibold text-white">{identitas.akreditasi}</strong>
          </span>
          <span aria-hidden="true" className="hidden text-emerald-500/60 sm:inline">
            ·
          </span>
          <span className="whitespace-nowrap">
            Tahun Ajaran{' '}
            <strong className="tabular-nums font-semibold text-white">{identitas.tahunAjaran}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}
