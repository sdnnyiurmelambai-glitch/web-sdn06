import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { DATA_SEKOLAH } from '../data/sekolah';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AplikasiInternal,
  DataSekolah,
  DokumentasiKegiatan,
  GuruTendik,
  KategoriGuru,
  KategoriPengumuman,
  Pengumuman,
  SchoolMediaEntry,
  SchoolMediaSlot,
} from '../types/sekolah';
import {
  isValidAdminEmail,
  sanitizeDocId,
  type SchoolProfileDraft,
} from '../utils/adminValidation';

const GURU_KATEGORI_ALL: KategoriGuru[] = [
  'Pimpinan',
  'Guru Kelas',
  'Guru Mapel',
  'Tendik',
];

const PENGUMUMAN_KATEGORI_ALL: KategoriPengumuman[] = [
  'Info',
  'Libur',
  'Kegiatan',
];

export interface LoadedSchoolState {
  data: DataSekolah;
  hasCloudProfile: boolean;
  hasCloudApps: boolean;
  hasCloudDocs: boolean;
  mediaOverrides: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>;
  guruUrutanMap: Record<string, number>;
}

const SCHOOL_MEDIA_SLOTS: SchoolMediaSlot[] = ['hero', 'kepala', 'sudut-baca'];

export function extractProfileDraft(data: DataSekolah): SchoolProfileDraft {
  const didikIn = data.aplikasiInternal.find((a) => a.id === 'app-didikin');
  const sidia = data.aplikasiInternal.find((a) => a.id === 'app-sidia');
  return {
    nama: data.identitas.nama,
    tagline: data.identitas.tagline,
    subjudulLokasi: data.identitas.subjudulLokasi,
    deskripsiSingkat: data.identitas.deskripsiSingkat,
    tahunAjaran: data.identitas.tahunAjaran,
    npsn: data.identitas.npsn,
    akreditasi: data.identitas.akreditasi,
    email: data.identitas.email,
    kepalaNama: data.sambutanKepalaSekolah.nama,
    kepalaJabatan: data.sambutanKepalaSekolah.jabatan,
    kepalaSalam: data.sambutanKepalaSekolah.salamPembuka,
    kepalaKutipan: data.sambutanKepalaSekolah.kutipanSingkat,
    kepalaParagraf: [...data.sambutanKepalaSekolah.paragraf],
    visi: data.visiMisi.visi,
    misi: [...data.visiMisi.misi],
    statGuru: data.statistik[0]?.nilai ?? '12',
    statGuruKet: data.statistik[0]?.keterangan ?? '',
    statSiswa: data.statistik[1]?.nilai ?? '186',
    statSiswaKet: data.statistik[1]?.keterangan ?? '',
    statRombel: data.statistik[2]?.nilai ?? '6',
    statRombelKet: data.statistik[2]?.keterangan ?? '',
    alamatBaris1: data.kontak.alamatBaris1,
    alamatBaris2: data.kontak.alamatBaris2,
    jamLayanan: data.kontak.jamLayanan,
    teleponTampil: data.kontak.teleponTampil,
    whatsappNomor: data.kontak.whatsappNomor,
    whatsappPesanAwal: data.kontak.whatsappPesanAwal,
    didikInUrl: didikIn?.url ?? 'https://sdn06nyiurmelambai.github.io/didik-in/',
    sidiaUrl: sidia?.url ?? 'https://sdn06nyiurmelambai.github.io/sidia-berkah/',
  };
}

