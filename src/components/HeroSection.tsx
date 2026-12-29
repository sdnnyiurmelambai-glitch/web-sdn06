import { ArrowDownRight } from 'lucide-react';
import type { DataSekolah, SectionId } from '../types/sekolah';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  identitas: DataSekolah['identitas'];
  onNavigate: (section: SectionId) => void;
}

export function HeroSection({ identitas, onNavigate }: HeroSectionProps) {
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
      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8 lg:pb-20 lg:pt-20">
        <div className="max-w-2xl">
          <img
            src={`${import.meta.env.BASE_URL}logo-sdn06.png`}
            alt={`Logo resmi ${identitas.nama}`}
            width={112}
            height={147}
            className="mb-4 h-24 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)] sm:mb-5 sm:h-28 lg:h-32"
          />

          <p className="text-sm font-medium tracking-wide text-amber-300">
            Selamat Datang di Website Resmi
          </p>

          <h1 className="font-display mt-2 text-[clamp(2.25rem,5.2vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white">
            {identitas.nama}
          </h1>

          <p className="mt-4 text-lg font-medium leading-snug text-emerald-50 sm:text-xl">
            {identitas.tagline}
          </p>

          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-emerald-100/90">
            {identitas.deskripsiSingkat}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#pengumuman"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('pengumuman');
              }}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-amber-400 px-6 py-3 text-sm font-bold text-emerald-950 transition-colors duration-150 hover:bg-amber-300 active:bg-amber-500 sm:text-[15px]"
            >
              <span>Info Terbaru</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Pita identitas ringkas */}
      <div className="relative border-t border-white/15 bg-emerald-950/70 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-1.5 px-4 py-3.5 text-sm text-emerald-100 sm:gap-x-8 sm:px-6 lg:px-8">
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
