import { put, list } from '@vercel/blob';

export default async function handler(req, res) {
  // CORS 및 캐시 방지 헤더
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const BLOB_FILENAME = 'church-cuecard-data.json';

  try {
    // 1. 데이터 불러오기 (아이패드/PC 접속 시 최신 큐카드 조회)
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: BLOB_FILENAME });
      if (!blobs || blobs.length === 0) {
        return res.status(200).json({ data: null });
      }
      // 가장 최근 업로드된 파일 가져오기
      const latestBlob = blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0];
      const response = await fetch(latestBlob.url, { cache: 'no-store' });
      const json = await response.json();
      return res.status(200).json({ data: json, updatedAt: latestBlob.uploadedAt });
    }

    // 2. 데이터 저장하기 (클라우드 동기화)
    if (req.method === 'POST') {
      // 환경변수 ADMIN_PIN이 설정된 경우 비밀번호 검증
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
