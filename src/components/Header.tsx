import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  schoolName: string;
  onOpenPortal: () => void;
}

const NAV_ITEMS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Profil', href: '#profil' },
  { label: 'Guru', href: '#guru' },
  { label: 'Pengumuman', href: '#pengumuman' },
  { label: 'Dokumentasi', href: '#dokumentasi' },
  { label: 'Aplikasi', href: '#aplikasi' },
  { label: 'Kontak', href: '#kontak' },
];

export function Header({ schoolName, onOpenPortal }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-emerald-950/10 bg-white/95 backdrop-blur-md'
          : 'border-emerald-950/5 bg-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zona 1: Nama Sekolah satu baris */}
        <a
          href="#beranda"
          onClick={handleNavClick}
          className="font-display min-w-0 truncate whitespace-nowrap text-[15px] font-bold tracking-tight text-emerald-800 sm:text-lg xl:text-xl"
        >
          {schoolName}
        </a>

        {/* Zona 2: Navigasi desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="shrink-0 whitespace-nowrap py-2 text-[13px] font-medium text-[#2F443A] underline-offset-4 transition-colors duration-150 hover:text-emerald-700 hover:underline xl:text-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zona 3: Satu tombol utama Portal Guru + tombol menu mobile/tablet */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenPortal();
            }}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-2 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 active:bg-emerald-900 xl:px-4 xl:text-sm"
          >
            Portal Guru
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="navigasi-mobile"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-900 transition-colors hover:bg-emerald-50 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu drawer mobile & tablet */}
      {mobileOpen && (
        <nav
          id="navigasi-mobile"
          aria-label="Navigasi seluler"
          className="border-t border-emerald-950/10 bg-white px-4 pb-4 pt-2 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-emerald-950/5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="flex min-h-[48px] items-center text-base font-medium text-[#0F1F18] transition-colors hover:text-emerald-700"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
