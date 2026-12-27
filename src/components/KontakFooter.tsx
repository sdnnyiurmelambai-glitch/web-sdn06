import { ExternalLink, Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import type { DataSekolah } from '../types/sekolah';

interface KontakFooterProps {
  identitas: DataSekolah['identitas'];
  kontak: DataSekolah['kontak'];
  aplikasiInternal: DataSekolah['aplikasiInternal'];
  whatsappUrl: string;
  onOpenAdmin: () => void;
}

const FOOTER_NAV = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Profil', href: '#profil' },
  { label: 'Guru', href: '#guru' },
  { label: 'Pengumuman', href: '#pengumuman' },
  { label: 'Kontak', href: '#kontak' },
];

export function KontakFooter({
  identitas,
  kontak,
  aplikasiInternal,
  whatsappUrl,
  onOpenAdmin,
}: KontakFooterProps) {
  return (
    <>
      <section
        id="kontak"
        className="border-t border-emerald-950/10 bg-[#F5F7F5] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
            {/* Informasi Kontak & Alamat */}
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-emerald-700">
                Hubungi Sekolah
              </p>
              <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
                Kontak &amp; Layanan
              </h2>
              <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-[#465A50]">
                Untuk informasi penerimaan peserta didik, surat menyurat, atau keperluan wali murid, silakan datang pada jam layanan atau kirim pesan melalui WhatsApp resmi sekolah.
              </p>

              <dl className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-sm font-semibold text-[#0F1F18]">
                      Alamat Sekolah
                    </dt>
                    <dd className="mt-1 text-base leading-relaxed text-[#465A50]">
                      {kontak.alamatBaris1}
                      <br />
                      {kontak.alamatBaris2}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock
                    className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-sm font-semibold text-[#0F1F18]">
                      Jam Layanan Tata Usaha
                    </dt>
                    <dd className="tabular-nums mt-1 text-base text-[#465A50]">
                      {kontak.jamLayanan}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail
                    className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-sm font-semibold text-[#0F1F18]">
                      Email Resmi
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${kontak.email}`}
                        className="break-all text-base font-medium text-emerald-700 underline-offset-4 hover:underline"
                      >
                        {kontak.email}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 active:bg-emerald-900 sm:text-[15px]"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Hubungi via WhatsApp</span>
                </a>
                <span className="tabular-nums text-sm text-[#465A50]">
                  {kontak.teleponTampil}
                </span>
              </div>
            </div>

            {/* Pintasan Aplikasi Internal */}
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-emerald-700">
                Aplikasi Internal
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl">
                Layanan Digital Sekolah
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#465A50]">
                Pintasan langsung menuju aplikasi harian guru, presensi, dan pengelolaan data administrasi sekolah.
              </p>

              <div className="mt-6 space-y-4">
                {aplikasiInternal.map((app, index) => (
                  <a
                    key={app.id}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex flex-col justify-between gap-4 rounded-2xl p-6 transition-colors duration-150 sm:flex-row sm:items-center ${
                      index === 0
                        ? 'bg-emerald-800 text-white hover:bg-emerald-900'
                        : 'bg-white text-[#0F1F18] ring-1 ring-emerald-950/10 hover:ring-emerald-700/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold tracking-wide ${
                          index === 0 ? 'text-amber-300' : 'text-emerald-700'
                        }`}
                      >
                        {app.labelSingkat}
                      </p>
                      <h4 className="font-display mt-1 text-2xl font-bold">
                        {app.nama}
                      </h4>
                      <p
                        className={`mt-2 text-sm leading-relaxed ${
                          index === 0 ? 'text-emerald-50/90' : 'text-[#465A50]'
                        }`}
                      >
                        {app.deskripsi}
                      </p>
                    </div>

                    <span
                      className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                        index === 0
                          ? 'bg-amber-400 text-emerald-950 group-hover:bg-amber-300'
                          : 'bg-[#F5F7F5] text-emerald-800 group-hover:bg-emerald-50'
                      }`}
                    >
                      <span>{app.aksiLabel}</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-emerald-950 text-emerald-100">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-sm">
              <p className="font-display text-xl font-bold text-white">
                {identitas.nama}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-emerald-200/85">
                {identitas.tagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-8 gap-y-6">
              <div>
                <p className="text-sm font-semibold text-amber-300">Navigasi</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {FOOTER_NAV.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="text-emerald-100/90 transition-colors hover:text-white hover:underline"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-sm font-semibold text-amber-300">
                  Aplikasi Internal
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {aplikasiInternal.map((app) => (
                    <li key={app.id}>
                      <a
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-emerald-100/90 transition-colors hover:text-white hover:underline"
                      >
                        <span>{app.nama}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-emerald-200/80 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; 2026 {identitas.nama}. Hak cipta dilindungi.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <p className="tabular-nums">NPSN {identitas.npsn}</p>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="cursor-pointer text-sm font-medium text-amber-300 underline-offset-4 transition-colors hover:text-amber-200 hover:underline"
              >
                Login Admin
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
