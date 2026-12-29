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
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  HariEfektifBulanan,
  HariLiburItem,
  HariLiburJenis,
  HariLiburSumber,
  JadwalPentingItem,
  JadwalPentingKategori,
  KaldikAgenda,
  KaldikAgendaKategori,
  SemesterType,
} from '../types/sekolah';
import {
  HARI_LIBUR_JENIS_OPTIONS,
  HARI_LIBUR_SUMBER_OPTIONS,
  JADWAL_PENTING_KATEGORI_OPTIONS,
  KALDIK_AGENDA_KATEGORI_OPTIONS,
  sanitizeDocId,
  SEMESTER_OPTIONS,
} from '../utils/adminValidation';

// === 1. Agenda Semester ===
export async function loadAllKaldikAgenda(
  fallback: KaldikAgenda[] = []
): Promise<KaldikAgenda[]> {
  try {
    const q = query(
      collection(db, 'kaldikAgenda'),
      where('semester', 'in', SEMESTER_OPTIONS),
      limit(200)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const items = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const semester = SEMESTER_OPTIONS.includes(raw.semester as SemesterType)
        ? (raw.semester as SemesterType)
        : 'Ganjil';
      const kategori = KALDIK_AGENDA_KATEGORI_OPTIONS.includes(
        raw.kategori as KaldikAgendaKategori
      )
        ? (raw.kategori as KaldikAgendaKategori)
        : 'Akademik';
      return {
        id: d.id,
        semester,
        tahunAjaran:
          typeof raw.tahunAjaran === 'string' ? raw.tahunAjaran : '2026/2027',
        bulan: typeof raw.bulan === 'string' ? raw.bulan : '',
        tanggalMulai:
          typeof raw.tanggalMulai === 'string' ? raw.tanggalMulai : '',
        tanggalSelesai:
          typeof raw.tanggalSelesai === 'string' ? raw.tanggalSelesai : '',
        kegiatan: typeof raw.kegiatan === 'string' ? raw.kegiatan : '',
        kategori,
        keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
        urutan: typeof raw.urutan === 'number' ? raw.urutan : 50,
      };
    });
    items.sort((a, b) => {
      if (a.tanggalMulai !== b.tanggalMulai) {
        return a.tanggalMulai.localeCompare(b.tanggalMulai);
      }
      return a.urutan - b.urutan;
    });
    return items;
  } catch (error) {
    console.warn('Gagal memuat agenda semester:', error);
    return fallback;
  }
}

