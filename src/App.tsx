import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProfilSection } from './components/ProfilSection';
import { GuruSection } from './components/GuruSection';
import { RombelSection } from './components/RombelSection';
import { KaldikSection } from './components/KaldikSection';
import { PengumumanSection } from './components/PengumumanSection';
import { DokumentasiSection } from './components/DokumentasiSection';
import { DokumentasiModal } from './components/DokumentasiModal';
import { AplikasiInternalSection } from './components/AplikasiInternalSection';
import { KontakSection, SiteFooter } from './components/KontakFooter';
import { PortalGuruModal } from './components/PortalGuruModal';
import { PengumumanModal } from './components/PengumumanModal';
import { AdminWorkspace } from './components/AdminWorkspace';
import { DATA_SEKOLAH } from './data/sekolah';
import { auth, testConnection } from './lib/firebase';
import { loadMyAkunPengguna } from './services/akunPenggunaStore';
import {
  checkAdminAccess,
  loadPublicSchoolData,
} from './services/sekolahStore';
import {
  EMPTY_IZIN_OPERASIONAL,
  loadAllSapras,
  loadIzinOperasional,
} from './services/profilDetailStore';
import {
  loadAllHariEfektif,
  loadAllHariLibur,
  loadAllJadwalPenting,
  loadAllKaldikAgenda,
} from './services/kaldikStore';
import { loadAllSiswa } from './services/siswaStore';
import type {
  AkunPengguna,
  DataSekolah,
  DokumentasiKegiatan,
  HariEfektifBulanan,
  HariLiburItem,
  IzinOperasional,
  JadwalPentingItem,
  KaldikAgenda,
  KaldikTab,
  Pengumuman,
  ProfilTab,
  SaprasItem,
  SchoolMediaEntry,
  SchoolMediaSlot,
  SectionId,
  Siswa,
} from './types/sekolah';
import {
  readKaldikCache,
  readProfilDetailCache,
  readSchoolCache,
  readSiswaCache,
  writeKaldikCache,
  writeProfilDetailCache,
  writeSchoolCache,
  writeSiswaCache,
} from './utils/schoolCache';
import {
  buildWhatsAppUrl,
  parseSectionId,
  partitionDokumentasi,
} from './utils/sekolah';

