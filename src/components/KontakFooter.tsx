import { ExternalLink, Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import type { DataSekolah, SectionId } from '../types/sekolah';

interface KontakSectionProps {
  kontak: DataSekolah['kontak'];
  whatsappUrl: string;
}

interface SiteFooterProps {
  identitas: DataSekolah['identitas'];
  aplikasiInternal: DataSekolah['aplikasiInternal'];
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onOpenAdmin: () => void;
}

const FOOTER_NAV: { id: SectionId; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'profil', label: 'Profil' },
  { id: 'guru', label: 'Guru' },
  { id: 'pengumuman', label: 'Pengumuman' },
  { id: 'dokumentasi', label: 'Dokumentasi' },
  { id: 'aplikasi', label: 'Aplikasi Internal' },
  { id: 'kontak', label: 'Kontak' },
];

export function KontakSection({ kontak, whatsappUrl }: KontakSectionProps) {
  return (
    <section
      id="kontak"
      className="bg-[#F5F7F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Judul & Ajakan WhatsApp */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-emerald-700">
              Hubungi Sekolah
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0F1F18] sm:text-4xl">
              Kontak &amp; Layanan
            </h2>
            <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-[#465A50]">
              Untuk informasi penerimaan peserta didik, surat menyurat, atau keperluan wali murid, silakan datang pada jam layanan atau kirim pesan melalui WhatsApp resmi sekolah.
            </p>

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

          {/* Rincian Alamat, Jam Layanan, & Email */}
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-6 sm:p-8 lg:col-span-7">
            <dl className="divide-y divide-emerald-950/10">
              <div className="flex items-start gap-3.5 pb-5">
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

              <div className="flex items-start gap-3.5 py-5">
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

              <div className="flex items-start gap-3.5 pt-5">
                <Mail
                  className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-sm font-semibold text-[#0F1F18]">
                    Email Resmi
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${kontak.email}`}
                      className="break-words text-base font-medium text-emerald-700 underline-offset-4 hover:underline"
                    >
                      {kontak.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({
  identitas,
  aplikasiInternal,
  activeSection,
  onNavigate,
  onOpenAdmin,
}: SiteFooterProps) {
  return (
    <footer className="bg-emerald-950 text-emerald-100">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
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
                {FOOTER_NAV.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(item.id);
                        }}
                        className={`transition-colors hover:text-white hover:underline ${
                          isActive
                            ? 'font-semibold text-amber-300'
                            : 'text-emerald-100/90'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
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
  );
}
