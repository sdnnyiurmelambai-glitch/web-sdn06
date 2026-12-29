import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  IzinOperasional,
  SaprasItem,
  SaprasKategori,
  SaprasKondisi,
} from '../types/sekolah';
import {
  SAPRAS_KATEGORI_OPTIONS,
  SAPRAS_KONDISI_OPTIONS,
  sanitizeDocId,
} from '../utils/adminValidation';

export const EMPTY_IZIN_OPERASIONAL: IzinOperasional = {
  nomorSk: '',
  tanggalSk: '',
  penerbit: '',
  status: '',
  keterangan: '',
  dokumenUrl: '',
};

export async function loadIzinOperasional(
  fallback: IzinOperasional = EMPTY_IZIN_OPERASIONAL
): Promise<IzinOperasional> {
  try {
    const snap = await getDoc(doc(db, 'schoolConfig', 'izinOperasional'));
    if (!snap.exists()) return EMPTY_IZIN_OPERASIONAL;
    const raw = snap.data() as Record<string, unknown>;
    const dokumenUrl =
      typeof raw.dokumenUrl === 'string' &&
      raw.dokumenUrl.trim().startsWith('https://')
        ? raw.dokumenUrl.trim()
        : '';
    return {
      nomorSk: typeof raw.nomorSk === 'string' ? raw.nomorSk : '',
      tanggalSk: typeof raw.tanggalSk === 'string' ? raw.tanggalSk : '',
      penerbit: typeof raw.penerbit === 'string' ? raw.penerbit : '',
      status: typeof raw.status === 'string' ? raw.status : '',
      keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
      dokumenUrl,
    };
  } catch (error) {
    console.warn('Gagal memuat data izin operasional:', error);
    return fallback;
  }
}

export async function saveIzinOperasional(
  draft: IzinOperasional,
  uid: string
): Promise<void> {
  const path = 'schoolConfig/izinOperasional';
  try {
    await setDoc(doc(db, 'schoolConfig', 'izinOperasional'), {
      nomorSk: draft.nomorSk.trim(),
      tanggalSk: draft.tanggalSk.trim(),
      penerbit: draft.penerbit.trim(),
      status: draft.status.trim(),
      keterangan: draft.keterangan.trim(),
      dokumenUrl: (draft.dokumenUrl ?? '').trim(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadAllSapras(
  fallback: SaprasItem[] = []
): Promise<SaprasItem[]> {
  try {
    const q = query(
      collection(db, 'sapras'),
      where('kondisi', 'in', SAPRAS_KONDISI_OPTIONS),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const items = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const kategori = SAPRAS_KATEGORI_OPTIONS.includes(
        raw.kategori as SaprasKategori
      )
        ? (raw.kategori as SaprasKategori)
        : 'Lainnya';
      const kondisi = SAPRAS_KONDISI_OPTIONS.includes(
        raw.kondisi as SaprasKondisi
      )
        ? (raw.kondisi as SaprasKondisi)
        : 'Baik';
      return {
        id: d.id,
        nama: typeof raw.nama === 'string' ? raw.nama : '',
        kategori,
        jumlah: typeof raw.jumlah === 'number' ? raw.jumlah : 0,
        satuan: typeof raw.satuan === 'string' ? raw.satuan : 'Unit',
        kondisi,
        keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
        urutan: typeof raw.urutan === 'number' ? raw.urutan : 99,
      };
    });
    items.sort((a, b) => {
      if (a.urutan !== b.urutan) return a.urutan - b.urutan;
      return a.nama.localeCompare(b.nama, 'id');
    });
    return items.map(({ urutan: _u, ...rest }) => rest);
  } catch (error) {
    console.warn('Gagal memuat data sapras:', error);
    return fallback;
  }
}

export async function saveSaprasItem(
  item: Omit<SaprasItem, 'id'> & { id?: string; urutan?: number },
  uid: string
): Promise<string> {
  const id = item.id
    ? sanitizeDocId(item.id)
    : sanitizeDocId(`sp-${item.nama}-${Date.now().toString(36)}`);
  const ref = doc(db, 'sapras', id);
  const path = `sapras/${id}`;
  const urutan = Math.max(0, Math.min(999, Math.round(item.urutan ?? 50)));
  const jumlah = Math.max(0, Math.min(99999, Math.round(item.jumlah)));

  try {
    if (item.id) {
      await updateDoc(ref, {
        nama: item.nama.trim(),
        kategori: item.kategori,
        jumlah,
        satuan: item.satuan.trim(),
        kondisi: item.kondisi,
        keterangan: item.keterangan.trim(),
        urutan,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        nama: item.nama.trim(),
        kategori: item.kategori,
        jumlah,
        satuan: item.satuan.trim(),
        kondisi: item.kondisi,
        keterangan: item.keterangan.trim(),
        urutan,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      item.id ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function removeSaprasItem(id: string): Promise<void> {
  const path = `sapras/${id}`;
  try {
    await deleteDoc(doc(db, 'sapras', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
