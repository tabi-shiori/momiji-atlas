#!/usr/bin/env python3
"""
MOMIJI ATLAS — Daily 06:30 JST Automated Foliage Patrol & Phenology Engine
Fetches real-time Japanese koyo status from Tenki.jp prefecture feeds across all 5 regions,
merges manual overrides (data/overrides.json) + elevation-calibrated phenology fallback,
and writes data/live-status.json.
"""

from __future__ import annotations

import concurrent.futures
import datetime as dt
import json
import pathlib
import re
import urllib.request
from zoneinfo import ZoneInfo

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPOTS_PATH = ROOT / "data" / "spots.json"
OVERRIDES_PATH = ROOT / "data" / "overrides.json"
OUTPUT_PATH = ROOT / "data" / "live-status.json"

JST = ZoneInfo("Asia/Tokyo")

STATUS_LABELS = {
    "peak": "見頃 · 盛红巅峰",
    "early": "初染 · 锦秋渐变",
    "carpet": "落叶初 · 敷红叶绒毯",
    "green": "青叶待染",
    "fallen": "落叶结束",
    "off_season": "非红叶季 · 待秋染",
}

TENKI_PREF_URLS = [
    "https://tenki.jp/kouyou/1/1/",   # 道北
    "https://tenki.jp/kouyou/1/2/",   # 道央
    "https://tenki.jp/kouyou/2/5/",   # 青森県
    "https://tenki.jp/kouyou/2/6/",   # 岩手県
    "https://tenki.jp/kouyou/2/7/",   # 宮城県
    "https://tenki.jp/kouyou/2/8/",   # 秋田県
    "https://tenki.jp/kouyou/2/10/",  # 福島県
    "https://tenki.jp/kouyou/3/12/",  # 栃木県
    "https://tenki.jp/kouyou/3/13/",  # 群馬県
    "https://tenki.jp/kouyou/3/16/",  # 東京都
    "https://tenki.jp/kouyou/3/22/",  # 山梨県
    "https://tenki.jp/kouyou/3/23/",  # 長野県
    "https://tenki.jp/kouyou/4/19/",  # 富山県
    "https://tenki.jp/kouyou/4/20/",  # 石川県
    "https://tenki.jp/kouyou/5/26/",  # 愛知県
    "https://tenki.jp/kouyou/6/28/",  # 滋賀県
    "https://tenki.jp/kouyou/6/29/",  # 京都府
    "https://tenki.jp/kouyou/6/30/",  # 大阪府
    "https://tenki.jp/kouyou/6/32/",  # 奈良県
    "https://tenki.jp/kouyou/6/33/",  # 和歌山県
    "https://tenki.jp/kouyou/7/35/",  # 島根県
    "https://tenki.jp/kouyou/7/36/",  # 岡山県
    "https://tenki.jp/kouyou/7/37/",  # 広島県
    "https://tenki.jp/kouyou/8/40/",  # 香川県
    "https://tenki.jp/kouyou/9/43/",  # 福岡県
    "https://tenki.jp/kouyou/9/44/",  # 佐賀県
    "https://tenki.jp/kouyou/9/47/",  # 大分県
    "https://tenki.jp/kouyou/9/48/",  # 宮崎県
]

