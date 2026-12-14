# 철회·수정 기록 — holding-rights · 소장처 권리 안내소 (Open Agentic Web Challenge 2026 출품작)

- 공개 철회 **3건** 수정 2 · 보류 1
- 판정 대조 0건 · 판정 **PASS** · 엔진 1.0.0

| 항목 | 이전 판정 | 현재 | 사유 | 근거 | 확인일 |
|---|---|---|---|---|---|
| 다른 사이트가 부르는 네트워크 주소 `https://holding-rights.vercel.app/holding_rights` (`R-01`) | 확실(README·.well-known 에 공개 주소로 기재) | 수정 | 실제로는 404 였다. 확장자 없는 사본을 배포하고 vercel.json rewrite 를 더해 같은 주소가 네트워크 정의를 돌려주게 고쳤다 — 부를 수 없는 주소를 공개 주소로 적어 둔 것이 잘못이었다. | vercel.json · holding_rights (확장자 없는 사본) · docs/wiki/W-01-network-url-404.md | 2026-12-15 |
| «CC BY 4.0 이면 문서 이미지도 실을 수 있다»로 읽히던 표기 (`R-02`) | 확실 | 수정 | CC BY 4.0 은 판독·번역·해제 텍스트에만 적용된다. 이미지는 소장처 동의가 필요하고 이 안내소는 그 동의를 대신하지 않는다 — 화면에서 두 규칙을 분리하고 판정을 코드로 고정했다. | data/holders.json rules.image · index.html #rules | 2026-12-15 |
| 데이터셋 131곳 가운데 7곳만 게시한 상태 (`R-03`) | 게시(7곳) | 보류 | 나머지 124곳의 이용 조건은 원문을 확인하지 않아 게시하지 않았다. «조건이 없다»가 아니라 «아직 확인하지 않았다»이므로 화면과 라벨에 그대로 적는다. | data/holders.json corpus.publishedHolders · index.html #holders 힌트 | 2026-12-15 |

판정: 철회 항목이 결과·페이지에 남아 있지 않고, 사유·근거·확인일이 공개되어 있다.