function mergeProfileDoc(
  base: DataSekolah,
  raw: Record<string, unknown>
): DataSekolah {
  const str = (key: string, fallback: string) =>
    typeof raw[key] === 'string' && (raw[key] as string).trim()
      ? (raw[key] as string)
      : fallback;

  const strList = (key: string, fallback: string[]) =>
    Array.isArray(raw[key]) && raw[key].length > 0
      ? (raw[key] as unknown[]).filter((x): x is string => typeof x === 'string')
      : fallback;

  return {
    ...base,
    identitas: {
      ...base.identitas,
      nama: str('nama', base.identitas.nama),
      tagline: str('tagline', base.identitas.tagline),
      subjudulLokasi: str('subjudulLokasi', base.identitas.subjudulLokasi),
      deskripsiSingkat: str('deskripsiSingkat', base.identitas.deskripsiSingkat),
      tahunAjaran: str('tahunAjaran', base.identitas.tahunAjaran),
      npsn: str('npsn', base.identitas.npsn),
      akreditasi: str('akreditasi', base.identitas.akreditasi),
      email: str('email', base.identitas.email),
    },
    sambutanKepalaSekolah: {
      ...base.sambutanKepalaSekolah,
      nama: str('kepalaNama', base.sambutanKepalaSekolah.nama),
      jabatan: str('kepalaJabatan', base.sambutanKepalaSekolah.jabatan),
      salamPembuka: str('kepalaSalam', base.sambutanKepalaSekolah.salamPembuka),
      kutipanSingkat: str(
        'kepalaKutipan',
        base.sambutanKepalaSekolah.kutipanSingkat
      ),
      paragraf: strList('kepalaParagraf', base.sambutanKepalaSekolah.paragraf),
    },
    visiMisi: {
      visi: str('visi', base.visiMisi.visi),
      misi: strList('misi', base.visiMisi.misi),
    },
    statistik: [
      {
        label: 'Guru & Tendik',
        nilai: str('statGuru', base.statistik[0]?.nilai ?? '12'),
        keterangan: str('statGuruKet', base.statistik[0]?.keterangan ?? ''),
      },
      {
        label: 'Siswa Aktif',
        nilai: str('statSiswa', base.statistik[1]?.nilai ?? '186'),
        keterangan: str('statSiswaKet', base.statistik[1]?.keterangan ?? ''),
      },
      {
        label: 'Rombel',
        nilai: str('statRombel', base.statistik[2]?.nilai ?? '6'),
        keterangan: str('statRombelKet', base.statistik[2]?.keterangan ?? ''),
      },
    ],
    kontak: {
      alamatBaris1: str('alamatBaris1', base.kontak.alamatBaris1),
      alamatBaris2: str('alamatBaris2', base.kontak.alamatBaris2),
      jamLayanan: str('jamLayanan', base.kontak.jamLayanan),
      teleponTampil: str('teleponTampil', base.kontak.teleponTampil),
      whatsappNomor: str('whatsappNomor', base.kontak.whatsappNomor),
      whatsappPesanAwal: str(
        'whatsappPesanAwal',
        base.kontak.whatsappPesanAwal
      ),
      email: str('email', base.kontak.email),
    },
    aplikasiInternal: base.aplikasiInternal.map((app) => {
      if (app.id === 'app-didikin') {
        return { ...app, url: str('didikInUrl', app.url) };
      }
      if (app.id === 'app-sidia') {
        return { ...app, url: str('sidiaUrl', app.url) };
      }
      return app;
    }),
  };
}

