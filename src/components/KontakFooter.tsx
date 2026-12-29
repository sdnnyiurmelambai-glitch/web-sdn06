import { Clock, ExternalLink, Globe, Mail, MapPin, MessageCircle } from 'lucide-react';
import type { DataSekolah } from '../types/sekolah';
import { PWAInstallButton } from './PWAInstallButton';

interface KontakSectionProps {
  kontak: DataSekolah['kontak'];
  whatsappUrl: string;
}

interface SiteFooterProps {
  identitas: DataSekolah['identitas'];
  onOpenAdmin: () => void;
}

export function KontakSection({ kontak, whatsappUrl }: KontakSectionProps) {
  return (
    <section
      id="kontak"
      className="bg-[#F5F7F5] py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Judul & Ajakan WhatsApp */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
              Hubungi Sekolah
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:mt-2 sm:text-3xl lg:text-4xl">
              Kontak &amp; Layanan
            </h2>
            <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#465A50] sm:mt-3 sm:text-base">
              Untuk informasi penerimaan peserta didik, surat menyurat, atau keperluan wali murid, silakan datang pada jam layanan atau kirim pesan melalui WhatsApp resmi sekolah.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 active:bg-emerald-900 sm:w-auto sm:px-6 sm:text-[15px]"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Hubungi via WhatsApp</span>
              </a>
              <span className="tabular-nums text-center text-sm text-[#465A50] sm:text-left">
                {kontak.teleponTampil}
              </span>
            </div>
          </div>

          {/* Rincian Alamat, Jam Layanan, & Email */}
          <div className="min-w-0 rounded-2xl border border-emerald-950/10 bg-white p-5 sm:p-8 lg:col-span-7">
            <dl className="divide-y divide-emerald-950/10">
              <div className="flex items-start gap-3.5 pb-4 sm:pb-5">
                <MapPin
                  className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-sm font-semibold text-[#0F1F18]">
                    Alamat Sekolah
                  </dt>
                  <dd className="mt-1 break-words text-sm leading-relaxed text-[#465A50] sm:text-base">
                    {kontak.alamatBaris1}
                    <br />
                    {kontak.alamatBaris2}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4 sm:py-5">
                <Clock
                  className="mt-1 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-sm font-semibold text-[#0F1F18]">
                    Jam Layanan Tata Usaha
                  </dt>
                  <dd className="tabular-nums mt-1 break-words text-sm text-[#465A50] sm:text-base">
                    {kontak.jamLayanan}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 sm:pt-5">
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
                      className="break-all text-sm font-medium text-emerald-700 underline-offset-4 hover:underline sm:break-words sm:text-base"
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

export function SiteFooter({ identitas, onOpenAdmin }: SiteFooterProps) {
  return (
    <footer className="bg-emerald-950 text-emerald-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-md">
          <p className="font-display text-xl font-bold text-white">
            {identitas.nama}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-emerald-200/85">
            {identitas.tagline}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 text-sm text-emerald-200/80 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1">
            <a
              href="https://sdnnyiurmelambai-glitch.github.io/web-sdn06/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-start gap-1.5 text-xs font-medium text-emerald-100 underline-offset-4 transition-colors hover:text-amber-300 hover:underline sm:items-center sm:text-sm"
            >
              <Globe className="mt-0.5 h-4 w-4 shrink-0 text-amber-300 sm:mt-0" aria-hidden="true" />
              <span className="break-all">https://sdnnyiurmelambai-glitch.github.io/web-sdn06/</span>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-80 sm:mt-0" aria-hidden="true" />
            </a>
            <p className="text-xs sm:text-sm">&copy; 2026 {identitas.nama}. Hak cipta dilindungi.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <PWAInstallButton />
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
