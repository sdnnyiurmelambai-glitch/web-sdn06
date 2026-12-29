import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
} from 'lucide-react';
import {
  createNonAdminAccount,
  loadAkunPenggunaList,
  removeAkunPengguna,
  sendMemberPasswordReset,
  updateAkunPengguna,
} from '../services/akunPenggunaStore';
import { auth } from '../lib/firebase';
import type { AkunPengguna, PeranPengguna } from '../types/sekolah';
import {
  validateAkunPenggunaCreate,
  validateAkunPenggunaUpdate,
} from '../utils/adminValidation';

interface AdminAkunTabProps {
  adminUid: string;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

const PERAN_OPTIONS: PeranPengguna[] = [
  'Guru',
  'Tendik',
  'Operator',
  'Pengguna',
];

const PERAN_BADGE: Record<PeranPengguna, string> = {
  Guru: 'bg-emerald-100 text-emerald-900',
  Tendik: 'bg-teal-100 text-teal-900',
  Operator: 'bg-amber-100 text-amber-950',
  Pengguna: 'bg-sky-100 text-sky-900',
};

export function AdminAkunTab({ adminUid, onFeedback }: AdminAkunTabProps) {
  const [accounts, setAccounts] = useState<AkunPengguna[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    displayName: '',
    email: '',
    password: '',
    peran: 'Guru' as PeranPengguna,
    keterangan: '',
    aktif: true,
  });

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const onFeedbackRef = useRef(onFeedback);
  onFeedbackRef.current = onFeedback;