export async function loadPublicSchoolData(
  fallbackData: DataSekolah = DATA_SEKOLAH,
  previousFlags?: {
    hasCloudProfile?: boolean;
    hasCloudApps?: boolean;
    hasCloudDocs?: boolean;
    mediaOverrides?: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>;
  }
): Promise<LoadedSchoolState> {
  let merged: DataSekolah = { ...fallbackData };
  let hasCloudProfile = previousFlags?.hasCloudProfile ?? false;
  let hasCloudApps = previousFlags?.hasCloudApps ?? false;
  let hasCloudDocs = previousFlags?.hasCloudDocs ?? false;
  const mediaOverrides: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>> = {
    ...(previousFlags?.mediaOverrides ?? {}),
  };
  const guruUrutanMap: Record<string, number> = {};

  const guruQuery = query(
    collection(db, 'guru'),
    where('kategori', 'in', GURU_KATEGORI_ALL),
    limit(50)
  );
  const pengumumanQuery = query(
    collection(db, 'pengumuman'),
    where('kategori', 'in', PENGUMUMAN_KATEGORI_ALL),
    limit(50)
  );
  const appQuery = query(
    collection(db, 'aplikasiInternal'),
    where('urutan', '>=', 0),
    where('urutan', '<=', 999),
    limit(50)
  );
  const dokQuery = query(
    collection(db, 'dokumentasi'),
    where('urutan', '>=', 0),
    where('urutan', '<=', 9999),
    limit(50)
  );

  // Jalankan seluruh pembacaan Firestore secara paralel agar jauh lebih cepat saat refresh
  const [
    profileResult,
    mediaResult,
    guruResult,
    pengumumanResult,
    appResult,
    dokResult,
  ] = await Promise.allSettled([
    getDoc(doc(db, 'schoolConfig', 'profile')),
    Promise.all(
      SCHOOL_MEDIA_SLOTS.map((slot) => getDoc(doc(db, 'schoolMedia', slot)))
    ),
    getDocs(guruQuery),
    getDocs(pengumumanQuery),
    getDocs(appQuery),
    getDocs(dokQuery),
  ]);

  if (profileResult.status === 'fulfilled') {
    const profileSnap = profileResult.value;
    if (profileSnap.exists()) {
      hasCloudProfile = true;
      merged = mergeProfileDoc(
        merged,
        profileSnap.data() as Record<string, unknown>
      );
    }
  } else {
    console.warn('Menggunakan profil sekolah sebelumnya:', profileResult.reason);
  }

  if (mediaResult.status === 'fulfilled') {
    const snaps = mediaResult.value;
    snaps.forEach((snap, idx) => {
      const slot = SCHOOL_MEDIA_SLOTS[idx];
      if (!snap.exists()) {
        delete mediaOverrides[slot];
        return;
      }
      const raw = snap.data() as { fotoUrl?: unknown; hidden?: unknown };
      const fotoUrl = typeof raw.fotoUrl === 'string' ? raw.fotoUrl : '';
      const hidden = raw.hidden === true;
      mediaOverrides[slot] = { fotoUrl, hidden };

      if (slot === 'hero') {
        merged = {
          ...merged,
          identitas: {
            ...merged.identitas,
            fotoHero: hidden ? '' : fotoUrl || merged.identitas.fotoHero,
          },
        };
      } else if (slot === 'kepala') {
        merged = {
          ...merged,
          sambutanKepalaSekolah: {
            ...merged.sambutanKepalaSekolah,
            foto: hidden ? '' : fotoUrl || merged.sambutanKepalaSekolah.foto,
          },
        };
      } else if (slot === 'sudut-baca') {
        merged = {
          ...merged,
          identitas: {
            ...merged.identitas,
            fotoSudutBaca: hidden
              ? ''
              : fotoUrl || merged.identitas.fotoSudutBaca,
          },
        };
      }
    });
  } else {
    console.warn('Gagal memuat foto halaman dari cloud:', mediaResult.reason);
  }

  if (guruResult.status === 'fulfilled') {
    const guruSnap = guruResult.value;
    if (!guruSnap.empty) {
      const items = guruSnap.docs.map((d) => {
        const raw = d.data() as {
          nama: string;
          jabatan: string;
          kategori: KategoriGuru;
          keterangan: string;
          pangkatGolongan?: unknown;
          nip?: unknown;
          accent: 'emerald' | 'gold';
          fotoUrl?: unknown;
          urutan?: number;
        };
        const urutan = typeof raw.urutan === 'number' ? raw.urutan : 99;
        guruUrutanMap[d.id] = urutan;
        const fotoUrl =
          typeof raw.fotoUrl === 'string' && raw.fotoUrl.trim().length > 0
            ? raw.fotoUrl.trim()
            : undefined;
        const pangkatGolongan =
          typeof raw.pangkatGolongan === 'string' &&
          raw.pangkatGolongan.trim().length > 0
            ? raw.pangkatGolongan.trim()
            : undefined;
        const nip =
          typeof raw.nip === 'string' && raw.nip.trim().length > 0
            ? raw.nip.trim()
            : undefined;
        return {
          id: d.id,
          nama: raw.nama,
          jabatan: raw.jabatan,
          kategori: raw.kategori,
          keterangan: raw.keterangan,
          ...(pangkatGolongan ? { pangkatGolongan } : {}),
          ...(nip ? { nip } : {}),
          accent: (raw.accent === 'gold' ? 'gold' : 'emerald') as 'emerald' | 'gold',
          ...(fotoUrl ? { fotoUrl } : {}),
          urutan,
        };
      });
      items.sort((a, b) => a.urutan - b.urutan);
      merged = {
        ...merged,
        guruDanTendik: items.map(({ urutan: _u, ...rest }) => rest),
      };
    } else if (hasCloudProfile) {
      merged = {
        ...merged,
        guruDanTendik: [],
      };
    }
  } else {
    console.warn('Menggunakan daftar guru sebelumnya:', guruResult.reason);
  }

  if (pengumumanResult.status === 'fulfilled') {
    const pengumumanSnap = pengumumanResult.value;
    if (!pengumumanSnap.empty) {
      const items: Pengumuman[] = pengumumanSnap.docs.map((d) => {
        const raw = d.data() as Omit<Pengumuman, 'id'> & { lampiranUrl?: unknown };
        const lampiranUrl =
          typeof raw.lampiranUrl === 'string' &&
          raw.lampiranUrl.trim().startsWith('https://')
            ? raw.lampiranUrl.trim()
            : undefined;
        return {
          id: d.id,
          judul: raw.judul,
          tanggal: raw.tanggal,
          kategori: raw.kategori,
          ringkasan: raw.ringkasan,
          isiLengkap: Array.isArray(raw.isiLengkap) ? raw.isiLengkap : [],
          penulis: raw.penulis,
          ...(lampiranUrl ? { lampiranUrl } : {}),
        };
      });
      items.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      merged = {
        ...merged,
        pengumuman: items,
      };
    } else if (hasCloudProfile) {
      merged = {
        ...merged,
        pengumuman: [],
      };
    }
  } else {
    console.warn(
      'Menggunakan daftar pengumuman sebelumnya:',
      pengumumanResult.reason
    );
  }

  if (appResult.status === 'fulfilled') {
    const appSnap = appResult.value;
    if (!appSnap.empty) {
      hasCloudApps = true;
      const items = appSnap.docs.map((d) => {
        const raw = d.data() as {
          nama: string;
          labelSingkat: string;
          deskripsi: string;
          url: string;
          aksiLabel: string;
          urutan?: number;
        };
        return {
          id: d.id,
          nama: raw.nama,
          labelSingkat: raw.labelSingkat,
          deskripsi: raw.deskripsi,
          url: raw.url,
          aksiLabel: raw.aksiLabel,
          urutan: typeof raw.urutan === 'number' ? raw.urutan : 99,
        };
      });
      items.sort((a, b) => a.urutan - b.urutan);
      merged = {
        ...merged,
        aplikasiInternal: items.map(({ urutan: _u, ...rest }) => rest),
      };
    }
  } else {
    console.warn(
      'Menggunakan daftar aplikasi internal sebelumnya:',
      appResult.reason
    );
  }

  if (dokResult.status === 'fulfilled') {
    const dokSnap = dokResult.value;
    if (!dokSnap.empty) {
      hasCloudDocs = true;
      const items = dokSnap.docs.map((d) => {
        const raw = d.data() as {
          judul: string;
          keterangan: string;
          tanggal: string;
          fotoUrl: string;
          fotoUrls?: unknown;
          urutan?: number;
        };
        const validFotoUrls = Array.isArray(raw.fotoUrls)
          ? raw.fotoUrls
              .filter(
                (u): u is string =>
                  typeof u === 'string' &&
                  u.trim().length >= 20 &&
                  (u.trim().startsWith('data:image/') ||
                    u.trim().startsWith('https://'))
              )
              .map((u) => u.trim())
              .slice(0, 5)
          : [];
        const coverUrl =
          typeof raw.fotoUrl === 'string' && raw.fotoUrl.trim().length >= 20
            ? raw.fotoUrl.trim()
            : validFotoUrls[0] ?? '';
        return {
          id: d.id,
          judul: raw.judul,
          keterangan: raw.keterangan,
          tanggal: raw.tanggal,
          fotoUrl: coverUrl,
          ...(validFotoUrls.length > 1 ? { fotoUrls: validFotoUrls } : {}),
          urutan: typeof raw.urutan === 'number' ? raw.urutan : 99,
        };
      });
      items.sort((a, b) => {
        const dateCmp = b.tanggal.localeCompare(a.tanggal);
        if (dateCmp !== 0) return dateCmp;
        return a.urutan - b.urutan;
      });
      merged = {
        ...merged,
        dokumentasi: items.map(({ urutan: _u, ...rest }) => rest),
      };
    } else if (hasCloudDocs) {
      merged = {
        ...merged,
        dokumentasi: [],
      };
    }
  } else {
    console.warn(
      'Gagal memuat dokumentasi kegiatan dari cloud:',
      dokResult.reason
    );
  }

  return {
    data: merged,
    hasCloudProfile,
    hasCloudApps,
    hasCloudDocs,
    mediaOverrides,
    guruUrutanMap,
  };
}

