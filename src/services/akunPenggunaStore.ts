import { deleteApp, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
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
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { AkunPengguna, PeranPengguna } from '../types/sekolah';
import type {
  AkunPenggunaCreateDraft,
  AkunPenggunaUpdateDraft,
} from '../utils/adminValidation';

const VALID_ROLES: PeranPengguna[] = ['Guru', 'Tendik', 'Operator', 'Pengguna'];

export function translateAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const message = error instanceof Error ? error.message : String(error ?? '');

  if (
    code === 'auth/operation-not-allowed' ||
    message.includes('operation-not-allowed')
  ) {
    return 'Metode login Email & Kata Sandi belum diaktifkan di Firebase Console. Buka Authentication → Sign-in method → aktifkan "Email/Password", lalu coba lagi.';
  }
  if (
    code === 'auth/email-already-in-use' ||
    message.includes('email-already-in-use')
  ) {
    return 'Email tersebut sudah terdaftar. Gunakan alamat email lain.';
  }
  if (code === 'auth/weak-password' || message.includes('weak-password')) {
    return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
  }
  if (code === 'auth/invalid-email' || message.includes('invalid-email')) {
    return 'Format alamat email tidak valid.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found' ||
    message.includes('invalid-credential')
  ) {
    return 'Email atau kata sandi tidak sesuai. Periksa kembali lalu coba lagi.';
  }
  if (
    code === 'auth/too-many-requests' ||
    message.includes('too-many-requests')
  ) {
    return 'Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.';
  }
  if (code === 'auth/user-disabled' || message.includes('user-disabled')) {
    return 'Akun ini sedang dinonaktifkan. Hubungi admin sekolah.';
  }
  return 'Terjadi kendala saat memproses akun. Silakan coba kembali.';
}

export async function loadAkunPenggunaList(): Promise<AkunPengguna[]> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return [];
  }
  const path = 'akunPengguna';
  try {
    const snap = await getDocs(
      query(collection(db, 'akunPengguna'), limit(100))
    );
    const items = snap.docs
      .map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const rawPeran = String(raw.peran ?? 'Pengguna') as PeranPengguna;
        return {
          id: d.id,
          email: typeof raw.email === 'string' ? raw.email : '',
          displayName: typeof raw.displayName === 'string' ? raw.displayName : '',
          peran: VALID_ROLES.includes(rawPeran) ? rawPeran : 'Pengguna',
          keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
          aktif: raw.aktif === true,
        };
      });
    items.sort((a, b) => a.displayName.localeCompare(b.displayName, 'id'));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadMyAkunPengguna(
  uid: string
): Promise<AkunPengguna | null> {
  try {
    const snap = await getDoc(doc(db, 'akunPengguna', uid));
    if (!snap.exists()) return null;
    const raw = snap.data() as Record<string, unknown>;
    const rawPeran = String(raw.peran ?? 'Pengguna') as PeranPengguna;
    return {
      id: snap.id,
      email: typeof raw.email === 'string' ? raw.email : '',
      displayName: typeof raw.displayName === 'string' ? raw.displayName : '',
      peran: VALID_ROLES.includes(rawPeran) ? rawPeran : 'Pengguna',
      keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
      aktif: raw.aktif === true,
    };
  } catch {
    return null;
  }
}

export async function createNonAdminAccount(
  draft: AkunPenggunaCreateDraft,
  adminUid: string
): Promise<AkunPengguna> {
  const email = draft.email.trim().toLowerCase();
  const displayName = draft.displayName.trim();
  const keterangan = draft.keterangan.trim();
  const tempAppName = `akun-creator-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const secondaryApp = initializeApp(firebaseConfig, tempAppName);
  const secondaryAuth = getAuth(secondaryApp);

  let newUid = '';
  try {
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      email,
      draft.password
    );
    newUid = credential.user.uid;
    await updateProfile(credential.user, { displayName });
  } catch (error) {
    throw new Error(translateAuthError(error));
  } finally {
    await firebaseSignOut(secondaryAuth).catch(() => {});
    await deleteApp(secondaryApp).catch(() => {});
  }

  const path = `akunPengguna/${newUid}`;
  try {
    await setDoc(doc(db, 'akunPengguna', newUid), {
      email,
      displayName,
      peran: draft.peran,
      keterangan,
      aktif: true,
      authorId: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: newUid,
      email,
      displayName,
      peran: draft.peran,
      keterangan,
      aktif: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAkunPengguna(
  id: string,
  draft: AkunPenggunaUpdateDraft
): Promise<void> {
  const path = `akunPengguna/${id}`;
  try {
    await updateDoc(doc(db, 'akunPengguna', id), {
      displayName: draft.displayName.trim(),
      peran: draft.peran,
      keterangan: draft.keterangan.trim(),
      aktif: draft.aktif,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeAkunPengguna(id: string): Promise<void> {
  const path = `akunPengguna/${id}`;
  try {
    await deleteDoc(doc(db, 'akunPengguna', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function sendMemberPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  } catch (error) {
    throw new Error(translateAuthError(error));
  }
}
