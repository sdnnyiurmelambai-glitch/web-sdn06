import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, Pencil, RotateCcw } from 'lucide-react';
import {
  expandHolidayDatesForMonth,
  formatIsoDate,
  getMonthHolidays,
  hitungStatistikBulan,
  isGovPresetId,
  NAMA_BULAN_ID,
  NAMA_HARI_SINGKAT_ID,
} from '../data/hariLiburPemerintah';
import type { HariLiburItem, HariLiburJenis } from '../types/sekolah';
import { formatTanggalIndonesia } from '../utils/sekolah';

interface KalenderHariLiburProps {
  items: HariLiburItem[];
  year: number;
  monthIndex: number; // 0-11
  onChangeMonth: (year: number, monthIndex: number) => void;
  enamHariKerja: boolean;
  onToggleEnamHariKerja?: (enamHari: boolean) => void;
  editable?: boolean;
  cloudIds?: Set<string>;
  onSelectDate?: (isoDate: string) => void;
  onEditItem?: (item: HariLiburItem) => void;
}

const JENIS_STYLE: Record<
  HariLiburJenis,
  { cell: string; dot: string; text: string }
> = {
  'Libur Nasional': {
    cell: 'bg-red-50 border-red-200 text-red-800',
    dot: 'bg-red-600',
    text: 'text-red-700',
  },
  'Cuti Bersama': {
    cell: 'bg-amber-50 border-amber-200 text-amber-900',
    dot: 'bg-amber-500',
    text: 'text-amber-800',
  },
  'Libur Sekolah': {
    cell: 'bg-sky-50 border-sky-200 text-sky-900',
    dot: 'bg-sky-600',
    text: 'text-sky-700',
  },
  'Perubahan/Lainnya': {
    cell: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    dot: 'bg-indigo-600',
    text: 'text-indigo-700',
  },
};

const JENIS_RANK: Record<HariLiburJenis, number> = {
  'Libur Nasional': 1,
  'Cuti Bersama': 2,
  'Libur Sekolah': 3,
  'Perubahan/Lainnya': 4,
};

function pickPrimaryHoliday(list: HariLiburItem[]): HariLiburItem {
  return list.reduce((best, curr) =>
    (JENIS_RANK[curr.jenis] ?? 9) < (JENIS_RANK[best.jenis] ?? 9) ? curr : best
  );
}

