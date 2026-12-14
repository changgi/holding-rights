# 소장처 권리 안내소 · Holding Rights Desk

고문서 소장처의 **이용 조건**과 **출처 표기**를 게시하고, 다른 사이트의 에이전트가 그 조건을 **규칙으로 적용**해 답해 주는 오픈 에이전틱 웹사이트입니다.
[Open Agentic Web MVP Profile 0.3](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)을 따릅니다.

- 사이트: https://holding-rights.vercel.app/ (Vercel) · 미러 https://changgi.github.io/holding-rights/ (GitHub Pages)
- 영문판: https://holding-rights.vercel.app/?lang=en (같은 주소의 `?lang=en` — 문장 사전 `i18n.js`, 외부 요청 0건, 소장처 7곳의 영문 이름·분류·지역과 규칙 문구 포함)
- 네트워크 정의: [`holding_rights.network.json`](holding_rights.network.json) · 매니페스트: [`agent-manifest.json`](agent-manifest.json)
- 이 네트워크를 부르는 곳: **판독 데스크** — https://changgi.github.io/reading-desk/
- 네트워크 URL(다른 출처): `https://holding-rights.vercel.app/holding_rights`

## 무엇을 하나

소장처 자료를 카드·논문·수업 자료에 실을 때 마지막에 남는 질문은 "이미지도 실어도 되나?"입니다.
그 답은 서비스 약관이 아니라 **소장처**가 정합니다. 이 안내소는 한국학중앙연구원 한국고문서자료관이 공개한 이용 조건만 게시합니다.

- **텍스트**(판독·번역·해제·이야기): 출처를 밝히면 **CC BY 4.0**으로 인용할 수 있습니다.
- **이미지**: **소장처의 동의**가 필요합니다. 이 안내소는 그 동의를 대신하지 않습니다.
- **출처 표기**: `{소장처} 소장 · 한국학중앙연구원 한국고문서자료관`

판정은 **코드**가 합니다(공개된 조건에 규칙 적용). 모델은 그 판정과 이유를 설명만 합니다. AI 키 없이도 ‘인용 조건 검사’가 동작합니다.

## 제작 배선도 · 위키 · 검수

