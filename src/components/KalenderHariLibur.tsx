import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  RotateCcw,
} from 'lucide-react';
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
    cell: 'bg-red-50 border-red-200 text-red-900',
    dot: 'bg-red-600',
    text: 'text-red-700',
  },
  'Cuti Bersama': {
    cell: 'bg-amber-50 border-amber-200 text-amber-950',
    dot: 'bg-amber-500',
    text: 'text-amber-800',
  },
  'Libur Sekolah': {
    cell: 'bg-sky-50 border-sky-200 text-sky-950',
    dot: 'bg-sky-600',
    text: 'text-sky-700',
  },
  'Perubahan/Lainnya': {
    cell: 'bg-indigo-50 border-indigo-200 text-indigo-950',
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
    <div className="rounded-2xl border border-emerald-950/10 bg-white p-4 sm:p-5">
      {/* Header navigasi bulan & pengaturan hari sekolah */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Bulan sebelumnya"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-emerald-950/15 bg-white text-[#2F443A] hover:bg-emerald-50"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Bulan berikutnya"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-emerald-950/15 bg-white text-[#2F443A] hover:bg-emerald-50"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <h3 className="font-display text-lg font-bold text-[#0F1F18] sm:ml-1 sm:text-xl">
            {NAMA_BULAN_ID[monthIndex]} {year}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#F5F7F5] p-0.5 text-xs font-semibold">
            {[2026, 2027].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => onChangeMonth(yr, monthIndex)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 transition-colors ${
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
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-emerald-950/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#2F443A] hover:bg-emerald-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bulan Ini</span>
          </button>

          {onToggleEnamHariKerja && (
            <div className="inline-flex rounded-lg bg-[#F5F7F5] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onToggleEnamHariKerja(true)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 transition-colors ${
                  enamHariKerja
                    ? 'bg-emerald-700 text-white'
                    : 'text-[#465A50] hover:text-[#0F1F18]'
                }`}
              >
                6 Hari (Sen–Sab)
              </button>
              <button
                type="button"
                onClick={() => onToggleEnamHariKerja(false)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 transition-colors ${
                  !enamHariKerja
                    ? 'bg-emerald-700 text-white'
                    : 'text-[#465A50] hover:text-[#0F1F18]'
                }`}
              >
                5 Hari (Sen–Jum)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Ringkasan hitung otomatis bulan terpilih */}
      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-xl bg-emerald-700 px-3 py-2.5 text-white">
          <p className="text-[11px] font-medium text-amber-300">
            Hari Efektif
          </p>
          <p className="font-display tabular-nums mt-0.5 text-lg font-bold sm:text-2xl">
            {stats.hariEfektif}
            <span className="ml-1 text-[11px] font-normal text-emerald-100">
              hr
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] px-3 py-2.5">
          <p className="text-[11px] font-medium text-teal-700">
            Minggu Efektif
          </p>
          <p className="font-display tabular-nums mt-0.5 text-lg font-bold text-[#0F1F18] sm:text-2xl">
            {stats.mingguEfektif}
            <span className="ml-1 text-[11px] font-normal text-[#465A50]">
              mg
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] px-3 py-2.5">
          <p className="text-[11px] font-medium text-amber-800">
            Libur / Cuti
          </p>
          <p className="font-display tabular-nums mt-0.5 text-lg font-bold text-[#0F1F18] sm:text-2xl">
            {stats.hariLiburEfektif}
            <span className="ml-1 text-[11px] font-normal text-[#465A50]">
              hr
            </span>
          </p>
        </div>
      </div>

      {/* Grid Kalender Bulanan */}
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#465A50] sm:gap-1.5 sm:text-xs">
        {NAMA_HARI_SINGKAT_ID.map((hari, idx) => (
          <div
            key={hari}
            className={`py-1.5 ${
              idx === 6
                ? 'text-red-700'
                : idx === 5 && !enamHariKerja
                  ? 'text-[#465A50]/65'
                  : 'text-[#2F443A]'
            }`}
          >
            {hari}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {Array.from({ length: leadingBlanks }).map((_, idx) => (
          <div
            key={`blank-${idx}`}
            aria-hidden="true"
            className="min-h-[46px] rounded-lg bg-[#F5F7F5]/50 sm:min-h-[68px]"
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
              className={`group flex min-h-[46px] flex-col items-start justify-between rounded-lg border p-1 text-left transition-colors sm:min-h-[68px] sm:p-1.5 ${baseClasses} ${
                isToday ? 'ring-2 ring-emerald-700 ring-offset-1' : ''
              } ${editable ? 'cursor-pointer hover:border-emerald-700' : 'cursor-default'}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="tabular-nums text-xs font-bold leading-none sm:text-sm">
                  {day}
                </span>
                {dayHolidays.length > 0 && (
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${
                      JENIS_STYLE[primary!.jenis].dot
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>

              {primary && (
                <p className="mt-0.5 hidden w-full truncate text-[10px] font-semibold leading-tight sm:block">
                  {primary.nama}
                </p>
              )}
              {dayHolidays.length > 1 && (
                <p className="hidden text-[9px] font-medium opacity-75 sm:block">
                  +{dayHolidays.length - 1} lainnya
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Legenda Ringkas */}
      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-emerald-950/10 pt-3 text-[11px] text-[#465A50]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" aria-hidden="true" />
          Libur Nasional
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
          Cuti Bersama
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-600" aria-hidden="true" />
          Libur Sekolah
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" aria-hidden="true" />
          Perubahan/Lainnya
        </span>
        {editable && (
          <span className="ml-auto hidden text-[#465A50] sm:inline">
            Klik tanggal untuk menambah/mengubah libur
          </span>
        )}
      </div>

      {/* Daftar Hari Libur / Cuti Bersama pada Bulan Terpilih */}
      <div className="mt-4 border-t border-emerald-950/10 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#2F443A]">
            Daftar Libur &amp; Cuti Bersama — {NAMA_BULAN_ID[monthIndex]} {year}
          </h4>
          <span className="text-[11px] text-[#465A50]">
            {monthHolidays.length} agenda
          </span>
        </div>

        {monthHolidays.length === 0 ? (
          <p className="mt-2.5 rounded-xl bg-[#F5F7F5] px-4 py-3 text-xs text-[#465A50]">
            Tidak ada hari libur nasional, cuti bersama, atau libur tambahan pada bulan ini (hanya libur rutin hari{' '}
            {enamHariKerja ? 'Minggu' : 'Sabtu & Minggu'}).
          </p>
        ) : (
          <ul className="mt-2.5 divide-y divide-emerald-950/10 rounded-xl border border-emerald-950/10">
            {monthHolidays.map((item) => {
              const style = JENIS_STYLE[item.jenis];
              const isOverridden =
                isGovPresetId(item.id) && Boolean(cloudIds?.has(item.id));
              return (
                <li
                  key={item.id}
                  className={`flex flex-col gap-2 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                    item.aktif ? 'bg-white' : 'bg-[#F5F7F5] opacity-70'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span
                        className={`inline-block h-2 w-2 shrink-0 rounded-full ${style.dot}`}
                        aria-hidden="true"
                      />
                      <span className="tabular-nums text-xs font-bold text-[#0F1F18]">
                        {formatRentang(item.tanggal, item.tanggalSelesai)}
                      </span>
                      <span className={`text-[11px] font-semibold ${style.text}`}>
                        {item.jenis}
                      </span>
                      {!item.aktif && (
                        <span className="text-[11px] font-semibold text-[#465A50] line-through">
                          Nonaktif
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-0.5 break-words text-sm font-semibold text-[#0F1F18] ${
                        !item.aktif ? 'line-through' : ''
                      }`}
                    >
                      {item.nama}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#465A50]">
                      Sumber:{' '}
                      {item.sumber === 'Pemerintah'
                        ? isOverridden
                          ? 'Pemerintah (Disesuaikan Admin)'
                          : 'Kalender Pemerintah (SKB 3 Menteri)'
                        : 'Tambahan Manual Sekolah'}
                      {item.keterangan ? ` · ${item.keterangan}` : ''}
                    </p>
                  </div>

                  {editable && onEditItem && (
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center justify-center gap-1 self-start rounded-lg bg-[#F5F7F5] px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 sm:self-center"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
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
  );
}
