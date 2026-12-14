# AI 신뢰성 사실 라벨 — holding-rights v1.2.0

- 종합 등급 **B** (최저 C) · claim 5 × TCM 6
- L1 0 · L2 5 · L3 0 · 실측 3 · 측정불가 2
- 전송 **remote** · 승인 게이트 읽기 자유 / 다른 사이트가 이 네트워크를 부를 때는 방문자 동의 카드 먼저 / 이 안내소는 허락을 대신하지 않음 · 강등 네트워크 미연결 → 게시한 규칙과 소장처 목록으로 화면에서 직접 검사 → 모델 미설정 → 키 없이 조건 검사만 동작

| claim | 값 | 등급 | 근거 |
|---|---|---|---|
| 소장처 7곳의 이용 조건만 게시하고, 나머지 124곳은 게시하지 않았다고 밝힌다 (L2/measured) | 7 곳 | B | https://github.com/changgi/holding-rights/blob/main/data/holders.json |
| 텍스트는 CC BY 4.0(출처 표기), 이미지는 소장처 동의 필요 — 두 규칙을 코드로 분리 (L2/code) | — | C | https://github.com/changgi/holding-rights/blob/main/rights.js |
| 사이트 액션 3종을 페이지와 다리(bridge)가 같은 이름·같은 답으로 제공 (L2/code) | 3 액션 | B | https://github.com/changgi/holding-rights/blob/main/site-actions.js |
| 회귀 테스트 7건 통과 · 실패 0건 (L2/measured) | 7 테스트 | B | https://github.com/changgi/holding-rights/blob/main/tests/rights.test.mjs |
| 이 안내소는 소장처를 대신해 허락하지 않는다 — 조건만 말하고, 허락은 소장처에 묻는다 (L2/code) | — | C | https://github.com/changgi/holding-rights/blob/main/data/holders.json |

## 측정불가 (감점 없음)
- 게시하지 않은 124곳의 조건 — 원문 확인 전 — 게시하지 않았다
- 다른 사이트가 이 네트워크를 부른 성공률(%) — 부르는 쪽 표본이 아직 1곳(판독 데스크)뿐