export async function saveKaldikAgenda(
  item: Omit<KaldikAgenda, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = item.id
    ? sanitizeDocId(item.id)
    : sanitizeDocId(`ag-${item.semester}-${Date.now().toString(36)}`);
  const ref = doc(db, 'kaldikAgenda', id);
  const path = `kaldikAgenda/${id}`;
  const urutan = Math.max(0, Math.min(999, Math.round(item.urutan ?? 50)));

  try {
    if (item.id) {
      await updateDoc(ref, {
        semester: item.semester,
        tahunAjaran: item.tahunAjaran.trim(),
        bulan: item.bulan.trim(),
        tanggalMulai: item.tanggalMulai.trim(),
        tanggalSelesai: item.tanggalSelesai.trim(),
        kegiatan: item.kegiatan.trim(),
        kategori: item.kategori,
        keterangan: item.keterangan.trim(),
        urutan,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        semester: item.semester,
        tahunAjaran: item.tahunAjaran.trim(),
        bulan: item.bulan.trim(),
        tanggalMulai: item.tanggalMulai.trim(),
        tanggalSelesai: item.tanggalSelesai.trim(),
        kegiatan: item.kegiatan.trim(),
        kategori: item.kategori,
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

export async function removeKaldikAgenda(id: string): Promise<void> {
  const path = `kaldikAgenda/${id}`;
  try {
    await deleteDoc(doc(db, 'kaldikAgenda', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// === 2. Hari Efektif Bulanan ===
export async function loadAllHariEfektif(
  fallback: HariEfektifBulanan[] = []
): Promise<HariEfektifBulanan[]> {
  try {
    const q = query(
      collection(db, 'hariEfektif'),
      where('semester', 'in', SEMESTER_OPTIONS),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const items = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const semester = SEMESTER_OPTIONS.includes(raw.semester as SemesterType)
        ? (raw.semester as SemesterType)
        : 'Ganjil';
      return {
        id: d.id,
        semester,
        tahunAjaran:
          typeof raw.tahunAjaran === 'string' ? raw.tahunAjaran : '2026/2027',
        bulan: typeof raw.bulan === 'string' ? raw.bulan : '',
        jumlahHariEfektif:
          typeof raw.jumlahHariEfektif === 'number' ? raw.jumlahHariEfektif : 0,
        jumlahHariLibur:
          typeof raw.jumlahHariLibur === 'number' ? raw.jumlahHariLibur : 0,
        jumlahMingguEfektif:
          typeof raw.jumlahMingguEfektif === 'number'
            ? raw.jumlahMingguEfektif
            : 0,
        keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
        urutan: typeof raw.urutan === 'number' ? raw.urutan : 50,
      };
    });
    items.sort((a, b) => {
      if (a.semester !== b.semester) {
        return a.semester === 'Ganjil' ? -1 : 1;
      }
      if (a.urutan !== b.urutan) return a.urutan - b.urutan;
      return a.bulan.localeCompare(b.bulan, 'id');
    });
    return items;
  } catch (error) {
    console.warn('Gagal memuat hari efektif:', error);
    return fallback;
  }
}

export async function saveHariEfektif(
  item: Omit<HariEfektifBulanan, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = item.id
    ? sanitizeDocId(item.id)
    : sanitizeDocId(
        `he-${item.semester}-${item.bulan}-${Date.now().toString(36)}`
      );
  const ref = doc(db, 'hariEfektif', id);
  const path = `hariEfektif/${id}`;
  const urutan = Math.max(0, Math.min(99, Math.round(item.urutan ?? 1)));
  const jumlahHariEfektif = Math.max(
    0,
    Math.min(31, Math.round(item.jumlahHariEfektif))
  );
  const jumlahHariLibur = Math.max(
    0,
    Math.min(31, Math.round(item.jumlahHariLibur))
  );
  const jumlahMingguEfektif = Math.max(
    0,
    Math.min(6, Math.round(item.jumlahMingguEfektif))
  );

  try {
    if (item.id) {
      await updateDoc(ref, {
        semester: item.semester,
        tahunAjaran: item.tahunAjaran.trim(),
        bulan: item.bulan.trim(),
        jumlahHariEfektif,
        jumlahHariLibur,
        jumlahMingguEfektif,
        keterangan: item.keterangan.trim(),
        urutan,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        semester: item.semester,
        tahunAjaran: item.tahunAjaran.trim(),
        bulan: item.bulan.trim(),
        jumlahHariEfektif,
        jumlahHariLibur,
        jumlahMingguEfektif,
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

export async function removeHariEfektif(id: string): Promise<void> {
  const path = `hariEfektif/${id}`;
  try {
    await deleteDoc(doc(db, 'hariEfektif', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// === 3. Jadwal Kegiatan Penting ===
export async function loadAllJadwalPenting(
  fallback: JadwalPentingItem[] = []
): Promise<JadwalPentingItem[]> {
  try {
    const q = query(
      collection(db, 'jadwalPenting'),
      where('kategori', 'in', JADWAL_PENTING_KATEGORI_OPTIONS),
      limit(150)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const items = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const kategori = JADWAL_PENTING_KATEGORI_OPTIONS.includes(
        raw.kategori as JadwalPentingKategori
      )
        ? (raw.kategori as JadwalPentingKategori)
        : 'Lainnya';
      return {
        id: d.id,
        judul: typeof raw.judul === 'string' ? raw.judul : '',
        tanggal: typeof raw.tanggal === 'string' ? raw.tanggal : '',
        waktu: typeof raw.waktu === 'string' ? raw.waktu : '',
        lokasi: typeof raw.lokasi === 'string' ? raw.lokasi : '',
        peserta: typeof raw.peserta === 'string' ? raw.peserta : '',
        kategori,
        penanggungJawab:
          typeof raw.penanggungJawab === 'string' ? raw.penanggungJawab : '',
        keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
      };
    });
    items.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    return items;
  } catch (error) {
    console.warn('Gagal memuat jadwal kegiatan penting:', error);
    return fallback;
  }
}

export async function saveJadwalPenting(
  item: Omit<JadwalPentingItem, 'id'> & { id?: string },
  uid: string
): Promise<string> {
  const id = item.id
    ? sanitizeDocId(item.id)
    : sanitizeDocId(`jp-${item.judul}-${Date.now().toString(36)}`);
  const ref = doc(db, 'jadwalPenting', id);
  const path = `jadwalPenting/${id}`;

  try {
    if (item.id) {
      await updateDoc(ref, {
        judul: item.judul.trim(),
        tanggal: item.tanggal.trim(),
        waktu: item.waktu.trim(),
        lokasi: item.lokasi.trim(),
        peserta: item.peserta.trim(),
        kategori: item.kategori,
        penanggungJawab: item.penanggungJawab.trim(),
        keterangan: item.keterangan.trim(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        judul: item.judul.trim(),
        tanggal: item.tanggal.trim(),
        waktu: item.waktu.trim(),
        lokasi: item.lokasi.trim(),
        peserta: item.peserta.trim(),
        kategori: item.kategori,
        penanggungJawab: item.penanggungJawab.trim(),
        keterangan: item.keterangan.trim(),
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

export async function removeJadwalPenting(id: string): Promise<void> {
  const path = `jadwalPenting/${id}`;
  try {
    await deleteDoc(doc(db, 'jadwalPenting', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// === 4. Kalender Hari Libur & Cuti Bersama ===
export async function loadAllHariLibur(
  fallback: HariLiburItem[] = []
): Promise<HariLiburItem[]> {
  try {
    const q = query(
      collection(db, 'hariLibur'),
      where('jenis', 'in', HARI_LIBUR_JENIS_OPTIONS),
      limit(250)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const items = snap.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const jenis = HARI_LIBUR_JENIS_OPTIONS.includes(
        raw.jenis as HariLiburJenis
      )
        ? (raw.jenis as HariLiburJenis)
        : 'Perubahan/Lainnya';
      const sumber = HARI_LIBUR_SUMBER_OPTIONS.includes(
        raw.sumber as HariLiburSumber
      )
        ? (raw.sumber as HariLiburSumber)
        : 'Manual';
      return {
        id: d.id,
        tanggal: typeof raw.tanggal === 'string' ? raw.tanggal : '',
        tanggalSelesai:
          typeof raw.tanggalSelesai === 'string' ? raw.tanggalSelesai : '',
        nama: typeof raw.nama === 'string' ? raw.nama : '',
        jenis,
        sumber,
        keterangan: typeof raw.keterangan === 'string' ? raw.keterangan : '',
        aktif: typeof raw.aktif === 'boolean' ? raw.aktif : true,
      };
    });
    items.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    return items;
  } catch (error) {
    console.warn('Gagal memuat daftar hari libur:', error);
    return fallback;
  }
}

export async function saveHariLibur(
  item: Omit<HariLiburItem, 'id'> & { id?: string },
  uid: string,
  existsInCloud: boolean
): Promise<string> {
  const id = item.id
    ? sanitizeDocId(item.id)
    : sanitizeDocId(`lbr-${item.tanggal}-${Date.now().toString(36)}`);
  const ref = doc(db, 'hariLibur', id);
  const path = `hariLibur/${id}`;

  try {
    if (existsInCloud) {
      await updateDoc(ref, {
        tanggal: item.tanggal.trim(),
        tanggalSelesai: item.tanggalSelesai.trim(),
        nama: item.nama.trim(),
        jenis: item.jenis,
        sumber: item.sumber,
        keterangan: item.keterangan.trim(),
        aktif: item.aktif,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        tanggal: item.tanggal.trim(),
        tanggalSelesai: item.tanggalSelesai.trim(),
        nama: item.nama.trim(),
        jenis: item.jenis,
        sumber: item.sumber,
        keterangan: item.keterangan.trim(),
        aktif: item.aktif,
        authorId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      existsInCloud ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function removeHariLibur(id: string): Promise<void> {
  const path = `hariLibur/${id}`;
  try {
    await deleteDoc(doc(db, 'hariLibur', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

