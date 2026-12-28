import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { SectionId } from '../types/sekolah';

interface HeaderProps {
  schoolName: string;
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  onOpenPortal: () => void;
}

interface NavItem {
  id: SectionId;
  label: string;
  activeClass: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'beranda',
    label: 'Beranda',
    activeClass: 'bg-emerald-700 text-white shadow-xs',
  },
  {
    id: 'profil',
    label: 'Profil',
    activeClass: 'bg-teal-700 text-white shadow-xs',
  },
  {
    id: 'guru',
    label: 'Guru',
    activeClass: 'bg-amber-400 text-emerald-950 shadow-xs',
  },
  {
    id: 'rombel',
    label: 'Rombel',
    activeClass: 'bg-cyan-700 text-white shadow-xs',
  },
  {
    id: 'pengumuman',
    label: 'Pengumuman',
    activeClass: 'bg-sky-700 text-white shadow-xs',
  },
  {
    id: 'dokumentasi',
    label: 'Dokumentasi',
    activeClass: 'bg-emerald-900 text-amber-200 shadow-xs',
  },
  {
    id: 'aplikasi',
    label: 'Aplikasi',
    activeClass: 'bg-indigo-700 text-white shadow-xs',
  },
  {
    id: 'kontak',
    label: 'Kontak',
    activeClass: 'bg-amber-600 text-white shadow-xs',
  },
];

export function Header({
  schoolName,
  activeSection,
  onSelectSection,
  onOpenPortal,
}: HeaderProps) {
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

  const handleNavClick = (id: SectionId) => {
    setMobileOpen(false);
    onSelectSection(id);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-emerald-950/10 bg-white/95 backdrop-blur-md'
          : 'border-emerald-950/5 bg-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:gap-4 lg:px-8">
        {/* Zona 1: Nama Sekolah satu baris */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('beranda');
          }}
          className="font-display min-w-0 truncate whitespace-nowrap text-[15px] font-bold tracking-tight text-emerald-800 sm:text-lg lg:text-base xl:text-lg"
        >
          {schoolName}
        </a>

        {/* Zona 2: Navigasi desktop (satu baris rapi, tab aktif berwarna) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2 py-1.5 text-[12px] transition-colors duration-150 xl:px-2.5 xl:text-[13px] ${
                  isActive
                    ? `font-semibold ${item.activeClass}`
                    : 'font-medium text-[#2F443A] hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                {item.label}
              </a>
            );
          })}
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
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex min-h-[46px] items-center rounded-lg px-3.5 text-base transition-colors ${
                    isActive
                      ? `font-semibold ${item.activeClass}`
                      : 'font-medium text-[#0F1F18] hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
