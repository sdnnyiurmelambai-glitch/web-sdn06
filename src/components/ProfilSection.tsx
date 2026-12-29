import {
  Building2,
  Calendar,
  Camera,
  ExternalLink,
  FileCheck2,
  FileText,
  Images,
  Maximize2,
} from 'lucide-react';
import type {
  DataSekolah,
  DokumentasiKegiatan,
  IzinOperasional,
  ProfilTab,
  SaprasItem,
  SchoolMediaEntry,
  SchoolMediaSlot,
} from '../types/sekolah';
import {
  formatTanggalIndonesia,
  getDokumentasiFotoList,
  getInitials,
} from '../utils/sekolah';
import { ResilientImage } from './ResilientImage';

interface ProfilSectionProps {
  activeTab: ProfilTab;
  onSelectTab: (tab: ProfilTab) => void;
  identitas: DataSekolah['identitas'];
  sambutan: DataSekolah['sambutanKepalaSekolah'];
  visiMisi: DataSekolah['visiMisi'];
  statistik: DataSekolah['statistik'];
  izinOperasional: IzinOperasional;
  saprasList: SaprasItem[];
  fotoSekolahList: DokumentasiKegiatan[];
  mediaOverrides: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>;
  onSelectFotoSekolah: (item: DokumentasiKegiatan) => void;
  isLoading?: boolean;
}

const PROFIL_TABS: { id: ProfilTab; label: string }[] = [
  { id: 'sambutan', label: 'Sambutan Kepala Sekolah' },
  { id: 'visi-misi', label: 'Visi / Misi' },
  { id: 'izin-operasional', label: 'Izin Operasional' },
  { id: 'sapras', label: 'Sapras' },
];

