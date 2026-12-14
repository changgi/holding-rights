# W-01 — 다른 사이트가 부르는 네트워크 주소가 404였다

| 칸 | 내용 |
|---|---|
| 증상·오차 | README·`.well-known` 이 공개 주소로 적은 `https://holding-rights.vercel.app/holding_rights` 가 **HTTP 404**. 판독 데스크가 이 네트워크를 부르는 첫 요청에서 실패한다. |
| 원인 | 게시된 파일 이름은 `holding_rights.network.json` 인데 매니페스트의 `url` 은 확장자 없는 `holding_rights`. 정적 호스팅은 확장자 없는 경로를 파일로 찾지 못한다. |
| 수정 | ① 같은 내용의 확장자 없는 사본 `holding_rights` 를 배포하고 ② `vercel.json` 에 rewrite(`/holding_rights` → `/holding_rights.network.json`)와 CORS 헤더를 넣어 두 경로 모두에서 응답하게 했다. |
| 측정 | 수정 전 **404** → 수정 후 **200** (curl). 응답 본문은 `holding_rights.network.json` 과 바이트 단위로 같다. |
| 남은 한계 | GitHub Pages 미러는 rewrite 가 없어 확장자 없는 사본 파일에만 의존한다. 1순위 주소는 Vercel 로 안내한다. |
