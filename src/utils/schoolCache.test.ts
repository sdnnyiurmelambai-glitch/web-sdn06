import assert from 'node:assert/strict';
import test from 'node:test';
import { DATA_SEKOLAH } from '../data/sekolah';
import {
  slimSchoolPayloadForCache,
  type CachedSchoolPayload,
} from './schoolCache';

test('slimSchoolPayloadForCache strips oversized data URLs while keeping text and small URLs', () => {
  const bigDataUrl = `data:image/jpeg;base64,${'A'.repeat(70_000)}`;
  const smallDataUrl = `data:image/webp;base64,${'B'.repeat(200)}`;
  const httpsUrl = 'https://example.com/foto.jpg';

  const payload: CachedSchoolPayload = {
    v: 1,
    updatedAt: 123,
    hasCloudProfile: true,
    hasCloudApps: true,
    hasCloudDocs: true,
    mediaOverrides: {
      hero: { fotoUrl: bigDataUrl, hidden: false },
      kepala: { fotoUrl: httpsUrl, hidden: false },
    },
    data: {
      ...DATA_SEKOLAH,
      identitas: {
        ...DATA_SEKOLAH.identitas,
        nama: 'SDN 06 Nyiur Melambai Terbaru',
        fotoHero: bigDataUrl,
        fotoSudutBaca: httpsUrl,
      },
      guruDanTendik: [
        {
          id: 'g-custom',
          nama: 'Guru Terbaru, S.Pd.',
          jabatan: 'Guru Kelas 1',
          kategori: 'Guru Kelas',
          keterangan: 'Wali Kelas 1A',
          fotoUrl: bigDataUrl,
        },
        {
          id: 'g-small',
          nama: 'Guru Kecil, S.Pd.',
          jabatan: 'Guru Kelas 2',
          kategori: 'Guru Kelas',
          keterangan: 'Wali Kelas 2A',
          fotoUrl: smallDataUrl,
        },
      ],
      dokumentasi: [
        {
          id: 'dok-1',
          judul: 'Upacara',
          keterangan: 'Senin pagi',
          tanggal: '2026-12-01',
          fotoUrl: bigDataUrl,
          fotoUrls: [bigDataUrl, httpsUrl],
        },
      ],
    },
  };

  const slimmed = slimSchoolPayloadForCache(payload);
  assert.equal(slimmed.data.identitas.nama, 'SDN 06 Nyiur Melambai Terbaru');
  assert.equal(slimmed.data.identitas.fotoHero, '');
  assert.equal(slimmed.data.identitas.fotoSudutBaca, httpsUrl);
  assert.equal(slimmed.mediaOverrides.hero?.fotoUrl, '');
  assert.equal(slimmed.mediaOverrides.kepala?.fotoUrl, httpsUrl);
  assert.equal(slimmed.data.guruDanTendik[0].nama, 'Guru Terbaru, S.Pd.');
  assert.equal(slimmed.data.guruDanTendik[0].fotoUrl, undefined);
  assert.equal(slimmed.data.guruDanTendik[1].fotoUrl, smallDataUrl);
  assert.equal(slimmed.data.dokumentasi[0].fotoUrl, '');
  assert.deepEqual(slimmed.data.dokumentasi[0].fotoUrls, [httpsUrl]);
});
