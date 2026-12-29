import { useEffect, useState, type FormEvent } from 'react';
import { ExternalLink, FileCheck2, FileText } from 'lucide-react';
import { saveIzinOperasional } from '../services/profilDetailStore';
import type { IzinOperasional } from '../types/sekolah';
import { validateIzinOperasional } from '../utils/adminValidation';

interface AdminIzinOperasionalTabProps {
  adminUid: string;
  izinOperasional: IzinOperasional;
  onUpdated: () => Promise<void>;
  onFeedback: (type: 'success' | 'error', text: string) => void;
}

export function AdminIzinOperasionalTab({
  adminUid,
  izinOperasional,
  onUpdated,
  onFeedback,
}: AdminIzinOperasionalTabProps) {
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<IzinOperasional>(izinOperasional);

  useEffect(() => {
    setForm(izinOperasional);
  }, [izinOperasional]);

  const inputClass =
    'mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2.5 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20';
  const labelClass = 'block text-sm font-semibold text-[#0F1F18]';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateIzinOperasional(form);
    if (error) {
      onFeedback('error', error);
      return;
    }

    setBusy(true);
    try {
      await saveIzinOperasional(form, adminUid);
      await onUpdated();
      onFeedback('success', 'Data Izin Operasional berhasil disimpan.');
    } catch {
      onFeedback(
        'error',
        'Gagal menyimpan data Izin Operasional. Periksa kembali isian Anda.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:p-5">
        <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0F1F18]">
          <FileCheck2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>Data Izin Operasional Sekolah</span>
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#465A50]">
          Informasi ini ditampilkan pada menu <strong>Profil → Izin Operasional</strong>.
          NPSN dan Akreditasi otomatis diambil dari tab <strong>Identitas &amp; Profil</strong>.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={`${labelClass} sm:col-span-2`}>
            Nomor SK Izin Operasional
            <input
              className={`${inputClass} tabular-nums`}
              value={form.nomorSk}
              onChange={(e) => setForm({ ...form, nomorSk: e.target.value })}
              placeholder="Mis. 421.2/123/DISDIK/2020"
              maxLength={120}
            />
          </label>

          <label className={labelClass}>
            Tanggal SK
            <input
              type="date"
              className={`${inputClass} tabular-nums`}
              value={form.tanggalSk}
              onChange={(e) => setForm({ ...form, tanggalSk: e.target.value })}
              maxLength={20}
            />
          </label>

          <label className={labelClass}>
            Status / Masa Berlaku
            <input
              className={inputClass}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              placeholder="Mis. Aktif / Berlaku Tetap"
              maxLength={80}
            />
          </label>

          <label className={`${labelClass} sm:col-span-2`}>
            Instansi Penerbit
            <input
              className={inputClass}
              value={form.penerbit}
              onChange={(e) => setForm({ ...form, penerbit: e.target.value })}
              placeholder="Mis. Dinas Pendidikan Kabupaten Belitung Timur"
              maxLength={160}
            />
          </label>

          <label className={`${labelClass} sm:col-span-2`}>
            Keterangan Tambahan (Opsional)
            <textarea
              rows={3}
              className={inputClass}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Tuliskan catatan resmi, sejarah pendirian singkat, atau informasi tambahan terkait izin operasional."
              maxLength={600}
            />
          </label>

          <div className="sm:col-span-2">
            <label className={labelClass}>
              Link Google Drive / PDF Dokumen SK (Opsional)
              <input
                type="url"
                inputMode="url"
                maxLength={500}
                className={inputClass}
                value={form.dokumenUrl ?? ''}
                onChange={(e) =>
                  setForm({ ...form, dokumenUrl: e.target.value })
                }
                placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
              />
            </label>
            <p className="mt-1.5 text-xs text-[#465A50]">
              Opsional. Diawali <code>https://</code> dan pastikan akses file diatur ke &ldquo;Siapa saja yang memiliki link&rdquo;.
            </p>
            {form.dokumenUrl && form.dokumenUrl.startsWith('https://') && (
              <a
                href={form.dokumenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pratinjau Dokumen SK</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
        >
          {busy ? 'Menyimpan...' : 'Simpan Izin Operasional'}
        </button>
      </div>
    </form>
  );
}
