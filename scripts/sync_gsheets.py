#!/usr/bin/env python3
"""
MOMIJI ATLAS — Cloud Google Sheets Bidirectional Sync Engine
Spreadsheet: 日本红枫全景数据库｜56名所与穴场云端管理表 (1_8wKcO-zy-nSV_czhS9-UIDev8gJeeOOAv_R1pTVNbw)
1. Reads Column A (id) & Column J (live_override) from '全境56点位总库!A2:J60' -> updates data/overrides.json.
2. Runs update_live_status.py so manual overrides take immediate effect in data/live-status.json.
3. Writes refreshed '今日自动巡检状态' back to '全境56点位总库!I2:I57' (narrowest range write).
"""

from __future__ import annotations

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIVE_PATH = ROOT / "data" / "live-status.json"
OVERRIDES_PATH = ROOT / "data" / "overrides.json"

SPREADSHEET_ID = "1_8wKcO-zy-nSV_czhS9-UIDev8gJeeOOAv_R1pTVNbw"
SHEET_TAB = "全境56点位总库"

OVERRIDE_MAP = {
    "peak": "peak",
    "見頃": "peak",
    "见顷": "peak",
    "盛红": "peak",
    "early": "early",
    "初染": "early",
    "carpet": "carpet",
    "敷红叶": "carpet",
    "落叶初": "carpet",
    "green": "green",
    "青叶": "green",
    "fallen": "fallen",
    "落叶结束": "fallen",
    "off_season": "off_season",
}


def run_gsheets(args: list[str]) -> str:
    proc = subprocess.run(
        ["gsheets", *args],
        capture_output=True,
        text=True,
        check=True,
    )
    return proc.stdout


def main() -> None:
    raw = run_gsheets(["readonly", "read", SPREADSHEET_ID, f"{SHEET_TAB}!A2:J60", "--json"])
    rows = json.loads(raw) if raw.strip() else []

    overrides: dict[str, str] = {}
    sheet_ids: list[str] = []
    for row in rows:
        if not row or not row[0].strip():
            continue
        sid = row[0].strip()
        sheet_ids.append(sid)
        ov_raw = row[9].strip() if len(row) > 9 else ""
        if ov_raw:
            for k, code in OVERRIDE_MAP.items():
                if k in ov_raw.lower() or k in ov_raw:
                    overrides[sid] = code
                    break

    OVERRIDES_PATH.write_text(
        json.dumps(overrides, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    subprocess.run([sys.executable, str(ROOT / "scripts" / "update_live_status.py")], check=True)

    live_db = json.loads(LIVE_PATH.read_text(encoding="utf-8"))
    live_spots = live_db.get("spots", {})

    status_col_values: list[list[str]] = []
    for sid in sheet_ids:
        label = live_spots.get(sid, {}).get("label", "—")
        status_col_values.append([label])

    if status_col_values:
        batch_file = ROOT / "data" / ".gsheets_batch_tmp.json"
        end_row = 1 + len(status_col_values)
        batch_payload = [
            {
                "op": "write",
                "range": f"{SHEET_TAB}!I2:I{end_row}",
                "data": status_col_values,
            }
        ]
        batch_file.write_text(json.dumps(batch_payload, ensure_ascii=False), encoding="utf-8")
        try:
            run_gsheets(["mutate", "batch", SPREADSHEET_ID, "-f", str(batch_file)])
        finally:
            batch_file.unlink(missing_ok=True)

    print(
        f"[gsheets-sync] Synced {len(status_col_values)} rows to {SPREADSHEET_ID} "
        f"(overrides active: {len(overrides)})"
    )


if __name__ == "__main__":
    main()