  const refreshAccounts = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!adminUid || !currentUser || !currentUser.emailVerified) {
      setAccounts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const list = await loadAkunPenggunaList();
      setAccounts(list);
    } catch {
      if (auth.currentUser) {
        onFeedbackRef.current(
          'error',
          'Gagal memuat daftar akun pengguna dari cloud.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [adminUid]);

  useEffect(() => {
    let cancelled = false;
    const currentUser = auth.currentUser;
    if (!adminUid || !currentUser || !currentUser.emailVerified) {
      setAccounts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    void loadAkunPenggunaList()
      .then((list) => {
        if (!cancelled) setAccounts(list);
      })
      .catch(() => {
        if (!cancelled && auth.currentUser) {
          onFeedbackRef.current(
            'error',
            'Gagal memuat daftar akun pengguna dari cloud.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [adminUid]);

  const resetForm = () => {
    setEditingId(null);
    setShowPassword(false);
    setForm({
      displayName: '',
      email: '',
      password: '',
      peran: 'Guru',
      keterangan: '',
      aktif: true,
    });
  };

  const startEdit = (item: AkunPengguna) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setForm({
      displayName: item.displayName,
      email: item.email,
      password: '',
      peran: item.peran,
      keterangan: item.keterangan,
      aktif: item.aktif,
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (editingId) {
      const err = validateAkunPenggunaUpdate({
        displayName: form.displayName,
        peran: form.peran,
        keterangan: form.keterangan,
        aktif: form.aktif,
      });
      if (err) {
        onFeedback('error', err);
        return;
      }

      setBusy(true);
      try {
        await updateAkunPengguna(editingId, {
          displayName: form.displayName,
          peran: form.peran,
          keterangan: form.keterangan,
          aktif: form.aktif,
        });
        await refreshAccounts();
        onFeedback('success', 'Data akun pengguna berhasil diperbarui.');
        resetForm();
      } catch {
        onFeedback('error', 'Gagal memperbarui data akun pengguna.');
      } finally {
        setBusy(false);
      }
      return;
    }

    const err = validateAkunPenggunaCreate({
      displayName: form.displayName,
      email: form.email,
      password: form.password,
      peran: form.peran,
      keterangan: form.keterangan,
    });
    if (err) {
      onFeedback('error', err);
      return;
    }

    setBusy(true);
    try {
      await createNonAdminAccount(
        {
          displayName: form.displayName,
          email: form.email,
          password: form.password,
          peran: form.peran,
          keterangan: form.keterangan,
        },
        adminUid
      );
      await refreshAccounts();
      onFeedback(
        'success',
        `Akun login untuk ${form.email.trim().toLowerCase()} berhasil dibuat. Admin tetap masuk dengan aman.`
      );
      resetForm();
    } catch (error) {
      onFeedback(
        'error',
        error instanceof Error
          ? error.message
          : 'Gagal membuat akun pengguna baru.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (item: AkunPengguna) => {
    setBusy(true);
    try {
      await updateAkunPengguna(item.id, {
        displayName: item.displayName,
        peran: item.peran,
        keterangan: item.keterangan,
        aktif: !item.aktif,
      });
      await refreshAccounts();
      onFeedback(
        'success',
        `Akun ${item.displayName} ${!item.aktif ? 'diaktifkan kembali' : 'dinonaktifkan'}.`
      );
    } catch {
      onFeedback('error', 'Gagal mengubah status akun.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setBusy(true);
    try {
      await sendMemberPasswordReset(email);
      onFeedback(
        'success',
        `Tautan atur ulang kata sandi telah dikirim ke ${email}.`
      );
    } catch (error) {
      onFeedback(
        'error',
        error instanceof Error
          ? error.message
          : 'Gagal mengirim tautan reset kata sandi.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeAkunPengguna(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await refreshAccounts();
      onFeedback(
        'success',
        'Akses akun pengguna dihapus dari daftar sekolah.'
      );
    } catch {
      onFeedback('error', 'Gagal menghapus akun dari daftar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="rounded-xl bg-emerald-50/80 px-4 py-3 text-sm leading-relaxed text-emerald-950 ring-1 ring-emerald-200">
        Buat akun login terpisah untuk <strong>Guru, Tendik, Operator, atau Pengguna</strong>{' '}
        (bukan admin). Akun ini dapat masuk melalui menu{' '}
        <strong>Portal Guru → Masuk Akun Guru / Operator</strong> tanpa memiliki akses untuk mengubah website.
      </div>

      {/* Form Buat / Edit Akun Non-Admin */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
            {editingId ? (
              <>
                <Pencil className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Edit Akun Pengguna</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Buat Akun Login Baru (Non-Admin)</span>
              </>
            )}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="cursor-pointer text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Nama Lengkap
            <input
              className={inputClass}
              value={form.displayName}
              onChange={(e) =>
                setForm({ ...form, displayName: e.target.value })
              }
              placeholder="Mis. Budi Santoso, S.Pd.SD"
              maxLength={120}
              required
            />
          </label>

          <label className={labelClass}>
            Peran Akun
            <select
              className={inputClass}
              value={form.peran}
              onChange={(e) =>
                setForm({ ...form, peran: e.target.value as PeranPengguna })
              }
            >
              {PERAN_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Email Login
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="guru@contoh.com"
              maxLength={120}
              disabled={Boolean(editingId)}
              required
            />
          </label>

          {!editingId ? (
            <label className={labelClass}>
              Kata Sandi Awal (min. 6 karakter)
              <div className="relative mt-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`${inputClass} mt-0 pr-11`}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Minimal 6 karakter"
                  minLength={6}
                  maxLength={64}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#465A50] hover:bg-emerald-50 hover:text-emerald-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>
          ) : (
            <label className={labelClass}>
              Status Akun
              <select
                className={inputClass}
                value={form.aktif ? 'aktif' : 'nonaktif'}
                onChange={(e) =>
                  setForm({ ...form, aktif: e.target.value === 'aktif' })
                }
              >
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </label>
          )}
        </div>

        <label className={labelClass}>
          Keterangan (Opsional)
          <input
            className={inputClass}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Mis. Wali Kelas IV / Operator Dapodik"
            maxLength={140}
          />
        </label>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={busy}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#465A50] ring-1 ring-emerald-950/15 hover:bg-emerald-50"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {busy
                ? 'Memproses...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Buat Akun'}
            </span>
          </button>
        </div>
      </form>

      {/* Daftar Akun Pengguna */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Akun Terdaftar ({accounts.length})
        </h3>

        {loading ? (
          <p className="rounded-xl bg-[#F5F7F5] px-4 py-6 text-center text-sm text-[#465A50]">
            Memuat daftar akun...
          </p>
        ) : accounts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-6 text-center text-sm text-[#465A50]">
            Belum ada akun non-admin yang dibuat. Gunakan formulir di atas untuk
            menambahkan akun Guru, Tendik, Operator, atau Pengguna.
          </p>
        ) : (
          <div className="divide-y divide-emerald-950/10 rounded-2xl border border-emerald-950/10 bg-white">
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-bold text-[#0F1F18]">
                      {acc.displayName}
                    </p>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${PERAN_BADGE[acc.peran]}`}
                    >
                      {acc.peran}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        acc.aktif
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-red-50 text-red-700 ring-1 ring-red-200'
                      }`}
                    >
                      {acc.aktif ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#465A50]">
                    {acc.email}
                    {acc.keterangan ? ` · ${acc.keterangan}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(acc)}
                    disabled={busy}
                    title={acc.aktif ? 'Nonaktifkan akun' : 'Aktifkan akun'}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-2.5 py-1.5 text-xs font-semibold text-[#2F443A] hover:bg-emerald-50 disabled:opacity-60"
                  >
                    {acc.aktif ? (
                      <>
                        <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Nonaktifkan</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Aktifkan</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleResetPassword(acc.email)}
                    disabled={busy}
                    title="Kirim email reset kata sandi"
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startEdit(acc)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === acc.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(acc.id)}
                      disabled={busy}
                      className="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Ya, Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(acc.id)}
                      aria-label={`Hapus akun ${acc.displayName}`}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs leading-relaxed text-[#465A50]">
        Catatan keamanan: Kata sandi dikelola langsung oleh Firebase
        Authentication dan tidak pernah disimpan di database website. Untuk
        menghapus akun email secara permanen dari server autentikasi, hapus juga
        di Firebase Console → Authentication → Users.
      </p>
    </div>
  );
}
