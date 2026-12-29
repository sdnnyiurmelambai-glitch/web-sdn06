import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { JenisKelamin, Siswa, SiswaDraft } from '../types/sekolah';

const BATCH_LIMIT = 400;

function makeSiswaId(draft: SiswaDraft, index: number): string {
  const rombelSlug = draft.rombel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 12);
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `k${draft.kelas}-${rombelSlug || 'r'}-${index + 1}-${ts}${rand}`.slice(
    0,
    64
  );
}

export async function loadAllSiswa(fallback: Siswa[] = []): Promise<Siswa[]> {
  try {
    const q = query(
      collection(db, 'siswa'),
      where('kelas', '>=', 1),
      where('kelas', '<=', 6),
      limit(1000)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      return {
        id: d.id,
        kelas: typeof raw.kelas === 'number' ? raw.kelas : 1,
        rombel: typeof raw.rombel === 'string' ? raw.rombel : '1 A',
        noUrut: typeof raw.noUrut === 'number' ? raw.noUrut : 1,
        nama: typeof raw.nama === 'string' ? raw.nama : '',
        jenisKelamin: (raw.jenisKelamin === 'P' ? 'P' : 'L') as JenisKelamin,
        tempatLahir: typeof raw.tempatLahir === 'string' ? raw.tempatLahir : '',
        tanggalLahir:
          typeof raw.tanggalLahir === 'string' ? raw.tanggalLahir : '',
        nis: typeof raw.nis === 'string' ? raw.nis : '',
        nisn: typeof raw.nisn === 'string' ? raw.nisn : '',
      };
    });
  } catch (error) {
    console.warn('Gagal memuat daftar siswa dari cloud:', error);
    return fallback;
  }
}

export async function saveSiswa(
  draft: SiswaDraft,
  adminUid: string,
  existingId?: string
): Promise<string> {
  const id = existingId || makeSiswaId(draft, 0);
  const path = `siswa/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'siswa', id), {
        kelas: draft.kelas,
        rombel: draft.rombel.trim(),
        noUrut: Math.round(draft.noUrut),
        nama: draft.nama.trim(),
        jenisKelamin: draft.jenisKelamin,
        tempatLahir: draft.tempatLahir.trim(),
        tanggalLahir: draft.tanggalLahir.trim(),
        nis: draft.nis.trim(),
        nisn: draft.nisn.trim(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'siswa', id), {
        kelas: draft.kelas,
        rombel: draft.rombel.trim(),
        noUrut: Math.round(draft.noUrut),
        nama: draft.nama.trim(),
        jenisKelamin: draft.jenisKelamin,
        tempatLahir: draft.tempatLahir.trim(),
        tanggalLahir: draft.tanggalLahir.trim(),
        nis: draft.nis.trim(),
        nisn: draft.nisn.trim(),
        authorId: adminUid,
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

export async function removeSiswa(id: string): Promise<void> {
  const path = `siswa/${id}`;
  try {
    await deleteDoc(doc(db, 'siswa', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function removeSiswaBatch(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const path = 'batch/deleteSiswa';
  try {
    for (let i = 0; i < ids.length; i += BATCH_LIMIT) {
      const chunk = ids.slice(i, i + BATCH_LIMIT);
      const batch = writeBatch(db);
      chunk.forEach((id) => {
        batch.delete(doc(db, 'siswa', id));
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function importSiswaBatch(
  drafts: SiswaDraft[],
  adminUid: string,
  replaceMatchingRombels: boolean,
  existingList: Siswa[]
): Promise<number> {
  if (drafts.length === 0) return 0;
  const path = 'batch/importSiswa';
  try {
    if (replaceMatchingRombels) {
      const targetKeys = new Set(
        drafts.map((d) => `${d.kelas}::${d.rombel.toUpperCase()}`)
      );
      const toDelete = existingList
        .filter((s) => targetKeys.has(`${s.kelas}::${s.rombel.toUpperCase()}`))
        .map((s) => s.id);
      if (toDelete.length > 0) {
        await removeSiswaBatch(toDelete);
      }
    }

    for (let i = 0; i < drafts.length; i += BATCH_LIMIT) {
      const chunk = drafts.slice(i, i + BATCH_LIMIT);
      const batch = writeBatch(db);
      chunk.forEach((draft, idx) => {
        const id = makeSiswaId(draft, i + idx);
        batch.set(doc(db, 'siswa', id), {
          kelas: draft.kelas,
          rombel: draft.rombel.trim(),
          noUrut: Math.round(draft.noUrut),
          nama: draft.nama.trim(),
          jenisKelamin: draft.jenisKelamin,
          tempatLahir: draft.tempatLahir.trim(),
          tanggalLahir: draft.tanggalLahir.trim(),
          nis: draft.nis.trim(),
          nisn: draft.nisn.trim(),
          authorId: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    }

    return drafts.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