export default function App() {
  const [initialSchoolCache] = useState(() => readSchoolCache());
  const [initialSiswaCache] = useState(() => readSiswaCache());
  const [initialProfilCache] = useState(() => readProfilDetailCache());
  const [initialKaldikCache] = useState(() => readKaldikCache());

  const [schoolData, setSchoolData] = useState<DataSekolah>(
    () => initialSchoolCache?.data ?? DATA_SEKOLAH
  );
  const [isSchoolReady, setIsSchoolReady] = useState<boolean>(
    () => Boolean(initialSchoolCache)
  );
  const [siswaList, setSiswaList] = useState<Siswa[]>(
    () => initialSiswaCache ?? []
  );
  const [isSiswaReady, setIsSiswaReady] = useState<boolean>(
    () => Boolean(initialSiswaCache)
  );
  const [izinOperasional, setIzinOperasional] = useState<IzinOperasional>(
    () => initialProfilCache?.izinOperasional ?? EMPTY_IZIN_OPERASIONAL
  );
  const [saprasList, setSaprasList] = useState<SaprasItem[]>(
    () => initialProfilCache?.saprasList ?? []
  );
  const [agendaList, setAgendaList] = useState<KaldikAgenda[]>(
    () => initialKaldikCache?.agendaList ?? []
  );
  const [hariEfektifList, setHariEfektifList] = useState<HariEfektifBulanan[]>(
    () => initialKaldikCache?.hariEfektifList ?? []
  );
  const [hariLiburList, setHariLiburList] = useState<HariLiburItem[]>(
    () =>
      Array.isArray(initialKaldikCache?.hariLiburList)
        ? initialKaldikCache.hariLiburList
        : []
  );
  const [jadwalPentingList, setJadwalPentingList] = useState<
    JadwalPentingItem[]
  >(() => initialKaldikCache?.jadwalPentingList ?? []);
  const [hasCloudProfile, setHasCloudProfile] = useState(
    () => initialSchoolCache?.hasCloudProfile ?? false
  );
  const [hasCloudApps, setHasCloudApps] = useState(
    () => initialSchoolCache?.hasCloudApps ?? false
  );
  const [hasCloudDocs, setHasCloudDocs] = useState(
    () => initialSchoolCache?.hasCloudDocs ?? false
  );
  const [mediaOverrides, setMediaOverrides] = useState<
    Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>
  >(() => initialSchoolCache?.mediaOverrides ?? {});

  // Pertahankan menu aktif saat halaman di-refresh agar pengguna tetap di halaman yang sama
  const [activeSection, setActiveSection] = useState<SectionId>(() =>
    typeof window !== 'undefined' && window.location.hash
      ? parseSectionId(window.location.hash)
      : 'beranda'
  );
  const [activeProfilTab, setActiveProfilTab] = useState<ProfilTab>('sambutan');
  const [activeKaldikTab, setActiveKaldikTab] = useState<KaldikTab>('agenda');

  const [portalOpen, setPortalOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [pengumumanAktif, setPengumumanAktif] = useState<Pengumuman | null>(null);
  const [dokumentasiAktif, setDokumentasiAktif] =
    useState<DokumentasiKegiatan | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [memberAccount, setMemberAccount] = useState<AkunPengguna | null>(null);

  const latestRef = useRef({
    schoolData,
    hasCloudProfile,
    hasCloudApps,
    hasCloudDocs,
    mediaOverrides,
    siswaList,
    izinOperasional,
    saprasList,
    agendaList,
    hariEfektifList,
    hariLiburList,
    jadwalPentingList,
  });
  latestRef.current = {
    schoolData,
    hasCloudProfile,
    hasCloudApps,
    hasCloudDocs,
    mediaOverrides,
    siswaList,
    izinOperasional,
    saprasList,
    agendaList,
    hariEfektifList,
    hariLiburList,
    jadwalPentingList,
  };

  const refreshSchoolData = useCallback(async () => {
    const prev = latestRef.current;
    const result = await loadPublicSchoolData(prev.schoolData, {
      hasCloudProfile: prev.hasCloudProfile,
      hasCloudApps: prev.hasCloudApps,
      hasCloudDocs: prev.hasCloudDocs,
      mediaOverrides: prev.mediaOverrides,
    });
    setSchoolData(result.data);
    setHasCloudProfile(result.hasCloudProfile);
    setHasCloudApps(result.hasCloudApps);
    setHasCloudDocs(result.hasCloudDocs);
    setMediaOverrides(result.mediaOverrides);
    setIsSchoolReady(true);
    writeSchoolCache({
      data: result.data,
      hasCloudProfile: result.hasCloudProfile,
      hasCloudApps: result.hasCloudApps,
      hasCloudDocs: result.hasCloudDocs,
      mediaOverrides: result.mediaOverrides,
    });
  }, []);

  const refreshSiswaData = useCallback(async () => {
    const list = await loadAllSiswa(latestRef.current.siswaList);
    setSiswaList(list);
    setIsSiswaReady(true);
    writeSiswaCache(list);
  }, []);

  const refreshProfilDetail = useCallback(async () => {
    const prev = latestRef.current;
    const [izin, sapras] = await Promise.all([
      loadIzinOperasional(prev.izinOperasional),
      loadAllSapras(prev.saprasList),
    ]);
    setIzinOperasional(izin);
    setSaprasList(sapras);
    writeProfilDetailCache(izin, sapras);
  }, []);

  const refreshKaldikData = useCallback(async () => {
    const prev = latestRef.current;
    const [agenda, efektif, jadwal, libur] = await Promise.all([
      loadAllKaldikAgenda(prev.agendaList),
      loadAllHariEfektif(prev.hariEfektifList),
      loadAllJadwalPenting(prev.jadwalPentingList),
      loadAllHariLibur(prev.hariLiburList),
    ]);
    setAgendaList(agenda);
    setHariEfektifList(efektif);
    setJadwalPentingList(jadwal);
    setHariLiburList(libur);
    writeKaldikCache(agenda, efektif, jadwal, libur);
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshSchoolData();
    void refreshSiswaData();
    void refreshProfilDetail();
    void refreshKaldikData();
  }, [
    refreshSchoolData,
    refreshSiswaData,
    refreshProfilDetail,
    refreshKaldikData,
  ]);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveSection(parseSectionId(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const [allowed, account] = await Promise.all([
          checkAdminAccess(nextUser),
          loadMyAkunPengguna(nextUser.uid),
        ]);
        setIsAdmin(allowed);
        setMemberAccount(account);
      } else {
        setIsAdmin(false);
        setMemberAccount(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const navigateToSection = useCallback((section: SectionId) => {
    setAdminMode(false);
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      const nextHash = `#${section}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const openAdminWorkspace = useCallback(() => {
    setPortalOpen(false);
    setAdminMode(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        schoolData.kontak.whatsappNomor,
        schoolData.kontak.whatsappPesanAwal
      ),
    [schoolData.kontak.whatsappNomor, schoolData.kontak.whatsappPesanAwal]
  );

  const { kegiatan: dokumentasiKegiatanList, fotoSekolah: fotoSekolahList } =
    useMemo(
      () => partitionDokumentasi(schoolData.dokumentasi),
      [schoolData.dokumentasi]
    );

  // Tampilan penuh Panel Admin (tidak mengambang)
  if (adminMode) {
    return (
      <AdminWorkspace
        onBackToSite={() => {
          setAdminMode(false);
          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        }}
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        memberAccount={memberAccount}
        hasCloudProfile={hasCloudProfile}
        hasCloudApps={hasCloudApps}
        hasCloudDocs={hasCloudDocs}
        mediaOverrides={mediaOverrides}
        schoolData={schoolData}
        siswaList={siswaList}
        izinOperasional={izinOperasional}
        saprasList={saprasList}
        agendaList={agendaList}
        hariEfektifList={hariEfektifList}
        hariLiburOverrides={hariLiburList}
        jadwalPentingList={jadwalPentingList}
        onDataUpdated={refreshSchoolData}
        onSiswaUpdated={refreshSiswaData}
        onProfilDetailUpdated={refreshProfilDetail}
        onKaldikUpdated={refreshKaldikData}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F1F18]">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-800 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <Header
        schoolName={schoolData.identitas.nama}
        activeSection={activeSection}
        activeProfilTab={activeProfilTab}
        activeKaldikTab={activeKaldikTab}
        onSelectSection={navigateToSection}
        onSelectProfilTab={(tab) => {
          setActiveProfilTab(tab);
          navigateToSection('profil');
        }}
        onSelectKaldikTab={(tab) => {
          setActiveKaldikTab(tab);
          navigateToSection('kaldik');
        }}
        onOpenPortal={() => setPortalOpen(true)}
      />

      <main id="konten-utama" className="flex-1">
        {activeSection === 'beranda' && (
          <HeroSection identitas={schoolData.identitas} />
        )}

        {activeSection === 'profil' && (
          <ProfilSection
            activeTab={activeProfilTab}
            onSelectTab={setActiveProfilTab}
            identitas={schoolData.identitas}
            sambutan={schoolData.sambutanKepalaSekolah}
            visiMisi={schoolData.visiMisi}
            statistik={schoolData.statistik}
            izinOperasional={izinOperasional}
            saprasList={saprasList}
            fotoSekolahList={fotoSekolahList}
            mediaOverrides={mediaOverrides}
            onSelectFotoSekolah={setDokumentasiAktif}
            isLoading={!isSchoolReady}
          />
        )}

        {activeSection === 'guru' && (
          <GuruSection
            daftarGuru={schoolData.guruDanTendik}
            isLoading={!isSchoolReady}
          />
        )}

        {activeSection === 'rombel' && (
          <RombelSection
            daftarSiswa={siswaList}
            isLoading={!isSiswaReady}
          />
        )}

        {activeSection === 'kaldik' && (
          <KaldikSection
            activeTab={activeKaldikTab}
            onSelectTab={setActiveKaldikTab}
            agendaList={agendaList}
            hariEfektifList={hariEfektifList}
            hariLiburOverrides={hariLiburList}
            jadwalPentingList={jadwalPentingList}
          />
        )}

        {activeSection === 'pengumuman' && (
          <PengumumanSection
            daftarPengumuman={schoolData.pengumuman}
            onSelectPengumuman={setPengumumanAktif}
            isLoading={!isSchoolReady}
          />
        )}

        {activeSection === 'dokumentasi' && (
          <DokumentasiSection
            daftarDokumentasi={dokumentasiKegiatanList}
            onSelectItem={setDokumentasiAktif}
            isLoading={!isSchoolReady}
          />
        )}

        {activeSection === 'aplikasi' && (
          <AplikasiInternalSection
            aplikasiInternal={schoolData.aplikasiInternal}
            isLoading={!isSchoolReady}
          />
        )}

        {activeSection === 'kontak' && (
          <KontakSection
            kontak={schoolData.kontak}
            whatsappUrl={whatsappUrl}
          />
        )}
      </main>

      <SiteFooter
        identitas={schoolData.identitas}
        onOpenAdmin={openAdminWorkspace}
      />

      <PortalGuruModal
        open={portalOpen}
        onClose={() => setPortalOpen(false)}
        onOpenAdmin={openAdminWorkspace}
        whatsappUrl={whatsappUrl}
        user={user}
        isAdmin={isAdmin}
        memberAccount={memberAccount}
      />

      <PengumumanModal
        pengumuman={pengumumanAktif}
        onClose={() => setPengumumanAktif(null)}
      />

      <DokumentasiModal
        item={dokumentasiAktif}
        onClose={() => setDokumentasiAktif(null)}
      />
    </div>
  );
}
