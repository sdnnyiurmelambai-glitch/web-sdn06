import { ExternalLink } from 'lucide-react';
import type { AplikasiInternal } from '../types/sekolah';

interface AplikasiInternalSectionProps {
  aplikasiInternal: AplikasiInternal[];
  isLoading?: boolean;
}

export function AplikasiInternalSection({
  aplikasiInternal,
  isLoading = false,
}: AplikasiInternalSectionProps) {
  return (
    <section
      id="aplikasi"
      className="border-t border-emerald-950/10 bg-white py-10 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
            Aplikasi Internal
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl">
            Layanan Digital Sekolah
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#465A50]">
            Pintasan langsung menuju aplikasi harian guru, presensi, dan pengelolaan data administrasi SDN 06 Nyiur Melambai.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="h-40 animate-pulse rounded-xl bg-[#F5F7F5] ring-1 ring-emerald-950/10"
              />
            ))}
          </div>
        ) : aplikasiInternal.length === 0 ? (
          <div className="mt-6 rounded-xl border border-emerald-950/10 bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#0F1F18] sm:text-base">
              Belum ada aplikasi internal yang ditampilkan.
            </p>
            <p className="mt-1 text-xs text-[#465A50] sm:text-sm">
              Admin dapat menambahkan tautan aplikasi melalui Panel Admin Sekolah.
            </p>
          </div>
        ) : (
          <div
            data-testid="aplikasi-grid"
            className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {aplikasiInternal.map((app, index) => {
              const isFeatured = index === 0;
              return (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="aplikasi-card"
                  className={`group flex h-full flex-col justify-between gap-4 rounded-xl p-4 transition-colors duration-150 sm:p-5 ${
                    isFeatured
                      ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                      : 'bg-[#F5F7F5] text-[#0F1F18] ring-1 ring-emerald-950/10 hover:ring-emerald-700/40'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        isFeatured ? 'text-amber-300' : 'text-emerald-700'
                      }`}
                    >
                      {app.labelSingkat}
                    </p>
                    <h3 className="font-display mt-1 text-lg font-bold tracking-tight">
                      {app.nama}
                    </h3>
                    <p
                      className={`mt-1.5 line-clamp-3 text-sm leading-relaxed ${
                        isFeatured ? 'text-emerald-50/90' : 'text-[#465A50]'
                      }`}
                    >
                      {app.deskripsi}
                    </p>
                  </div>

                  <div className="pt-1">
                    <span
                      className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        isFeatured
                          ? 'bg-amber-400 text-emerald-950 group-hover:bg-amber-300'
                          : 'bg-white text-emerald-800 ring-1 ring-emerald-950/10 group-hover:bg-emerald-50'
                      }`}
                    >
                      <span>{app.aksiLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
