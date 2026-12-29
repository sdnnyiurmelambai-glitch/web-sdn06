import { useState, type FormEvent } from 'react';
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react';
import { removeHariEfektif, saveHariEfektif } from '../services/kaldikStore';
import type { HariEfektifBulanan, SemesterType } from '../types/sekolah';
import {
  SEMESTER_OPTIONS,
  validateHariEfektif,
} from '../utils/adminValidation';

interface AdminHariEfektifTabProps {
  adminUid: string;
  defaultTahunAjaran: string;
  hariEfektifList: HariEfektifBulanan[];
  onUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

export function AdminHariEfektifTab({
  adminUid,
  defaultTahunAjaran,
  hariEfektifList,
  onUpdated,
  onFeedback,
}: AdminHariEfektifTabProps) {
  const emptyForm = (): Omit<HariEfektifBulanan, 'id'> => ({
    semester: 'Ganjil',
    tahunAjaran: defaultTahunAjaran || '2026/2027',
    bulan: '',
    jumlahHariEfektif: 20,
    jumlahHariLibur: 2,
    jumlahMingguEfektif: 4,
    keterangan: '',
    urutan: Math.min(99, hariEfektifList.length + 1),
  });

  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<HariEfektifBulanan, 'id'>>(emptyForm);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm());
  };

  const startEdit = (item: HariEfektifBulanan) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setForm({
      semester: item.semester,
      tahunAjaran: item.tahunAjaran,
      bulan: item.bulan,
      jumlahHariEfektif: item.jumlahHariEfektif,
      jumlahHariLibur: item.jumlahHariLibur,
      jumlahMingguEfektif: item.jumlahMingguEfektif,
      keterangan: item.keterangan,
      urutan: item.urutan,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateHariEfektif(form);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setBusy(true);
    try {
      await saveHariEfektif(
        {
          ...form,
          id: editingId ?? undefined,
        },
        adminUid
      );
      await onUpdated();
      onFeedback(
        'success',
        editingId
          ? 'Rekap hari efektif berhasil diperbarui.'
          : 'Rekap hari efektif bulanan berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan data hari efektif ke cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeHariEfektif(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await onUpdated();
      onFeedback('success', 'Data hari efektif berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus data hari efektif.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
            <CalendarDays
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              {editingId
                ? 'Edit Rekap Hari Efektif'
                : 'Tambah Rekap Hari Efektif'}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <label className={labelClass}>
            Semester
            <select
              className={inputClass}
              value={form.semester}
              onChange={(e) =>
                setForm({
                  ...form,
                  semester: e.target.value as SemesterType,
                })
              }
            >
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Tahun Ajaran
            <input
              className={inputClass}
              value={form.tahunAjaran}
              onChange={(e) =>
                setForm({ ...form, tahunAjaran: e.target.value })
              }
              placeholder="2026/2027"
              maxLength={30}
              required
            />
          </label>

          <label className={labelClass}>
            Nama Bulan
            <input
              className={inputClass}
              value={form.bulan}
              onChange={(e) => setForm({ ...form, bulan: e.target.value })}
              placeholder="Mis. Juli"
              maxLength={30}
              required
            />
          </label>

          <label className={labelClass}>
            Urutan Bulan
            <input
              type="number"
              min={1}
              max={99}
              className={`${inputClass} tabular-nums`}
              value={form.urutan}
              onChange={(e) =>
                setForm({
                  ...form,
                  urutan: Math.max(1, Math.min(99, Number(e.target.value) || 1)),
                })
              }
              required
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className={labelClass}>
            Jumlah Hari Efektif
            <input
              type="number"
              min={0}
              max={31}
              className={`${inputClass} tabular-nums`}
              value={form.jumlahHariEfektif}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlahHariEfektif: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>

          <label className={labelClass}>
            Jumlah Minggu Efektif
            <input
              type="number"
              min={0}
              max={6}
              className={`${inputClass} tabular-nums`}
              value={form.jumlahMingguEfektif}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlahMingguEfektif: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>

          <label className={labelClass}>
            Jumlah Hari Libur
            <input
              type="number"
              min={0}
              max={31}
              className={`${inputClass} tabular-nums`}
              value={form.jumlahHariLibur}
              onChange={(e) =>
                setForm({
                  ...form,
                  jumlahHariLibur: Math.max(0, Number(e.target.value) || 0),
                })
              }
              required
            />
          </label>
        </div>

        <label className={labelClass}>
          Keterangan (Opsional)
          <input
            className={inputClass}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Mis. Termasuk libur HUT RI atau libur akhir semester"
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
                  : 'Tambah Bulan'}
            </span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Rekap Hari Efektif ({hariEfektifList.length} bulan)
        </h3>

        {hariEfektifList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-8 text-center text-sm text-[#465A50]">
            Belum ada rekap hari efektif yang ditambahkan.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead className="bg-[#F5F7F5] text-[#0F1F18]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Semester</th>
                    <th className="px-4 py-3 font-semibold">Bulan</th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Hari Efektif
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Minggu
                    </th>
                    <th className="px-4 py-3 text-center font-semibold">
                      Libur
                    </th>
                    <th className="px-4 py-3 font-semibold">Keterangan</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10">
                  {hariEfektifList.map((item) => (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                        {item.semester} ({item.tahunAjaran})
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#0F1F18]">
                        {item.bulan}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center font-bold text-emerald-800">
                        {item.jumlahHariEfektif}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-[#0F1F18]">
                        {item.jumlahMingguEfektif}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-amber-800">
                        {item.jumlahHariLibur}
                      </td>
                      <td className="px-4 py-3 text-[#465A50]">
                        {item.keterangan || '-'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          {confirmDeleteId === item.id ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              disabled={busy}
                              className="inline-flex min-h-[34px] cursor-pointer items-center rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Ya, Hapus
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
