import { useState, type FormEvent } from 'react';
import { Building2, Camera, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminDokumentasiTab } from './AdminDokumentasiTab';
import {
  removeSaprasItem,
  saveSaprasItem,
} from '../services/profilDetailStore';
import type {
  DokumentasiKegiatan,
  SaprasItem,
  SaprasKategori,
  SaprasKondisi,
} from '../types/sekolah';
import {
  SAPRAS_KATEGORI_OPTIONS,
  SAPRAS_KONDISI_OPTIONS,
  validateSaprasItem,
} from '../utils/adminValidation';

interface AdminSaprasTabProps {
  adminUid: string;
  saprasList: SaprasItem[];
  fotoSekolahList: DokumentasiKegiatan[];
  hasCloudDocs: boolean;
  onUpdated: () => Promise<void>;
  onDataUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_FORM: Omit<SaprasItem, 'id'> = {
  nama: '',
  kategori: 'Ruang Kelas',
  jumlah: 1,
  satuan: 'Ruang',
  kondisi: 'Baik',
  keterangan: '',
};

export function AdminSaprasTab({
  adminUid,
  saprasList,
  fotoSekolahList,
  hasCloudDocs,
  onUpdated,
  onDataUpdated,
  onFeedback,
}: AdminSaprasTabProps) {
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<SaprasItem, 'id'>>(EMPTY_FORM);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const startEdit = (item: SaprasItem) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setForm({
      nama: item.nama,
      kategori: item.kategori,
      jumlah: item.jumlah,
      satuan: item.satuan,
      kondisi: item.kondisi,
      keterangan: item.keterangan,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateSaprasItem(form);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setBusy(true);
    try {
      await saveSaprasItem(
        {
          ...form,
          id: editingId ?? undefined,
          urutan: editingId ? 50 : Math.max(1, saprasList.length + 1),
        },
        adminUid
      );
      await onUpdated();
      onFeedback(
        'success',
        editingId
          ? 'Data sarana/prasarana berhasil diperbarui.'
          : 'Data sarana/prasarana baru berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan data sapras ke cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeSaprasItem(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await onUpdated();
      onFeedback('success', 'Data sarana/prasarana berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus data sapras.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
            <Building2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <span>
              {editingId ? 'Edit Sarana / Prasarana' : 'Tambah Sapras Baru'}
            </span>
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
            Nama Sarana / Prasarana
            <input
              className={inputClass}
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Mis. Ruang Kelas, Perpustakaan, Lapangan Upacara"
              maxLength={120}
              required
            />
          </label>

          <label className={labelClass}>
            Kategori
            <select
              className={inputClass}
              value={form.kategori}
              onChange={(e) =>
                setForm({
                  ...form,
                  kategori: e.target.value as SaprasKategori,
                })
              }
            >
              {SAPRAS_KATEGORI_OPTIONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className={labelClass}>
            Jumlah
            <input
              type="number"
              min={0}
              max={99999}
              className={`${inputClass} tabular-nums`}
              value={form.jumlah}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlah: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>

          <label className={labelClass}>
            Satuan
            <input
              className={inputClass}
              value={form.satuan}
              onChange={(e) => setForm({ ...form, satuan: e.target.value })}
              placeholder="Ruang / Unit / Set"
              maxLength={30}
              required
            />
          </label>

          <label className={labelClass}>
            Kondisi
            <select
              className={inputClass}
              value={form.kondisi}
              onChange={(e) =>
                setForm({
                  ...form,
                  kondisi: e.target.value as SaprasKondisi,
                })
              }
            >
              {SAPRAS_KONDISI_OPTIONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className={labelClass}>
          Keterangan (Opsional)
          <input
            className={inputClass}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Catatan singkat ukuran, tahun pembangunan, atau kelengkapan"
            maxLength={260}
          />
        </label>

        <div className="flex justify-end gap-2 pt-1">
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
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {busy
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Tambah Sapras'}
            </span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Sarana &amp; Prasarana ({saprasList.length})
        </h3>

        {saprasList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-6 text-center text-sm text-[#465A50]">
            Belum ada data sarana &amp; prasarana yang ditambahkan.
          </p>
        ) : (
          <div className="divide-y divide-emerald-950/10 rounded-2xl border border-emerald-950/10 bg-white">
            {saprasList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F1F18]">
                    {item.nama}
                  </p>
                  <p className="mt-0.5 text-xs text-[#465A50]">
                    {item.kategori} ·{' '}
                    <span className="tabular-nums font-semibold text-[#0F1F18]">
                      {item.jumlah} {item.satuan}
                    </span>{' '}
                    ·{' '}
                    <span
                      className={
                        item.kondisi === 'Baik'
                          ? 'font-semibold text-emerald-700'
                          : item.kondisi === 'Rusak Ringan'
                            ? 'font-semibold text-amber-800'
                            : 'font-semibold text-red-700'
                      }
                    >
                      {item.kondisi}
                    </span>
                  </p>
                  {item.keterangan && (
                    <p className="mt-0.5 text-xs text-[#465A50]/90">
                      {item.keterangan}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label={`Edit ${item.nama}`}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={busy}
                      className="inline-flex min-h-[38px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Ya, Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.nama}`}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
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

      {/* Pengelolaan Foto-foto Sekolah (tampil di halaman Profil → Sapras) */}
      <div className="border-t border-emerald-950/10 pt-6">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Camera className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-[#0F1F18]">
              Foto-foto Sekolah (Sarana &amp; Prasarana)
            </h3>
            <p className="text-xs leading-relaxed text-[#465A50]">
              Unggah foto gedung, ruang kelas, perpustakaan, lapangan, atau fasilitas sekolah lainnya agar tampil di bawah tabel pada halaman <strong>Profil → Sapras</strong>.
            </p>
          </div>
        </div>

        <AdminDokumentasiTab
          userId={adminUid}
          dokumentasiList={fotoSekolahList}
          hasCloudDocs={hasCloudDocs}
          onDataUpdated={onDataUpdated}
          onFeedback={onFeedback}
          mode="sapras"
        />
      </div>
    </div>
  );
}

