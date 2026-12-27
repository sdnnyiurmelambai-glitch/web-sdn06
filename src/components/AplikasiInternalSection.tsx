import { ExternalLink } from 'lucide-react';
import type { AplikasiInternal } from '../types/sekolah';

interface AplikasiInternalSectionProps {
  aplikasiInternal: AplikasiInternal[];
}

export function AplikasiInternalSection({
  aplikasiInternal,
}: AplikasiInternalSectionProps) {
  return (
    <section
      id="aplikasi"
      className="border-t border-emerald-950/10 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-emerald-700">
            Aplikasi Internal
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
            Layanan Digital Sekolah
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#465A50]">
            Pintasan langsung menuju aplikasi harian guru, presensi, dan pengelolaan data administrasi SDN 06 Nyiur Melambai.
          </p>
        </div>

        {aplikasiInternal.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-emerald-950/10 bg-white p-10 text-center">
            <p className="text-base font-medium text-[#0F1F18]">
              Belum ada aplikasi internal yang ditampilkan.
            </p>
            <p className="mt-1 text-sm text-[#465A50]">
              Admin dapat menambahkan tautan aplikasi melalui Panel Admin Sekolah.
            </p>
          </div>
        ) : (
          <div
            data-testid="aplikasi-grid"
            className={`mt-10 grid grid-cols-1 gap-5 ${
              aplikasiInternal.length === 1
                ? 'max-w-xl'
                : aplikasiInternal.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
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
                  className={`group flex h-full flex-col justify-between gap-6 rounded-2xl p-6 transition-colors duration-150 sm:p-7 ${
                    isFeatured
                      ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                      : 'bg-[#F5F7F5] text-[#0F1F18] ring-1 ring-emerald-950/10 hover:ring-emerald-700/40'
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        isFeatured ? 'text-amber-300' : 'text-emerald-700'
                      }`}
                    >
                      {app.labelSingkat}
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight">
                      {app.nama}
                    </h3>
                    <p
                      className={`mt-2.5 text-base leading-relaxed ${
                        isFeatured ? 'text-emerald-50/90' : 'text-[#465A50]'
                      }`}
                    >
                      {app.deskripsi}
                    </p>
                  </div>

                  <div className="pt-1">
                    <span
                      className={`inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
                        isFeatured
                          ? 'bg-amber-400 text-emerald-950 group-hover:bg-amber-300'
                          : 'bg-white text-emerald-800 ring-1 ring-emerald-950/10 group-hover:bg-emerald-50'
                      }`}
                    >
                      <span>{app.aksiLabel}</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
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
