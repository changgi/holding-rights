#!/usr/bin/env python3
"""페이지의 링크를 실제로 눌러 404 를 센다 — 검수표에 쓰는 수치.

    python3 tools/link_check.py                     # 기본: 라이브 주소
    python3 tools/link_check.py --root https://holding-rights.vercel.app/

내부 링크(같은 출처)만 검사한다. 외부 링크는 상대 사이트 정책에 달려 있어 따로 표시만 한다.
"""

from __future__ import annotations

import argparse
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

UA = {"User-Agent": "link-check/1.0 (+submission QA)"}


def fetch(url: str) -> tuple[int, str]:
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # noqa: BLE001
        return 0, str(e)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default="https://holding-rights.vercel.app/")
    ap.add_argument("--pages", nargs="*", default=["", "showcase.html", "?lang=en"])
    a = ap.parse_args()

    base = a.root if a.root.endswith("/") else a.root + "/"
    host = urllib.parse.urlparse(base).netloc
    seen: dict[str, int] = {}
    for page in a.pages:
        status, html = fetch(urllib.parse.urljoin(base, page))
        print(f"page {page or '/'} → {status}")
        if status != 200:
            continue
        for href in re.findall(r'href="([^"#]+)"', html):
            if href.startswith(("mailto:", "javascript:", "data:")):
                continue
            url = urllib.parse.urljoin(base + page, href)
            if urllib.parse.urlparse(url).netloc != host:
                continue
            url = url.split("#")[0]
            if url in seen:
                continue
            code, _ = fetch(url)
            seen[url] = code

    bad = {u: c for u, c in seen.items() if c != 200}
    print(f"\n내부 링크 {len(seen)}개 · 200 {len(seen) - len(bad)} · 그 외 {len(bad)}")
    for u, c in sorted(bad.items()):
        print(f"  {c}  {u}")
    return 0 if not bad else 1


if __name__ == "__main__":
    raise SystemExit(main())
