/* ==========================================================================
   MOMIJI ATLAS — Awwwards SOTM Interactive Engine (60fps Unified rAF Loop)
   ========================================================================== */

(() => {
  const PERIODS = [
    "9月中旬", "9月下旬", "10月上旬", "10月中旬", "10月下旬",
    "11月上旬", "11月中旬", "11月下旬", "12月上旬", "12月中旬"
  ];

  const LIGHT_PRINCIPLES = {
    "破晓朝雾 (06:00-07:30)": "破晓光学窗口：晴朗无风冷夜遇 30°C 温泉水或高山静湖蒸腾起乳白仙雾；日出最初 15 分钟极低角暖红光线将山毛榉与水面染成火焰赤红。建议曝光补偿 -0.7 EV 保护红色通道。",
    "晨光透射 (07:30-09:30)": "斜射透光窗口：太阳高度角 15°~35°，光线斜穿杉林与黑瓦屋檐。站于树冠背光侧仰拍薄叶伊吕波枫，可呈现半透明红宝石叶脉（透かしもみじ），并完美避开十点后的大巴人潮。",
    "正午满光反射 (10:30-14:00)": "反直觉光学铁律：拍摄琉璃光院、宝德寺等室内「床红叶（漆案/木地板镜像）」或高千穗峡百米地缝，切忌赶早！清晨庭院背光昏暗毫无倒影，唯有正午外庭受光最强、室内幽暗高光比时反射最清晰。",
    "蓝调夜枫 (16:30-19:30)": "蓝调冷暖撞色：日落后 15~35 分钟天幕尚呈深邃宝蓝色而非死黑，暖金射灯刚亮起形成极致互补色。京都名刹严禁三脚架，请用大光圈镜头重点拍「池泉水镜」（水面反光比暗枝快 1~2 档快门）。"
  };

  let SPOTS = [];
  let LIVE_DATA = null;
  let CHAPTERS = [];
  const spotMap = new Map();

  // State
  let timeMode = "all"; // 'all' | 'live' | 'slider'
  let sliderPeriod = 6;
  let activeChapterIdx = 0;
  let soundEnabled = false;
  let audioCtx = null;

  // =========================================================================
  // 1. Web Audio API — Synthesized Japanese Suikinkutsu (水琴窟) Zen Chime
  // =========================================================================
  const PENTATONIC_HZ = [587.33, 659.25, 783.99, 880.0, 987.77, 1174.66]; // D5 Yo-scale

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
      const harmonic = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2.0, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      harmonic.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 1.2);
      harmonic.stop(now + 1.2);
    } catch (_) {
      // Ignore audio errors on restricted devices
    }
  }

  // =========================================================================
  // 2. Theme & Sound Controls
  // =========================================================================
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("themeBtn");
  const soundBtn = document.getElementById("soundBtn");

  const storedTheme = localStorage.getItem("momiji_sotm_theme") || "dark";
  applyTheme(storedTheme);

  function applyTheme(t) {
    htmlEl.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.textContent = t === "dark" ? "WASHI 浅色" : "URUSHI 漆黑";
    localStorage.setItem("momiji_sotm_theme", t);
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
      playZenChime(880);
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundBtn.classList.toggle("sound-on", soundEnabled);
      const lbl = soundBtn.querySelector(".sound-label");
      if (lbl) lbl.textContent = soundEnabled ? "SOUND ON" : "SOUND OFF";
      if (soundEnabled) playZenChime(783.99);
    });
  }

  // =========================================================================
  // 3. Unified 60fps Loop: Scroll Progress, Cursor Ring & Momiji Wind Canvas
  // =========================================================================
  const progressBar = document.getElementById("scrollProgressBar");
  const scrollPctLabel = document.getElementById("scrollPctLabel");
  const cursorRing = document.getElementById("cursorRing");
  const canvas = document.getElementById("momijiCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  let mouseX = -200, mouseY = -200;
  let ringX = -200, ringY = -200;
  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const petals = [];
  const PETAL_COUNT = 24;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initPetals() {
    if (!canvas) return;
    resizeCanvas();
    petals.length = 0;
    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 3.5 + Math.random() * 5.5,
        vx: -0.25 - Math.random() * 0.45,
        vy: 0.35 + Math.random() * 0.65,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.018,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.28,
        hueType: Math.random() > 0.28 ? "crimson" : "amber"
      });
    }
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorRing) cursorRing.style.opacity = "1";
  }, { passive: true });

  document.addEventListener("mouseover", e => {
    if (!cursorRing) return;
    const hit = e.target.closest("a, button, select, input, .ledger-row, .plate-card, .pair-col");
    cursorRing.classList.toggle("active", Boolean(hit));
  });

  function drawMapleMote(p, isDark) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = isDark ? p.alpha : p.alpha * 0.72;
    ctx.fillStyle = p.hueType === "crimson"
      ? (isDark ? "#e03422" : "#c42419")
      : (isDark ? "#e8882c" : "#b86214");

    // Stylized minimal 5-point Japanese maple silhouette
    const s = p.size;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.25);
    ctx.lineTo(s * 0.32, -s * 0.35);
    ctx.lineTo(s * 1.15, -s * 0.45);
    ctx.lineTo(s * 0.48, s * 0.18);
    ctx.lineTo(s * 0.78, s * 1.0);
    ctx.lineTo(0, s * 0.45);
    ctx.lineTo(-s * 0.78, s * 1.0);
    ctx.lineTo(-s * 0.48, s * 0.18);
    ctx.lineTo(-s * 1.15, -s * 0.45);
    ctx.lineTo(-s * 0.32, -s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animateFrame() {
    // Scroll progress & velocity
    const sy = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const prog = Math.min(1, Math.max(0, sy / maxScroll));
    if (progressBar) progressBar.style.transform = `scaleX(${prog.toFixed(4)})`;
    if (scrollPctLabel) scrollPctLabel.textContent = String(Math.round(prog * 100)).padStart(2, "0") + "%";

    const rawDelta = sy - lastScrollY;
    lastScrollY = sy;
    scrollVelocity += (rawDelta - scrollVelocity) * 0.12;

    // Cursor follower lerp
    if (cursorRing && mouseX > 0) {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
    }

    // Ambient Momiji Canvas
    if (ctx && canvas && !prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark = htmlEl.getAttribute("data-theme") === "dark";
      const gust = Math.max(-3.5, Math.min(3.5, scrollVelocity * 0.08));

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += 0.016;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.32 - Math.abs(gust) * 0.25;
        p.y += p.vy - gust * 0.38;
        p.rot += p.vRot + gust * 0.006;

        // Gentle cursor vortex repulsion
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 12000 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (110 - dist) / 110;
          p.x += (dx / dist) * force * 1.6;
          p.y += (dy / dist) * force * 1.6;
        }

        if (p.y > canvas.height + 20) { p.y = -18; p.x = Math.random() * canvas.width; }
        if (p.y < -25) { p.y = canvas.height + 15; }
        if (p.x < -25) { p.x = canvas.width + 20; }
        if (p.x > canvas.width + 25) { p.x = -20; }

        drawMapleMote(p, isDark);
      }
    }

    requestAnimationFrame(animateFrame);
  }

  initPetals();
  if (!prefersReducedMotion) {
    requestAnimationFrame(animateFrame);
  }

  // =========================================================================
  // 4. Choreographed Preloader Sequence
  // =========================================================================
  const preloader = document.getElementById("preloader");
  const preloaderCount = document.getElementById("preloaderCount");
  let loadVal = 0;
  let dataReady = false;

  function tickPreloader() {
    if (!preloader || prefersReducedMotion) {
      document.body.classList.add("revealed");
      if (preloader) preloader.classList.add("done");
      return;
    }
    const target = dataReady ? 100 : 88;
    loadVal += (target - loadVal) * 0.16 + (dataReady ? 2.4 : 0.6);
    if (loadVal >= 99.5 && dataReady) {
      loadVal = 100;
      if (preloaderCount) preloaderCount.textContent = "100%";
      setTimeout(() => {
        preloader.classList.add("done");
        document.body.classList.add("revealed");
      }, 140);
      return;
    }
    if (preloaderCount) preloaderCount.textContent = String(Math.floor(loadVal)).padStart(3, "0") + "%";
    requestAnimationFrame(tickPreloader);
  }
  requestAnimationFrame(tickPreloader);

  // =========================================================================
  // 5. Data Helpers & Markdown Formatter
  // =========================================================================
  function getSliderStage(spot, p) {
    if (p >= spot.peak_start && p <= spot.peak_end) return { code: "peak", label: "見頃 · 盛红巅峰", prio: 1 };
    if (p === spot.peak_start - 1) return { code: "early", label: "初染 · 锦秋渐变", prio: 2 };
    if (p === spot.peak_end + 1) return { code: "carpet", label: "落叶初 · 敷红叶绒毯", prio: 3 };
    return null;
  }

  function getLiveInfo(id) {
    return LIVE_DATA?.spots?.[id] || null;
  }

  function stageClass(code) {
    if (code === "peak") return "st-peak";
    if (code === "early") return "st-early";
    if (code === "carpet") return "st-carpet";
    return "st-muted";
  }

  function crowdDots(lvl, isLowGood) {
    let html = '<span class="crowd-meter" aria-hidden="true">';
    for (let i = 1; i <= 5; i++) {
      const cls = i <= lvl ? (lvl >= 4 ? "on-high" : (isLowGood ? "on-low" : "on-high")) : "";
      html += `<i class="${cls}"></i>`;
    }
    html += "</span>";
    return html;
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
    const lines = md.replace(/ – /g, " ~ ").replace(/—/g, " - ").split("\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed || trimmed === "---") { i++; continue; }

      if (trimmed.startsWith("#")) {
        const m = trimmed.match(/^(#{1,4})\s+(.+)$/);
        if (m) {
          out.push(`<h${m[1].length}>${inlineMd(m[2])}</h${m[1].length}>`);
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
  // 6. Visual Plates Quick-Filter Triggers ([01 / 05] -> [02 / 05])
  // =========================================================================
  document.querySelectorAll("[data-plate-filter]").forEach(card => {
    card.addEventListener("click", () => {
      playZenChime(659.25);
      const kind = card.dataset.plateFilter;
      // Reset first
      document.getElementById("searchInput").value = "";
      ["filterRegion", "filterTransit", "filterWalk", "filterTier", "filterAesthetic", "filterExp"].forEach(id => {
        document.getElementById(id).value = "all";
      });
      document.getElementById("checkNoRes").checked = false;
      document.getElementById("checkNight").checked = false;
      setTimeMode("all");

      if (kind === "urushi") {
        document.getElementById("filterAesthetic").value = "床红叶倒影";
      } else if (kind === "oirase") {
        document.getElementById("filterRegion").value = "北海道与东北";
      } else if (kind === "sandan") {
        document.getElementById("filterAesthetic").value = "高山三段染";
      } else if (kind === "suikyo") {
        document.getElementById("filterAesthetic").value = "水镜倒影";
        document.getElementById("checkNight").checked = true;
      }
      renderCompass();
      document.getElementById("sec-compass").scrollIntoView({ behavior: "smooth" });
    });
  });

  // =========================================================================
  // 7. Live Compass & Timeline Scrubber ([02 / 05])
  // =========================================================================
  const timelineDrawer = document.getElementById("timelineDrawer");
  const periodSlider = document.getElementById("periodSlider");
  const scrubberSummary = document.getElementById("scrubberSummary");

  function setTimeMode(mode) {
    timeMode = mode;
    document.querySelectorAll("[data-tmode]").forEach(b => {
      b.classList.toggle("active", b.dataset.tmode === mode);
    });
    if (timelineDrawer) timelineDrawer.classList.toggle("hidden", mode !== "slider");
    updateScrubberText();
    renderCompass();
  }

  function updateScrubberText() {
    if (!scrubberSummary) return;
    if (timeMode === "all") {
      scrubberSummary.textContent = "MODE: 全季总览 (9月中旬 ~ 12月中旬) · 同步展示每日 06:30 JST 自动巡检状态";
    } else if (timeMode === "live") {
      const c = LIVE_DATA?.summary_counts || {};
      scrubberSummary.textContent = `MODE: 今日巡检活跃 (${LIVE_DATA?.updated_date_jst || "最新"}) · 盛红 ${c.peak || 0} 处 / 初染 ${c.early || 0} 处 / 敷红叶 ${c.carpet || 0} 处`;
    } else {
      sliderPeriod = parseInt(periodSlider.value, 10);
      let cp = 0, ce = 0, cc = 0;
      SPOTS.forEach(s => {
        const st = getSliderStage(s, sliderPeriod);
        if (st?.code === "peak") cp++;
        if (st?.code === "early") ce++;
        if (st?.code === "carpet") cc++;
      });
      document.querySelectorAll(".tick-item").forEach(t => {
        t.classList.toggle("current", parseInt(t.dataset.p, 10) === sliderPeriod);
      });
      scrubberSummary.textContent = `SCRUBBER: 锁定「${PERIODS[sliderPeriod]}」· 盛红见顷 ${cp} 处 / 初染渐变 ${ce} 处 / 敷红叶绒毯 ${cc} 处`;
    }
  }

  document.querySelectorAll("[data-tmode]").forEach(btn => {
    btn.addEventListener("click", () => {
      playZenChime(587.33);
      setTimeMode(btn.dataset.tmode);
    });
  });

  if (periodSlider) {
    periodSlider.addEventListener("input", () => {
      updateScrubberText();
      renderCompass();
    });
  }

  document.querySelectorAll(".tick-item").forEach(btn => {
    btn.addEventListener("click", () => {
      periodSlider.value = btn.dataset.p;
      setTimeMode("slider");
    });
  });

  const mobileAdvBtn = document.getElementById("mobileAdvBtn");
  const advMatrix = document.getElementById("advMatrix");
  if (mobileAdvBtn && advMatrix) {
    mobileAdvBtn.addEventListener("click", () => {
      const open = advMatrix.classList.toggle("open");
      mobileAdvBtn.textContent = open ? "收起美学与载具筛选" : "展开美学流派、载具与夜枫筛选";
    });
  }

  ["searchInput", "filterRegion", "filterTransit", "filterWalk", "filterTier", "filterAesthetic", "filterExp", "checkNoRes", "checkNight", "sortSelect"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", renderCompass);
      el.addEventListener("change", renderCompass);
    }
  });

  document.getElementById("resetCompassBtn")?.addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    ["filterRegion", "filterTransit", "filterWalk", "filterTier", "filterAesthetic", "filterExp"].forEach(id => {
      document.getElementById(id).value = "all";
    });
    document.getElementById("checkNoRes").checked = false;
    document.getElementById("checkNight").checked = false;
    setTimeMode("all");
  });

  function renderCompass() {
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

    const list = SPOTS.filter(s => {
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

    list.sort((a, b) => {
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

    const countEl = document.getElementById("compassCount");
    if (countEl) countEl.textContent = `MATCHED: ${String(list.length).padStart(2, "0")} / 56 SPOTS`;

    const ledger = document.getElementById("compassLedger");
    if (!list.length) {
      ledger.innerHTML = `<div style="padding:40px 28px; color:var(--fg-muted);">当前筛选组合下暂无匹配点位，请放宽旬期滑块或点击右侧「重置条件」。</div>`;
      return;
    }

    ledger.innerHTML = list.map(s => {
      const lv = getLiveInfo(s.id);
      const st = timeMode === "slider" ? getSliderStage(s, sliderPeriod) : lv;
      const stLabel = st ? st.label : s.peak_label;
      const stCls = st ? stageClass(st.code) : "st-muted";

      return `
        <div class="ledger-row" data-open-spot="${s.id}">
          <div class="row-elev font-mono">
            <div>ALT ${s.elevation_m}M</div>
            <div style="margin-top:2px; color:var(--fg-dim);">${s.tier}</div>
          </div>
          <div>
            <div class="row-name-zh">${s.name_zh}</div>
            <div class="row-sub-meta">${s.prefecture} · 平年见顷：${s.peak_label}${s.illumination ? " · 夜枫点灯" : ""}</div>
          </div>
          <div class="row-tags-plain">
            <div>${s.aesthetics.join(" · ")}</div>
            <div style="color:var(--fg-dim); font-size:12px; margin-top:2px;">树种：${s.species.join(" / ")}</div>
          </div>
          <div class="row-access">
            <div>交通：${s.transit_friendly}</div>
            <div style="margin-top:2px;">路况：${s.walkability.split("（")[0]}</div>
          </div>
          <div class="row-live-cell font-mono ${stCls}">
            ${stLabel}
          </div>
        </div>
      `;
    }).join("");

    bindDossierTriggers(ledger);
  }

  // =========================================================================
  // 8. Counterpart Split Stage ([03 / 05] 名所 ⇄ 穴場)
  // =========================================================================
  document.getElementById("pairRegionSelect")?.addEventListener("change", renderPairs);

  function renderPairs() {
    const reg = document.getElementById("pairRegionSelect")?.value || "all";
    const meishos = SPOTS.filter(s => s.tier === "名所" && (reg === "all" || s.region === reg));
    const box = document.getElementById("pairsStage");
    if (!box) return;

    box.innerHTML = meishos.map(m => {
      const g = spotMap.get(m.hidden_gem_pair_id);
      if (!g) return "";
      return `
        <div class="pair-grid-row">
          <div class="pair-col" data-open-spot="${m.id}">
            <div class="font-mono" style="font-size:11px; color:var(--fg-muted);">
              ICONIC MEISHO · 拥挤度 ${m.crowd_level}/5 ${crowdDots(m.crowd_level, false)} · ${m.reservation}
            </div>
            <div style="font-size:1.12rem; font-weight:600; margin-top:6px;">${m.name_zh}</div>
            <div style="font-size:13px; color:var(--fg-muted); margin-top:4px;">
              ${m.prefecture} · ${m.peak_label} · ${m.transit_friendly} · ${m.walkability.split("（")[0]}
            </div>
          </div>
          <div class="pair-col" data-open-spot="${g.id}">
            <div class="font-mono" style="font-size:11px; color:var(--moss);">
              SERENE COUNTERPART · 拥挤度 ${g.crowd_level}/5 ${crowdDots(g.crowd_level, true)} · ${g.reservation}
            </div>
            <div style="font-size:1.12rem; font-weight:600; margin-top:6px;">${g.name_zh}</div>
            <div style="font-size:13px; color:var(--fg-muted); margin-top:4px;">
              ${g.prefecture} · ${g.peak_label} · ${g.transit_friendly} · ${g.walkability.split("（")[0]}
            </div>
            <div style="font-size:13px; color:var(--fg-muted); margin-top:10px; padding-top:8px; border-top:1px solid var(--line);">
              <strong style="color:var(--fg);">同源替代逻辑：</strong>${m.pair_reason}
            </div>
          </div>
        </div>
      `;
    }).join("");

    bindDossierTriggers(box);
  }

  // =========================================================================
  // 9. Altitude Valve Plan-B Simulator & Constellation ([04 / 05])
  // =========================================================================
  ["simRegion", "simPeriod", "simClimate"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", renderSimulator);
  });

  function renderSimulator() {
    const reg = document.getElementById("simRegion").value;
    const userP = parseInt(document.getElementById("simPeriod").value, 10);
    const shift = parseInt(document.getElementById("simClimate").value, 10);
    const effP = Math.max(0, Math.min(9, userP - shift));

    const hits = [], early = [], carpet = [];
    SPOTS.filter(s => s.region === reg).forEach(s => {
      if (effP >= s.peak_start && effP <= s.peak_end) hits.push(s);
      else if (effP === s.peak_start - 1) early.push(s);
      else if (effP === s.peak_end + 1) carpet.push(s);
    });
    hits.sort((a, b) => b.elevation_m - a.elevation_m);

    const msg = shift === 1
      ? `暖秋残暑推迟诊断：于「${PERIODS[userP]}」落地时，全区叶况等效于平年「${PERIODS[effP]}」。平地寺院尚绿，立即拔升海拔锁定高山/北谷！`
      : (shift === -1
        ? `寒潮提早降温诊断：于「${PERIODS[userP]}」落地时，全区叶况等效于平年「${PERIODS[effP]}」。高山已落叶，立即下撤平原名园或专攻雨后苔庭敷红叶！`
        : `平年标准气温诊断：于「${PERIODS[userP]}」落地，叶况符合历史曲线，可直接命中当旬标准海拔带。`);

    const renderMiniList = (label, cls, arr) => `
      <div style="margin-top:16px;">
        <div class="font-mono ${cls}" style="font-size:11.5px; letter-spacing:0.08em; margin-bottom:6px;">
          ${label} (${arr.length})
        </div>
        ${arr.length ? arr.map(s => `
          <div data-open-spot="${s.id}" style="padding:10px 0; border-bottom:1px solid var(--line); cursor:pointer; display:flex; justify-content:space-between; gap:10px;">
            <div>
              <span style="font-weight:600;">${s.name_zh}</span>
              <span style="font-size:12.5px; color:var(--fg-muted); margin-left:6px;">${s.prefecture} · ${s.walkability.split("（")[0]}</span>
            </div>
            <span class="font-mono" style="font-size:12px; color:var(--fg-muted); flex-shrink:0;">${s.elevation_m}M</span>
          </div>
        `).join("") : `<div style="font-size:13px; color:var(--fg-dim); padding:6px 0;">该旬期本区暂无此阶段点位，建议跨板块新干线机动调节。</div>`}
      </div>
    `;

    const out = document.getElementById("simResultBox");
    if (!out) return;
    out.innerHTML = `
      <div style="padding:12px 14px; background:var(--bg-panel); border-left:2px solid var(--accent); font-size:13.5px;">
        ${msg}
      </div>
      ${renderMiniList("01 · PEAK 見頃精准命中", "st-peak", hits)}
      ${renderMiniList("02 · GRADATION 初染锦秋渐变", "st-early", early)}
      ${renderMiniList("03 · CARPET 散红叶与敷红叶绒毯", "st-carpet", carpet)}
    `;
    bindDossierTriggers(out);
  }

  function renderConstellation() {
    const wrap = document.getElementById("constellationSvg");
    if (!wrap || !SPOTS.length) return;
    const W = 680, H = 310, padL = 52, padR = 22, padT = 18, padB = 36;
    const pw = W - padL - padR, ph = H - padT - padB, maxE = 2400;
    const x = p => (padL + (p / 9) * pw).toFixed(1);
    const y = e => (padT + ph - (Math.min(e, maxE) / maxE) * ph).toFixed(1);

    let grid = "";
    [0, 600, 1200, 1800, 2400].forEach(el => {
      const yy = y(el);
      grid += `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="var(--line)" stroke-dasharray="2,4" />`;
      grid += `<text x="${padL - 8}" y="${parseFloat(yy) + 4}" text-anchor="end" fill="var(--fg-muted)" font-family="JetBrains Mono, monospace" font-size="11">${el}m</text>`;
    });
    PERIODS.forEach((lbl, idx) => {
      const xx = x(idx);
      grid += `<line x1="${xx}" y1="${padT}" x2="${xx}" y2="${H - padB}" stroke="var(--line)" />`;
      grid += `<text x="${xx}" y="${H - 11}" text-anchor="middle" fill="var(--fg-muted)" font-size="11">${lbl.replace("旬", "")}</text>`;
    });

    // Trend diagonal guide line
    grid += `<line x1="${x(0.4)}" y1="${y(1950)}" x2="${x(8.6)}" y2="${y(30)}" stroke="var(--accent)" stroke-opacity="0.28" stroke-width="1.5" stroke-dasharray="5,5" />`;

    const dots = SPOTS.map(s => {
      const cx = x((s.peak_start + s.peak_end) / 2);
      const cy = y(s.elevation_m);
      const col = s.color_tone === "帝王金黄" ? "var(--gold)" : (s.tier === "穴场" ? "var(--moss)" : "var(--accent)");
      return `
        <g style="cursor:pointer" data-open-spot="${s.id}">
          <title>${s.name_zh} (${s.peak_label} · ALT ${s.elevation_m}m)</title>
          <circle cx="${cx}" cy="${cy}" r="5.5" fill="${col}" stroke="var(--bg)" stroke-width="1.4" />
        </g>
      `;
    }).join("");

    wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto;">${grid}${dots}</svg>`;
    bindDossierTriggers(wrap);
  }

  document.getElementById("lightSelect")?.addEventListener("change", renderLightCompass);
  function renderLightCompass() {
    const hr = document.getElementById("lightSelect")?.value || "晨光透射 (07:30-09:30)";
    const noteEl = document.getElementById("lightRuleBox");
    if (noteEl) noteEl.textContent = LIGHT_PRINCIPLES[hr] || "";
    const matched = SPOTS.filter(s => s.best_hour === hr);
    const listEl = document.getElementById("lightSpotsBox");
    if (!listEl) return;
    listEl.innerHTML = matched.slice(0, 8).map(s => `
      <div data-open-spot="${s.id}" style="padding:10px 0; border-bottom:1px solid var(--line); cursor:pointer;">
        <div style="display:flex; justify-content:space-between; gap:8px;">
          <span style="font-weight:600; font-size:14px;">${s.name_zh} (${s.prefecture})</span>
          <span class="font-mono" style="font-size:11.5px; color:var(--accent);">${s.peak_label}</span>
        </div>
        <div style="font-size:12.5px; color:var(--fg-muted); margin-top:3px;">${s.light_tip}</div>
      </div>
    `).join("");
    bindDossierTriggers(listEl);
  }

  // =========================================================================
  // 10. Digital Monograph Reader ([05 / 05])
  // =========================================================================
  function renderMonograph() {
    if (!CHAPTERS.length) return;
    const nav = document.getElementById("monographNav");
    const body = document.getElementById("monographBody");
    if (!nav || !body) return;

    nav.innerHTML = CHAPTERS.map((ch, idx) => `
      <button type="button" class="mono-tab ${idx === activeChapterIdx ? "active" : ""}" data-ch="${idx}">
        <div class="font-mono" style="font-size:10.5px; letter-spacing:0.1em; color:var(--accent);">VOL. 0${idx + 1} · ${ch.category}</div>
        <div style="font-size:14px; font-weight:500; margin-top:4px; color:var(--fg);">${ch.title}</div>
      </button>
    `).join("");

    nav.querySelectorAll("[data-ch]").forEach(btn => {
      btn.addEventListener("click", () => {
        playZenChime(783.99);
        activeChapterIdx = parseInt(btn.dataset.ch, 10);
        renderMonograph();
      });
    });

    body.innerHTML = renderMarkdown(CHAPTERS[activeChapterIdx].markdown);
  }

  // =========================================================================
  // 11. Slide-Over Shoin Dossier Drawer
  // =========================================================================
  const drawer = document.getElementById("dossierDrawer");

  function openDossier(id) {
    const s = spotMap.get(id);
    if (!s || !drawer) return;
    playZenChime(987.77);

    const pair = spotMap.get(s.hidden_gem_pair_id);
    const lv = getLiveInfo(s.id);

    document.getElementById("dTitle").textContent = s.name_zh;
    document.getElementById("dJa").textContent = `${s.name_ja} · ${s.prefecture} · ALT ${s.elevation_m}M`;
    document.getElementById("dSummary").textContent = s.summary;

    const kvs = [
      ["今日自动巡检", lv ? `${lv.label} (${LIVE_DATA.updated_date_jst} 06:30 JST)` : s.peak_label],
      ["平年见顷与树种", `${s.peak_label} · ${s.species.join("、")} (${s.color_tone})`],
      ["造园空间美学", s.aesthetics.join(" / ") + (s.experiences.length ? ` · 体验：${s.experiences.join(" / ")}` : "")],
      ["准入与夜枫", `${s.early_access} · 夜枫：${s.illumination ? "有" : "无"} · ${s.reservation}`],
      ["无自驾公共交通", `${s.transit_friendly} — ${s.transit_note}`],
      ["少台阶全龄路况", `${s.walkability} — ${s.walkability_note}`],
      ["黄金追光机位", `${s.best_hour} — ${s.light_tip}`],
      ["暖秋推迟 B 计划", s.plan_b_warmer],
      ["冷秋早落 B 计划", s.plan_b_cooler]
    ];

    document.getElementById("dKvList").innerHTML = kvs.map(([k, v]) => `
      <div class="dossier-kv">
        <div style="color:var(--fg-muted); font-weight:500;">${k}</div>
        <div style="color:var(--fg);">${v}</div>
      </div>
    `).join("");

    const pairBox = document.getElementById("dPairBox");
    if (pair) {
      pairBox.innerHTML = `
        <div style="font-size:13px; color:var(--fg-muted); margin-bottom:12px;">
          <strong style="color:var(--fg);">同源对偶${pair.tier}：</strong>${s.pair_reason}
        </div>
        <button type="button" id="swapPairBtn" class="pill-ctrl" style="padding:9px 18px; font-size:12.5px; border-color:var(--accent);">
          切换至对偶${pair.tier}：${pair.name_zh} →
        </button>
      `;
      document.getElementById("swapPairBtn").onclick = () => openDossier(pair.id);
    } else {
      pairBox.innerHTML = "";
    }

    drawer.classList.add("open");
  }

  function bindDossierTriggers(root) {
    root.querySelectorAll("[data-open-spot]").forEach(el => {
      el.addEventListener("click", () => openDossier(el.dataset.openSpot));
    });
  }

  document.getElementById("closeDrawerBtn")?.addEventListener("click", () => drawer.classList.remove("open"));
  drawer?.addEventListener("click", e => { if (e.target === drawer) drawer.classList.remove("open"); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") drawer?.classList.remove("open"); });

  // =========================================================================
  // 12. "Hold to Ascend to Dawn" Interactive Footer Trigger
  // =========================================================================
  const holdBtn = document.getElementById("holdAscendBtn");
  const holdCircle = document.getElementById("holdProgressCircle");
  let holdRaf = null;
  let holdProg = 0;
  const CIRCUM = 75.4; // 2 * pi * 12

  function stepHold() {
    holdProg = Math.min(1, holdProg + 0.032);
    if (holdCircle) holdCircle.style.strokeDashoffset = String((CIRCUM * (1 - holdProg)).toFixed(1));
    if (holdProg >= 1) {
      playZenChime(1174.66);
      window.scrollTo({ top: 0, behavior: "smooth" });
      resetHold();
      return;
    }
    holdRaf = requestAnimationFrame(stepHold);
  }

  function resetHold() {
    if (holdRaf) cancelAnimationFrame(holdRaf);
    holdRaf = null;
    holdProg = 0;
    if (holdCircle) holdCircle.style.strokeDashoffset = String(CIRCUM);
  }

  if (holdBtn) {
    holdBtn.addEventListener("mousedown", () => { if (!holdRaf) holdRaf = requestAnimationFrame(stepHold); });
    holdBtn.addEventListener("touchstart", e => { e.preventDefault(); if (!holdRaf) holdRaf = requestAnimationFrame(stepHold); }, { passive: false });
    ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach(ev => holdBtn.addEventListener(ev, resetHold));
  }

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

    const heroLive = document.getElementById("heroLiveTicker");
    if (heroLive && LIVE_DATA) {
      const c = LIVE_DATA.summary_counts || {};
      heroLive.textContent = `DAILY SYNC: ${LIVE_DATA.updated_date_jst} 06:30 JST · 見頃 ${c.peak || 0} / 初染 ${c.early || 0} / 敷紅葉 ${c.carpet || 0}`;
    }

    updateScrubberText();
    renderCompass();
    renderPairs();
    renderSimulator();
    renderConstellation();
    renderLightCompass();
    renderMonograph();
    dataReady = true;
  }).catch(() => {
    dataReady = true;
  });
})();
