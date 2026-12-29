import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import type { KaldikTab, ProfilTab, SectionId } from '../types/sekolah';

interface HeaderProps {
  schoolName: string;
  activeSection: SectionId;
  activeProfilTab: ProfilTab;
  activeKaldikTab: KaldikTab;
  onSelectSection: (section: SectionId) => void;
  onSelectProfilTab: (tab: ProfilTab) => void;
  onSelectKaldikTab: (tab: KaldikTab) => void;
  onOpenPortal: () => void;
}

interface NavItem {
  id: SectionId;
  label: string;
  activeClass: string;
}

const PROFIL_SUB_ITEMS: { id: ProfilTab; label: string }[] = [
  { id: 'sambutan', label: 'Sambutan Kepala Sekolah' },
  { id: 'visi-misi', label: 'Visi / Misi' },
  { id: 'izin-operasional', label: 'Izin Operasional' },
  { id: 'sapras', label: 'Sapras' },
];

const KALDIK_SUB_ITEMS: { id: KaldikTab; label: string }[] = [
  { id: 'agenda', label: 'Agenda Semester' },
  { id: 'hari-efektif', label: 'Hari Efektif' },
  { id: 'kegiatan-penting', label: 'Jadwal Kegiatan Penting' },
];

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
    id: 'kaldik',
    label: 'Kaldik & Jadwal',
    activeClass: 'bg-emerald-800 text-amber-200 shadow-xs',
  },
  {
    id: 'pengumuman',
    label: 'Pengumuman',
    activeClass: 'bg-sky-700 text-white shadow-xs',
  },
  {
    id: 'dokumentasi',
    label: 'Dokumentasi',
    activeClass: 'bg-slate-800 text-amber-200 shadow-xs',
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
  activeProfilTab,
  activeKaldikTab,
  onSelectSection,
  onSelectProfilTab,
  onSelectKaldikTab,
  onOpenPortal,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profilMenuOpen, setProfilMenuOpen] = useState(false);
  const [kaldikMenuOpen, setKaldikMenuOpen] = useState(false);
  const [mobileProfilOpen, setMobileProfilOpen] = useState(false);
  const [mobileKaldikOpen, setMobileKaldikOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profilDropdownRef = useRef<HTMLDivElement | null>(null);
  const kaldikDropdownRef = useRef<HTMLDivElement | null>(null);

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
        setProfilMenuOpen(false);
        setKaldikMenuOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        profilDropdownRef.current &&
        !profilDropdownRef.current.contains(target)
      ) {
        setProfilMenuOpen(false);
      }
      if (
        kaldikDropdownRef.current &&
        !kaldikDropdownRef.current.contains(target)
      ) {
        setKaldikMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavClick = (id: SectionId) => {
    setMobileOpen(false);
    setProfilMenuOpen(false);
    setKaldikMenuOpen(false);
    onSelectSection(id);
  };

  const handleProfilSubClick = (tab: ProfilTab) => {
    setProfilMenuOpen(false);
    setKaldikMenuOpen(false);
    setMobileProfilOpen(false);
    setMobileOpen(false);
    onSelectProfilTab(tab);
  };

  const handleKaldikSubClick = (tab: KaldikTab) => {
    setKaldikMenuOpen(false);
    setProfilMenuOpen(false);
    setMobileKaldikOpen(false);
    setMobileOpen(false);
    onSelectKaldikTab(tab);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        scrolled
          ? 'border-emerald-950/10 bg-white/95 backdrop-blur-md'
          : 'border-emerald-950/5 bg-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-6 xl:px-8">
        {/* Zona 1: Nama Sekolah satu baris */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('beranda');
          }}
          className="font-display min-w-0 truncate whitespace-nowrap text-[14px] font-bold tracking-tight text-emerald-800 sm:text-lg lg:text-[15px] xl:text-lg"
        >
          {schoolName}
        </a>

        {/* Zona 2: Navigasi desktop rapi satu baris */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-0.5 lg:flex xl:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;

            if (item.id === 'profil') {
              return (
                <div key={item.id} ref={profilDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={profilMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      setProfilMenuOpen((prev) => !prev);
                      setKaldikMenuOpen(false);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[12px] transition-colors duration-150 xl:px-2.5 xl:text-[13px] ${
                      isActive
                        ? `font-semibold ${item.activeClass}`
                        : 'font-medium text-[#2F443A] hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        profilMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {profilMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Menu Profil"
                      className="absolute left-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-emerald-950/10 bg-white p-1.5 shadow-lg"
                    >
                      {PROFIL_SUB_ITEMS.map((sub) => {
                        const subActive =
                          activeSection === 'profil' &&
                          activeProfilTab === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleProfilSubClick(sub.id)}
                            className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                              subActive
                                ? 'bg-teal-50 font-semibold text-teal-800'
                                : 'font-medium text-[#0F1F18] hover:bg-[#F5F7F5] hover:text-teal-800'
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            if (item.id === 'kaldik') {
              return (
                <div key={item.id} ref={kaldikDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={kaldikMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      setKaldikMenuOpen((prev) => !prev);
                      setProfilMenuOpen(false);
                    }}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[12px] transition-colors duration-150 xl:px-2.5 xl:text-[13px] ${
                      isActive
                        ? `font-semibold ${item.activeClass}`
                        : 'font-medium text-[#2F443A] hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        kaldikMenuOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {kaldikMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Menu Kaldik dan Jadwal"
                      className="absolute left-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-emerald-950/10 bg-white p-1.5 shadow-lg"
                    >
                      {KALDIK_SUB_ITEMS.map((sub) => {
                        const subActive =
                          activeSection === 'kaldik' &&
                          activeKaldikTab === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleKaldikSubClick(sub.id)}
                            className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                              subActive
                                ? 'bg-emerald-50 font-semibold text-emerald-900'
                                : 'font-medium text-[#0F1F18] hover:bg-[#F5F7F5] hover:text-emerald-800'
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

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

        {/* Zona 3: Tombol Portal Guru + Menu mobile/tablet */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setProfilMenuOpen(false);
              setKaldikMenuOpen(false);
              onOpenPortal();
            }}
            className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-emerald-700 px-2.5 py-2 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 active:bg-emerald-900 sm:min-h-[40px] sm:px-3 sm:text-[12px] xl:px-4 xl:text-sm"
          >
            Portal Guru
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="navigasi-mobile"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-emerald-900 transition-colors hover:bg-emerald-50 sm:h-11 sm:w-11 lg:hidden"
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
          className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-emerald-950/10 bg-white px-3 pb-4 pt-2 sm:px-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;

              if (item.id === 'profil') {
                return (
                  <div key={item.id} className="flex flex-col">
                    <button
                      type="button"
                      aria-expanded={mobileProfilOpen}
                      onClick={() => setMobileProfilOpen((prev) => !prev)}
                      className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-lg px-3.5 text-base transition-colors ${
                        isActive
                          ? `font-semibold ${item.activeClass}`
                          : 'font-medium text-[#0F1F18] hover:bg-emerald-50 hover:text-emerald-800'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-150 ${
                          mobileProfilOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {mobileProfilOpen && (
                      <div className="ml-3.5 mt-1 flex flex-col gap-0.5 border-l-2 border-teal-600/30 pl-3">
                        {PROFIL_SUB_ITEMS.map((sub) => {
                          const subActive =
                            activeSection === 'profil' &&
                            activeProfilTab === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => handleProfilSubClick(sub.id)}
                              className={`flex min-h-[42px] w-full cursor-pointer items-center rounded-lg px-3 text-left text-sm transition-colors ${
                                subActive
                                  ? 'bg-teal-50 font-semibold text-teal-800'
                                  : 'font-medium text-[#2F443A] hover:bg-[#F5F7F5] hover:text-teal-800'
                              }`}
                            >
                              {sub.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              if (item.id === 'kaldik') {
                return (
                  <div key={item.id} className="flex flex-col">
                    <button
                      type="button"
                      aria-expanded={mobileKaldikOpen}
                      onClick={() => setMobileKaldikOpen((prev) => !prev)}
                      className={`flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-lg px-3.5 text-base transition-colors ${
                        isActive
                          ? `font-semibold ${item.activeClass}`
                          : 'font-medium text-[#0F1F18] hover:bg-emerald-50 hover:text-emerald-800'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-150 ${
                          mobileKaldikOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {mobileKaldikOpen && (
                      <div className="ml-3.5 mt-1 flex flex-col gap-0.5 border-l-2 border-emerald-700/30 pl-3">
                        {KALDIK_SUB_ITEMS.map((sub) => {
                          const subActive =
                            activeSection === 'kaldik' &&
                            activeKaldikTab === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => handleKaldikSubClick(sub.id)}
                              className={`flex min-h-[42px] w-full cursor-pointer items-center rounded-lg px-3 text-left text-sm transition-colors ${
                                subActive
                                  ? 'bg-emerald-50 font-semibold text-emerald-900'
                                  : 'font-medium text-[#2F443A] hover:bg-[#F5F7F5] hover:text-emerald-800'
                              }`}
                            >
                              {sub.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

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
