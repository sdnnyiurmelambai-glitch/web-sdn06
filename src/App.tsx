import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProfilSection } from './components/ProfilSection';
import { GuruSection } from './components/GuruSection';
import { PengumumanSection } from './components/PengumumanSection';
import { DokumentasiSection } from './components/DokumentasiSection';
import { DokumentasiModal } from './components/DokumentasiModal';
import { AplikasiInternalSection } from './components/AplikasiInternalSection';
import { KontakFooter } from './components/KontakFooter';
import { PortalGuruModal } from './components/PortalGuruModal';
import { PengumumanModal } from './components/PengumumanModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { DATA_SEKOLAH } from './data/sekolah';
import { auth, testConnection } from './lib/firebase';
import {
  checkAdminAccess,
  loadPublicSchoolData,
} from './services/sekolahStore';
import type {
  DataSekolah,
  DokumentasiKegiatan,
  Pengumuman,
  SchoolMediaEntry,
  SchoolMediaSlot,
} from './types/sekolah';
import { buildWhatsAppUrl } from './utils/sekolah';

export default function App() {
  const [schoolData, setSchoolData] = useState<DataSekolah>(DATA_SEKOLAH);
  const [hasCloudProfile, setHasCloudProfile] = useState(false);
  const [hasCloudApps, setHasCloudApps] = useState(false);
  const [hasCloudDocs, setHasCloudDocs] = useState(false);
  const [mediaOverrides, setMediaOverrides] = useState<
    Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>
  >({});

  const [portalOpen, setPortalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [pengumumanAktif, setPengumumanAktif] = useState<Pengumuman | null>(null);
  const [dokumentasiAktif, setDokumentasiAktif] =
    useState<DokumentasiKegiatan | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshSchoolData = useCallback(async () => {
    const result = await loadPublicSchoolData();
    setSchoolData(result.data);
    setHasCloudProfile(result.hasCloudProfile);
    setHasCloudApps(result.hasCloudApps);
    setHasCloudDocs(result.hasCloudDocs);
    setMediaOverrides(result.mediaOverrides);
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshSchoolData();
  }, [refreshSchoolData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      const allowed = await checkAdminAccess(nextUser);
      setIsAdmin(allowed);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        schoolData.kontak.whatsappNomor,
        schoolData.kontak.whatsappPesanAwal
      ),
    [schoolData.kontak.whatsappNomor, schoolData.kontak.whatsappPesanAwal]
  );

  return (
    <div className="min-h-screen bg-white text-[#0F1F18]">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-800 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <Header
        schoolName={schoolData.identitas.nama}
        onOpenPortal={() => setPortalOpen(true)}
      />

      <main id="konten-utama">
        <HeroSection identitas={schoolData.identitas} />

        <ProfilSection
          identitas={schoolData.identitas}
          sambutan={schoolData.sambutanKepalaSekolah}
          visiMisi={schoolData.visiMisi}
          statistik={schoolData.statistik}
        />

        <GuruSection daftarGuru={schoolData.guruDanTendik} />

        <PengumumanSection
          daftarPengumuman={schoolData.pengumuman}
          onSelectPengumuman={setPengumumanAktif}
        />

        <DokumentasiSection
          daftarDokumentasi={schoolData.dokumentasi}
          onSelectItem={setDokumentasiAktif}
        />

        <AplikasiInternalSection
          aplikasiInternal={schoolData.aplikasiInternal}
        />

        <KontakFooter
          identitas={schoolData.identitas}
          kontak={schoolData.kontak}
          aplikasiInternal={schoolData.aplikasiInternal}
          whatsappUrl={whatsappUrl}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      </main>

      <PortalGuruModal
        open={portalOpen}
        onClose={() => setPortalOpen(false)}
        onOpenAdmin={() => setAdminOpen(true)}
        aplikasi={schoolData.aplikasiInternal}
        whatsappUrl={whatsappUrl}
      />

      <PengumumanModal
        pengumuman={pengumumanAktif}
        onClose={() => setPengumumanAktif(null)}
      />

      <DokumentasiModal
        item={dokumentasiAktif}
        onClose={() => setDokumentasiAktif(null)}
      />

      <AdminDashboardModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        user={user}
        authReady={authReady}
        isAdmin={isAdmin}
        hasCloudProfile={hasCloudProfile}
        hasCloudApps={hasCloudApps}
        hasCloudDocs={hasCloudDocs}
        mediaOverrides={mediaOverrides}
        schoolData={schoolData}
        onDataUpdated={refreshSchoolData}
      />
    </div>
  );
}
