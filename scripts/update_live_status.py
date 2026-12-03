#!/usr/bin/env python3
"""
MOMIJI ATLAS — Multi-Portal Real-Time Foliage Patrol & Phenology Engine
Concurrently scrapes 4 authoritative Japanese koyo portals across all 56 sanctuaries:
  1. JR東海「そうだ 京都、行こう。」 (souda-kyoto.jp — 77 Kyoto temples on-site staff photography)
  2. ウェザーニュース 紅葉Ch. (weathernews.jp/koyo — Nuxt live observation rank 1..5)
  3. 日本気象協会 tenki.jp 紅葉見頃情報 (28 prefecture feeds nationwide)
  4. KADOKAWA ウォーカープラス全国紅葉名所ガイド (koyo.walkerplus.com live status s1..s7)
Merges manual overrides (data/overrides.json) with elevation-calibrated phenology fallback,
and writes data/live-status.json with smart same-day diff protection.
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

HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) MomijiAtlasBot/2.0",
    "Accept-Language": "ja,en;q=0.8",
}

# 1. JR Central "Souda Kyoto, Ikou" on-site Kyoto temple monitor (77 temples)
SOUDA_KYOTO_URL = "https://souda-kyoto.jp/guide/season/koyo/"
SOUDA_KYOTO_KEYWORDS: dict[str, list[str]] = {
    "kyoto-sanzenin": ["三千院"],
    "kyoto-hosenin": ["宝泉院"],
    "kyoto-rurikoin": ["瑠璃光院"],
    "kyoto-jissoin": ["実相院", "蓮華寺"],
    "kyoto-enkohji": ["圓光寺"],
    "kyoto-konpukuji": ["詩仙堂", "金福寺"],
    "kyoto-eikando": ["永観堂"],
    "kyoto-shinnyodo": ["真如堂", "金戒光明寺"],
    "kyoto-tofukuji": ["東福寺"],
    "kyoto-komyoji": ["光明寺"],
    "kyoto-arashiyama-tenryuji": ["天龍寺", "嵐山"],
    "kyoto-okusaga-enrian": ["厭離庵", "祇王寺", "二尊院"],
    "kyoto-toji-bishamondo": ["東寺", "毘沙門堂"],
    "kyoto-shimogamo-gyoen": ["下鴨神社", "糺の森", "京都御苑"],
}

# 2. Weathernews Koyo Ch. direct spot observation IDs (__NUXT_DATA__ rank 1..5)
WEATHERNEWS_SPOTS: dict[str, list[str]] = {
    "hokkaido-asahidake": ["21205", "21216"],      # 大雪山旭岳 / 旭岳温泉街
    "hokkaido-hoheikyo": ["21401"],                # 豊平峡ダム
    "aomori-tsutanuma": ["23123"],                 # 蔦沼
    "akita-nyuto-onsen": ["23222"],                # 乳頭温泉郷
    "tochigi-odashirogahara": ["24101"],           # 奥日光(湯ノ湖・小田代原圏)
    "yamanashi-saiko-iyashi": ["24905"],           # 西湖・紅葉台
    "kyoto-hosenin": ["26135"],                    # 京都大原 宝泉院
    "kyoto-konpukuji": ["26159"],                  # 詩仙堂 丈山寺
    "kyoto-shinnyodo": ["26151"],                  # 真如堂
    "saga-mifuneyama": ["28514"],                  # 御船山楽園
    "oita-kinrinko-yufuin": ["28310"],             # 由布・九酔渓高原圏
}

# 3. JWA tenki.jp 28 prefecture feeds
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

# 4. KADOKAWA Walkerplus Koyo regional lists (s1..s7 badges)
WALKERPLUS_URLS = [
    "https://koyo.walkerplus.com/list/ar0101/",    # 北海道
    "https://koyo.walkerplus.com/list/ar0202/",    # 青森県
    "https://koyo.walkerplus.com/list/ar0205/",    # 秋田県
    "https://koyo.walkerplus.com/list/ar0309/",    # 栃木県
    "https://koyo.walkerplus.com/list/ar0419/",    # 山梨県
    "https://koyo.walkerplus.com/list/ar0726/",    # 京都府
    "https://koyo.walkerplus.com/list/ar1041/",    # 佐賀県
    "https://koyo.walkerplus.com/list/ar1044/",    # 大分県
]

SPOT_KEYWORDS: dict[str, list[str]] = {
    "hokkaido-asahidake": ["旭岳", "姿見", "黒岳"],
    "hokkaido-ginsendai": ["銀泉台", "高原温泉"],
    "hokkaido-jozankei": ["定山渓"],
    "hokkaido-hoheikyo": ["豊平峡"],
    "aomori-oirase": ["奥入瀬", "十和田湖"],
    "akita-dakigaeri": ["抱返り渓谷", "抱返り"],
    "aomori-tsutanuma": ["蔦沼", "八甲田", "城ヶ倉"],
    "akita-nyuto-onsen": ["乳頭温泉", "田沢湖高原"],
    "miyagi-narukokyo": ["鳴子峡"],
    "iwate-geibikei": ["猊鼻渓"],
    "akita-kakunodate": ["角館"],
    "fukushima-tadami": ["只見"],
    "tochigi-nikko-chuzenji": ["中禅寺湖", "華厳ノ滝", "華厳滝"],
    "tochigi-odashirogahara": ["小田代原", "小田代ヶ原", "戦場ヶ原"],
    "yamanashi-kawaguchiko": ["河口湖"],
    "yamanashi-saiko-iyashi": ["西湖", "いやしの里", "紅葉台"],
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
    "oita-kinrinko-yufuin": ["金鱗湖", "由布院", "九酔渓"],
    "oita-yabakei": ["深耶馬溪", "耶馬溪"],
    "miyazaki-takachiho": ["高千穂峡"],
    "fukuoka-akizuki-kamado": ["秋月城跡", "竈門神社"],
}

TENKI_ENTRY_RE = re.compile(
    r'map-point-kouyou-name[^>]*><a[^>]*>([^<]+)</a>.*?'
    r'map-point-kouyou-telop">紅葉見頃情報：([^<]+)</span>',
    re.DOTALL,
)

SOUDA_ITEM_RE = re.compile(
    r'<h4 class="title">([^<]+)</h4>\s*<div class="status">(.*?)</div>',
    re.DOTALL,
)

WALKER_CARD_RE = re.compile(
    r'<div class="status\s+(s\d+)"></div>\s*<h2 class="name">([^<]+)</h2>',
    re.DOTALL,
)

NUXT_SCRIPT_RE = re.compile(
    r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>',
    re.DOTALL,
)


def fetch_html(url: str, timeout: int = 10) -> str:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="ignore")
    except Exception:
        return ""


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


def fetch_tenki_pref(url: str) -> list[tuple[str, str]]:
    html = fetch_html(url)
    out: list[tuple[str, str]] = []
    for name, telop in TENKI_ENTRY_RE.findall(html):
        code = map_telop_to_code(telop)
        if code:
            out.append((name.strip(), code))
    return out


def fetch_souda_kyoto() -> list[tuple[str, str]]:
    """Parse JR Central Souda-Kyoto 7-level status icons (status_01..07.png)."""
    html = fetch_html(SOUDA_KYOTO_URL)
    if not html:
        return []
    icon_map = {
        "01": "green",   # 青葉
        "02": "early",   # 色づきはじめ
        "03": "early",   # 一部見頃
        "04": "peak",    # 見頃
        "05": "carpet",  # 散りはじめ
        "06": "fallen",  # 終了近し
        "07": "fallen",  # 見頃終了
    }
    out: list[tuple[str, str]] = []
    for name, block in SOUDA_ITEM_RE.findall(html):
        m = re.search(r'status_(\d+)\.png', block)
        if m and m.group(1) in icon_map:
            out.append((name.strip(), icon_map[m.group(1)]))
    return out


def fetch_weathernews_spot(wn_id: str) -> tuple[str, str | None]:
    """Parse Weathernews __NUXT_DATA__ observation rank (1..5)."""
    html = fetch_html(f"https://weathernews.jp/koyo/spot/{wn_id}/")
    if not html:
        return wn_id, None
    rank_map = {
        1: "green",   # 青葉
        2: "early",   # 色づき始め
        3: "peak",    # 見頃
        4: "carpet",  # 落葉中(残り6~5割)
        5: "fallen",  # 終わり(残り4割以下)
    }
    m = NUXT_SCRIPT_RE.search(html)
    if m:
        try:
            arr = json.loads(m.group(1))
            for item in arr:
                if isinstance(item, dict) and "rankText" in item and "rank" in item:
                    r_idx = item["rank"]
                    rank_val = arr[r_idx] if isinstance(r_idx, int) and 0 <= r_idx < len(arr) else r_idx
                    if isinstance(rank_val, int) and rank_val in rank_map:
                        return wn_id, rank_map[rank_val]
        except Exception:
            pass
    # Fallback regex on status_icon_X.svg inside statusInfo box
    idx = html.find("見頃状況")
    if idx != -1:
        ico = re.search(r'status_icon_([1-5])\.svg', html[idx : idx + 900])
        if ico:
            return wn_id, rank_map.get(int(ico.group(1)))
    return wn_id, None


def fetch_walkerplus_list(url: str) -> list[tuple[str, str]]:
    """Parse Walkerplus list status badges (s1..s7; s0 = unmonitored)."""
    badge_map = {
        "s1": "green",
        "s2": "early",
        "s3": "early",
        "s4": "peak",
        "s5": "carpet",
        "s6": "fallen",
        "s7": "fallen",
    }
    html = fetch_html(url)
    if not html:
        return []
    if "/2.html" in html:
        html += fetch_html(url.rstrip("/") + "/2.html")
    out: list[tuple[str, str]] = []
    for badge, name in WALKER_CARD_RE.findall(html):
        if badge in badge_map:
            out.append((name.strip(), badge_map[badge]))
    return out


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

    souda_entries: list[tuple[str, str]] = []
    wn_results: dict[str, str] = {}
    tenki_entries: list[tuple[str, str]] = []
    walker_entries: list[tuple[str, str]] = []

    if season_state == "in_season":
        all_wn_ids = sorted({wid for ids in WEATHERNEWS_SPOTS.values() for wid in ids})
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
            f_souda = pool.submit(fetch_souda_kyoto)
            f_tenki = [pool.submit(fetch_tenki_pref, u) for u in TENKI_PREF_URLS]
            f_wn = [pool.submit(fetch_weathernews_spot, wid) for wid in all_wn_ids]
            f_wp = [pool.submit(fetch_walkerplus_list, u) for u in WALKERPLUS_URLS]

            souda_entries = f_souda.result()
            for f in f_tenki:
                tenki_entries.extend(f.result())
            for f in f_wn:
                wid, code = f.result()
                if code:
                    wn_results[wid] = code
            for f in f_wp:
                walker_entries.extend(f.result())

    out_spots: dict[str, dict[str, str]] = {}
    summary_counts = {k: 0 for k in STATUS_LABELS}
    portal_matched_count = 0
    provider_counts: dict[str, int] = {}

    for spot in spots_db:
        sid = spot["id"]
        code: str | None = None
        source = "phenology_model"
        provider = "phenology_model"
        kws = SPOT_KEYWORDS.get(sid, [])

        if sid in overrides:
            code = overrides[sid]
            source = "manual_override"
            provider = "manual_override"
        elif season_state == "in_season":
            # Priority A: JR Central Souda-Kyoto on-site photography for Kyoto sanctuaries
            if sid in SOUDA_KYOTO_KEYWORDS:
                for pname, scode in souda_entries:
                    if any(kw in pname for kw in SOUDA_KYOTO_KEYWORDS[sid]):
                        code = scode
                        source = "live_portal"
                        provider = "jr_souda_kyoto"
                        break

            # Priority B: Direct Weathernews Koyo Ch. spot observation
            if code is None and sid in WEATHERNEWS_SPOTS:
                for wid in WEATHERNEWS_SPOTS[sid]:
                    if wid in wn_results:
                        code = wn_results[wid]
                        source = "live_portal"
                        provider = "weathernews"
                        break

            # Priority C: JWA tenki.jp 28-prefecture koyo feeds
            if code is None and tenki_entries:
                for pname, tcode in tenki_entries:
                    if any(kw in pname for kw in kws):
                        code = tcode
                        source = "live_portal"
                        provider = "tenki_jp"
                        break

            # Priority D: KADOKAWA Walkerplus Koyo nationwide feeds
            if code is None and walker_entries:
                for pname, wcode in walker_entries:
                    if any(kw in pname for kw in kws):
                        code = wcode
                        source = "live_portal"
                        provider = "walkerplus"
                        break

            if source == "live_portal":
                portal_matched_count += 1

        if code is None:
            code = phenology_code(spot, p_idx, season_state)

        summary_counts[code] += 1
        provider_counts[provider] = provider_counts.get(provider, 0) + 1
        out_spots[sid] = {
            "code": code,
            "label": STATUS_LABELS[code],
            "source": source,
            "provider": provider,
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
        "provider_counts": provider_counts,
        "spots": out_spots,
    }

    OUTPUT_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"[momiji-sync] {today.isoformat()} JST | period={p_idx} ({season_state}) | "
        f"portal_matched={portal_matched_count}/56 | providers={provider_counts} | counts={summary_counts}"
    )


if __name__ == "__main__":
    main()