단계별 실제 코드·실측값·실패 기록·검수표·AI 경계를 한 페이지에 둡니다 —
**[showcase.html](https://holding-rights.vercel.app/showcase.html)** (`astra-showcase` 5원칙 · 100.0 A+ · 위키 3편 · 배선도 6단계 · REVIEW 4단계).

## 신뢰 라벨 (AI-TFL)

이 안내소가 «무엇을 게시했고 무엇을 아직 모르는지»를 영양성분표처럼 찍어 둡니다. 라벨은 손으로 쓰지 않고
`docs/claims.json` 에서 계산합니다.

> 종합 등급 **B** (최저 C) · claim 5 × TCM 6
> L1 0 · L2 5 · L3 0 · 실측 3 · 측정불가 2
> 전송 **remote** · 승인 게이트 읽기 자유 / 다른 사이트가 이 네트워크를 부를 때는 방문자 동의 카드 먼저 / 이 안내소는 허락을 대신하지 않음 · 강등 네트워크 미연결 → 게시한 규칙과 소장처 목록으로 화면에서 직접 검사 → 모델 미설정 → 키 없이 조건 검사만 동작

| claim | 값 | 등급 | 근거 |
|---|---|---|---|
| 소장처 7곳의 이용 조건만 게시하고, 나머지 124곳은 게시하지 않았다고 밝힌다 (L2/measured) | 7 곳 | B | https://github.com/changgi/holding-rights/blob/main/data/holders.json |
| 텍스트는 CC BY 4.0(출처 표기), 이미지는 소장처 동의 필요 — 두 규칙을 코드로 분리 (L2/code) | — | C | https://github.com/changgi/holding-rights/blob/main/rights.js |
| 사이트 액션 3종을 페이지와 다리(bridge)가 같은 이름·같은 답으로 제공 (L2/code) | 3 액션 | B | https://github.com/changgi/holding-rights/blob/main/site-actions.js |
| 회귀 테스트 7건 통과 · 실패 0건 (L2/measured) | 7 테스트 | B | https://github.com/changgi/holding-rights/blob/main/tests/rights.test.mjs |
| 이 안내소는 소장처를 대신해 허락하지 않는다 — 조건만 말하고, 허락은 소장처에 묻는다 (L2/code) | — | C | https://github.com/changgi/holding-rights/blob/main/data/holders.json |


### 측정불가 (감점 없음)
> 게시하지 않은 124곳의 조건 — 원문 확인 전 — 게시하지 않았다
> 다른 사이트가 이 네트워크를 부른 성공률(%) — 부르는 쪽 표본이 아직 1곳(판독 데스크)뿐

```
python3 tools/claims_measure.py                 # 게시 범위·액션·테스트를 다시 센다
python3 ../ai-dev-toolkit/skills/fact-label/scripts/fact_label.py \
  --claims docs/claims.json --out docs --check  # 위반 있으면 실패
```

### 철회·보류 기록 — 재검토 3건 (보류 1 · 수정 2 · 철회 0)

| 항목 | 이전 | 현재 | 확인일 |
|---|---|---|---|
| 네트워크 공개 주소 404 (`/holding_rights`) | 확실 | 수정 | 2026-12-15 |
| «CC BY 4.0 이면 이미지도» 오해 | 확실 | 수정 | 2026-12-15 |
| 131곳 중 7곳만 게시 | 게시(7곳) | 보류 | 2026-12-15 |

원문: [`docs/retracted.json`](docs/retracted.json) · [`docs/retracted.md`](docs/retracted.md)

## 파일

```
index.html              페이지 (조건 검사 폼·소장처 목록·규칙)
styles.css              스타일 (외부 폰트·CDN 0)
rights.js               게시 데이터 + 규칙 엔진 (페이지·액션·다리가 함께 씀)
script.js               페이지 객체(App.page)
site-actions.js         사이트 액션 3종 등록 (website_*)
bridge/bridge-actions.js 다른 사이트에 공유하는 읽기 3종 (callerOrigins: "*")
site.js                 런타임 부팅
holding_rights.hocon    네트워크 원본 (에이전트 1)
holding_rights.network.json  게시용 해석본 (빌드 산출물)
holding_rights          같은 내용의 확장자 없는 사본 — 매니페스트 url 이 부르는 주소 (vercel.json rewrite 와 함께 404 방지)
agent-manifest.json     네트워크·LLM 라우터·피어 정책·액션 목록
runtime/                nsdeploy 브라우저 런타임 (Apache-2.0, 수정 없이 복사)
data/holders.json       게시한 소장처 7곳과 규칙
assets/favicon.svg      탭 아이콘 (자체 SVG, 印)
assets/og.png           공유 카드 1200×630
```

## 액션 (페이지와 다리가 같은 이름·같은 답)

| 이름 | 효과 | 반환 |
| --- | --- | --- |
| `get_rights_state` | read | 게시한 소장처·규칙·데이터 사실·할 수 없는 일 |
| `lookup_holder` | read | 한 소장처의 출처 표기·분류·지역·문서. 없으면 가까운 이름과 함께 거부 |
| `check_citation` | read | `text`·`image` 쓰임에 대한 판정 — `text-only` / `consent-needed`, 허용·동의 필요, 표기 문구, 이유 |

다른 사이트의 에이전트는 `bridge/bridge-actions.js`에 적힌 세 읽기를 그 사이트의 방문자 브라우저에서 실행합니다. 여기서 돌려주는 값은 모두 **공개 페이지에 이미 있는 사실**이라 모든 사이트에 공유합니다(`callerOrigins: ["*"]`).

## 실행·빌드

```shell
# 확인
python3 -m http.server 8080

# 빌드·검사 (agentify-website 스킬, Apache-2.0)
node SKILL_DIR/scripts/build_network.mjs holding_rights.hocon --manifest agent-manifest.json
node SKILL_DIR/scripts/build_network.mjs holding_rights.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"
```

## 접근성·발행

- **모션**: `prefers-reduced-motion: reduce`이면 애니메이션·트랜지션을 끕니다.
- **터치**: 390px에서 상호작용 요소 전부 `44×44px` 이상(체크박스는 44px 히트 영역 위에 22px 상자).
- **대비**: 본문·보조 글자 모두 WCAG AA 4.5:1 이상(회색 `#5f584d`), 런타임 muted 색은 `--ns-muted`로 맞춥니다.
- **푸터**: `<footer class="colophon">` — 데이터 출처, 문서·소스 링크, 저작권·판·최종 갱신.
- **발행 메타**: canonical·OG(1200×630 `assets/og.png`)·twitter card·`theme-color`·파비콘.

## 데이터·라이선스

- 데이터: 한국학중앙연구원 한국고문서자료관 「고문서 한 장」 — 문서 726건 · 소장처 131곳.
  지문 `sha256:5fe988d21f83fdc0c5d66c947c8a8843c45a8e0285653c587add8396d06dc3ce`
- 텍스트 CC BY 4.0 · 코드 MIT · 이미지는 소장처 동의 필요
- 게시한 소장처는 **7곳**입니다. 나머지는 게시하지 않았고, 그 사실을 숨기지 않습니다.

## English

**Holding Rights Desk** publishes, for a small set of Korean historical document holders, the credit line to print and the reuse terms (text under CC BY 4.0; images only with the holder's consent). Another agentic site — the Reading Desk — calls this network from its own origin after its visitor consents, and this network runs in that visitor's browser on that visitor's key. The verdict is applied by code to published terms; the model only explains it. It grants no permission.