export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isValidAdminEmail(user.email)) return true;

  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function saveSchoolProfile(
  draft: SchoolProfileDraft,
  uid: string
): Promise<void> {
  const path = 'schoolConfig/profile';
  const payload = {
    nama: draft.nama.trim(),
    tagline: draft.tagline.trim(),
    subjudulLokasi: draft.subjudulLokasi.trim(),
    deskripsiSingkat: draft.deskripsiSingkat.trim(),
    tahunAjaran: draft.tahunAjaran.trim(),
    npsn: draft.npsn.trim(),
    akreditasi: draft.akreditasi.trim(),
    email: draft.email.trim(),
    kepalaNama: draft.kepalaNama.trim(),
    kepalaJabatan: draft.kepalaJabatan.trim(),
    kepalaSalam: draft.kepalaSalam.trim(),
    kepalaKutipan: draft.kepalaKutipan.trim(),
    kepalaParagraf: draft.kepalaParagraf.slice(0, 5),
    visi: draft.visi.trim(),
    misi: draft.misi.slice(0, 8),
    statGuru: draft.statGuru.trim(),
    statGuruKet: draft.statGuruKet.trim(),
    statSiswa: draft.statSiswa.trim(),
    statSiswaKet: draft.statSiswaKet.trim(),
    statRombel: draft.statRombel.trim(),
    statRombelKet: draft.statRombelKet.trim(),
    alamatBaris1: draft.alamatBaris1.trim(),
    alamatBaris2: draft.alamatBaris2.trim(),
    jamLayanan: draft.jamLayanan.trim(),
    teleponTampil: draft.teleponTampil.trim(),
    whatsappNomor: draft.whatsappNomor.trim(),
    whatsappPesanAwal: draft.whatsappPesanAwal.trim(),
    didikInUrl: draft.didikInUrl.trim(),
    sidiaUrl: draft.sidiaUrl.trim(),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    await setDoc(doc(db, 'schoolConfig', 'profile'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveGuru(
  guru: Omit<GuruTendik, 'id'> & { id?: string; urutan?: number },
  uid: string
): Promise<string> {
  const id = guru.id ? sanitizeDocId(guru.id) : sanitizeDocId(`g-${Date.now()}`);
  const ref = doc(db, 'guru', id);
  const path = `guru/${id}`;

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        nama: guru.nama.trim(),
        jabatan: guru.jabatan.trim(),
        kategori: guru.kategori,
        keterangan: guru.keterangan.trim(),
        pangkatGolongan: (guru.pangkatGolongan ?? '').trim(),
        nip: (guru.nip ?? '').trim(),
        accent: guru.accent ?? 'emerald',
        fotoUrl: (guru.fotoUrl ?? '').trim(),
        urutan: typeof guru.urutan === 'number' ? guru.urutan : 50,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        nama: guru.nama.trim(),
        jabatan: guru.jabatan.trim(),
        kategori: guru.kategori,
        keterangan: guru.keterangan.trim(),
        pangkatGolongan: (guru.pangkatGolongan ?? '').trim(),
        nip: (guru.nip ?? '').trim(),
        accent: guru.accent ?? 'emerald',
        fotoUrl: (guru.fotoUrl ?? '').trim(),
        urutan: typeof guru.urutan === 'number' ? guru.urutan : 50,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeGuru(id: string): Promise<void> {
  const path = `guru/${id}`;
  try {
    await deleteDoc(doc(db, 'guru', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePengumuman(
  item: Omit<Pengumuman, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = item.id ? sanitizeDocId(item.id) : sanitizeDocId(`p-${Date.now()}`);
  const ref = doc(db, 'pengumuman', id);
  const path = `pengumuman/${id}`;

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        judul: item.judul.trim(),
        tanggal: item.tanggal.trim(),
        kategori: item.kategori,
        ringkasan: item.ringkasan.trim(),
        isiLengkap: item.isiLengkap.slice(0, 10),
        penulis: item.penulis.trim(),
        lampiranUrl: (item.lampiranUrl ?? '').trim(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        judul: item.judul.trim(),
        tanggal: item.tanggal.trim(),
        kategori: item.kategori,
        ringkasan: item.ringkasan.trim(),
        isiLengkap: item.isiLengkap.slice(0, 10),
        penulis: item.penulis.trim(),
        lampiranUrl: (item.lampiranUrl ?? '').trim(),
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removePengumuman(id: string): Promise<void> {
  const path = `pengumuman/${id}`;
  try {
    await deleteDoc(doc(db, 'pengumuman', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAplikasiInternal(
  app: Omit<AplikasiInternal, 'id'> & { id?: string; urutan?: number },
  uid: string
): Promise<string> {
  const id = app.id
    ? sanitizeDocId(app.id)
    : sanitizeDocId(`app-${app.nama}-${Date.now()}`);
  const ref = doc(db, 'aplikasiInternal', id);
  const path = `aplikasiInternal/${id}`;

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        nama: app.nama.trim(),
        labelSingkat: app.labelSingkat.trim(),
        deskripsi: app.deskripsi.trim(),
        url: app.url.trim(),
        aksiLabel: app.aksiLabel.trim(),
        urutan: typeof app.urutan === 'number' ? app.urutan : 10,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        nama: app.nama.trim(),
        labelSingkat: app.labelSingkat.trim(),
        deskripsi: app.deskripsi.trim(),
        url: app.url.trim(),
        aksiLabel: app.aksiLabel.trim(),
        urutan: typeof app.urutan === 'number' ? app.urutan : 10,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAplikasiInternal(id: string): Promise<void> {
  const path = `aplikasiInternal/${id}`;
  try {
    await deleteDoc(doc(db, 'aplikasiInternal', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Menyimpan daftar aplikasi internal awal ke Firestore atas tindakan eksplisit admin.
 */
export async function seedInitialAppsToCloud(
  apps: AplikasiInternal[],
  uid: string
): Promise<void> {
  const path = 'batch/seedInitialApps';
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp() as unknown as Timestamp;

    apps.forEach((app, index) => {
      batch.set(doc(db, 'aplikasiInternal', sanitizeDocId(app.id)), {
        nama: app.nama,
        labelSingkat: app.labelSingkat,
        deskripsi: app.deskripsi,
        url: app.url,
        aksiLabel: app.aksiLabel,
        urutan: index + 1,
        authorId: uid,
        createdAt: now,
        updatedAt: now,
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveDokumentasi(
  dok: Omit<DokumentasiKegiatan, 'id'>,
  uid: string,
  existingId?: string,
  urutan = 10,
  idPrefix = 'dok'
): Promise<string> {
  const id = existingId
    ? sanitizeDocId(existingId)
    : sanitizeDocId(
        `${idPrefix}-${dok.tanggal}-${dok.judul}-${Date.now().toString(36)}`
      );
  const path = `dokumentasi/${id}`;
  const docRef = doc(db, 'dokumentasi', id);

  const normalizedFotos =
    Array.isArray(dok.fotoUrls) && dok.fotoUrls.length > 0
      ? dok.fotoUrls.map((u) => u.trim()).filter(Boolean).slice(0, 5)
      : dok.fotoUrl.trim()
        ? [dok.fotoUrl.trim()]
        : [];
  const coverUrl = normalizedFotos[0] ?? dok.fotoUrl.trim();
  const hasMultipleFotos = normalizedFotos.length > 1;

  try {
    if (existingId) {
      await updateDoc(docRef, {
        judul: dok.judul.trim(),
        keterangan: dok.keterangan.trim(),
        tanggal: dok.tanggal.trim(),
        fotoUrl: coverUrl,
        fotoUrls: hasMultipleFotos ? normalizedFotos : deleteField(),
        urutan: Math.max(0, Math.min(9999, Math.round(urutan))),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        judul: dok.judul.trim(),
        keterangan: dok.keterangan.trim(),
        tanggal: dok.tanggal.trim(),
        fotoUrl: coverUrl,
        ...(hasMultipleFotos ? { fotoUrls: normalizedFotos } : {}),
        urutan: Math.max(0, Math.min(9999, Math.round(urutan))),
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function removeDokumentasi(id: string): Promise<void> {
  const path = `dokumentasi/${id}`;
  try {
    await deleteDoc(doc(db, 'dokumentasi', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSchoolMedia(
  slot: SchoolMediaSlot,
  fotoUrl: string,
  hidden: boolean,
  uid: string
): Promise<void> {
  const path = `schoolMedia/${slot}`;
  try {
    await setDoc(doc(db, 'schoolMedia', slot), {
      fotoUrl: hidden ? '' : fotoUrl.trim(),
      hidden,
      authorId: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetSchoolMedia(slot: SchoolMediaSlot): Promise<void> {
  const path = `schoolMedia/${slot}`;
  try {
    await deleteDoc(doc(db, 'schoolMedia', slot));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Menyimpan seluruh data awal bawaan ke Firestore atas tindakan eksplisit admin.
 */
export async function seedInitialDataToCloud(
  currentData: DataSekolah,
  uid: string
): Promise<void> {
  const path = 'batch/seedInitialData';
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp() as unknown as Timestamp;
    const draft = extractProfileDraft(currentData);

    batch.set(doc(db, 'schoolConfig', 'profile'), {
      ...draft,
      updatedAt: now,
      updatedBy: uid,
    });

    currentData.guruDanTendik.forEach((guru, index) => {
      batch.set(doc(db, 'guru', sanitizeDocId(guru.id)), {
        nama: guru.nama,
        jabatan: guru.jabatan,
        kategori: guru.kategori,
        keterangan: guru.keterangan,
        accent: guru.accent ?? 'emerald',
        urutan: index + 1,
        authorId: uid,
        createdAt: now,
        updatedAt: now,
      });
    });

    currentData.pengumuman.forEach((p) => {
      batch.set(doc(db, 'pengumuman', sanitizeDocId(p.id)), {
        judul: p.judul,
        tanggal: p.tanggal,
        kategori: p.kategori,
        ringkasan: p.ringkasan,
        isiLengkap: p.isiLengkap.slice(0, 10),
        penulis: p.penulis,
        lampiranUrl: (p.lampiranUrl ?? '').trim(),
        authorId: uid,
        createdAt: now,
        updatedAt: now,
      });
    });

    currentData.aplikasiInternal.forEach((app, index) => {
      batch.set(doc(db, 'aplikasiInternal', sanitizeDocId(app.id)), {
        nama: app.nama,
        labelSingkat: app.labelSingkat,
        deskripsi: app.deskripsi,
        url: app.url,
        aksiLabel: app.aksiLabel,
        urutan: index + 1,
        authorId: uid,
        createdAt: now,
        updatedAt: now,
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