SPOT_KEYWORDS: dict[str, list[str]] = {
    "hokkaido-asahidake": ["旭岳", "姿見"],
    "hokkaido-ginsendai": ["銀泉台", "高原温泉"],
    "hokkaido-jozankei": ["定山渓"],
    "hokkaido-hoheikyo": ["豊平峡"],
    "aomori-oirase": ["奥入瀬", "十和田湖"],
    "akita-dakigaeri": ["抱返り渓谷", "抱返り"],
    "aomori-tsutanuma": ["蔦沼"],
    "akita-nyuto-onsen": ["乳頭温泉"],
    "miyagi-narukokyo": ["鳴子峡"],
    "iwate-geibikei": ["猊鼻渓"],
    "akita-kakunodate": ["角館"],
    "fukushima-tadami": ["只見"],
    "tochigi-nikko-chuzenji": ["中禅寺湖", "華厳ノ滝", "華厳滝"],
    "tochigi-odashirogahara": ["小田代原", "小田代ヶ原"],
    "yamanashi-kawaguchiko": ["河口湖"],
    "yamanashi-saiko-iyashi": ["西湖", "いやしの里"],
    "nagano-kamikochi": ["上高地"],
    "nagano-hakuba-iwatake": ["白馬岩岳", "八方尾根"],
    "gunma-houtokuji": ["宝徳寺"],
    "aichi-korankei": ["香嵐渓"],
    "aichi-obara-shikizakura": ["小原", "四季桜"],
    "tokyo-rikugien": ["六義園"],
    "tokyo-koishikawa": ["小石川後楽園"],
    "tokyo-ginkgo-todai": ["明治神宮外苑", "神宮外苑"],
    "toyama-tateyama": ["立山", "室堂", "タンボ平"],
    "toyama-kurobe-gorge": ["黒部峡谷"],
    "ishikawa-kenrokuen": ["兼六園"],
    "shimane-adachi": ["足立美術館"],
    "hiroshima-miyajima": ["宮島", "紅葉谷公園", "もみじ谷"],
    "okayama-sogenji": ["曹源寺", "岡山後楽園"],
    "kagawa-kankakei": ["寒霞渓"],
    "kagawa-ritsurin": ["栗林公園"],
    "kyoto-sanzenin": ["三千院"],
    "kyoto-hosenin": ["宝泉院"],
    "kyoto-rurikoin": ["瑠璃光院"],
    "kyoto-jissoin": ["実相院", "蓮華寺"],
    "kyoto-enkohji": ["圓光寺", "円光寺"],
    "kyoto-konpukuji": ["詩仙堂", "金福寺"],
    "kyoto-eikando": ["永観堂", "禅林寺"],
    "kyoto-shinnyodo": ["真如堂", "真正極楽寺", "金戒光明寺"],
    "kyoto-tofukuji": ["東福寺"],
    "kyoto-komyoji": ["光明寺"],
    "kyoto-arashiyama-tenryuji": ["嵐山", "天龍寺", "嵯峨野"],
    "kyoto-okusaga-enrian": ["祇王寺", "厭離庵", "二尊院"],
    "kyoto-toji-bishamondo": ["東寺", "毘沙門堂"],
    "kyoto-shimogamo-gyoen": ["下鴨神社", "糺の森", "京都御苑"],
    "shiga-keisokuji-kyorinbo": ["鶏足寺", "教林坊"],
    "nara-park-tanzan": ["奈良公園", "談山神社"],
    "wakayama-koyasan": ["高野山"],
    "osaka-minoo-katsuoji": ["明治の森箕面", "箕面公園", "勝尾寺"],
    "saga-mifuneyama": ["御船山楽園"],
    "saga-kunenan": ["九年庵"],
    "oita-kinrinko-yufuin": ["金鱗湖", "由布院"],
    "oita-yabakei": ["深耶馬溪", "耶馬溪"],
    "miyazaki-takachiho": ["高千穂峡"],
    "fukuoka-akizuki-kamado": ["秋月城跡", "竈門神社"],
}

ENTRY_RE = re.compile(
    r'map-point-kouyou-name[^>]*><a[^>]*>([^<]+)</a>.*?'
    r'map-point-kouyou-telop">紅葉見頃情報：([^<]+)</span>',
    re.DOTALL,
)


def compute_ten_day_index(d: dt.date) -> tuple[int, str]:
    """Return (period_index 0..9, season_state: 'in_season' | 'pre_season' | 'post_season')."""
    m, day = d.month, d.day
    if m < 9 or (m == 9 and day <= 10):
        return 0, "pre_season"
    if m == 9:
        return (0 if day <= 20 else 1), "in_season"
    if m == 10:
        return (2 if day <= 10 else (3 if day <= 20 else 4)), "in_season"
    if m == 11:
        return (5 if day <= 10 else (6 if day <= 20 else 7)), "in_season"
    if m == 12 and day <= 22:
        return (8 if day <= 10 else 9), "in_season"
    return 9, "post_season"


