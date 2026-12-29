import { useState, type FormEvent } from 'react';
import { CalendarRange, Pencil, Plus, Trash2 } from 'lucide-react';
import { removeKaldikAgenda, saveKaldikAgenda } from '../services/kaldikStore';
import type {
  KaldikAgenda,
  KaldikAgendaKategori,
  SemesterType,
} from '../types/sekolah';
import {
  KALDIK_AGENDA_KATEGORI_OPTIONS,
  SEMESTER_OPTIONS,
  validateKaldikAgenda,
} from '../utils/adminValidation';
import { formatTanggalIndonesia } from '../utils/sekolah';

interface AdminKaldikAgendaTabProps {
  adminUid: string;
  defaultTahunAjaran: string;
  agendaList: KaldikAgenda[];
  onUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

export function AdminKaldikAgendaTab({
  adminUid,
  defaultTahunAjaran,
  agendaList,
  onUpdated,
  onFeedback,
}: AdminKaldikAgendaTabProps) {
  const emptyForm = (): Omit<KaldikAgenda, 'id'> => ({
    semester: 'Ganjil',
    tahunAjaran: defaultTahunAjaran || '2026/2027',
    bulan: '',
    tanggalMulai: '2026-07-13',
    tanggalSelesai: '',
    kegiatan: '',
    kategori: 'Akademik',
    keterangan: '',
    urutan: agendaList.length + 1,
  });

  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<KaldikAgenda, 'id'>>(emptyForm);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm());
  };

  const startEdit = (item: KaldikAgenda) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setForm({
      semester: item.semester,
      tahunAjaran: item.tahunAjaran,
      bulan: item.bulan,
      tanggalMulai: item.tanggalMulai,
      tanggalSelesai: item.tanggalSelesai,
      kegiatan: item.kegiatan,
      kategori: item.kategori,
      keterangan: item.keterangan,
      urutan: item.urutan,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateKaldikAgenda(form);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setBusy(true);
    try {
      await saveKaldikAgenda(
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
          ? 'Agenda semester berhasil diperbarui.'
          : 'Agenda semester baru berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan agenda semester ke cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeKaldikAgenda(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await onUpdated();
      onFeedback('success', 'Agenda semester berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus agenda semester.');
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
            <CalendarRange
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              {editingId ? 'Edit Agenda Semester' : 'Tambah Agenda Semester'}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
            Bulan
            <input
              className={inputClass}
              value={form.bulan}
              onChange={(e) => setForm({ ...form, bulan: e.target.value })}
              placeholder="Mis. Juli 2026"
              maxLength={30}
              required
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className={labelClass}>
            Tanggal Mulai
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={form.tanggalMulai}
              onChange={(e) =>
                setForm({ ...form, tanggalMulai: e.target.value })
              }
              required
            />
          </label>

          <label className={labelClass}>
            Tanggal Selesai (Opsional)
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={form.tanggalSelesai}
              onChange={(e) =>
                setForm({ ...form, tanggalSelesai: e.target.value })
              }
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
                  kategori: e.target.value as KaldikAgendaKategori,
                })
              }
            >
              {KALDIK_AGENDA_KATEGORI_OPTIONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={`${labelClass} sm:col-span-2`}>
            Nama Agenda / Kegiatan
            <input
              className={inputClass}
              value={form.kegiatan}
              onChange={(e) => setForm({ ...form, kegiatan: e.target.value })}
              placeholder="Mis. Hari Pertama Masuk Sekolah & MPLS"
              maxLength={160}
              required
            />
          </label>

          <label className={`${labelClass} sm:col-span-2`}>
            Keterangan (Opsional)
            <input
              className={inputClass}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Catatan tambahan terkait pelaksanaan agenda"
              maxLength={300}
            />
          </label>
        </div>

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
                  : 'Tambah Agenda'}
            </span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Agenda Semester ({agendaList.length})
        </h3>

        {agendaList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-8 text-center text-sm text-[#465A50]">
            Belum ada agenda semester yang ditambahkan.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="bg-[#F5F7F5] text-[#0F1F18]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Semester</th>
                    <th className="px-4 py-3 font-semibold">Bulan</th>
                    <th className="px-4 py-3 font-semibold">Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Kegiatan</th>
                    <th className="px-4 py-3 font-semibold">Kategori</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10">
                  {agendaList.map((item) => (
                    <tr key={item.id}>
                      <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                        {item.semester} ({item.tahunAjaran})
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                        {item.bulan}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[#0F1F18]">
                        {formatTanggalIndonesia(item.tanggalMulai)}
                        {item.tanggalSelesai &&
                          item.tanggalSelesai !== item.tanggalMulai &&
                          ` – ${formatTanggalIndonesia(item.tanggalSelesai)}`}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#0F1F18]">
                          {item.kegiatan}
                        </p>
                        {item.keterangan && (
                          <p className="text-xs text-[#465A50]">
                            {item.keterangan}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-emerald-700">
                        {item.kategori}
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
