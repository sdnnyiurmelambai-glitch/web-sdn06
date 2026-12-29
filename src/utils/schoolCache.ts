import type {
  DataSekolah,
  HariEfektifBulanan,
  HariLiburItem,
  IzinOperasional,
  JadwalPentingItem,
  KaldikAgenda,
  SaprasItem,
  SchoolMediaEntry,
  SchoolMediaSlot,
  Siswa,
} from '../types/sekolah';

const CACHE_VERSION = 1;
const KEY_SCHOOL = 'sdn06_cache_v1_school';
const KEY_SISWA = 'sdn06_cache_v1_siswa';
const KEY_PROFIL_DETAIL = 'sdn06_cache_v1_profil_detail';
const KEY_KALDIK = 'sdn06_cache_v1_kaldik';
const MAX_INLINE_IMAGE_LEN = 60_000;

export interface CachedSchoolPayload {
  v: number;
  updatedAt: number;
  data: DataSekolah;
  hasCloudProfile: boolean;
  hasCloudApps: boolean;
  hasCloudDocs: boolean;
  mediaOverrides: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>>;
}

export interface CachedProfilDetailPayload {
  v: number;
  updatedAt: number;
  izinOperasional: IzinOperasional;
  saprasList: SaprasItem[];
}

export interface CachedKaldikPayload {
  v: number;
  updatedAt: number;
  agendaList: KaldikAgenda[];
  hariEfektifList: HariEfektifBulanan[];
  jadwalPentingList: JadwalPentingItem[];
  hariLiburList?: HariLiburItem[];
}

interface CachedArrayPayload<T> {
  v: number;
  updatedAt: number;
  items: T[];
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string): T | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { v?: number };
    if (!parsed || typeof parsed !== 'object' || parsed.v !== CACHE_VERSION) {
      return null;
    }
    return parsed as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isOversizedDataUrl(url: string | undefined): boolean {
  return Boolean(
    url && url.startsWith('data:image/') && url.length > MAX_INLINE_IMAGE_LEN
  );
}

/**
 * Menghapus gambar data-URL berukuran besar agar teks/daftar penting tetap muat di localStorage.
 */
export function slimSchoolPayloadForCache(
  payload: CachedSchoolPayload
): CachedSchoolPayload {
  const data = payload.data;
  const slimMedia: Partial<Record<SchoolMediaSlot, SchoolMediaEntry>> = {};
  (Object.keys(payload.mediaOverrides) as SchoolMediaSlot[]).forEach((slot) => {
    const entry = payload.mediaOverrides[slot];
    if (!entry) return;
    slimMedia[slot] = {
      hidden: entry.hidden,
      fotoUrl: isOversizedDataUrl(entry.fotoUrl) ? '' : entry.fotoUrl,
    };
  });

  return {
    ...payload,
    mediaOverrides: slimMedia,
    data: {
      ...data,
      identitas: {
        ...data.identitas,
        fotoHero: isOversizedDataUrl(data.identitas.fotoHero)
          ? ''
          : data.identitas.fotoHero,
        fotoSudutBaca: isOversizedDataUrl(data.identitas.fotoSudutBaca)
          ? ''
          : data.identitas.fotoSudutBaca,
      },
      sambutanKepalaSekolah: {
        ...data.sambutanKepalaSekolah,
        foto: isOversizedDataUrl(data.sambutanKepalaSekolah.foto)
          ? ''
          : data.sambutanKepalaSekolah.foto,
      },
      guruDanTendik: data.guruDanTendik.map((g) => ({
        ...g,
        ...(isOversizedDataUrl(g.fotoUrl) ? { fotoUrl: undefined } : {}),
      })),
      dokumentasi: data.dokumentasi.map((d) => ({
        ...d,
        fotoUrl: isOversizedDataUrl(d.fotoUrl) ? '' : d.fotoUrl,
        ...(d.fotoUrls
          ? {
              fotoUrls: d.fotoUrls.filter((u) => !isOversizedDataUrl(u)),
            }
          : {}),
      })),
    },
  };
}

export function readSchoolCache(): CachedSchoolPayload | null {
  const parsed = readJson<CachedSchoolPayload>(KEY_SCHOOL);
  if (!parsed || !parsed.data || !parsed.data.identitas) return null;
  return parsed;
}

export function writeSchoolCache(
  payload: Omit<CachedSchoolPayload, 'v' | 'updatedAt'>
): void {
  const full: CachedSchoolPayload = {
    v: CACHE_VERSION,
    updatedAt: Date.now(),
    ...payload,
  };
  if (writeJson(KEY_SCHOOL, full)) return;
  writeJson(KEY_SCHOOL, slimSchoolPayloadForCache(full));
}

export function readSiswaCache(): Siswa[] | null {
  const parsed = readJson<CachedArrayPayload<Siswa>>(KEY_SISWA);
  if (!parsed || !Array.isArray(parsed.items)) return null;
  return parsed.items;
}

export function writeSiswaCache(items: Siswa[]): void {
  const payload: CachedArrayPayload<Siswa> = {
    v: CACHE_VERSION,
    updatedAt: Date.now(),
    items,
  };
  writeJson(KEY_SISWA, payload);
}

export function readProfilDetailCache(): CachedProfilDetailPayload | null {
  const parsed = readJson<CachedProfilDetailPayload>(KEY_PROFIL_DETAIL);
  if (!parsed || !parsed.izinOperasional || !Array.isArray(parsed.saprasList)) {
    return null;
  }
  return parsed;
}

export function writeProfilDetailCache(
  izinOperasional: IzinOperasional,
  saprasList: SaprasItem[]
): void {
  const payload: CachedProfilDetailPayload = {
    v: CACHE_VERSION,
    updatedAt: Date.now(),
    izinOperasional,
    saprasList,
  };
  writeJson(KEY_PROFIL_DETAIL, payload);
}

export function readKaldikCache(): CachedKaldikPayload | null {
  const parsed = readJson<CachedKaldikPayload>(KEY_KALDIK);
  if (
    !parsed ||
    !Array.isArray(parsed.agendaList) ||
    !Array.isArray(parsed.hariEfektifList) ||
    !Array.isArray(parsed.jadwalPentingList)
  ) {
    return null;
  }
  return parsed;
}

export function writeKaldikCache(
  agendaList: KaldikAgenda[],
  hariEfektifList: HariEfektifBulanan[],
  jadwalPentingList: JadwalPentingItem[],
  hariLiburList: HariLiburItem[] = []
): void {
  const payload: CachedKaldikPayload = {
    v: CACHE_VERSION,
    updatedAt: Date.now(),
    agendaList,
    hariEfektifList,
    jadwalPentingList,
    hariLiburList,
  };
  writeJson(KEY_KALDIK, payload);
}