def map_telop_to_code(telop: str) -> str | None:
    t = telop.strip()
    if "落葉始め" in t or "散り始め" in t or "色あせ" in t:
        return "carpet"
    if "見頃" in t:
        return "peak"
    if "色づき" in t or "始め" in t:
        return "early"
    if "落葉" in t or "終了" in t:
        return "fallen"
    if "青葉" in t or "まだ" in t:
        return "green"
    return None


def fetch_pref_entries(url: str) -> list[tuple[str, str]]:
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) MomijiAtlasBot/1.0",
                "Accept-Language": "ja,en;q=0.8",
            },
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            html = resp.read().decode("utf-8", errors="ignore")
        return ENTRY_RE.findall(html)
    except Exception:
        return []


def phenology_code(spot: dict, p_idx: int, season_state: str) -> str:
    if season_state == "pre_season":
        return "off_season"
    if season_state == "post_season":
        return "fallen"
    ps, pe = int(spot["peak_start"]), int(spot["peak_end"])
    if ps <= p_idx <= pe:
        return "peak"
    if p_idx == ps - 1:
        return "early"
    if p_idx == pe + 1:
        return "carpet"
    if p_idx < ps - 1:
        return "green"
    return "fallen"


def load_overrides() -> dict[str, str]:
    if not OVERRIDES_PATH.exists():
        return {}
    try:
        raw = json.loads(OVERRIDES_PATH.read_text(encoding="utf-8"))
        return {k: v for k, v in raw.items() if v in STATUS_LABELS}
    except Exception:
        return {}


def main() -> None:
    now_jst = dt.datetime.now(JST)
    today = now_jst.date()
    p_idx, season_state = compute_ten_day_index(today)

    spots_db = json.loads(SPOTS_PATH.read_text(encoding="utf-8"))["spots"]
    overrides = load_overrides()

    portal_entries: list[tuple[str, str]] = []
    if season_state == "in_season":
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            for res in pool.map(fetch_pref_entries, TENKI_PREF_URLS):
                portal_entries.extend(res)

    out_spots: dict[str, dict[str, str]] = {}
    summary_counts = {k: 0 for k in STATUS_LABELS}
    portal_matched_count = 0

    for spot in spots_db:
        sid = spot["id"]
        code = None
        source = "phenology_model"

        if sid in overrides:
            code = overrides[sid]
            source = "manual_override"
        elif portal_entries:
            kws = SPOT_KEYWORDS.get(sid, [])
            for pname, telop in portal_entries:
                if any(kw in pname for kw in kws):
                    mapped = map_telop_to_code(telop)
                    if mapped:
                        code = mapped
                        source = "live_portal"
                        portal_matched_count += 1
                        break

        if code is None:
            code = phenology_code(spot, p_idx, season_state)

        summary_counts[code] += 1
        out_spots[sid] = {
            "code": code,
            "label": STATUS_LABELS[code],
            "source": source,
        }

    synced_stamp = now_jst.strftime("%Y-%m-%d %H:%M JST")
    if OUTPUT_PATH.exists():
        try:
            prev = json.loads(OUTPUT_PATH.read_text(encoding="utf-8"))
            if (
                prev.get("updated_date_jst") == today.isoformat()
                and prev.get("spots") == out_spots
                and prev.get("synced_at_jst")
            ):
                synced_stamp = prev["synced_at_jst"]
        except Exception:
            pass

    payload = {
        "season_year": today.year,
        "updated_date_jst": today.isoformat(),
        "synced_at_jst": synced_stamp,
        "active_period_index": p_idx,
        "summary_counts": summary_counts,
        "portal_matched_count": portal_matched_count,
        "spots": out_spots,
    }

    OUTPUT_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"[momiji-sync] {today.isoformat()} JST | period={p_idx} ({season_state}) | "
        f"portal_matched={portal_matched_count} | counts={summary_counts}"
    )


if __name__ == "__main__":
    main()
