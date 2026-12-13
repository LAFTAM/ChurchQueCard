# 주일 광고 큐카드 클라우드 동기화 앱 (Vercel + GitHub)

PC에서 작성·수정한 주일 광고 큐카드를 Vercel Blob 스토리지에 실시간 동기화하여 강대상 아이패드에서 즉시 확인할 수 있는 웹 애플리케이션입니다.

## 폴더 구조
- `index.html`: 아이패드 큐카드 뷰어 + 편집기 + PDF/인쇄 UI
- `api/sync.js`: Vercel Blob 저장 및 조회 서버리스 함수
- `package.json`: `@vercel/blob` 패키지 설정

## 배포 방법
1. 이 폴더 내 파일들을 GitHub 리포지토리에 업로드합니다.
2. Vercel에서 해당 GitHub 리포지토리를 Import하여 배포합니다.
3. Vercel 프로젝트의 **Storage** 탭에서 **Blob** 데이터베이스를 생성해 연결합니다.
4. (선택) **Settings -> Environment Variables**에 `ADMIN_PIN` 변수를 추가하면 수정 시 비밀번호 잠금을 사용할 수 있습니다.
