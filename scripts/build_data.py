#!/usr/bin/env python3
"""从 data/*.json 重新生成前端可直接加载的 assets/js/data.js。

用途：JSON 作为唯一数据源，便于独立分析与维护；data.js 把同样的数据挂到
window.TOKEN_REPORT_DATA 上，使 index.html 既能直接双击本地打开（file://），
也能部署到 GitHub Pages，无需 fetch / CORS 或后端服务。

运行：python scripts/build_data.py
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "assets/js/data.js"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def pricing_to_rows(obj):
    return [
        [
            r["vendor"],
            r["model"],
            r["input"],
            r["output"],
            r["cache_hit"],
            r["context_and_notes"],
            r["source_type"],
        ]
        for r in obj["rows"]
    ]


def cache_to_rows(obj):
    keys = (
        "region", "vendor", "mode", "type", "storage", "ttl",
        "write", "hit", "storage_fee", "expire", "source_url",
    )
    return [[r[k] for k in keys] for r in obj["rows"]]


def main():
    pricing_cn = load("pricing-cn.json")
    pricing_global = load("pricing-global.json")
    vendor_links = load("vendor-links.json")
    cache_lifecycle = load("cache-lifecycle.json")
    calculator = load("calculator-models.json")
    sources = load("sources.json")

    payload = {
        "asOf": pricing_cn["as_of"],
        "CN": pricing_to_rows(pricing_cn),
        "GLOBAL": pricing_to_rows(pricing_global),
        "priceSrc": vendor_links,
        "CACHE_ROWS": cache_to_rows(cache_lifecycle),
        "CALC_MODELS": calculator["models"],
        "FX": calculator["fx_usd_cny"],
        "DEFAULT_SELECTED": calculator["default_selected"],
        "sources": sources["sources"],
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        "/* 由 scripts/build_data.py 从 data/*.json 自动生成，请勿手工编辑。 */\n"
        "window.TOKEN_REPORT_DATA = "
        + json.dumps(payload, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(
        f"Generated {OUT.relative_to(ROOT)}: "
        f"{len(payload['CN'])} CN + {len(payload['GLOBAL'])} global models, "
        f"{len(payload['CACHE_ROWS'])} cache rows, "
        f"{len(payload['CALC_MODELS'])} calculator models, "
        f"{len(payload['sources'])} sources"
    )


if __name__ == "__main__":
    main()
