import { useState, type FormEvent } from 'react';
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  removeJadwalPenting,
  saveJadwalPenting,
} from '../services/kaldikStore';
import type {
  JadwalPentingItem,
  JadwalPentingKategori,
} from '../types/sekolah';
import {
  JADWAL_PENTING_KATEGORI_OPTIONS,
  validateJadwalPenting,
} from '../utils/adminValidation';
import { formatTanggalIndonesia } from '../utils/sekolah';

interface AdminJadwalPentingTabProps {
  adminUid: string;
  jadwalList: JadwalPentingItem[];
  onUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

const EMPTY_FORM: Omit<JadwalPentingItem, 'id'> = {
  judul: '',
  tanggal: '2026-12-29',
  waktu: '',
  lokasi: '',
  peserta: '',
  kategori: 'Upacara',
  penanggungJawab: '',
  keterangan: '',
};

export function AdminJadwalPentingTab({
  adminUid,
  jadwalList,
  onUpdated,
  onFeedback,
}: AdminJadwalPentingTabProps) {
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<JadwalPentingItem, 'id'>>(EMPTY_FORM);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const startEdit = (item: JadwalPentingItem) => {
    setEditingId(item.id);
    setConfirmDeleteId(null);
    setForm({
      judul: item.judul,
      tanggal: item.tanggal,
      waktu: item.waktu,
      lokasi: item.lokasi,
      peserta: item.peserta,
      kategori: item.kategori,
      penanggungJawab: item.penanggungJawab,
      keterangan: item.keterangan,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateJadwalPenting(form);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setBusy(true);
    try {
      await saveJadwalPenting(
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
          ? 'Jadwal kegiatan penting berhasil diperbarui.'
          : 'Jadwal kegiatan penting baru berhasil ditambahkan.'
      );
      resetForm();
    } catch {
      onFeedback('error', 'Gagal menyimpan jadwal kegiatan penting ke cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      await removeJadwalPenting(id);
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      await onUpdated();
      onFeedback('success', 'Jadwal kegiatan penting berhasil dihapus.');
    } catch {
      onFeedback('error', 'Gagal menghapus jadwal kegiatan penting.');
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
            <CalendarClock
              className="h-5 w-5 text-emerald-700"
              aria-hidden="true"
            />
            <span>
              {editingId
                ? 'Edit Jadwal Kegiatan Penting'
                : 'Tambah Jadwal Kegiatan Penting'}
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
          <label className={`${labelClass} sm:col-span-2`}>
            Judul Kegiatan
            <input
              className={inputClass}
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              placeholder="Mis. Asesmen Sumatif Akhir Semester Ganjil"
              maxLength={160}
              required
            />
          </label>

          <label className={labelClass}>
            Tanggal
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={form.tanggal}
              onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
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
                  kategori: e.target.value as JadwalPentingKategori,
                })
              }
            >
              {JADWAL_PENTING_KATEGORI_OPTIONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Waktu (Opsional)
            <input
              className={inputClass}
              value={form.waktu}
              onChange={(e) => setForm({ ...form, waktu: e.target.value })}
              placeholder="Mis. 07.30 – 11.00 WIB"
              maxLength={40}
            />
          </label>

          <label className={labelClass}>
            Lokasi (Opsional)
            <input
              className={inputClass}
              value={form.lokasi}
              onChange={(e) => setForm({ ...form, lokasi: e.target.value })}
              placeholder="Mis. Halaman Sekolah / Ruang Kelas"
              maxLength={120}
            />
          </label>

          <label className={labelClass}>
            Peserta (Opsional)
            <input
              className={inputClass}
              value={form.peserta}
              onChange={(e) => setForm({ ...form, peserta: e.target.value })}
              placeholder="Mis. Seluruh Siswa Kelas I–VI"
              maxLength={120}
            />
          </label>

          <label className={labelClass}>
            Penanggung Jawab (Opsional)
            <input
              className={inputClass}
              value={form.penanggungJawab}
              onChange={(e) =>
                setForm({ ...form, penanggungJawab: e.target.value })
              }
              placeholder="Mis. Panitia ASAS / Wali Kelas"
              maxLength={100}
            />
          </label>
        </div>

        <label className={labelClass}>
          Keterangan (Opsional)
          <textarea
            rows={2}
            className={inputClass}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Informasi seragam, perlengkapan, atau catatan penting lain"
            maxLength={320}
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
                  : 'Tambah Jadwal'}
            </span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#0F1F18]">
          Daftar Jadwal Kegiatan Penting ({jadwalList.length})
        </h3>

        {jadwalList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] px-4 py-8 text-center text-sm text-[#465A50]">
            Belum ada jadwal kegiatan penting yang ditambahkan.
          </p>
        ) : (
          <div className="divide-y divide-emerald-950/10 rounded-2xl border border-emerald-950/10 bg-white">
            {jadwalList.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F1F18]">
                    {item.judul}
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs text-[#465A50]">
                    {item.kategori} · {formatTanggalIndonesia(item.tanggal)}
                    {item.waktu ? ` · ${item.waktu}` : ''}
                    {item.lokasi ? ` · ${item.lokasi}` : ''}
                  </p>
                  {item.peserta && (
                    <p className="mt-0.5 text-xs text-[#465A50]/90">
                      Peserta: {item.peserta}
                      {item.penanggungJawab
                        ? ` · PJ: ${item.penanggungJawab}`
                        : ''}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={busy}
                      className="inline-flex min-h-[36px] cursor-pointer items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Ya, Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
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
    </div>
  );
}
