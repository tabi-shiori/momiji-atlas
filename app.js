/* ==========================================================================
   MOMIJI狩 — Edition 01: Kyoto Echizen Washi & Tategaki Orihon Engine
   Paginated Multi-View Book Spread Architecture (Zero Long-Scroll Fatigue)
   ========================================================================== */

(() => {
  const PERIODS = [
    "9月中旬", "9月下旬", "10月上旬", "10月中旬", "10月下旬",
    "11月上旬", "11月中旬", "11月下旬", "12月上旬", "12月中旬"
  ];

  const VOL_VERTICAL_TITLES = [
    "七重の美学",
    "四大王牌路",
    "予約と対策",
    "物候と樹種",
    "造園と追光",
    "五域風土誌"
  ];

  const VOL_NUM_KANJI = ["第一巻", "第二巻", "第三巻", "第四巻", "第五巻", "第六巻"];

  const PLATES_DATA = [
    {
      kicker: "第一景 · 书院造园光学 · 10:30–14:00 正午满光",
      title: "額縁と床もみじ — 幽暗书院里的镜像红莲",
      img: "./assets/hero-urushi.jpg",
      alt: "京都古刹书院黑漆地板倒映深秋红枫与庭园",
      paragraphs: [
        "日本古典庭园从不追求一览无余的喧哗。退入幽暗深邃的书院榻榻米，檐柱与障子门框将漫山秋色裁切为立体的「额缘画框」；而经百年擦拭的木地板与黑漆写经案，更在正午强光比下将窗外烈焰丹枫上下对称反转，化作静谧如水的「床红叶」。",
        "本帖收录北纬 43° 大雪山至 31° 九州全境 56 处名所与同源私藏穴场。点击右下方「前ページ / 次ページ」可翻阅四重造园母题，或由顶部卷目直接翻入选点帖与风土记。"
      ],
      btnText: "在五十六名所帖中筛选「床红叶」庭院 →",
      filterType: "aesthetic",
      filterVal: "床红叶倒影"
    },
    {
      kicker: "第二景 · 北纬38度山毛榉原生林 · 10月下旬",
      title: "北国渓流と秘湯 — 金色穹顶下的翡翠急流",
      img: "./assets/oirase-stream.jpg",
      alt: "青森奥入濑溪流金黄山毛榉与青苔清流",
      paragraphs: [
        "跨过北纬 38° 分界线进入东北与北海道，庭园人工雕琢让位于苍茫原始山岳。数百年树龄的银白树干山毛榉撑起漫天琥珀金穹顶，清冽融雪溪流绕过覆满天鹅绒青苔的巨石，最终汇入山谷深处蒸腾着乳白硫磺雾气的露天秘汤。",
        "奥入濑石ヶ户至云井瀑布等木栈道地势平缓，无需登山负重，即可在清晨薄雾中独享长达十余公里的森林画廊。"
      ],
      btnText: "在五十六名所帖中筛选「北海道与东北」 →",
      filterType: "region",
      filterVal: "北海道与东北"
    },
    {
      kicker: "第三景 · 垂直气候奇观 · 9月下旬至10月中旬",
      title: "高山三段紅葉 — 初雪、烈焰与苍松的垂直交响",
      img: "./assets/alps-sandan.jpg",
      alt: "日本北阿尔卑斯雪峰三段红叶奇观",
      paragraphs: [
        "当平地都市尚处初秋微凉，海拔 2,000 至 3,000 米的大雪山、立山黑部与北阿尔卑斯已率先撞上西伯利亚南下冷锋。山巅新雪皑皑、山腹七度灶与岳桦如烈火燎原、山麓针叶林苍翠欲滴，构成日本独有的「三段染」奇景。",
        "依托高空索道与立山高原巴士，普通旅行者无需重装攀登，亦能在云端俯瞰跨越千米的季节断层。"
      ],
      btnText: "在五十六名所帖中筛选「高山三段染」 →",
      filterType: "aesthetic",
      filterVal: "高山三段染"
    },
    {
      kicker: "第四景 · 日落后二十分钟 · 16:45 蓝调时刻",
      title: "幽玄水鏡と夜楓 — 宝蓝暮色下的池泉双倍丹枫",
      img: "./assets/kyoto-suikyo.jpg",
      alt: "京都蓝调时刻五重塔夜枫池泉水镜倒影",
      paragraphs: [
        "京都名刹普遍严禁三脚架，而破解手持夜拍的奥秘恰在日落后 15 至 30 分钟的「蓝调时刻」。此时天幕尚呈深邃宝蓝色而非死黑，暖金射灯初亮，冷暖互补色张力达到极致。",
        "无风夜晚的回游式池泉宛如一块巨大黑曜石水镜，不仅将五重古塔与丹枫完美对称复制，水面反射亮度更可提升快门两档，从容定格幽玄之境。"
      ],
      btnText: "在五十六名所帖中筛选「夜枫水镜」名所 →",
      filterType: "suikyo",
      filterVal: "水镜倒影"
    }
  ];

  const LIGHT_PRINCIPLES = {
    "破晓朝雾 (06:00-07:30)": "破晓光学窗口：晴朗无风冷夜遇温泉水或高山静湖蒸腾起乳白仙雾；日出最初 15 分钟极低角暖红光线将山毛榉与水面染成赤红。建议曝光补偿 -0.7 EV 保护红色层次。",
    "晨光透射 (07:30-09:30)": "斜射透光窗口：太阳高度角 15°~35°，光线斜穿杉林与黑瓦屋檐。站于树冠背光侧仰拍薄叶伊吕波枫，可呈现半透明红宝石叶脉（透かしもみじ），并避开十点后的旅游团。",
    "正午满光反射 (10:30-14:00)": "反直觉光学铁律：拍摄琉璃光院、实相院、宝德寺等室内「床红叶（漆案/木地板镜像）」，切忌赶早！清晨外庭背光毫无倒影，唯有正午外庭受强光直射、室内保持幽暗高光比时，漆面反射最清晰。",
    "蓝调夜枫 (16:30-19:30)": "蓝调冷暖撞色：日落后 15~35 分钟天幕呈深宝蓝色，与暖金射灯形成互补色。京都寺院严禁三脚架，请用大光圈镜头紧盯「池泉水镜」（水面反光比暗枝快 1~2 档快门）。"
  };

  // Data Stores
  let SPOTS = [];
  let LIVE_DATA = null;
  let CHAPTERS = [];
  let BOOK_PARSED = []; // [{ volTitle, category, vTitle, sections: [{ heading, md }] }]
  const spotMap = new Map();

  // Interactive UI State
  let currentView = "plates"; // 'plates' | 'compass' | 'pairs' | 'planb' | 'monograph'
  let plateIdx = 0;

  let timeMode = "live"; // 'live' | 'slider' | 'all'
  let sliderPeriod = 6;
  let filteredSpots = [];
  let compassPage = 0;
  const COMPASS_PER_PAGE = 7;
  let selectedSpotId = null;

  let pairsPage = 0;
  const PAIRS_PER_PAGE = 3;

  let simActiveTab = "peak"; // 'peak' | 'early' | 'carpet'
  let rightToolMode = "light"; // 'light' | 'chart'

  let bookVolIdx = 0;
  let bookSecIdx = 0;
  let bookPaginated = true;
  let bookLargeFont = false;

  let soundEnabled = false;
  let audioCtx = null;

  // =========================================================================
  // 1. Synthesized Japanese Suikinkutsu (水琴窟) Chime
  // =========================================================================
  const PENTATONIC_HZ = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66];

  function playZenChime(freqOverride) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const freq = freqOverride || PENTATONIC_HZ[Math.floor(Math.random() * PENTATONIC_HZ.length)];
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.1);
    } catch (_) {}
  }

  // =========================================================================
  // 2. Theme (Default Washi #F3EDE2) & Sound Controls
  // =========================================================================
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("themeBtn");
  const soundBtn = document.getElementById("soundBtn");

  const savedTheme = localStorage.getItem("momiji_orihon_theme") || "washi";
  applyTheme(savedTheme);

  function applyTheme(t) {
    const valid = t === "urushi" ? "urushi" : "washi";
    htmlEl.setAttribute("data-theme", valid);
    if (themeBtn) {
      themeBtn.textContent = valid === "washi" ? "夜楓 漆黒" : "昼景 和紙";
    }
    localStorage.setItem("momiji_orihon_theme", valid);
  }

  themeBtn?.addEventListener("click", () => {
    applyTheme(htmlEl.getAttribute("data-theme") === "washi" ? "urushi" : "washi");
    playZenChime(880);
  });

  soundBtn?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.classList.toggle("sound-on", soundEnabled);
    const lbl = soundBtn.querySelector(".sound-label");
    if (lbl) lbl.textContent = soundEnabled ? "水琴窟 鳴" : "水琴窟 静";
    if (soundEnabled) playZenChime(783.99);
  });

  // =========================================================================
  // 3. Gentle Washi Maple Petal Canvas
  // =========================================================================
  const canvas = document.getElementById("momijiCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const petals = [];

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initPetals() {
    if (!canvas) return;
    resizeCanvas();
    petals.length = 0;
    for (let i = 0; i < 12; i++) {
      petals.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 3.5 + Math.random() * 4.5,
        vx: -0.18 - Math.random() * 0.28,
        vy: 0.28 + Math.random() * 0.42,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.012,
        sway: Math.random() * Math.PI * 2,
        alpha: 0.11 + Math.random() * 0.16,
        warm: Math.random() > 0.3
      });
    }
  }

  function drawLeaf(p, isUrushi) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = isUrushi ? p.alpha * 1.25 : p.alpha;
    ctx.fillStyle = p.warm
      ? (isUrushi ? "#df3b2c" : "#b8291f")
      : (isUrushi ? "#dfa043" : "#b5741e");
    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.2);
    ctx.lineTo(s * 0.3, -s * 0.34);
    ctx.lineTo(s * 1.1, -s * 0.42);
    ctx.lineTo(s * 0.45, s * 0.16);
    ctx.lineTo(s * 0.72, s * 0.95);
    ctx.lineTo(0, s * 0.42);
    ctx.lineTo(-s * 0.72, s * 0.95);
    ctx.lineTo(-s * 0.45, s * 0.16);
    ctx.lineTo(-s * 1.1, -s * 0.42);
    ctx.lineTo(-s * 0.3, -s * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animateCanvas() {
    if (ctx && canvas && !prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isUrushi = htmlEl.getAttribute("data-theme") === "urushi";
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += 0.014;
        p.x += p.vx + Math.sin(p.sway) * 0.25;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > canvas.height + 16) { p.y = -16; p.x = Math.random() * canvas.width; }
        if (p.x < -20) { p.x = canvas.width + 16; }
        if (p.x > canvas.width + 20) { p.x = -16; }
        drawLeaf(p, isUrushi);
      }
    }
    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  initPetals();
  if (!prefersReducedMotion) requestAnimationFrame(animateCanvas);

  // =========================================================================
  // 4. Multi-View Orihon Tab Switching
  // =========================================================================
  function switchView(viewName) {
    if (!["plates", "compass", "pairs", "planb", "monograph"].includes(viewName)) return;
    currentView = viewName;

    document.querySelectorAll(".ch-tab").forEach(btn => {
      const active = btn.dataset.view === viewName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.querySelectorAll(".orihon-view").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", `#${viewName}`);
  }

  document.querySelectorAll(".ch-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      playZenChime(659.25);
      switchView(btn.dataset.view);
    });
  });

  // =========================================================================
  // 5. View 1: Opening Orihon 4-Plate Flipbook (巻頭画帖)
  // =========================================================================
  function renderPlatesSpread() {
    const p = PLATES_DATA[plateIdx];
    const imgEl = document.getElementById("plateHeroImg");
    const kickerEl = document.getElementById("plateChapterNo");
    const titleEl = document.getElementById("plateTitle");
    const essayEl = document.getElementById("plateEssay");
    const jumpBtn = document.getElementById("plateFilterJumpBtn");
    const indEl = document.getElementById("platePageIndicator");
    const prevBtn = document.getElementById("platePrevBtn");

    if (imgEl) {
      imgEl.src = p.img;
      imgEl.alt = p.alt;
    }
    if (kickerEl) kickerEl.textContent = p.kicker;
    if (titleEl) titleEl.textContent = p.title;
    if (essayEl) essayEl.innerHTML = p.paragraphs.map(txt => `<p>${txt}</p>`).join("");
    if (jumpBtn) jumpBtn.textContent = p.btnText;
    if (indEl) indEl.textContent = `巻頭画帖 · 第 ${plateIdx + 1} / ${PLATES_DATA.length} 頁（支持键盘 ← → 翻页）`;
    if (prevBtn) prevBtn.disabled = plateIdx === 0;

    document.querySelectorAll(".plate-dot").forEach(dot => {
      dot.classList.toggle("active", Number(dot.dataset.pidx) === plateIdx);
    });
  }

  document.querySelectorAll(".plate-dot").forEach(dot => {
    dot.addEventListener("click", () => {
      playZenChime(783.99);
      plateIdx = Number(dot.dataset.pidx);
      renderPlatesSpread();
    });
  });

  document.getElementById("platePrevBtn")?.addEventListener("click", () => {
    if (plateIdx > 0) {
      playZenChime(587.33);
      plateIdx--;
      renderPlatesSpread();
    }
  });

  document.getElementById("plateNextBtn")?.addEventListener("click", () => {
    playZenChime(783.99);
    if (plateIdx < PLATES_DATA.length - 1) {
      plateIdx++;
      renderPlatesSpread();
    } else {
      switchView("compass");
    }
  });

  document.getElementById("plateFilterJumpBtn")?.addEventListener("click", () => {
    playZenChime(880);
    resetCompassFilters(false);
    setTimeMode("all", false);
    const p = PLATES_DATA[plateIdx];
    if (p.filterType === "aesthetic") {
      document.getElementById("filterAesthetic").value = p.filterVal;
    } else if (p.filterType === "region") {
      document.getElementById("filterRegion").value = p.filterVal;
    } else if (p.filterType === "suikyo") {
      document.getElementById("filterAesthetic").value = "水镜倒影";
      document.getElementById("checkNight").checked = true;
    }
    applyCompassFilters();
    switchView("compass");
  });

  document.querySelectorAll("[data-quick]").forEach(chip => {
    chip.addEventListener("click", () => {
      playZenChime(880);
      const q = chip.dataset.quick;
      if (q === "book") {
        switchView("monograph");
        return;
      }
      resetCompassFilters(false);
      if (q === "rail") document.getElementById("filterTransit").value = "rail_only";
      if (q === "flat") document.getElementById("filterWalk").value = "flat_only";
      if (q === "live") setTimeMode("live", false);
      applyCompassFilters();
      switchView("compass");
    });
  });

  // =========================================================================
  // 6. Data Helpers & Markdown Formatter
  // =========================================================================
  function getSliderStage(spot, p) {
    if (p >= spot.peak_start && p <= spot.peak_end) return { code: "peak", label: "見頃 · 盛红", prio: 1 };
    if (p === spot.peak_start - 1) return { code: "early", label: "初染 · 渐变", prio: 2 };
    if (p === spot.peak_end + 1) return { code: "carpet", label: "敷紅葉", prio: 3 };
    return null;
  }

  function getLiveInfo(id) {
    return LIVE_DATA?.spots?.[id] || null;
  }

  function sealClass(code) {
    if (code === "peak") return "seal-peak";
    if (code === "early") return "seal-early";
    if (code === "carpet") return "seal-carpet";
    return "seal-muted";
  }

  function shortLabel(lbl) {
    if (!lbl) return "";
    if (lbl.includes("見頃")) return "見頃";
    if (lbl.includes("初染")) return "初染";
    if (lbl.includes("敷红叶") || lbl.includes("敷紅葉")) return "敷紅葉";
    if (lbl.includes("落叶结束")) return "落葉";
    return lbl;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function inlineMd(text) {
    let s = escapeHtml(text);
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    return s.replace(/&lt;br&gt;/gi, "<br>");
  }

  function renderMarkdown(md) {
    const lines = md.split("\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed || trimmed === "---") { i++; continue; }

      if (trimmed.startsWith("#")) {
        const m = trimmed.match(/^(#{1,4})\s+(.+)$/);
        if (m) {
          const lv = Math.min(3, m[1].length);
          out.push(`<h${lv}>${inlineMd(m[2])}</h${lv}>`);
          i++; continue;
        }
      }

      if (trimmed.startsWith(">")) {
        const bq = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          bq.push(inlineMd(lines[i].trim().replace(/^>\s?/, "")));
          i++;
        }
        out.push(`<blockquote>${bq.join("<br>")}</blockquote>`);
        continue;
      }

      if (trimmed.startsWith("|")) {
        const tbl = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tbl.push(lines[i].trim());
          i++;
        }
        if (tbl.length >= 2) {
          const cells = r => r.replace(/^\||\|$/g, "").split("|").map(c => inlineMd(c.trim()));
          const hd = cells(tbl[0]);
          const bd = tbl.slice(2).map(cells);
          out.push(
            '<div class="tbl-scroll"><table><thead><tr>' +
            hd.map(h => `<th>${h}</th>`).join("") +
            "</tr></thead><tbody>" +
            bd.map(r => "<tr>" + r.map(c => `<td>${c}</td>`).join("") + "</tr>").join("") +
            "</tbody></table></div>"
          );
        }
        continue;
      }

      if (/^[-*]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(`<li>${inlineMd(lines[i].trim().replace(/^[-*]\s+/, ""))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${inlineMd(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      out.push(`<p>${inlineMd(trimmed)}</p>`);
      i++;
    }
    return out.join("\n");
  }

  // =========================================================================
  // 7. View 2: 56 Sanctuaries Paginated Master-Detail Spread (五十六名所)
  // =========================================================================
  const toggleAdvBtn = document.getElementById("toggleAdvFilterBtn");
  const advDrawer = document.getElementById("advFilterDrawer");
  toggleAdvBtn?.addEventListener("click", () => {
    const hidden = advDrawer.classList.toggle("hidden");
    toggleAdvBtn.textContent = hidden ? "更多筛选 ▾" : "收起筛选 ▴";
  });

  function setTimeMode(mode, shouldRender = true) {
    timeMode = mode;
    document.querySelectorAll("[data-tmode]").forEach(b => {
      b.classList.toggle("active", b.dataset.tmode === mode);
    });
    document.getElementById("timelineInline")?.classList.toggle("hidden", mode !== "slider");
    if (shouldRender) applyCompassFilters();
  }

  document.querySelectorAll("[data-tmode]").forEach(btn => {
    btn.addEventListener("click", () => {
      playZenChime(587.33);
      setTimeMode(btn.dataset.tmode, true);
    });
  });

  document.getElementById("periodSlider")?.addEventListener("input", e => {
    sliderPeriod = parseInt(e.target.value, 10);
    const lbl = document.getElementById("sliderPeriodText");
    if (lbl) lbl.textContent = PERIODS[sliderPeriod];
    applyCompassFilters();
  });

  function getDefaultTimeMode() {
    const c = LIVE_DATA?.summary_counts || {};
    return ((c.peak || 0) + (c.early || 0) + (c.carpet || 0)) > 0 ? "live" : "all";
  }

  function resetCompassFilters(shouldRender = true) {
    document.getElementById("searchInput").value = "";
    ["filterRegion", "filterTransit", "filterWalk", "filterTier", "filterAesthetic", "filterExp"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "all";
    });
    document.getElementById("sortSelect").value = "time_asc";
    document.getElementById("checkNoRes").checked = false;
    document.getElementById("checkNight").checked = false;
    setTimeMode(getDefaultTimeMode(), false);
    if (shouldRender) applyCompassFilters();
  }

  document.getElementById("resetCompassBtn")?.addEventListener("click", () => {
    playZenChime(659.25);
    resetCompassFilters(true);
  });

  ["searchInput", "filterRegion", "filterTransit", "filterWalk", "filterTier", "filterAesthetic", "filterExp", "checkNoRes", "checkNight", "sortSelect"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", applyCompassFilters);
      el.addEventListener("change", applyCompassFilters);
    }
  });

  function liveStagePrio(code) {
    if (code === "peak") return 1;
    if (code === "early") return 2;
    if (code === "carpet") return 3;
    return 9;
  }

  function applyCompassFilters() {
    if (!SPOTS.length) return;
    const q = document.getElementById("searchInput").value.trim().toLowerCase();
    const reg = document.getElementById("filterRegion").value;
    const tr = document.getElementById("filterTransit").value;
    const wk = document.getElementById("filterWalk").value;
    const tier = document.getElementById("filterTier").value;
    const ae = document.getElementById("filterAesthetic").value;
    const ex = document.getElementById("filterExp").value;
    const noRes = document.getElementById("checkNoRes").checked;
    const night = document.getElementById("checkNight").checked;
    const sortMode = document.getElementById("sortSelect").value;

    filteredSpots = SPOTS.filter(s => {
      if (timeMode === "slider" && !getSliderStage(s, sliderPeriod)) return false;
      if (timeMode === "live") {
        const lv = getLiveInfo(s.id);
        if (!lv || !["peak", "early", "carpet"].includes(lv.code)) return false;
      }
      if (reg !== "all" && s.region !== reg) return false;
      if (tier !== "all" && s.tier !== tier) return false;
      if (tr === "rail_only" && s.transit_friendly !== "地铁/电车直达") return false;
      if (tr === "public_ok" && s.transit_friendly === "建议包车/自驾") return false;
      if (wk === "flat_only" && !s.walkability.startsWith("平缓无障碍")) return false;
      if (wk === "easy_ok" && s.walkability.startsWith("多石阶")) return false;
      if (ae !== "all" && !s.aesthetics.includes(ae)) return false;
      if (ex !== "all" && !s.experiences.includes(ex)) return false;
      if (noRes && s.reservation === "强制提前预约") return false;
      if (night && !s.illumination) return false;

      if (q) {
        const hay = [s.name_zh, s.name_ja, s.prefecture, s.region, s.summary, s.species.join(" "), s.aesthetics.join(" ")].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filteredSpots.sort((a, b) => {
      if (timeMode === "live") {
        const la = liveStagePrio(getLiveInfo(a.id)?.code);
        const lb = liveStagePrio(getLiveInfo(b.id)?.code);
        if (la !== lb) return la - lb;
      }
      if (timeMode === "slider") {
        const pa = getSliderStage(a, sliderPeriod)?.prio || 9;
        const pb = getSliderStage(b, sliderPeriod)?.prio || 9;
        if (pa !== pb) return pa - pb;
      }
      if (sortMode === "time_asc") return a.peak_start - b.peak_start || b.elevation_m - a.elevation_m;
      if (sortMode === "elev_desc") return b.elevation_m - a.elevation_m;
      if (sortMode === "crowd_asc") return a.crowd_level - b.crowd_level || a.peak_start - b.peak_start;
      return 0;
    });

    compassPage = 0;
    if (filteredSpots.length && !filteredSpots.some(s => s.id === selectedSpotId)) {
      selectedSpotId = filteredSpots[0].id;
    }

    const statEl = document.getElementById("compassStatText");
    if (statEl) statEl.textContent = `共匹配 ${filteredSpots.length} / 56 处名所与穴场`;

    renderCompassPage();
  }

  function spotImgUrl(s) {
    return s.image || `./assets/spots/${s.id}.jpg`;
  }

  function renderDossierPhotoHtml(s) {
    return `
      <div class="dossier-photo-frame">
        <img src="${spotImgUrl(s)}" alt="${escapeHtml(s.name_zh)}" loading="lazy" />
      </div>
      <div class="dossier-photo-caption">
        <span>${escapeHtml(s.prefecture)} · 平年见顷：${escapeHtml(s.peak_label)}</span>
        <span>${escapeHtml(s.image_credit || "MOMIJI狩 風土画帖")}</span>
      </div>
    `;
  }

  function renderCompassPage() {
    const listBox = document.getElementById("compassListBox");
    const pageInfo = document.getElementById("compassPageInfo");
    const prevBtn = document.getElementById("compassPrevBtn");
    const nextBtn = document.getElementById("compassNextBtn");

    if (!filteredSpots.length) {
      listBox.innerHTML = `
        <div class="honshi-card" style="padding:26px; gap:12px;">
          <p style="margin:0; color:var(--ink-muted);">当前筛选条件下暂无活跃点位（如部分高海拔/北方名所当季已落叶）。</p>
          ${timeMode !== "all" ? `<div><button type="button" id="switchAllSeasonBtn" class="shu-link-btn" style="font-size:13px;">切换至「全季总览」查看全部点位 →</button></div>` : ""}
        </div>
      `;
      document.getElementById("switchAllSeasonBtn")?.addEventListener("click", () => setTimeMode("all", true));
      if (pageInfo) pageInfo.textContent = "第 0 / 0 頁";
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      renderResidentDossier(null);
      return;
    }

    const totalPages = Math.ceil(filteredSpots.length / COMPASS_PER_PAGE);
    compassPage = Math.max(0, Math.min(totalPages - 1, compassPage));
    const slice = filteredSpots.slice(compassPage * COMPASS_PER_PAGE, (compassPage + 1) * COMPASS_PER_PAGE);

    if (!slice.some(s => s.id === selectedSpotId)) {
      selectedSpotId = slice[0].id;
    }

    listBox.innerHTML = slice.map(s => {
      const lv = getLiveInfo(s.id);
      const st = timeMode === "slider" ? getSliderStage(s, sliderPeriod) : lv;
      const badgeCls = st ? sealClass(st.code) : "seal-muted";
      const badgeTxt = st ? shortLabel(st.label) : s.peak_label;

      return `
        <button type="button" class="spot-strip ${s.id === selectedSpotId ? "selected" : ""}" data-select-spot="${s.id}">
          <img src="${spotImgUrl(s)}" alt="${escapeHtml(s.name_zh)}" class="strip-thumb" loading="lazy" />
          <div>
            <div class="strip-name">${s.name_zh}</div>
            <div class="strip-sub">${s.tier} · ${s.prefecture} · ${s.transit_friendly} · ${s.walkability.split("（")[0]}</div>
          </div>
          <span class="seal-tag ${badgeCls}">${badgeTxt}</span>
        </button>
      `;
    }).join("");

    if (pageInfo) pageInfo.textContent = `第 ${compassPage + 1} / ${totalPages} 頁（每页 ${COMPASS_PER_PAGE} 处）`;
    if (prevBtn) prevBtn.disabled = compassPage === 0;
    if (nextBtn) nextBtn.disabled = compassPage >= totalPages - 1;

    listBox.querySelectorAll("[data-select-spot]").forEach(btn => {
      btn.addEventListener("click", () => {
        playZenChime(880);
        selectedSpotId = btn.dataset.selectSpot;
        renderCompassPage();
        if (window.innerWidth <= 960) {
          openDossierModal(selectedSpotId);
        }
      });
    });

    renderResidentDossier(spotMap.get(selectedSpotId));
  }

  document.getElementById("compassPrevBtn")?.addEventListener("click", () => {
    if (compassPage > 0) {
      playZenChime(587.33);
      compassPage--;
      renderCompassPage();
    }
  });

  document.getElementById("compassNextBtn")?.addEventListener("click", () => {
    const totalPages = Math.ceil(filteredSpots.length / COMPASS_PER_PAGE);
    if (compassPage < totalPages - 1) {
      playZenChime(783.99);
      compassPage++;
      renderCompassPage();
    }
  });

  function buildDossierKvRows(s) {
    const lv = getLiveInfo(s.id);
    return [
      ["今日巡检实况", lv ? `${lv.label}（${LIVE_DATA.updated_date_jst} 06:30 JST）` : s.peak_label],
      ["平年见顷与树种", `${s.peak_label} · ${s.species.join("、")}（${s.color_tone}）`],
      ["造园与观景体验", s.aesthetics.join(" / ") + (s.experiences.length ? ` · ${s.experiences.join(" / ")}` : "")],
      ["准入与夜枫", `${s.early_access} · 夜枫点灯：${s.illumination ? "有" : "无"} · ${s.reservation}`],
      ["无自驾公共交通", `${s.transit_friendly} — ${s.transit_note}`],
      ["少台阶全龄路况", `${s.walkability} — ${s.walkability_note}`],
      ["黄金追光机位", `${s.best_hour} — ${s.light_tip}`],
      ["暖秋推迟 B 计划", s.plan_b_warmer],
      ["冷秋早落 B 计划", s.plan_b_cooler]
    ];
  }

  function renderResidentDossier(s) {
    const pane = document.getElementById("compassDetailPane");
    if (!pane) return;
    if (!s) {
      pane.innerHTML = `<p style="color:var(--ink-muted);">请从左侧列表点选任意名所或私藏穴场查阅详细案内。</p>`;
      return;
    }
    const pair = spotMap.get(s.hidden_gem_pair_id);
    const kvs = buildDossierKvRows(s);

    pane.innerHTML = `
      <div class="dossier-header-row">
        <div>
          <div class="honshi-kicker" style="margin-bottom:4px;">${s.name_ja} · ${s.prefecture} · 海拔 ${s.elevation_m}m</div>
          <h2 class="honshi-title" style="margin:0;">${s.name_zh}</h2>
        </div>
        <span class="seal-tag ${s.tier === "穴场" ? "seal-carpet" : "seal-peak"}">${s.tier} · 拥挤度 ${s.crowd_level}/5</span>
      </div>

      <div class="dossier-photo-wrap">${renderDossierPhotoHtml(s)}</div>

      <p class="dossier-lead">${s.summary}</p>

      <div class="dossier-grid">
        ${kvs.map(([k, v]) => `
          <div class="d-row">
            <div class="d-key">${k}</div>
            <div class="d-val">${v}</div>
          </div>
        `).join("")}
      </div>

      ${pair ? `
        <div style="margin-top:16px; padding-top:14px; border-top:1px dashed var(--line); display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
          <div style="font-family:'Noto Sans SC',sans-serif; font-size:13px; color:var(--ink-muted); max-width:65%;">
            <strong style="color:var(--ink);">同源对偶${pair.tier}：</strong>${s.pair_reason}
          </div>
          <button type="button" id="residentSwapPairBtn" class="shu-link-btn" style="font-size:13px; padding:7px 14px;">
            切换至：${pair.name_zh} →
          </button>
        </div>
      ` : ""}
    `;

    document.getElementById("residentSwapPairBtn")?.addEventListener("click", () => {
      playZenChime(987.77);
      selectedSpotId = pair.id;
      const idxInFiltered = filteredSpots.findIndex(x => x.id === pair.id);
      if (idxInFiltered !== -1) {
        compassPage = Math.floor(idxInFiltered / COMPASS_PER_PAGE);
        renderCompassPage();
      } else {
        renderResidentDossier(pair);
      }
    });
  }

  // =========================================================================
  // 8. View 3: 28 Counterpart Pairs Paginated Album (名所と穴場)
  // =========================================================================
  document.getElementById("pairRegionSelect")?.addEventListener("change", () => {
    pairsPage = 0;
    renderPairsSpread();
  });

  function renderPairsSpread() {
    const reg = document.getElementById("pairRegionSelect")?.value || "all";
    const meishos = SPOTS.filter(s => s.tier === "名所" && (reg === "all" || s.region === reg));
    const box = document.getElementById("pairsSpreadBox");
    const infoEl = document.getElementById("pairsPageInfo");
    const prevBtn = document.getElementById("pairsPrevBtn");
    const nextBtn = document.getElementById("pairsNextBtn");
    if (!box) return;

    const totalPages = Math.max(1, Math.ceil(meishos.length / PAIRS_PER_PAGE));
    pairsPage = Math.max(0, Math.min(totalPages - 1, pairsPage));
    const slice = meishos.slice(pairsPage * PAIRS_PER_PAGE, (pairsPage + 1) * PAIRS_PER_PAGE);

    box.innerHTML = slice.map(m => {
      const g = spotMap.get(m.hidden_gem_pair_id);
      if (!g) return "";
      return `
        <div class="pair-washi-row">
          <div class="pair-half" data-open-spot="${m.id}">
            <img src="${spotImgUrl(m)}" alt="${escapeHtml(m.name_zh)}" class="pair-photo" loading="lazy" />
            <div>
              <div class="pair-meta-line">
                <span class="seal-tag seal-peak">顶流名所</span>
                <span>拥挤度 ${m.crowd_level}/5 · ${m.reservation}</span>
              </div>
              <div class="pair-spot-title">${m.name_zh}</div>
              <div class="pair-meta-line" style="margin-top:4px;">
                ${m.prefecture} · ${m.peak_label} · ${m.transit_friendly} · ${m.walkability.split("（")[0]}
              </div>
            </div>
          </div>
          <div class="pair-half" data-open-spot="${g.id}">
            <img src="${spotImgUrl(g)}" alt="${escapeHtml(g.name_zh)}" class="pair-photo" loading="lazy" />
            <div>
              <div class="pair-meta-line">
                <span class="seal-tag seal-carpet">私藏穴場</span>
                <span>拥挤度 ${g.crowd_level}/5 · ${g.reservation}</span>
              </div>
              <div class="pair-spot-title">${g.name_zh}</div>
              <div class="pair-meta-line" style="margin-top:4px;">
                ${g.prefecture} · ${g.peak_label} · ${g.transit_friendly} · ${g.walkability.split("（")[0]}
              </div>
              <div class="pair-reason-note"><strong style="color:var(--ink);">平替逻辑：</strong>${m.pair_reason}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (infoEl) infoEl.textContent = `名所 ⇄ 穴場 · 第 ${pairsPage + 1} / ${totalPages} 頁（共 ${meishos.length} 组）`;
    if (prevBtn) prevBtn.disabled = pairsPage === 0;
    if (nextBtn) nextBtn.disabled = pairsPage >= totalPages - 1;

    bindModalTriggers(box);
  }

  document.getElementById("pairsPrevBtn")?.addEventListener("click", () => {
    if (pairsPage > 0) {
      playZenChime(587.33);
      pairsPage--;
      renderPairsSpread();
    }
  });

  document.getElementById("pairsNextBtn")?.addEventListener("click", () => {
    const reg = document.getElementById("pairRegionSelect")?.value || "all";
    const total = Math.ceil(SPOTS.filter(s => s.tier === "名所" && (reg === "all" || s.region === reg)).length / PAIRS_PER_PAGE);
    if (pairsPage < total - 1) {
      playZenChime(783.99);
      pairsPage++;
      renderPairsSpread();
    }
  });

  // =========================================================================
  // 9. View 4: Altitude Plan-B Simulator & 24h Light / Constellation (標高・追光)
  // =========================================================================
  ["simRegion", "simPeriod", "simClimate"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", renderSimulator);
  });

  function renderSimulator() {
    const reg = document.getElementById("simRegion").value;
    const userP = parseInt(document.getElementById("simPeriod").value, 10);
    const shift = parseInt(document.getElementById("simClimate").value, 10);
    const effP = Math.max(0, Math.min(9, userP - shift));

    const buckets = { peak: [], early: [], carpet: [] };
    SPOTS.filter(s => s.region === reg).forEach(s => {
      if (effP >= s.peak_start && effP <= s.peak_end) buckets.peak.push(s);
      else if (effP === s.peak_start - 1) buckets.early.push(s);
      else if (effP === s.peak_end + 1) buckets.carpet.push(s);
    });
    buckets.peak.sort((a, b) => b.elevation_m - a.elevation_m);

    if (!buckets[simActiveTab].length) {
      if (buckets.peak.length) simActiveTab = "peak";
      else if (buckets.early.length) simActiveTab = "early";
      else if (buckets.carpet.length) simActiveTab = "carpet";
    }

    const msg = shift === 1
      ? `暖秋残暑诊断：于「${PERIODS[userP]}」抵达时，全区叶况等效于平年「${PERIODS[effP]}」。平地寺院尚绿，建议拔升海拔锁定高山/北谷！`
      : (shift === -1
        ? `寒潮提早诊断：于「${PERIODS[userP]}」抵达时，全区叶况等效于平年「${PERIODS[effP]}」。高山已落叶，建议下撤平原名园或专攻雨后苔庭敷红叶！`
        : `平年标准气温：于「${PERIODS[userP]}」抵达，叶况符合历史曲线，可直接前往当旬标准海拔带。`);

    const activeArr = buckets[simActiveTab] || [];
    const out = document.getElementById("simResultBox");
    if (!out) return;

    out.innerHTML = `
      <div class="diagnosis-banner">${msg}</div>
      <div class="sim-stage-tabs">
        <button type="button" class="sim-tab-btn ${simActiveTab === "peak" ? "active" : ""}" data-simtab="peak">見頃命中 (${buckets.peak.length})</button>
        <button type="button" class="sim-tab-btn ${simActiveTab === "early" ? "active" : ""}" data-simtab="early">初染渐变 (${buckets.early.length})</button>
        <button type="button" class="sim-tab-btn ${simActiveTab === "carpet" ? "active" : ""}" data-simtab="carpet">敷红叶绒毯 (${buckets.carpet.length})</button>
      </div>
      <div class="compact-spot-rows" style="margin-top:8px;">
        ${activeArr.length ? activeArr.slice(0, 6).map(s => `
          <div class="mini-spot-item" data-open-spot="${s.id}" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <strong>${s.name_zh}</strong>
              <span style="color:var(--ink-muted); font-size:12.5px; margin-left:6px;">${s.prefecture} · ${s.walkability.split("（")[0]}</span>
            </div>
            <span class="seal-tag seal-muted">海拔 ${s.elevation_m}m</span>
          </div>
        `).join("") : `<div style="padding:14px 4px; color:var(--ink-muted); font-size:13.5px;">该旬期本区暂无此阶段选点，可切换上方阶段标签或利用新干线跨圈机动。</div>`}
      </div>
    `;

    out.querySelectorAll("[data-simtab]").forEach(b => {
      b.addEventListener("click", () => {
        simActiveTab = b.dataset.simtab;
        renderSimulator();
      });
    });
    bindModalTriggers(out);
  }

  document.querySelectorAll("[data-rtool]").forEach(btn => {
    btn.addEventListener("click", () => {
      rightToolMode = btn.dataset.rtool;
      document.querySelectorAll("[data-rtool]").forEach(b => b.classList.toggle("active", b.dataset.rtool === rightToolMode));
      document.getElementById("rtoolLightPane")?.classList.toggle("hidden", rightToolMode !== "light");
      document.getElementById("rtoolChartPane")?.classList.toggle("hidden", rightToolMode !== "chart");
    });
  });

  document.getElementById("lightSelect")?.addEventListener("change", renderLightCompass);

  function renderLightCompass() {
    const hr = document.getElementById("lightSelect")?.value || "正午满光反射 (10:30-14:00)";
    const ruleBox = document.getElementById("lightRuleBox");
    if (ruleBox) ruleBox.textContent = LIGHT_PRINCIPLES[hr] || "";
    const matched = SPOTS.filter(s => s.best_hour === hr).slice(0, 5);
    const listEl = document.getElementById("lightSpotsBox");
    if (!listEl) return;
    listEl.innerHTML = matched.map(s => `
      <div class="mini-spot-item" data-open-spot="${s.id}">
        <div style="display:flex; justify-content:space-between; gap:8px;">
          <strong>${s.name_zh}（${s.prefecture}）</strong>
          <span style="color:var(--shu); font-size:12.5px;">${s.peak_label}</span>
        </div>
        <div style="color:var(--ink-muted); font-size:12.5px; margin-top:2px;">${s.light_tip}</div>
      </div>
    `).join("");
    bindModalTriggers(listEl);
  }

  function renderConstellation() {
    const wrap = document.getElementById("constellationSvg");
    if (!wrap || !SPOTS.length) return;
    const W = 640, H = 320, padL = 50, padR = 20, padT = 18, padB = 36;
    const pw = W - padL - padR, ph = H - padT - padB, maxE = 2400;
    const x = p => (padL + (p / 9) * pw).toFixed(1);
    const y = e => (padT + ph - (Math.min(e, maxE) / maxE) * ph).toFixed(1);

    let grid = "";
    [0, 600, 1200, 1800, 2400].forEach(el => {
      const yy = y(el);
      grid += `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="var(--line)" stroke-dasharray="3,3" />`;
      grid += `<text x="${padL - 8}" y="${parseFloat(yy) + 4}" text-anchor="end" fill="var(--ink-muted)" font-size="12">${el}m</text>`;
    });
    PERIODS.forEach((lbl, idx) => {
      const xx = x(idx);
      grid += `<line x1="${xx}" y1="${padT}" x2="${xx}" y2="${H - padB}" stroke="var(--line)" />`;
      grid += `<text x="${xx}" y="${H - 10}" text-anchor="middle" fill="var(--ink-muted)" font-size="12">${lbl.replace("旬", "")}</text>`;
    });
    grid += `<line x1="${x(0.4)}" y1="${y(1950)}" x2="${x(8.6)}" y2="${y(30)}" stroke="var(--shu)" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="5,5" />`;

    const dots = SPOTS.map(s => {
      const cx = x((s.peak_start + s.peak_end) / 2);
      const cy = y(s.elevation_m);
      const col = s.color_tone === "帝王金黄" ? "var(--ochre)" : (s.tier === "穴场" ? "var(--moss)" : "var(--shu)");
      return `
        <g style="cursor:pointer" data-open-spot="${s.id}">
          <title>${s.name_zh}（${s.peak_label} · 海拔 ${s.elevation_m}m）</title>
          <circle cx="${cx}" cy="${cy}" r="5.5" fill="${col}" stroke="var(--honshi)" stroke-width="1.4" />
        </g>
      `;
    }).join("");

    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${grid}${dots}</svg>`;
    bindModalTriggers(wrap);
  }

  // =========================================================================
  // 10. View 5: 6-Volume Paginated Orihon Book Reader (錦秋風土記)
  // =========================================================================
  function parseChaptersIntoSections(chapters) {
    return chapters.map((ch, idx) => {
      const raw = ch.markdown || "";
      const chunks = raw.split(/\n(?=##\s+)/);
      const sections = [];

      if (chunks.length <= 1) {
        sections.push({ heading: ch.title, md: raw });
      } else {
        let introPrefix = "";
        chunks.forEach((ck, cIdx) => {
          if (cIdx === 0 && !ck.trim().startsWith("## ")) {
            introPrefix = ck.trim() + "\n\n";
          } else {
            const combined = introPrefix ? (introPrefix + ck) : ck;
            introPrefix = "";
            const m = ck.match(/^##\s+(.+)$/m);
            const heading = m ? m[1].replace(/\*\*/g, "").trim() : `第 ${sections.length + 1} 節`;
            sections.push({ heading, md: combined });
          }
        });
        if (!sections.length && introPrefix) {
          sections.push({ heading: ch.title, md: introPrefix });
        }
      }

      return {
        volNum: VOL_NUM_KANJI[idx] || `第${idx + 1}巻`,
        vTitle: VOL_VERTICAL_TITLES[idx] || "錦秋風土記",
        title: ch.title,
        category: ch.category,
        sections
      };
    });
  }

  function renderMonographReader() {
    if (!BOOK_PARSED.length) return;
    const vol = BOOK_PARSED[bookVolIdx];
    bookSecIdx = Math.max(0, Math.min(vol.sections.length - 1, bookSecIdx));

    const tocEl = document.getElementById("bookTocList");
    const bodyEl = document.getElementById("monographBody");
    const breadEl = document.getElementById("bookBreadcrumb");
    const countEl = document.getElementById("bookPageCounter");
    const vTitleEl = document.getElementById("bookVerticalTitle");
    const prevBtn = document.getElementById("bookPrevBtn");
    const nextBtn = document.getElementById("bookNextBtn");

    if (tocEl) {
      tocEl.innerHTML = BOOK_PARSED.map((v, vIdx) => {
        const isCurrentVol = vIdx === bookVolIdx;
        const subHtml = (isCurrentVol && bookPaginated)
          ? `<div class="toc-sub-list">` +
            v.sections.map((sec, sIdx) => `
              <button type="button" class="toc-sec-btn ${sIdx === bookSecIdx ? "active" : ""}" data-jump-sec="${sIdx}">
                ${sIdx + 1}. ${sec.heading.split("——")[0].split("：")[0]}
              </button>
            `).join("") +
            `</div>`
          : "";

        return `
          <div>
            <button type="button" class="toc-vol-btn ${isCurrentVol ? "active" : ""}" data-jump-vol="${vIdx}">
              <div style="font-size:12px; color:var(--shu);">${v.volNum} · ${v.category}</div>
              <div>${v.title}</div>
            </button>
            ${subHtml}
          </div>
        `;
      }).join("");

      tocEl.querySelectorAll("[data-jump-vol]").forEach(btn => {
        btn.addEventListener("click", () => {
          playZenChime(783.99);
          bookVolIdx = Number(btn.dataset.jumpVol);
          bookSecIdx = 0;
          renderMonographReader();
        });
      });

      tocEl.querySelectorAll("[data-jump-sec]").forEach(btn => {
        btn.addEventListener("click", () => {
          playZenChime(880);
          bookSecIdx = Number(btn.dataset.jumpSec);
          renderMonographReader();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    }

    if (vTitleEl) vTitleEl.textContent = vol.vTitle;

    if (bodyEl) {
      bodyEl.classList.toggle("large-font", bookLargeFont);
      if (bookPaginated) {
        bodyEl.innerHTML = renderMarkdown(vol.sections[bookSecIdx].md);
      } else {
        bodyEl.innerHTML = renderMarkdown(CHAPTERS[bookVolIdx].markdown);
      }
    }

    if (breadEl) {
      breadEl.textContent = bookPaginated
        ? `${vol.volNum} · ${vol.category} · 第 ${bookSecIdx + 1} / ${vol.sections.length} 節`
        : `${vol.volNum} · ${vol.category}（整卷通读模式）`;
    }

    if (countEl) {
      countEl.textContent = bookPaginated
        ? `${vol.volNum} · 第 ${bookSecIdx + 1} / ${vol.sections.length} 節`
        : `${vol.volNum}（共 ${BOOK_PARSED.length} 卷）`;
    }

    const atVeryFirst = bookVolIdx === 0 && (bookPaginated ? bookSecIdx === 0 : true);
    const atVeryLast = bookVolIdx === BOOK_PARSED.length - 1 && (bookPaginated ? bookSecIdx >= vol.sections.length - 1 : true);
    if (prevBtn) prevBtn.disabled = atVeryFirst;
    if (nextBtn) nextBtn.disabled = atVeryLast;
  }

  function stepBookPrev() {
    if (!BOOK_PARSED.length) return;
    if (bookPaginated) {
      if (bookSecIdx > 0) {
        bookSecIdx--;
      } else if (bookVolIdx > 0) {
        bookVolIdx--;
        bookSecIdx = BOOK_PARSED[bookVolIdx].sections.length - 1;
      } else {
        return;
      }
    } else if (bookVolIdx > 0) {
      bookVolIdx--;
    } else {
      return;
    }
    playZenChime(587.33);
    renderMonographReader();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function stepBookNext() {
    if (!BOOK_PARSED.length) return;
    const vol = BOOK_PARSED[bookVolIdx];
    if (bookPaginated) {
      if (bookSecIdx < vol.sections.length - 1) {
        bookSecIdx++;
      } else if (bookVolIdx < BOOK_PARSED.length - 1) {
        bookVolIdx++;
        bookSecIdx = 0;
      } else {
        return;
      }
    } else if (bookVolIdx < BOOK_PARSED.length - 1) {
      bookVolIdx++;
    } else {
      return;
    }
    playZenChime(783.99);
    renderMonographReader();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("bookPrevBtn")?.addEventListener("click", stepBookPrev);
  document.getElementById("bookNextBtn")?.addEventListener("click", stepBookNext);

  document.getElementById("fontSizeBtn")?.addEventListener("click", e => {
    bookLargeFont = !bookLargeFont;
    e.currentTarget.textContent = bookLargeFont ? "字号：大字" : "字号：标准";
    renderMonographReader();
  });

  document.getElementById("readModeBtn")?.addEventListener("click", e => {
    bookPaginated = !bookPaginated;
    e.currentTarget.textContent = bookPaginated ? "模式：分页折本" : "模式：整卷通读";
    renderMonographReader();
  });

  // =========================================================================
  // 11. Slide-Over Shoin Dossier Modal (Pairs / Plan-B / Mobile)
  // =========================================================================
  const drawer = document.getElementById("dossierDrawer");

  function openDossierModal(id) {
    const s = spotMap.get(id);
    if (!s || !drawer) return;
    playZenChime(987.77);

    const pair = spotMap.get(s.hidden_gem_pair_id);
    const kvs = buildDossierKvRows(s);

    document.getElementById("dJa").textContent = `${s.name_ja} · ${s.prefecture} · 海拔 ${s.elevation_m}m`;
    document.getElementById("dTitle").textContent = s.name_zh;
    const dPhotoWrap = document.getElementById("dPhotoWrap");
    if (dPhotoWrap) dPhotoWrap.innerHTML = renderDossierPhotoHtml(s);
    document.getElementById("dSummary").textContent = s.summary;
    document.getElementById("dKvList").innerHTML = kvs.map(([k, v]) => `
      <div class="d-row">
        <div class="d-key">${k}</div>
        <div class="d-val">${v}</div>
      </div>
    `).join("");

    const pairBox = document.getElementById("dPairBox");
    if (pair) {
      pairBox.innerHTML = `
        <div style="font-family:'Noto Sans SC',sans-serif; font-size:13px; color:var(--ink-muted); margin-bottom:10px;">
          <strong style="color:var(--ink);">同源对偶${pair.tier}：</strong>${s.pair_reason}
        </div>
        <button type="button" id="modalSwapPairBtn" class="shu-link-btn" style="font-size:13px;">
          切换至对偶${pair.tier}：${pair.name_zh} →
        </button>
      `;
      document.getElementById("modalSwapPairBtn").onclick = () => openDossierModal(pair.id);
    } else {
      pairBox.innerHTML = "";
    }

    drawer.classList.add("open");
  }

  function bindModalTriggers(root) {
    root.querySelectorAll("[data-open-spot]").forEach(el => {
      el.addEventListener("click", () => openDossierModal(el.dataset.openSpot));
    });
  }

  document.getElementById("closeDrawerBtn")?.addEventListener("click", () => drawer?.classList.remove("open"));
  drawer?.addEventListener("click", e => { if (e.target === drawer) drawer.classList.remove("open"); });

  // =========================================================================
  // 12. Keyboard Arrow Page-Turning Across Active Orihon Spread
  // =========================================================================
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      drawer?.classList.remove("open");
      return;
    }
    if (drawer?.classList.contains("open")) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

    if (e.key === "ArrowLeft") {
      if (currentView === "plates") document.getElementById("platePrevBtn")?.click();
      else if (currentView === "compass") document.getElementById("compassPrevBtn")?.click();
      else if (currentView === "pairs") document.getElementById("pairsPrevBtn")?.click();
      else if (currentView === "monograph") stepBookPrev();
    } else if (e.key === "ArrowRight") {
      if (currentView === "plates") document.getElementById("plateNextBtn")?.click();
      else if (currentView === "compass") document.getElementById("compassNextBtn")?.click();
      else if (currentView === "pairs") document.getElementById("pairsNextBtn")?.click();
      else if (currentView === "monograph") stepBookNext();
    }
  });

  // =========================================================================
  // 13. Bootstrap All JSON Feeds
  // =========================================================================
  Promise.all([
    fetch("./data/spots.json").then(r => r.json()),
    fetch("./data/live-status.json").then(r => r.json()).catch(() => null),
    fetch("./data/guide-content.json").then(r => r.json()).catch(() => ({ chapters: [] }))
  ]).then(([spotsDb, liveDb, guideDb]) => {
    SPOTS = spotsDb.spots || [];
    SPOTS.forEach(s => spotMap.set(s.id, s));
    LIVE_DATA = liveDb;
    CHAPTERS = guideDb.chapters || [];
    BOOK_PARSED = parseChaptersIntoSections(CHAPTERS);

    const ticker = document.getElementById("liveHeaderTicker");
    if (ticker && LIVE_DATA) {
      const c = LIVE_DATA.summary_counts || {};
      ticker.textContent = `${LIVE_DATA.updated_date_jst} 06:30 JST · 見頃 ${c.peak || 0} / 敷紅葉 ${c.carpet || 0}`;
    }

    renderPlatesSpread();
    setTimeMode(getDefaultTimeMode(), false);
    applyCompassFilters();
    renderPairsSpread();
    renderSimulator();
    renderLightCompass();
    renderConstellation();
    renderMonographReader();

    // Restore hash view if present
    const hashView = window.location.hash.replace("#", "");
    if (["plates", "compass", "pairs", "planb", "monograph"].includes(hashView)) {
      switchView(hashView);
    }
  });
})();