export function KalenderHariLibur({
  items,
  year,
  monthIndex,
  onChangeMonth,
  enamHariKerja,
  onToggleEnamHariKerja,
  editable = false,
  cloudIds,
  onSelectDate,
  onEditItem,
}: KalenderHariLiburProps) {
  const todayIso = useMemo(() => {
    const now = new Date();
    return formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const holidayMap = useMemo(
    () => expandHolidayDatesForMonth(items, year, monthIndex),
    [items, year, monthIndex]
  );

  const monthHolidays = useMemo(
    () => getMonthHolidays(items, year, monthIndex, editable),
    [items, year, monthIndex, editable]
  );

  const stats = useMemo(
    () => hitungStatistikBulan(year, monthIndex, holidayMap, enamHariKerja),
    [year, monthIndex, holidayMap, enamHariKerja]
  );

  // Indeks kolom awal bulan (Senin = 0 ... Minggu = 6)
  const { leadingBlanks, daysInMonth } = useMemo(() => {
    const firstDow = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
    const blanks = (firstDow + 6) % 7;
    const total = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    return { leadingBlanks: blanks, daysInMonth: total };
  }, [year, monthIndex]);

  const goPrev = () => {
    if (monthIndex === 0) onChangeMonth(year - 1, 11);
    else onChangeMonth(year, monthIndex - 1);
  };

  const goNext = () => {
    if (monthIndex === 11) onChangeMonth(year + 1, 0);
    else onChangeMonth(year, monthIndex + 1);
  };

  const goToday = () => {
    const now = new Date();
    onChangeMonth(now.getFullYear(), now.getMonth());
  };

  const formatRentang = (mulai: string, selesai: string) => {
    if (!selesai || selesai === mulai) return formatTanggalIndonesia(mulai);
    return `${formatTanggalIndonesia(mulai)} – ${formatTanggalIndonesia(selesai)}`;
  };

  return (
    <div className="rounded-2xl border border-emerald-950/10 bg-white p-3 sm:p-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-5">
        {/* Kolom Kiri: Kalender Mini Ringkas */}
        <div className="mx-auto w-full max-w-[360px] lg:mx-0 lg:max-w-none">
          {/* Bar Navigasi Bulan & Tahun */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Bulan sebelumnya"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-emerald-950/15 bg-white text-[#2F443A] hover:bg-emerald-50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Bulan berikutnya"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-emerald-950/15 bg-white text-[#2F443A] hover:bg-emerald-50"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <h3 className="font-display ml-1 truncate text-sm font-bold text-[#0F1F18] sm:text-base">
                {NAMA_BULAN_ID[monthIndex]} {year}
              </h3>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <div className="inline-flex rounded-md bg-[#F5F7F5] p-0.5 text-[11px] font-semibold">
                {[2026, 2027].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => onChangeMonth(yr, monthIndex)}
                    className={`cursor-pointer rounded px-1.5 py-1 transition-colors ${
                      year === yr
                        ? 'bg-white text-emerald-800 shadow-xs'
                        : 'text-[#465A50] hover:text-[#0F1F18]'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={goToday}
                title="Kembali ke bulan ini"
                aria-label="Kembali ke bulan ini"
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-emerald-950/15 bg-white text-[#2F443A] hover:bg-emerald-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Ringkasan Mini 3 Kolom + Pilihan 5/6 Hari */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <div className="rounded-lg bg-emerald-700 px-2 py-1.5 text-center text-white">
              <p className="text-[10px] font-medium leading-tight text-amber-300">
                Efektif
              </p>
              <p className="font-display tabular-nums text-sm font-bold leading-tight sm:text-base">
                {stats.hariEfektif}
                <span className="ml-0.5 text-[10px] font-normal text-emerald-100">
                  hr
                </span>
              </p>
            </div>
            <div className="rounded-lg border border-emerald-950/10 bg-[#F5F7F5] px-2 py-1.5 text-center">
              <p className="text-[10px] font-medium leading-tight text-teal-700">
                Minggu
              </p>
              <p className="font-display tabular-nums text-sm font-bold leading-tight text-[#0F1F18] sm:text-base">
                {stats.mingguEfektif}
                <span className="ml-0.5 text-[10px] font-normal text-[#465A50]">
                  mg
                </span>
              </p>
            </div>
            <div className="rounded-lg border border-emerald-950/10 bg-[#F5F7F5] px-2 py-1.5 text-center">
              <p className="text-[10px] font-medium leading-tight text-amber-800">
                Libur
              </p>
              <p className="font-display tabular-nums text-sm font-bold leading-tight text-[#0F1F18] sm:text-base">
                {stats.hariLiburEfektif}
                <span className="ml-0.5 text-[10px] font-normal text-[#465A50]">
                  hr
                </span>
              </p>
            </div>
          </div>

          {onToggleEnamHariKerja && (
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#465A50]">Pola sekolah:</span>
              <div className="inline-flex rounded-md bg-[#F5F7F5] p-0.5 font-semibold">
                <button
                  type="button"
                  onClick={() => onToggleEnamHariKerja(true)}
                  className={`cursor-pointer rounded px-2 py-0.5 transition-colors ${
                    enamHariKerja
                      ? 'bg-emerald-700 text-white'
                      : 'text-[#465A50] hover:text-[#0F1F18]'
                  }`}
                >
                  6 Hari
                </button>
                <button
                  type="button"
                  onClick={() => onToggleEnamHariKerja(false)}
                  className={`cursor-pointer rounded px-2 py-0.5 transition-colors ${
                    !enamHariKerja
                      ? 'bg-emerald-700 text-white'
                      : 'text-[#465A50] hover:text-[#0F1F18]'
                  }`}
                >
                  5 Hari
                </button>
              </div>
            </div>
          )}

          {/* Header Hari */}
          <div className="mt-2.5 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#465A50]">
            {NAMA_HARI_SINGKAT_ID.map((hari, idx) => (
              <div
                key={hari}
                className={`py-1 ${
                  idx === 6
                    ? 'text-red-700'
                    : idx === 5 && !enamHariKerja
                      ? 'text-[#465A50]/60'
                      : 'text-[#2F443A]'
                }`}
              >
                {hari}
              </div>
            ))}
          </div>

          {/* Grid Tanggal Ringkas */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leadingBlanks }).map((_, idx) => (
              <div
                key={`blank-${idx}`}
                aria-hidden="true"
                className="h-9 rounded-md bg-[#F5F7F5]/40"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const iso = formatIsoDate(year, monthIndex, day);
              const dow = (leadingBlanks + idx) % 7; // 0=Sen .. 5=Sab, 6=Min
              const isSunday = dow === 6;
              const isOffSaturday = !enamHariKerja && dow === 5;
              const dayHolidays = holidayMap.get(iso) ?? [];
              const primary = dayHolidays.length
                ? pickPrimaryHoliday(dayHolidays)
                : null;
              const style = primary ? JENIS_STYLE[primary.jenis] : null;
              const isToday = iso === todayIso;
              const titleText = dayHolidays.map((h) => h.nama).join(' • ');

              const baseClasses = style
                ? `${style.cell}`
                : isSunday
                  ? 'border-emerald-950/10 bg-[#FCF7F7] text-red-700'
                  : isOffSaturday
                    ? 'border-emerald-950/10 bg-[#F5F7F5] text-[#465A50]'
                    : 'border-emerald-950/10 bg-white text-[#0F1F18]';

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    if (editable && onSelectDate) {
                      if (dayHolidays.length === 1 && onEditItem) {
                        onEditItem(dayHolidays[0]);
                      } else {
                        onSelectDate(iso);
                      }
                    }
                  }}
                  title={titleText || (editable ? `Tambah libur ${iso}` : iso)}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-md border text-center transition-colors ${baseClasses} ${
                    isToday ? 'ring-2 ring-emerald-700 ring-offset-1' : ''
                  } ${
                    editable
                      ? 'cursor-pointer hover:border-emerald-700'
                      : 'cursor-default'
                  }`}
                >
                  <span className="tabular-nums text-xs font-bold leading-none">
                    {day}
                  </span>
                  {primary && (
                    <span
                      className={`mt-1 h-1 w-3 rounded-full ${
                        JENIS_STYLE[primary.jenis].dot
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legenda Mikro */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[10px] text-[#465A50] lg:justify-start">
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-red-600"
                aria-hidden="true"
              />
              Nasional
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-amber-500"
                aria-hidden="true"
              />
              Cuti Bersama
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-sky-600"
                aria-hidden="true"
              />
              Libur Sekolah
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full bg-indigo-600"
                aria-hidden="true"
              />
              Lainnya
            </span>
          </div>
        </div>

        {/* Kolom Kanan: Daftar Libur & Cuti Bersama Bulan Terpilih */}
        <div className="min-w-0 border-t border-emerald-950/10 pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2F443A]">
              Libur &amp; Cuti — {NAMA_BULAN_ID[monthIndex]} {year}
            </h4>
            <span className="text-[11px] text-[#465A50]">
              {monthHolidays.length} agenda
              {editable ? ' · klik tanggal untuk ubah' : ''}
            </span>
          </div>

          {monthHolidays.length === 0 ? (
            <p className="mt-2.5 rounded-xl bg-[#F5F7F5] px-3.5 py-3 text-xs leading-relaxed text-[#465A50]">
              Tidak ada hari libur nasional, cuti bersama, atau libur tambahan pada bulan ini (hanya libur rutin hari{' '}
              {enamHariKerja ? 'Minggu' : 'Sabtu & Minggu'}).
            </p>
          ) : (
            <ul className="mt-2.5 divide-y divide-emerald-950/10 rounded-xl border border-emerald-950/10 lg:max-h-[310px] lg:overflow-y-auto">
              {monthHolidays.map((item) => {
                const style = JENIS_STYLE[item.jenis];
                const isOverridden =
                  isGovPresetId(item.id) && Boolean(cloudIds?.has(item.id));
                return (
                  <li
                    key={item.id}
                    className={`flex items-start justify-between gap-2.5 px-3 py-2.5 sm:items-center ${
                      item.aktif ? 'bg-white' : 'bg-[#F5F7F5] opacity-70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span
                          className={`inline-block h-2 w-2 shrink-0 rounded-full ${style.dot}`}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums text-[11px] font-bold text-[#0F1F18]">
                          {formatRentang(item.tanggal, item.tanggalSelesai)}
                        </span>
                        <span className={`text-[11px] font-semibold ${style.text}`}>
                          {item.jenis}
                        </span>
                        {!item.aktif && (
                          <span className="text-[10px] font-semibold text-[#465A50] line-through">
                            Nonaktif
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-0.5 break-words text-xs font-semibold text-[#0F1F18] sm:text-sm ${
                          !item.aktif ? 'line-through' : ''
                        }`}
                      >
                        {item.nama}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#465A50]">
                        {item.sumber === 'Pemerintah'
                          ? isOverridden
                            ? 'Revisi Admin'
                            : 'SKB 3 Menteri'
                          : 'Manual Sekolah'}
                        {item.keterangan ? ` · ${item.keterangan}` : ''}
                      </p>
                    </div>

                    {editable && onEditItem && (
                      <button
                        type="button"
                        onClick={() => onEditItem(item)}
                        className="inline-flex min-h-[30px] shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#F5F7F5] px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
