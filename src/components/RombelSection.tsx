import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import type { Siswa } from '../types/sekolah';
import { formatTanggalIndonesia } from '../utils/sekolah';
import {
  filterAndSortSiswa,
  formatJenisKelaminLabel,
  getAvailableRombels,
  KELAS_OPTIONS,
} from '../utils/siswaUtils';

interface RombelSectionProps {
  daftarSiswa: Siswa[];
  isLoading?: boolean;
}

export function RombelSection({
  daftarSiswa,
  isLoading = false,
}: RombelSectionProps) {
  const [kelasFilter, setKelasFilter] = useState<number | 'Semua'>('Semua');
  const [rombelFilter, setRombelFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const availableRombels = useMemo(
    () => getAvailableRombels(daftarSiswa, kelasFilter),
    [daftarSiswa, kelasFilter]
  );

  const filteredSiswa = useMemo(
    () => filterAndSortSiswa(daftarSiswa, kelasFilter, rombelFilter, searchQuery),
    [daftarSiswa, kelasFilter, rombelFilter, searchQuery]
  );

  const totalLaki = useMemo(
    () => filteredSiswa.filter((s) => s.jenisKelamin === 'L').length,
    [filteredSiswa]
  );
  const totalPerempuan = filteredSiswa.length - totalLaki;
  const totalRombel = useMemo(
    () => new Set(filteredSiswa.map((s) => `${s.kelas}-${s.rombel}`)).size,
    [filteredSiswa]
  );

  const handleKelasChange = (value: string) => {
    const nextKelas = value === 'Semua' ? 'Semua' : Number(value);
    setKelasFilter(nextKelas);
    setRombelFilter('Semua');
  };

  return (
    <section id="rombel" className="bg-white py-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-cyan-700 sm:text-sm">
            Data Peserta Didik
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:mt-2 sm:text-3xl lg:text-4xl">
            Rombel &amp; Daftar Siswa
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#465A50] sm:mt-3 sm:text-base">
            Pilih Kelas dan Rombel untuk melihat daftar siswa terdaftar di SDN 06 Nyiur Melambai.
          </p>
        </div>

        {/* Ringkasan Statistik */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-4">
            <p className="text-xs font-semibold text-[#465A50]">Total Siswa</p>
            <p className="font-display tabular-nums mt-1 text-2xl font-bold text-[#0F1F18]">
              {filteredSiswa.length}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-950/10 bg-emerald-50/70 p-4">
            <p className="text-xs font-semibold text-emerald-800">Laki-laki (L)</p>
            <p className="font-display tabular-nums mt-1 text-2xl font-bold text-emerald-900">
              {totalLaki}
            </p>
          </div>
          <div className="rounded-xl border border-amber-950/10 bg-amber-50/70 p-4">
            <p className="text-xs font-semibold text-amber-900">Perempuan (P)</p>
            <p className="font-display tabular-nums mt-1 text-2xl font-bold text-amber-950">
              {totalPerempuan}
            </p>
          </div>
          <div className="rounded-xl border border-cyan-900/10 bg-cyan-50/70 p-4">
            <p className="text-xs font-semibold text-cyan-900">Rombel Aktif</p>
            <p className="font-display tabular-nums mt-1 text-2xl font-bold text-cyan-950">
              {totalRombel}
            </p>
          </div>
        </div>

        {/* Filter Kelas, Rombel, & Pencarian */}
        <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-4 sm:grid-cols-3">
          <label className="block text-xs font-semibold text-[#0F1F18]">
            Pilih Kelas
            <select
              value={kelasFilter === 'Semua' ? 'Semua' : String(kelasFilter)}
              onChange={(e) => handleKelasChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3 py-2.5 text-sm font-medium text-[#0F1F18] focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
            >
              <option value="Semua">Semua Kelas (1–6)</option>
              {KELAS_OPTIONS.map((k) => (
                <option key={k} value={String(k)}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-[#0F1F18]">
            Pilih Rombel
            <select
              value={rombelFilter}
              onChange={(e) => setRombelFilter(e.target.value)}
              className="mt-1 w-full rounded-lg border border-emerald-950/15 bg-white px-3 py-2.5 text-sm font-medium text-[#0F1F18] focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
            >
              <option value="Semua">Semua Rombel</option>
              {availableRombels.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold text-[#0F1F18]">
            Cari Nama / NIS / NISN
            <div className="relative mt-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#465A50]/70"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ketik nama siswa..."
                className="w-full rounded-lg border border-emerald-950/15 bg-white py-2.5 pl-9 pr-3 text-sm text-[#0F1F18] placeholder:text-[#465A50]/60 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </div>
          </label>
        </div>

        {/* Tabel Daftar Siswa */}
        <div className="mt-6">
          {isLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-20 animate-pulse rounded-xl border border-emerald-950/10 bg-[#F5F7F5]"
                />
              ))}
            </div>
          ) : daftarSiswa.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] p-10 text-center">
              <Users
                className="mx-auto h-10 w-10 text-cyan-700/70"
                aria-hidden="true"
              />
              <p className="mt-3 text-base font-semibold text-[#0F1F18]">
                Belum ada data rombel dan siswa terdaftar.
              </p>
              <p className="mt-1 text-sm text-[#465A50]">
                Admin dapat menambahkan data siswa atau mengimpor template Excel melalui Panel Admin Sekolah → Rombel &amp; Siswa.
              </p>
            </div>
          ) : filteredSiswa.length === 0 ? (
            <div className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-8 text-center">
              <p className="text-sm font-medium text-[#0F1F18]">
                Tidak ada siswa yang sesuai dengan filter atau pencarian.
              </p>
            </div>
          ) : (
            <>
              {/* Tampilan kartu mobile agar nyaman dibaca di HP */}
              <div className="space-y-2.5 md:hidden">
                {filteredSiswa.map((siswa, idx) => (
                  <article
                    key={siswa.id}
                    className="rounded-xl border border-emerald-950/10 bg-white p-3.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#465A50]">
                          #{idx + 1} · Kelas {siswa.kelas} ·{' '}
                          <span className="text-cyan-800">{siswa.rombel}</span>
                        </p>
                        <h3 className="mt-0.5 break-words text-sm font-bold text-[#0F1F18]">
                          {siswa.nama}
                        </h3>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          siswa.jenisKelamin === 'L'
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-950'
                        }`}
                      >
                        {formatJenisKelaminLabel(siswa.jenisKelamin)}
                      </span>
                    </div>
                    <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-emerald-950/10 pt-2.5 text-xs">
                      <div className="min-w-0">
                        <dt className="text-[#465A50]">Tempat, Tgl Lahir</dt>
                        <dd className="break-words font-medium text-[#0F1F18]">
                          {siswa.tempatLahir || '-'}
                          {siswa.tanggalLahir
                            ? `, ${formatTanggalIndonesia(siswa.tanggalLahir)}`
                            : ''}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[#465A50]">NIS / NISN</dt>
                        <dd className="tabular-nums break-words font-medium text-[#0F1F18]">
                          {siswa.nis || '-'} / {siswa.nisn || '-'}
                        </dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>

              {/* Tampilan tabel desktop */}
              <div className="hidden overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead className="bg-emerald-800 text-white">
                      <tr>
                        <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                          No
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                          Kelas
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                          Rombel
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                          Nama Siswa
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                          Jenis Kelamin
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                          Tempat Lahir
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                          Tanggal Lahir
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                          NIS
                        </th>
                        <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                          NISN
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-950/10">
                      {filteredSiswa.map((siswa, idx) => (
                        <tr
                          key={siswa.id}
                          className={idx % 2 === 1 ? 'bg-[#F5F7F5]/60' : 'bg-white'}
                        >
                          <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center text-[#465A50]">
                            {idx + 1}
                          </td>
                          <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center font-semibold text-[#0F1F18]">
                            {siswa.kelas}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-cyan-800">
                            {siswa.rombel}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#0F1F18]">
                            {siswa.nama}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-center">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                                siswa.jenisKelamin === 'L'
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-amber-100 text-amber-950'
                              }`}
                            >
                              {formatJenisKelaminLabel(siswa.jenisKelamin)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                            {siswa.tempatLahir || '-'}
                          </td>
                          <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[#465A50]">
                            {siswa.tanggalLahir
                              ? formatTanggalIndonesia(siswa.tanggalLahir)
                              : '-'}
                          </td>
                          <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[#465A50]">
                            {siswa.nis || '-'}
                          </td>
                          <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[#465A50]">
                            {siswa.nisn || '-'}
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
      </div>
    </section>
  );
}
