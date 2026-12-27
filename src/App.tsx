import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProfilSection } from './components/ProfilSection';
import { GuruSection } from './components/GuruSection';
import { PengumumanSection } from './components/PengumumanSection';
import { KontakFooter } from './components/KontakFooter';
import { PortalGuruModal } from './components/PortalGuruModal';
import { PengumumanModal } from './components/PengumumanModal';
import { DATA_SEKOLAH } from './data/sekolah';
import type { Pengumuman } from './types/sekolah';
import { buildWhatsAppUrl } from './utils/sekolah';

export default function App() {
  const [portalOpen, setPortalOpen] = useState(false);
  const [pengumumanAktif, setPengumumanAktif] = useState<Pengumuman | null>(null);

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppUrl(
        DATA_SEKOLAH.kontak.whatsappNomor,
        DATA_SEKOLAH.kontak.whatsappPesanAwal
      ),
    []
  );

  const didikInUrl =
    DATA_SEKOLAH.aplikasiInternal[0]?.url ??
    'https://sdn06nyiurmelambai.github.io/didik-in/';

  return (
    <div className="min-h-screen bg-white text-[#0F1F18]">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-800 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <Header
        schoolName={DATA_SEKOLAH.identitas.nama}
        onOpenPortal={() => setPortalOpen(true)}
      />

      <main id="konten-utama">
        <HeroSection
          identitas={DATA_SEKOLAH.identitas}
          didikInUrl={didikInUrl}
        />

        <ProfilSection
          identitas={DATA_SEKOLAH.identitas}
          sambutan={DATA_SEKOLAH.sambutanKepalaSekolah}
          visiMisi={DATA_SEKOLAH.visiMisi}
          statistik={DATA_SEKOLAH.statistik}
        />

        <GuruSection daftarGuru={DATA_SEKOLAH.guruDanTendik} />

        <PengumumanSection
          daftarPengumuman={DATA_SEKOLAH.pengumuman}
          onSelectPengumuman={setPengumumanAktif}
        />

        <KontakFooter
          identitas={DATA_SEKOLAH.identitas}
          kontak={DATA_SEKOLAH.kontak}
          aplikasiInternal={DATA_SEKOLAH.aplikasiInternal}
          whatsappUrl={whatsappUrl}
        />
      </main>

      <PortalGuruModal
        open={portalOpen}
        onClose={() => setPortalOpen(false)}
        aplikasi={DATA_SEKOLAH.aplikasiInternal}
        whatsappUrl={whatsappUrl}
      />

      <PengumumanModal
        pengumuman={pengumumanAktif}
        onClose={() => setPengumumanAktif(null)}
      />
    </div>
  );
}
