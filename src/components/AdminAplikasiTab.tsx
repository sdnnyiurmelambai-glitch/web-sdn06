import { useState } from 'react';
import { CloudUpload, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  removeAplikasiInternal,
  saveAplikasiInternal,
  seedInitialAppsToCloud,
} from '../services/sekolahStore';
import type { AplikasiInternal } from '../types/sekolah';
import { validateAplikasiInternal } from '../utils/adminValidation';

interface AdminAplikasiTabProps {
  userId: string;
  aplikasiList: AplikasiInternal[];
  hasCloudApps: boolean;
  onDataUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_FORM: Omit<AplikasiInternal, 'id'> = {
  nama: '',
  labelSingkat: '',
  deskripsi: '',
  url: 'https://',
  aksiLabel: '',
};

export function AdminAplikasiTab({
  userId,
  aplikasiList,
  hasCloudApps,
  onDataUpdated,
  onFeedback,
}: AdminAplikasiTabProps) {
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<AplikasiInternal, 'id'>>(EMPTY_FORM);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const startEdit = (app: AplikasiInternal) => {
    setEditingId(app.id);
    setForm({
      nama: app.nama,
      labelSingkat: app.labelSingkat,
      deskripsi: app.deskripsi,
      url: app.url,
      aksiLabel: app.aksiLabel,
    });
    setConfirmDeleteId(null);
  };

  const handleSeedApps = async () => {
    setBusy(true);
    try {
      await seedInitialAppsToCloud(aplikasiList, userId);
      await onDataUpdated();
      onFeedback('success', 'Daftar aplikasi internal awal berhasil disimpan ke cloud.');
    } catch {
      onFeedback(
        'error',
        'Gagal menyimpan aplikasi internal awal ke cloud. Pastikan Anda masuk sebagai admin resmi.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateAplikasiInternal(form);
    if (validationError) {
      onFeedback('error', validationError);
      return;
    }

    setBusy(true);
    try {
      const existingIndex = editingId
        ? aplikasiList.findIndex((a) => a.id === editingId)
        : -1;
      await saveAplikasiInternal(
        {
          ...form,
          id: editingId ?? undefined,
          urutan:
            existingIndex >= 0
              ? existingIndex + 1
              : aplikasiList.length + 1,
        },
        userId
      );
      await onDataUpdated();
      onFeedback(
        'success',
        editingId
          ? 'Aplikasi internal berhasil diperbarui.'
          : 'Aplikasi internal baru berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback(
        'error',
        'Gagal menyimpan aplikasi internal. Pastikan Anda masuk sebagai admin resmi.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeAplikasiInternal(id);
      setConfirmDeleteId(null);
      if (editingId === id) {
        resetForm();
      }
      await onDataUpdated();
      onFeedback('success', 'Aplikasi internal berhasil dihapus.');
    } catch {
      onFeedback(
        'error',
        'Gagal menghapus aplikasi internal. Pastikan data sudah tersimpan di cloud.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {!hasCloudApps && (
        <div className="flex flex-col gap-3 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-950">
            Aplikasi internal saat ini masih menggunakan data bawaan. Simpan ke cloud agar perubahan edit &amp; hapus tersinkron permanen.
          </p>
          <button
            type="button"
            onClick={handleSeedApps}
            disabled={busy}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-emerald-950 transition-colors hover:bg-amber-300 disabled:opacity-60 sm:text-sm"
          >
            <CloudUpload className="h-4 w-4" aria-hidden="true" />
            <span>Simpan ke Cloud</span>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl bg-[#F5F7F5] p-4 sm:p-5">
        <h3 className="font-display text-lg font-bold text-[#0F1F18]">
          {editingId ? 'Edit Aplikasi Internal' : 'Tambah Aplikasi Internal Baru'}
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Nama Aplikasi
            <input
              className={inputClass}
              placeholder="Contoh: Didik.In"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              required
            />
          </label>
          <label className={labelClass}>
            Label Singkat
            <input
              className={inputClass}
              placeholder="Contoh: Absensi & Harian Guru"
              value={form.labelSingkat}
              onChange={(e) =>
                setForm({ ...form, labelSingkat: e.target.value })
              }
              required
            />
          </label>
          <label className={labelClass}>
            Tautan / URL (wajib https://)
            <input
              type="url"
              className={inputClass}
              placeholder="https://..."
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              required
            />
          </label>
          <label className={labelClass}>
            Teks Tombol
            <input
              className={inputClass}
              placeholder="Contoh: Buka Didik.In"
              value={form.aksiLabel}
              onChange={(e) => setForm({ ...form, aksiLabel: e.target.value })}
              required
            />
          </label>
          <label className={`${labelClass} sm:col-span-2`}>
            Deskripsi Singkat
            <textarea
              rows={2}
              className={inputClass}
              placeholder="Jelaskan fungsi singkat aplikasi ini."
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              required
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{editingId ? 'Simpan Perubahan' : 'Tambah Aplikasi'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-[42px] cursor-pointer items-center rounded-lg border border-emerald-950/15 bg-white px-4 py-2 text-sm font-semibold text-[#2F443A] hover:bg-emerald-50"
            >
              Batal Edit
            </button>
          )}
        </div>
      </form>

      <div className="divide-y divide-emerald-950/10 rounded-2xl border border-emerald-950/10 bg-white">
        {aplikasiList.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#465A50]">
            Belum ada aplikasi internal. Tambahkan aplikasi pertama melalui formulir di atas.
          </p>
        ) : (
          aplikasiList.map((app) => (
            <div
              key={app.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0F1F18]">{app.nama}</p>
                <p className="text-xs font-medium text-emerald-700">
                  {app.labelSingkat}
                </p>
                <a
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-xs text-[#465A50] hover:text-emerald-700 hover:underline"
                >
                  <span className="truncate">{app.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(app)}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === app.id ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(app.id)}
                    disabled={busy}
                    className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Ya, Hapus
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(app.id)}
                    aria-label={`Hapus ${app.nama}`}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
