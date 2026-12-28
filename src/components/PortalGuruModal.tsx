import { useEffect, useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import {
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  HelpCircle,
  KeyRound,
  LogOut,
  MessageCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { auth } from '../lib/firebase';
import {
  sendMemberPasswordReset,
  translateAuthError,
} from '../services/akunPenggunaStore';
import type { AkunPengguna, AplikasiInternal } from '../types/sekolah';

interface PortalGuruModalProps {
  open: boolean;
  onClose: () => void;
  onOpenAdmin: () => void;
  aplikasi: AplikasiInternal[];
  whatsappUrl: string;
  user: User | null;
  isAdmin: boolean;
  memberAccount: AkunPengguna | null;
}

export function PortalGuruModal({
  open,
  onClose,
  onOpenAdmin,
  aplikasi,
  whatsappUrl,
  user,
  isAdmin,
  memberAccount,
}: PortalGuruModalProps) {
  // Semua panel menu tertutup secara default: hanya satu yang terbuka saat diklik
  const [activePanel, setActivePanel] = useState<'apps' | 'login' | 'help' | null>(null);
  const appsOpen = activePanel === 'apps';
  const loginOpen = activePanel === 'login';
  const helpOpen = activePanel === 'help';
  const togglePanel = (panel: 'apps' | 'login' | 'help') => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;

    // Reset setiap kali modal dibuka agar tampilan awal selalu ringkas & rapi
    setActivePanel(null);
    setFeedback(null);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleMemberLogin = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      setPassword('');
      setActivePanel(null);
      setFeedback({
        type: 'success',
        text: 'Berhasil masuk ke Portal Guru & Tendik.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: translateAuthError(error),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFeedback({
        type: 'error',
        text: 'Masukkan alamat email terdaftar terlebih dahulu untuk reset kata sandi.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await sendMemberPasswordReset(cleanEmail);
      setFeedback({
        type: 'success',
        text: `Tautan atur ulang kata sandi dikirim ke ${cleanEmail}.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: translateAuthError(error),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await signOut(auth);
      setFeedback({ type: 'success', text: 'Anda telah keluar dari akun.' });
    } finally {
      setBusy(false);
    }
  };

  const isDisabledMember = Boolean(
    user && !isAdmin && memberAccount && !memberAccount.aktif
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-emerald-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-portal-guru"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl sm:p-7"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Akses Cepat Pendidik
            </p>
            <h3
              id="judul-portal-guru"
              className="font-display mt-1 text-2xl font-bold text-[#0F1F18]"
            >
              Portal Guru &amp; Tendik
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Portal Guru"
            className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#465A50] transition-colors hover:bg-[#F5F7F5] hover:text-[#0F1F18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#465A50]">
          Pilih menu di bawah untuk membuka daftar aplikasi internal, masuk
          dengan akun sekolah, atau menghubungi operator.
        </p>

        {/* Status Login Aktif */}
        {user && (
          <div
            className={`mt-4 flex flex-col gap-3 rounded-xl p-3.5 ring-1 sm:flex-row sm:items-center sm:justify-between ${
              isDisabledMember
                ? 'bg-red-50 ring-red-200'
                : 'bg-emerald-50 ring-emerald-200'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <UserCheck
                className={`h-5 w-5 shrink-0 ${
                  isDisabledMember ? 'text-red-700' : 'text-emerald-700'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F1F18]">
                  {memberAccount?.displayName || user.displayName || user.email}
                </p>
                <p className="truncate text-xs text-[#465A50]">
                  {isAdmin
                    ? 'Admin Sekolah'
                    : memberAccount
                      ? `${memberAccount.peran} · ${memberAccount.aktif ? 'Aktif' : 'Dinonaktifkan'}`
                      : user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={busy}
              className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#2F443A] ring-1 ring-emerald-950/15 hover:bg-emerald-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        )}

        {isDisabledMember && (
          <p className="mt-2 text-xs font-medium text-red-700">
            Akun ini sedang dinonaktifkan oleh admin sekolah. Hubungi operator
            melalui menu Bantuan di bawah.
          </p>
        )}

        {feedback && (
          <div
            role="status"
            className={`mt-4 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              feedback.type === 'error'
                ? 'bg-red-50 text-red-800 ring-1 ring-red-200'
                : 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Struktur Menu Klik-Untuk-Membuka */}
        <div className="mt-5 space-y-3">
          {/* 1. Aplikasi Internal (di klik baru muncul) */}
          <div className="overflow-hidden rounded-xl border border-emerald-950/10 bg-[#F5F7F5]">
            <button
              type="button"
              onClick={() => togglePanel('apps')}
              aria-expanded={appsOpen}
              aria-controls="panel-aplikasi-internal"
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-emerald-50/80"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
                  <FolderKanban className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F1F18]">
                    Aplikasi Internal Sekolah
                  </p>
                  <p className="truncate text-xs text-[#465A50]">
                    Klik untuk melihat {aplikasi.length} tautan aplikasi (tab baru)
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-emerald-800 transition-transform duration-200 ${
                  appsOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {appsOpen && (
              <div
                id="panel-aplikasi-internal"
                className="space-y-2.5 border-t border-emerald-950/10 bg-white p-3.5"
              >
                <p className="px-0.5 text-xs leading-relaxed text-[#465A50]">
                  Pilih aplikasi internal SDN 06 Nyiur Melambai di bawah ini.
                  Tautan akan terbuka di tab baru.
                </p>

                {aplikasi.length === 0 ? (
                  <p className="rounded-lg bg-[#F5F7F5] px-3 py-4 text-center text-xs text-[#465A50]">
                    Belum ada tautan aplikasi internal yang tersedia.
                  </p>
                ) : (
                  aplikasi.map((app, index) => (
                    <a
                      key={app.id}
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-3.5 transition-colors hover:border-emerald-700/40 hover:bg-emerald-50/70"
                    >
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700/10 text-xs font-bold text-emerald-800">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#0F1F18]">
                          {app.nama}
                        </p>
                        <p className="text-xs font-semibold text-emerald-700">
                          {app.labelSingkat}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#465A50]">
                          {app.deskripsi}
                        </p>
                      </div>
                      <ExternalLink
                        className="mt-1 h-4 w-4 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                    </a>
                  ))
                )}
              </div>
            )}
          </div>

          {/* 2. Masuk Akun Guru / Tendik / Operator (Non-Admin) */}
          {!user && (
            <div className="overflow-hidden rounded-xl border border-emerald-950/10 bg-[#F5F7F5]">
              <button
                type="button"
                onClick={() => {
                  togglePanel('login');
                  setFeedback(null);
                }}
                aria-expanded={loginOpen}
                aria-controls="panel-login-pengguna"
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-amber-50/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-emerald-950">
                    <KeyRound className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F1F18]">
                      Masuk Akun Guru / Operator
                    </p>
                    <p className="truncate text-xs text-[#465A50]">
                      Untuk akun non-admin yang dibuat admin sekolah
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-emerald-800 transition-transform duration-200 ${
                    loginOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {loginOpen && (
                <form
                  id="panel-login-pengguna"
                  onSubmit={handleMemberLogin}
                  className="space-y-3 border-t border-emerald-950/10 bg-white p-4"
                >
                  <label className="block text-xs font-semibold text-[#0F1F18]">
                    Email Akun
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="guru@contoh.com"
                      autoComplete="email"
                      required
                      className="mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3 py-2 text-sm text-[#0F1F18] focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    />
                  </label>

                  <label className="block text-xs font-semibold text-[#0F1F18]">
                    Kata Sandi
                    <div className="relative mt-1">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        autoComplete="current-password"
                        required
                        className="w-full rounded-lg border border-emerald-950/15 bg-white px-3 py-2 pr-10 text-sm text-[#0F1F18] focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? 'Sembunyikan kata sandi'
                            : 'Tampilkan kata sandi'
                        }
                        className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#465A50] hover:bg-emerald-50"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      disabled={busy}
                      className="cursor-pointer text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
                    >
                      Lupa kata sandi?
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {busy ? 'Memeriksa...' : 'Masuk'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 3. Bantuan & Pengelola */}
          <div className="overflow-hidden rounded-xl border border-emerald-950/10 bg-[#F5F7F5]">
            <button
              type="button"
              onClick={() => togglePanel('help')}
              aria-expanded={helpOpen}
              aria-controls="panel-bantuan-portal"
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-sky-50/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-700 text-white">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F1F18]">
                    Bantuan &amp; Pengelola Website
                  </p>
                  <p className="truncate text-xs text-[#465A50]">
                    WhatsApp operator &amp; akses Panel Admin Sekolah
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-emerald-800 transition-transform duration-200 ${
                  helpOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {helpOpen && (
              <div
                id="panel-bantuan-portal"
                className="space-y-2.5 border-t border-emerald-950/10 bg-white p-4"
              >
                <p className="text-xs leading-relaxed text-[#465A50]">
                  Mengalami kendala akun atau lupa tautan? Hubungi operator
                  sekolah atau masuk ke Panel Admin untuk mengelola website.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Hubungi Operator via WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-950/15 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Login Admin / Kelola Website</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