export function ProfilSection({
  activeTab,
  onSelectTab,
  identitas,
  sambutan,
  visiMisi,
  statistik,
  izinOperasional,
  saprasList,
  fotoSekolahList,
  mediaOverrides,
  onSelectFotoSekolah,
  isLoading = false,
}: ProfilSectionProps) {
  const hasIzinData = Boolean(
    izinOperasional.nomorSk.trim() ||
      izinOperasional.tanggalSk.trim() ||
      izinOperasional.penerbit.trim() ||
      izinOperasional.status.trim() ||
      izinOperasional.keterangan.trim() ||
      izinOperasional.dokumenUrl?.trim()
  );

  const totalUnitSapras = saprasList.reduce((sum, item) => sum + item.jumlah, 0);
  const totalBaik = saprasList.filter((item) => item.kondisi === 'Baik').length;

  // Gabungkan foto sekolah dari Portal Admin → Sapras dan foto lingkungan dari Portal Admin → Foto Halaman
  const fotoHalamanAdmin: DokumentasiKegiatan[] = [];
  if (
    mediaOverrides.hero &&
    !mediaOverrides.hero.hidden &&
    mediaOverrides.hero.fotoUrl
  ) {
    fotoHalamanAdmin.push({
      id: 'media-hero',
      judul: 'Gedung & Halaman Sekolah',
      keterangan:
        'Foto utama lingkungan sekolah yang dikelola melalui Portal Admin → Foto Halaman.',
      tanggal: '',
      fotoUrl: mediaOverrides.hero.fotoUrl,
    });
  }
  if (
    mediaOverrides['sudut-baca'] &&
    !mediaOverrides['sudut-baca'].hidden &&
    mediaOverrides['sudut-baca'].fotoUrl
  ) {
    fotoHalamanAdmin.push({
      id: 'media-sudut-baca',
      judul: 'Sudut Baca Sekolah',
      keterangan:
        'Foto area sudut baca literasi yang dikelola melalui Portal Admin → Foto Halaman.',
      tanggal: '',
      fotoUrl: mediaOverrides['sudut-baca'].fotoUrl,
    });
  }
  const semuaFotoSekolah = [...fotoSekolahList, ...fotoHalamanAdmin];
  const totalFotoSekolah = semuaFotoSekolah.reduce(
    (sum, item) => sum + getDokumentasiFotoList(item).length,
    0
  );

  return (
    <section id="profil" className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Bagian */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-700 sm:text-sm">
              Profil Sekolah
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#0F1F18] sm:text-3xl">
              {PROFIL_TABS.find((t) => t.id === activeTab)?.label ?? 'Profil'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Sub-menu profil sekolah"
            className="grid w-full grid-cols-2 gap-1 rounded-xl bg-[#F5F7F5] p-1 sm:flex sm:w-auto sm:flex-wrap"
          >
            {PROFIL_TABS.map((tab) => {
              const aktif = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  onClick={() => onSelectTab(tab.id)}
                  className={`min-h-[38px] cursor-pointer rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold leading-tight transition-colors sm:shrink-0 sm:whitespace-nowrap sm:px-3 sm:text-sm ${
                    aktif
                      ? 'bg-white text-teal-800 shadow-xs'
                      : 'text-[#465A50] hover:text-[#0F1F18]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Sambutan Kepala Sekolah */}
        {activeTab === 'sambutan' && isLoading && (
          <div className="mt-6 space-y-6">
            <div className="grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-20 animate-pulse rounded-xl bg-[#F5F7F5]"
                />
              ))}
            </div>
            <div className="h-56 animate-pulse rounded-2xl bg-[#F5F7F5]" />
          </div>
        )}

        {activeTab === 'sambutan' && !isLoading && (
          <div className="mt-6">
            {/* Kartu Statistik Ringkas */}
            <div className="grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
              {statistik.map((item, idx) => (
                <div
                  key={item.label}
                  className={`min-w-0 rounded-xl px-2.5 py-2.5 transition-colors sm:px-4 sm:py-3 ${
                    idx === 1
                      ? 'bg-emerald-700 text-white'
                      : 'border border-emerald-950/10 bg-[#F5F7F5] text-[#0F1F18]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-medium sm:text-xs ${
                      idx === 1 ? 'text-amber-300' : 'text-emerald-700'
                    }`}
                  >
                    {item.label}
                  </p>
                  <p
                    className={`font-display tabular-nums mt-0.5 text-xl font-bold tracking-tight sm:text-2xl ${
                      idx === 1 ? 'text-white' : 'text-[#0F1F18]'
                    }`}
                  >
                    {item.nilai}
                  </p>
                  <p
                    className={`mt-0.5 line-clamp-2 text-[10px] leading-snug sm:text-[11px] ${
                      idx === 1 ? 'text-emerald-50/90' : 'text-[#465A50]'
                    }`}
                  >
                    {item.keterangan}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 items-start gap-6 border-t border-emerald-950/10 pt-8 lg:grid-cols-12 lg:gap-8">
              <div className="mx-auto w-full max-w-[240px] lg:col-span-3 lg:mx-0 lg:max-w-none">
                {sambutan.foto ? (
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F5F7F5]">
                    <ResilientImage
                      src={sambutan.foto}
                      alt={sambutan.fotoAlt}
                      fallbackTitle={sambutan.nama}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-[#F5F7F5] p-5 text-center">
                    <div className="font-display flex h-16 w-16 items-center justify-center rounded-full bg-emerald-800 text-2xl font-bold text-amber-300">
                      {getInitials(sambutan.nama)}
                    </div>
                    <p className="mt-3 text-sm font-bold text-[#0F1F18]">
                      {sambutan.nama}
                    </p>
                    <p className="mt-0.5 text-xs text-[#465A50]">
                      {sambutan.jabatan}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center lg:col-span-9">
                <h3 className="font-display text-xl font-bold text-[#0F1F18] sm:text-2xl">
                  {sambutan.kutipanSingkat}
                </h3>

                <p className="mt-4 text-sm font-medium text-[#0F1F18]">
                  {sambutan.salamPembuka}
                </p>

                <div className="mt-3 max-w-[68ch] space-y-3 text-sm leading-relaxed text-[#465A50]">
                  {sambutan.paragraf.map((teks, index) => (
                    <p key={index}>{teks}</p>
                  ))}
                </div>

                <div className="mt-5 border-t border-emerald-950/10 pt-4">
                  <p className="text-sm font-bold text-[#0F1F18]">
                    {sambutan.nama}
                  </p>
                  <p className="mt-0.5 text-xs text-[#465A50]">
                    {sambutan.jabatan}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Visi / Misi */}
        {activeTab === 'visi-misi' && isLoading && (
          <div className="mt-6 space-y-4 border-t border-emerald-950/10 pt-8">
            <div className="h-28 animate-pulse rounded-2xl bg-[#F5F7F5]" />
            <div className="h-44 animate-pulse rounded-2xl bg-[#F5F7F5]" />
          </div>
        )}

        {activeTab === 'visi-misi' && !isLoading && (
          <div
            className={`mt-6 grid grid-cols-1 items-start gap-6 border-t border-emerald-950/10 pt-8 ${
              identitas.fotoSudutBaca ? 'lg:grid-cols-12 lg:gap-8' : ''
            }`}
          >
            <div
              className={`flex flex-col justify-between ${
                identitas.fotoSudutBaca ? 'lg:col-span-7' : 'max-w-3xl'
              }`}
            >
              <div className="rounded-2xl border border-emerald-950/10 bg-[#F5F7F5] p-5 sm:p-6">
                <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
                  Visi
                </p>
                <p className="font-display mt-1.5 text-lg font-semibold leading-snug text-[#0F1F18] sm:text-xl">
                  {visiMisi.visi}
                </p>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold text-emerald-700 sm:text-sm">
                  Misi Sekolah
                </p>
                <ol className="mt-2.5 divide-y divide-emerald-950/10 border-y border-emerald-950/10">
                  {visiMisi.misi.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 py-3 text-sm leading-relaxed text-[#2F443A]"
                    >
                      <span className="tabular-nums mt-0.5 shrink-0 font-display text-xs font-bold text-amber-700 sm:text-sm">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {identitas.fotoSudutBaca && (
              <div className="flex flex-col lg:col-span-5">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F5F7F5]">
                  <ResilientImage
                    src={identitas.fotoSudutBaca}
                    alt={identitas.fotoSudutBacaAlt}
                    fallbackTitle="Sudut Baca SDN 06 Nyiur Melambai"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#465A50]">
                  Sudut baca terbuka di teras sekolah untuk menumbuhkan kebiasaan literasi harian siswa.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Izin Operasional */}
        {activeTab === 'izin-operasional' && (
          <div className="mt-6 border-t border-emerald-950/10 pt-8">
            <div className="max-w-3xl overflow-hidden rounded-2xl border border-emerald-950/10 bg-white">
              <div className="flex items-center gap-3 border-b border-emerald-950/10 bg-[#F5F7F5] px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
                  <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F1F18]">
                    Legalitas &amp; Izin Operasional
                  </h3>
                  <p className="text-xs text-[#465A50]">
                    {identitas.nama}
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-emerald-950/10">
                <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold text-[#465A50]">NPSN</dt>
                  <dd className="tabular-nums text-sm font-semibold text-[#0F1F18] sm:col-span-2">
                    {identitas.npsn}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold text-[#465A50]">
                    Akreditasi
                  </dt>
                  <dd className="text-sm font-semibold text-[#0F1F18] sm:col-span-2">
                    {identitas.akreditasi}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold text-[#465A50]">
                    Nomor SK Izin Operasional
                  </dt>
                  <dd className="tabular-nums break-words text-sm font-semibold text-[#0F1F18] sm:col-span-2">
                    {izinOperasional.nomorSk || '-'}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold text-[#465A50]">
                    Tanggal SK
                  </dt>
                  <dd className="tabular-nums text-sm text-[#0F1F18] sm:col-span-2">
                    {izinOperasional.tanggalSk
                      ? formatTanggalIndonesia(izinOperasional.tanggalSk)
                      : '-'}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold text-[#465A50]">
                    Instansi Penerbit
                  </dt>
                  <dd className="text-sm text-[#0F1F18] sm:col-span-2">
                    {izinOperasional.penerbit || '-'}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold text-[#465A50]">
                    Status / Masa Berlaku
                  </dt>
                  <dd className="text-sm font-semibold text-emerald-700 sm:col-span-2">
                    {izinOperasional.status || '-'}
                  </dd>
                </div>
                {izinOperasional.keterangan && (
                  <div className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-xs font-semibold text-[#465A50]">
                      Keterangan
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#465A50] sm:col-span-2">
                      {izinOperasional.keterangan}
                    </dd>
                  </div>
                )}
              </dl>

              {izinOperasional.dokumenUrl &&
                izinOperasional.dokumenUrl.startsWith('https://') && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-950/10 bg-[#F5F7F5] px-5 py-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#0F1F18]">
                      <FileText
                        className="h-4 w-4 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span>Dokumen SK Izin Operasional</span>
                    </div>
                    <a
                      href={izinOperasional.dokumenUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                    >
                      <span>Lihat Dokumen</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                )}
            </div>

            {!hasIzinData && (
              <p className="mt-4 text-sm text-[#465A50]">
                Data Izin Operasional belum dilengkapi. Admin dapat memperbaruinya melalui Portal Admin → Izin Operasional.
              </p>
            )}
          </div>
        )}

        {/* Tab 4: Sapras */}
        {activeTab === 'sapras' && (
          <div className="mt-6 border-t border-emerald-950/10 pt-8">
            {saprasList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] p-10 text-center">
                <Building2
                  className="mx-auto h-10 w-10 text-teal-700/70"
                  aria-hidden="true"
                />
                <p className="mt-3 text-base font-semibold text-[#0F1F18]">
                  Belum ada data sarana &amp; prasarana terdaftar.
                </p>
                <p className="mt-1 text-sm text-[#465A50]">
                  Admin dapat menambahkan daftar ruangan dan fasilitas sekolah melalui Portal Admin → Sapras.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid max-w-2xl grid-cols-3 gap-2.5 sm:gap-3">
                  <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] px-3 py-2.5 sm:px-4 sm:py-3">
                    <p className="text-[11px] font-medium text-teal-700 sm:text-xs">
                      Jenis Sapras
                    </p>
                    <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-[#0F1F18] sm:text-2xl">
                      {saprasList.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-teal-700 px-3 py-2.5 text-white sm:px-4 sm:py-3">
                    <p className="text-[11px] font-medium text-amber-300 sm:text-xs">
                      Total Unit
                    </p>
                    <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-white sm:text-2xl">
                      {totalUnitSapras}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-950/10 bg-[#F5F7F5] px-3 py-2.5 sm:px-4 sm:py-3">
                    <p className="text-[11px] font-medium text-emerald-700 sm:text-xs">
                      Kondisi Baik
                    </p>
                    <p className="font-display tabular-nums mt-0.5 text-xl font-bold text-[#0F1F18] sm:text-2xl">
                      {totalBaik}
                    </p>
                  </div>
                </div>

                {/* Tampilan kartu mobile agar tidak terlalu lebar di HP */}
                <div className="space-y-3 md:hidden">
                  {saprasList.map((item, idx) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-emerald-950/10 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#465A50]">
                            #{idx + 1} · {item.kategori}
                          </p>
                          <h3 className="mt-0.5 break-words text-sm font-bold text-[#0F1F18]">
                            {item.nama}
                          </h3>
                        </div>
                        <span
                          className={`shrink-0 text-xs font-semibold ${
                            item.kondisi === 'Baik'
                              ? 'text-emerald-700'
                              : item.kondisi === 'Rusak Ringan'
                                ? 'text-amber-800'
                                : 'text-red-700'
                          }`}
                        >
                          {item.kondisi}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-950/10 pt-2.5 text-xs">
                        <span className="text-[#465A50]">
                          Jumlah:{' '}
                          <strong className="tabular-nums font-semibold text-[#0F1F18]">
                            {item.jumlah} {item.satuan}
                          </strong>
                        </span>
                        {item.keterangan && (
                          <span className="break-words text-[#465A50]">
                            {item.keterangan}
                          </span>
                        )}
                      </div>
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
                            Nama Sarana / Prasarana
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Kategori
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 text-center font-semibold">
                            Jumlah
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Kondisi
                          </th>
                          <th className="whitespace-nowrap px-4 py-3.5 font-semibold">
                            Keterangan
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-emerald-950/10">
                        {saprasList.map((item, idx) => (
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
                              {item.nama}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3 text-[#465A50]">
                              {item.kategori}
                            </td>
                            <td className="tabular-nums whitespace-nowrap px-4 py-3 text-center font-semibold text-[#0F1F18]">
                              {item.jumlah} {item.satuan}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3">
                              <span
                                className={`text-xs font-semibold ${
                                  item.kondisi === 'Baik'
                                    ? 'text-emerald-700'
                                    : item.kondisi === 'Rusak Ringan'
                                      ? 'text-amber-800'
                                      : 'text-red-700'
                                }`}
                              >
                                {item.kondisi}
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
              </div>
            )}

            {/* Galeri Foto-foto Sekolah (bersumber dari Portal Admin) */}
            <div className="mt-10 border-t border-emerald-950/10 pt-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-teal-700 sm:text-sm">
                    Galeri Fasilitas
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold tracking-tight text-[#0F1F18] sm:text-2xl">
                    Foto-foto Sekolah
                  </h3>
                  <p className="mt-1 text-sm text-[#465A50]">
                    Potret gedung, ruang belajar, dan fasilitas {identitas.nama}. Klik foto untuk melihat ukuran penuh.
                  </p>
                </div>
                {semuaFotoSekolah.length > 0 && (
                  <p className="tabular-nums shrink-0 text-xs font-medium text-[#465A50] sm:text-sm">
                    {totalFotoSekolah > semuaFotoSekolah.length
                      ? `${semuaFotoSekolah.length} album · ${totalFotoSekolah} foto`
                      : `${totalFotoSekolah} foto sekolah`}
                  </p>
                )}
              </div>

              {semuaFotoSekolah.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-emerald-950/15 bg-[#F5F7F5] p-8 text-center">
                  <Camera
                    className="mx-auto h-9 w-9 text-teal-700/70"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-sm font-semibold text-[#0F1F18]">
                    Belum ada foto sekolah yang ditampilkan.
                  </p>
                  <p className="mt-1 text-xs text-[#465A50]">
                    Admin dapat mengunggah foto gedung dan fasilitas melalui Portal Admin → Sapras atau Foto Halaman.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {semuaFotoSekolah.map((item) => {
                    const fotos = getDokumentasiFotoList(item);
                    const coverSrc = fotos[0] ?? item.fotoUrl;
                    return (
                      <article
                        key={item.id}
                        className="group flex h-full flex-col overflow-hidden rounded-xl border border-emerald-950/10 bg-white transition-colors duration-150 hover:border-teal-700/40"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectFotoSekolah(item)}
                          aria-label={`Lihat foto sekolah: ${item.judul}${fotos.length > 1 ? ` (${fotos.length} foto)` : ''}`}
                          className="flex h-full cursor-pointer flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-emerald-950/5">
                            <ResilientImage
                              src={coverSrc}
                              alt={item.judul}
                              fallbackTitle={item.judul}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                            />
                            {fotos.length > 1 && (
                              <span className="tabular-nums absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-emerald-950/80 px-1.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                                <Images className="h-3 w-3" aria-hidden="true" />
                                <span>{fotos.length}</span>
                              </span>
                            )}
                            <span
                              aria-hidden="true"
                              className="absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-950/70 text-white opacity-0 backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                            >
                              <Maximize2 className="h-3.5 w-3.5" />
                            </span>
                          </div>

                          <div className="flex flex-1 flex-col p-3">
                            {item.tanggal && (
                              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                                <Calendar
                                  className="h-3 w-3 shrink-0"
                                  aria-hidden="true"
                                />
                                <time dateTime={item.tanggal} className="truncate">
                                  {formatTanggalIndonesia(item.tanggal)}
                                </time>
                              </p>
                            )}
                            <h4 className="font-display mt-1 line-clamp-2 text-sm font-bold leading-snug tracking-tight text-[#0F1F18] group-hover:text-teal-800">
                              {item.judul}
                            </h4>
                            {item.keterangan && (
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#465A50]">
                                {item.keterangan}
                              </p>
                            )}
                          </div>
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
