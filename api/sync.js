import { put, list } from '@vercel/blob';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const BLOB_FILENAME = 'church-cuecard-data.json';

  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: BLOB_FILENAME });
      if (!blobs || blobs.length === 0) {
        return res.status(200).json({ data: null });
      }
      const latestBlob = blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0];
      const response = await fetch(latestBlob.url, { cache: 'no-store' });
      const json = await response.json();
      return res.status(200).json({ data: json, updatedAt: latestBlob.uploadedAt });
    }

    if (req.method === 'POST') {
      const serverPin = process.env.ADMIN_PIN;
      const clientPin = req.headers['x-admin-pin'];
      if (serverPin && serverPin !== clientPin) {
        return res.status(401).json({ error: '관리자 PIN 번호가 일치하지 않습니다.' });
      }

      const payload = req.body;
      const blob = await put(BLOB_FILENAME, JSON.stringify(payload), {
        access: 'public',
        addRandomSuffix: false,
        contentType: 'application/json',
      });

      return res.status(200).json({ success: true, url: blob.url, updatedAt: new Date().toISOString() });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Sync Error:', error);
    return res.status(500).json({ error: error.message || '서버 동기화 오류가 발생했습니다.' });
  }
}
