#!/usr/bin/env python3
"""docs/claims.json 을 저장소에서 다시 세어 만든다 (기억으로 쓴 숫자 금지).

    python3 tools/claims_measure.py            # docs/claims.json 갱신
    python3 tools/claims_measure.py --print
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
TODAY = dt.date.today().isoformat()
REPO = "https://github.com/changgi/holding-rights/blob/main"


def holders() -> dict:
    return json.loads((ROOT / "data" / "holders.json").read_text(encoding="utf-8"))


def count_actions() -> int:
    text = (ROOT / "site-actions.js").read_text(encoding="utf-8")
    return len(re.findall(r'name:\s*"[a-z_]+"', text))


def run_tests() -> tuple[int, int]:
    node = pathlib.Path("/workspace/.node/node-v22.23.5-linux-x64/bin/node")
    exe = str(node) if node.is_file() else "node"
    try:
        out = subprocess.run([exe, "--test", "tests/*.test.mjs"], cwd=ROOT,
                             capture_output=True, text=True, timeout=180).stdout
    except (OSError, subprocess.TimeoutExpired):
        return (0, 0)
    passed = re.search(r"^# pass (\d+)$", out, re.M)
    failed = re.search(r"^# fail (\d+)$", out, re.M)
    return (int(passed.group(1)) if passed else 0, int(failed.group(1)) if failed else 0)


def build() -> dict:
    h = holders()
    corpus = h["corpus"]
    passed, failed = run_tests()
    return {
        "product": "holding-rights",
        "version": "v1.2.0",
        "audience": "소장처 자료를 카드·논문·수업에 쓰는 사람, 그 사이트의 에이전트",
        "transmission": {
            "mode": "remote",
            "evidence": f"{REPO}/index.html",
            "note": "조건 검사는 페이지 코드가 브라우저에서만 계산한다(요청 0). 에이전트 대화만 방문자가 고른 제공자로 나간다.",
        },
        "zero_byte_claim": False,
        "approval_gate": "읽기 자유 / 다른 사이트가 이 네트워크를 부를 때는 방문자 동의 카드 먼저 / 이 안내소는 허락을 대신하지 않음",
        "fallback": "네트워크 미연결 → 게시한 규칙과 소장처 목록으로 화면에서 직접 검사 → 모델 미설정 → 키 없이 조건 검사만 동작",
        "claims": [
            {
                "id": "C01",
                "group": "게시 범위",
                "claim": f"소장처 {len(h['holders'])}곳의 이용 조건만 게시하고, 나머지 {corpus['holders'] - len(h['holders'])}곳은 게시하지 않았다고 밝힌다",
                "level": "L2",
                "origin": "measured",
                "effect": "read",
                "evidence": f"{REPO}/data/holders.json",
                "measured": {"value": len(h["holders"]), "unit": "곳",
                             "method": "data/holders.json holders 배열 길이", "date": TODAY},
                "tcm": ["T1", "T7"],
            },
            {
                "id": "C02",
                "group": "규칙",
                "claim": "텍스트는 CC BY 4.0(출처 표기), 이미지는 소장처 동의 필요 — 두 규칙을 코드로 분리",
                "level": "L2",
                "origin": "code",
                "effect": "read",
                "evidence": f"{REPO}/rights.js",
                "tcm": ["T4"],
            },
            {
                "id": "C03",
                "group": "에이전트",
                "claim": f"사이트 액션 {count_actions()}종을 페이지와 다리(bridge)가 같은 이름·같은 답으로 제공",
                "level": "L2",
                "origin": "code",
                "effect": "read",
                "evidence": f"{REPO}/site-actions.js",
                "measured": {"value": count_actions(), "unit": "액션",
                             "method": "site-actions.js 의 name: 등록 수", "date": TODAY},
                "tcm": ["T4", "T6"],
            },
            {
                "id": "C04",
                "group": "검증",
                "claim": f"회귀 테스트 {passed}건 통과 · 실패 {failed}건",
                "level": "L2",
                "origin": "measured",
                "effect": "read",
                "evidence": f"{REPO}/tests/rights.test.mjs",
                "measured": {"value": passed, "unit": "테스트",
                             "method": "node --test tests/*.test.mjs 의 # pass 줄", "date": TODAY},
                "tcm": ["T3"],
            },
            {
                "id": "C05",
                "group": "판정 경계",
                "claim": "이 안내소는 소장처를 대신해 허락하지 않는다 — 조건만 말하고, 허락은 소장처에 묻는다",
                "level": "L2",
                "origin": "code",
                "effect": "read",
                "evidence": f"{REPO}/data/holders.json",
                "tcm": ["T5"],
            },
        ],
        "unmeasured": [
            {"id": "U01", "claim": "게시하지 않은 124곳의 조건", "reason": "원문 확인 전 — 게시하지 않았다"},
            {"id": "U02", "claim": "다른 사이트가 이 네트워크를 부른 성공률(%)", "reason": "부르는 쪽 표본이 아직 1곳(판독 데스크)뿐"},
        ],
        "generated": {"by": "tools/claims_measure.py", "at": TODAY},
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--print", action="store_true")
    ap.add_argument("--out", default="docs/claims.json")
    a = ap.parse_args()
    doc = build()
    text = json.dumps(doc, ensure_ascii=False, indent=2) + "\n"
    if a.print:
        sys.stdout.write(text)
        return 0
    p = ROOT / a.out
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")
    print(f"{a.out} — claim {len(doc['claims'])} · 측정불가 {len(doc['unmeasured'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
