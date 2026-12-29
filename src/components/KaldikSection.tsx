import { useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarRange,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { KalenderHariLibur } from './KalenderHariLibur';
import {
  HARI_LIBUR_PEMERINTAH,
  mergeHariLibur,
} from '../data/hariLiburPemerintah';
import type {
  HariEfektifBulanan,
  HariLiburItem,
  JadwalPentingItem,
  JadwalPentingKategori,
  KaldikAgenda,
  KaldikTab,
  SemesterType,
} from '../types/sekolah';
import { JADWAL_PENTING_KATEGORI_OPTIONS } from '../utils/adminValidation';
import { formatTanggalIndonesia } from '../utils/sekolah';

interface KaldikSectionProps {
  activeTab: KaldikTab;
  onSelectTab: (tab: KaldikTab) => void;
  agendaList: KaldikAgenda[];
  hariEfektifList: HariEfektifBulanan[];
  hariLiburOverrides: HariLiburItem[];
  jadwalPentingList: JadwalPentingItem[];
}

const KALDIK_TABS: { id: KaldikTab; label: string }[] = [
  { id: 'agenda', label: 'Agenda Semester' },
  { id: 'hari-efektif', label: 'Hari Efektif' },
  { id: 'kegiatan-penting', label: 'Jadwal Kegiatan Penting' },
];

export function KaldikSection({
  activeTab,
  onSelectTab,
  agendaList,
  hariEfektifList,
  hariLiburOverrides,
  jadwalPentingList,
}: KaldikSectionProps) {
  const now = useMemo(() => new Date(), []);
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [enamHariKerja, setEnamHariKerja] = useState(true);

  const mergedHolidays = useMemo(
    () => mergeHariLibur(HARI_LIBUR_PEMERINTAH, hariLiburOverrides),
    [hariLiburOverrides]
  );

  const [semesterAgenda, setSemesterAgenda] = useState<'Semua' | SemesterType>(
    'Semua'
  );
  const [semesterEfektif, setSemesterEfektif] = useState<
    'Semua' | SemesterType
  >('Semua');
  const [kategoriJadwal, setKategoriJadwal] = useState<
    'Semua' | JadwalPentingKategori
  >('Semua');

  const filteredAgenda = useMemo(() => {
    if (semesterAgenda === 'Semua') return agendaList;
    return agendaList.filter((item) => item.semester === semesterAgenda);
  }, [agendaList, semesterAgenda]);

  const filteredHariEfektif = useMemo(() => {
    if (semesterEfektif === 'Semua') return hariEfektifList;
    return hariEfektifList.filter((item) => item.semester === semesterEfektif);
  }, [hariEfektifList, semesterEfektif]);

  const totalHariEfektif = useMemo(
    () =>
      filteredHariEfektif.reduce(
        (sum, item) => sum + item.jumlahHariEfektif,
        0
      ),
    [filteredHariEfektif]
  );

  const totalMingguEfektif = useMemo(
    () =>
      filteredHariEfektif.reduce(
        (sum, item) => sum + item.jumlahMingguEfektif,
        0
      ),
    [filteredHariEfektif]
  );

  const totalHariLibur = useMemo(
    () =>
      filteredHariEfektif.reduce((sum, item) => sum + item.jumlahHariLibur, 0),
    [filteredHariEfektif]
  );

  const filteredJadwal = useMemo(() => {
    if (kategoriJadwal === 'Semua') return jadwalPentingList;
    return jadwalPentingList.filter((item) => item.kategori === kategoriJadwal);
  }, [jadwalPentingList, kategoriJadwal]);

  const formatRentangTanggal = (mulai: string, selesai: string) => {
    if (!selesai || selesai === mulai) return formatTanggalIndonesia(mulai);
    return `${formatTanggalIndonesia(mulai)} – ${formatTanggalIndonesia(selesai)}`;
  };

  return (
    <section id="kaldik" className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Bagian */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
              Kaldik &amp; Jadwal
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl">
              {KALDIK_TABS.find((t) => t.id === activeTab)?.label ??
                'Kaldik & Jadwal'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Sub-menu kalender pendidikan dan jadwal"
            className="flex w-full gap-1 overflow-x-auto rounded-xl bg-[#F5F7F5] p-1 sm:w-auto sm:flex-wrap"
          >
            {KALDIK_TABS.map((tab) => {
              const aktif = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => onSelectTab(tab.id)}
                  className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    aktif
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-[#465A50] hover:text-[#0F1F18]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Agenda Semester */}
        {activeTab === 'agenda' && (
          <div className="mt-6 border-t border-emerald-950/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#465A50]">
                Rincian agenda akademik, penilaian, libur, dan pembagian rapor per semester.
              </p>
              <div className="flex flex-wrap gap-1 rounded-lg bg-[#F5F7F5] p-1">
                {(['Semua', 'Ganjil', 'Genap'] as const).map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setSemesterAgenda(sem)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      semesterAgenda === sem
                        ? 'bg-emerald-700 text-white'
                        : 'text-[#465A50] hover:text-[#0F1F18]'
                    }`}
                  >
                    {sem === 'Semua' ? 'Semua' : `Semester ${sem}`}
                  </button>
                ))}
              </div>
            </div>

            {filteredAgenda.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] p-10 text-center">
                <CalendarRange
                  className="mx-auto h-10 w-10 text-emerald-700/70"
                  aria-hidden="true"
                />
                <p className="mt-3 text-base font-semibold text-[#0F1F18]">
                  Belum ada agenda semester yang ditambahkan.
                </p>
                <p className="mt-1 text-sm text-[#465A50]">
                  Admin dapat menambahkan jadwal agenda melalui Portal Admin → Agenda Semester.
                </p>
              </div>
            ) : (
              <>
                {/* Tampilan kartu mobile Agenda Semester */}
                <div className="mt-5 space-y-2.5 md:hidden">
                  {filteredAgenda.map((item, idx) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-emerald-950/10 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[11px] font-semibold text-[#465A50]">
                          #{idx + 1} · {item.bulan} · {item.semester} ({item.tahunAjaran})
                        </p>
                        <span
                          className={`shrink-0 text-[11px] font-semibold ${
                            item.kategori === 'Libur'
                              ? 'text-red-700'
                              : item.kategori === 'Ujian'
                                ? 'text-amber-800'
                                : item.kategori === 'Pembagian Rapor'
                                  ? 'text-sky-700'
                                  : 'text-emerald-700'
                          }`}
                        >
                          {item.kategori}
                        </span>
                      </div>
                      <h3 className="mt-1 break-words text-sm font-bold text-[#0F1F18]">
                        {item.kegiatan}
                      </h3>
                      <p className="tabular-nums mt-1 text-xs font-medium text-emerald-800">
                        {formatRentangTanggal(
                          item.tanggalMulai,
                          item.tanggalSelesai
                        )}
                      </p>
                      {item.keterangan && (
                        <p className="mt-1.5 break-words border-t border-emerald-950/10 pt-2 text-xs text-[#465A50]">
                          {item.keterangan}
                        </p>
                      )}
                    </article>
                  ))}
                </div>

                {/* Tampilan tabel desktop */}
                <div className="mt-5 hidden overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                      <thead className="bg-emerald-800 text-white">
                        <tr>
                          <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                            No
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Semester
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Bulan
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Tanggal
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Kegiatan
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Kategori
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Keterangan
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-950/10">
                        {filteredAgenda.map((item, idx) => (
                          <tr
                            key={item.id}
                            className={
                              idx % 2 === 1 ? 'bg-[#F5F7F5]/60' : 'bg-white'
                            }
                          >
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-[#465A50]">
                              {idx + 1}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F1F18]">
                              {item.semester}{' '}
                              <span className="text-xs text-[#465A50]">
                                ({item.tahunAjaran})
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                              {item.bulan}
                            </td>
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[#0F1F18]">
                              {formatRentangTanggal(
                                item.tanggalMulai,
                                item.tanggalSelesai
                              )}
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#0F1F18]">
                              {item.kegiatan}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span
                                className={`text-xs font-semibold ${
                                  item.kategori === 'Libur'
                                    ? 'text-red-700'
                                    : item.kategori === 'Ujian'
                                      ? 'text-amber-800'
                                      : item.kategori === 'Pembagian Rapor'
                                        ? 'text-sky-700'
                                        : 'text-emerald-700'
                                }`}
                              >
                                {item.kategori}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[#465A50]">
                              {item.keterangan || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Hari Efektif */}
        {activeTab === 'hari-efektif' && (
          <div className="mt-6 space-y-8 border-t border-emerald-950/10 pt-6">
            {/* Kalender Hari Libur & Cuti Bersama (SKB 3 Menteri + penyesuaian sekolah) */}
            <div>
              <p className="mb-3 text-sm text-[#465A50]">
                Kalender hari efektif bulanan lengkap dengan hari libur nasional, cuti bersama pemerintah, dan penyesuaian libur sekolah.
              </p>
              <KalenderHariLibur
                items={mergedHolidays}
                year={calYear}
                monthIndex={calMonth}
                onChangeMonth={(yr, mo) => {
                  setCalYear(yr);
                  setCalMonth(mo);
                }}
                enamHariKerja={enamHariKerja}
                onToggleEnamHariKerja={setEnamHariKerja}
              />
            </div>

            <div className="border-t border-emerald-950/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F1F18]">
                    Rekapitulasi Hari Efektif per Bulan
                  </h3>
                  <p className="text-sm text-[#465A50]">
                    Ringkasan hari belajar efektif, minggu efektif, dan hari libur sekolah tiap semester.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 rounded-lg bg-[#F5F7F5] p-1">
                  {(['Semua', 'Ganjil', 'Genap'] as const).map((sem) => (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setSemesterEfektif(sem)}
                      className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        semesterEfektif === sem
                          ? 'bg-emerald-700 text-white'
                          : 'text-[#465A50] hover:text-[#0F1F18]'
                      }`}
                    >
                      {sem === 'Semua' ? 'Semua' : `Semester ${sem}`}
                    </button>
                  ))}
                </div>
              </div>

            {filteredHariEfektif.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] p-10 text-center">
                <CalendarDays
                  className="mx-auto h-10 w-10 text-emerald-700/70"
                  aria-hidden="true"
                />
                <p className="mt-3 text-base font-semibold text-[#0F1F18]">
                  Belum ada rekap hari efektif yang dimasukkan.
                </p>
                <p className="mt-1 text-sm text-[#465A50]">
                  Admin dapat menambahkan rekap bulanan melalui Portal Admin → Hari Efektif.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="grid max-w-2xl grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-xl bg-emerald-700 px-3 py-2.5 text-white sm:px-4 sm:py-3">
                    <p className="text-[11px] font-medium text-amber-300 sm:text-xs">
                      Hari Efektif
                    </p>
                    <p className="font-display tabular-nums mt-0.5 text-xl font-bold sm:text-2xl">
                      {totalHariEfektif}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] px-3 py-2.5 sm:px-4 sm:py-3">
                    <p className="text-[11px] font-medium text-teal-700 sm:text-xs">
                      Minggu Efektif
                    </p>
                    <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-[#0F1F18] sm:text-2xl">
                      {totalMingguEfektif}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] px-3 py-2.5 sm:px-4 sm:py-3">
                    <p className="text-[11px] font-medium text-amber-800 sm:text-xs">
                      Hari Libur
                    </p>
                    <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-[#0F1F18] sm:text-2xl">
                      {totalHariLibur}
                    </p>
                  </div>
                </div>

                {/* Tampilan kartu mobile Hari Efektif */}
                <div className="space-y-2.5 md:hidden">
                  {filteredHariEfektif.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-emerald-950/10 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#0F1F18]">
                          {item.bulan}
                        </h3>
                        <span className="shrink-0 text-[11px] font-medium text-[#465A50]">
                          {item.semester} ({item.tahunAjaran})
                        </span>
                      </div>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-emerald-950/10 pt-2.5 text-center">
                        <div>
                          <p className="text-[11px] text-[#465A50]">Efektif</p>
                          <p className="tabular-nums text-sm font-bold text-emerald-800">
                            {item.jumlahHariEfektif} hr
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#465A50]">Minggu</p>
                          <p className="tabular-nums text-sm font-bold text-[#0F1F18]">
                            {item.jumlahMingguEfektif} mg
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#465A50]">Libur</p>
                          <p className="tabular-nums text-sm font-bold text-amber-800">
                            {item.jumlahHariLibur} hr
                          </p>
                        </div>
                      </div>
                      {item.keterangan && (
                        <p className="mt-2 break-words border-t border-emerald-950/10 pt-2 text-xs text-[#465A50]">
                          {item.keterangan}
                        </p>
                      )}
                    </article>
                  ))}
                </div>

                {/* Tampilan tabel desktop */}
                <div className="hidden overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs md:block">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                      <thead className="bg-emerald-800 text-white">
                        <tr>
                          <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                            No
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Bulan
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Semester
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                            Hari Efektif
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                            Minggu Efektif
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                            Hari Libur
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Keterangan
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-950/10">
                        {filteredHariEfektif.map((item, idx) => (
                          <tr
                            key={item.id}
                            className={
                              idx % 2 === 1 ? 'bg-[#F5F7F5]/60' : 'bg-white'
                            }
                          >
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-[#465A50]">
                              {idx + 1}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#0F1F18]">
                              {item.bulan}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                              {item.semester} ({item.tahunAjaran})
                            </td>
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center font-bold text-emerald-800">
                              {item.jumlahHariEfektif}
                            </td>
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center font-semibold text-[#0F1F18]">
                              {item.jumlahMingguEfektif}
                            </td>
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-amber-800">
                              {item.jumlahHariLibur}
                            </td>
                            <td className="px-4 py-3 text-[#465A50]">
                              {item.keterangan || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-[#F5F7F5] font-bold text-[#0F1F18]">
                        <tr>
                          <td colSpan={3} className="px-4 py-3 text-right">
                            Total Keseluruhan
                          </td>
                          <td className="tabular-nums px-4 py-3 text-center text-emerald-800">
                            {totalHariEfektif}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-center">
                            {totalMingguEfektif}
                          </td>
                          <td className="tabular-nums px-4 py-3 text-center text-amber-800">
                            {totalHariLibur}
                          </td>
                          <td className="px-4 py-3" />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        )}

        {/* Tab 3: Jadwal Kegiatan Penting */}
        {activeTab === 'kegiatan-penting' && (
          <div className="mt-6 border-t border-emerald-950/10 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#465A50]">
                Agenda kegiatan penting seperti upacara, asesmen, rapat orang tua, lomba, dan perayaan sekolah.
              </p>
              <div className="flex flex-wrap gap-1 rounded-lg bg-[#F5F7F5] p-1">
                {(['Semua', ...JADWAL_PENTING_KATEGORI_OPTIONS] as const).map(
                  (kat) => (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategoriJadwal(kat)}
                      className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        kategoriJadwal === kat
                          ? 'bg-emerald-700 text-white'
                          : 'text-[#465A50] hover:text-[#0F1F18]'
                      }`}
                    >
                      {kat}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredJadwal.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] p-10 text-center">
                <CalendarDays
                  className="mx-auto h-10 w-10 text-emerald-700/70"
                  aria-hidden="true"
                />
                <p className="mt-3 text-base font-semibold text-[#0F1F18]">
                  Belum ada jadwal kegiatan penting yang dipublikasikan.
                </p>
                <p className="mt-1 text-sm text-[#465A50]">
                  Admin dapat menambahkan jadwal kegiatan melalui Portal Admin → Kegiatan Penting.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredJadwal.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-950/10 bg-white p-5 transition-colors hover:border-emerald-700/30"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-emerald-700">
                          {item.kategori}
                        </span>
                        <time className="tabular-nums text-xs font-medium text-[#465A50]">
                          {formatTanggalIndonesia(item.tanggal)}
                        </time>
                      </div>

                      <h3 className="font-display mt-2 text-lg font-bold text-[#0F1F18]">
                        {item.judul}
                      </h3>

                      {item.keterangan && (
                        <p className="mt-1.5 text-sm leading-relaxed text-[#465A50]">
                          {item.keterangan}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-emerald-950/10 pt-3 text-xs text-[#2F443A]">
                      {item.waktu && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock
                            className="h-3.5 w-3.5 text-emerald-700"
                            aria-hidden="true"
                          />
                          {item.waktu}
                        </span>
                      )}
                      {item.lokasi && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin
                            className="h-3.5 w-3.5 text-emerald-700"
                            aria-hidden="true"
                          />
                          {item.lokasi}
                        </span>
                      )}
                      {item.peserta && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users
                            className="h-3.5 w-3.5 text-emerald-700"
                            aria-hidden="true"
                          />
                          {item.peserta}
                        </span>
                      )}
                    </div>
                    {item.penanggungJawab && (
                      <p className="mt-2 text-xs text-[#465A50]">
                        Penanggung Jawab:{' '}
                        <span className="font-semibold text-[#0F1F18]">
                          {item.penanggungJawab}
                        </span>
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
