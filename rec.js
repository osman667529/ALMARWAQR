/* Elmarwa points + recitation - loaded after first paint, kept offline by the service worker */
/* ============ v23: contest points + recitation ============ */
(function () {
  const STEP = 300, MIL = [[100000, 50], [150000, 100], [200000, 150], [250000, 200], [300000, 250]];
  const TASKS = [
    ["visit", "فتح التطبيق اليوم", "Open the app today", "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.4 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"],
    ["wird", "إتمام الورد اليومي", "Finish the daily wird", "M4 5h16v15H4zM4 10h16"],
    ["adhkar", "إنهاء مجموعة أذكار", "Finish an adhkar set", "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"],
    ["tasbih", "٣٣ تسبيحة في السبحة", "33 tasbih counts", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"],
    ["read", "القراءة في المصحف ٤٥ ثانية", "Read in the Mushaf for 45s", "M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"],
    ["listen", "الاستماع إلى ٥ آيات", "Listen to 5 ayahs", "M4 14v-4M8 18V6M12 15V9M16 20V4M20 14v-4"]
  ];
  const clean = (v) => { v = v && typeof v === "object" ? v : {}; const d = {}; if (v.d && typeof v.d === "object") TASKS.forEach((t) => { if (v.d[t[0]] === todayKey()) d[t[0]] = todayKey(); });
    return { pts: Math.max(0, Math.min(5e6, Math.floor(+v.pts || 0))), d: d, cl: Array.isArray(v.cl) ? v.cl.filter((x) => MIL.some((m) => m[0] === x)) : [], log: Array.isArray(v.log) ? v.log.slice(-20).filter((x) => x && typeof x.k === "string") : [] }; };
  let P = clean(store.get("pts", {}));
  const save = () => store.set("pts", P);
  window.__ptsGet = () => P.pts;
  const gold = (n) => { try { return new Intl.NumberFormat(window.__LANG === "en" ? "en" : "ar-EG").format(n); } catch (e) { return String(n); } };
  const nm = () => { try { const se = JSON.parse(localStorage.getItem("auth_session") || "null"); return (se && se.name && String(se.name).slice(0, 40)) || ""; } catch (e) { return ""; } };
  function burst() {
    const f = document.createElement("div"); f.className = "pburst"; f.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 18; i++) { const e = document.createElement("i"); e.style.setProperty("--a", (i * 20) + "deg"); e.style.setProperty("--d", (60 + Math.random() * 70) + "px"); e.style.animationDelay = (Math.random() * .12) + "s"; f.appendChild(e); }
    document.body.appendChild(f); setTimeout(() => f.remove(), 1400);
  }
  function award(k) {
    const t = TASKS.find((x) => x[0] === k); if (!t) return false;
    if (P.d[k] === todayKey()) return false;
    P.d[k] = todayKey(); P.pts += STEP; P.log.push({ k: k, t: Date.now() }); P.log = P.log.slice(-20); save();
    buzz(40); burst(); toast("+" + gold(STEP) + " " + (window.__LANG === "en" ? "points" : "نقطة") + " · " + (window.__LANG === "en" ? t[2] : t[1]));
    if (!$("#v-pts").hidden) render(); return true;
  }
  window.__award = award;
  function next() { for (const m of MIL) if (P.pts < m[0]) return m; return null; }
  function code() { let h = 7; const z = nm() + "|" + P.pts; for (let i = 0; i < z.length; i++) h = (h * 31 + z.charCodeAt(i)) % 1e9; return "M" + P.pts + "-" + h.toString(36).toUpperCase(); }
  function render() {
    const en = window.__LANG === "en", T2 = (a, b) => (en ? b : a), n = next(), top = MIL[MIL.length - 1];
    const prev = n ? (MIL[MIL.indexOf(n) - 1] || [0])[0] : top[0], pct = n ? Math.min(100, Math.round(((P.pts - prev) / (n[0] - prev)) * 100)) : 100;
    const done = TASKS.filter((t) => P.d[t[0]] === todayKey()).length;
    let h = '<div class="ptshero"><div class="pt-aur" aria-hidden="true"><i></i><i></i></div><div class="pt-coin" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="currentColor"/></svg></div>' +
      '<small>' + T2("رصيدك من النقاط", "Your points") + '</small><div class="ptsnum" id="ptsNum" data-n="' + P.pts + '">' + gold(P.pts) + '</div>' +
      '<div class="ptsbar"><i style="width:' + pct + '%"></i></div><p class="ptsnext">' + (n ? T2("المتبقي للجائزة التالية: ", "To the next prize: ") + '<b>' + gold(n[0] - P.pts) + '</b> · ' + T2("جائزة ", "prize ") + n[1] + ' ' + T2("جنيه", "EGP") : T2("ما شاء الله، وصلت لأعلى مرحلة", "You reached the top milestone")) + '</p></div>';
    h += '<h3 class="ptsh">' + T2("مهام اليوم", "Today") + ' <em dir="ltr">' + gold(done) + '/' + TASKS.length + '</em></h3><div class="ptask">';
    TASKS.forEach((t, i) => { const ok = P.d[t[0]] === todayKey(); h += '<div class="pk' + (ok ? " ok" : "") + '" style="animation-delay:' + (i * 70) + 'ms"><span class="pi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + t[3] + '"/></svg></span><b>' + T2(t[1], t[2]) + '</b><span class="pp">' + (ok ? "✓" : "+" + gold(STEP)) + '</span></div>'; });
    h += '</div><h3 class="ptsh">' + T2("الجوائز", "Prizes") + '</h3><div class="pprz">';
    MIL.forEach((m) => { const ok = P.pts >= m[0], cl = P.cl.includes(m[0]); h += '<div class="pz' + (ok ? " ok" : "") + '"><div class="pzv"><b>' + m[1] + '</b><small>' + T2("جنيه", "EGP") + '</small></div><div class="pzm"><b>' + gold(m[0]) + ' ' + T2("نقطة", "pts") + '</b>' +
      '<div class="ptsbar sm"><i style="width:' + Math.min(100, Math.round((P.pts / m[0]) * 100)) + '%"></i></div></div>' +
      (ok ? '<button class="pzb" type="button" data-claim="' + m[0] + '">' + (cl ? T2("أُرسل الطلب", "Sent") : T2("اطلب الجائزة", "Claim")) + '</button>' : '<span class="pzl" aria-hidden="true">🔒</span>') + '</div>'; });
    h += '</div><p class="ptsnote">' + T2("كل مهمة تُحتسب مرة واحدة يوميًا بـ ٣٠٠ نقطة. النقاط محفوظة على جهازك، والجوائز تُراجع وتُصرف يدويًا من المطوّر بعد التواصل معه عبر واتساب، فلا تتسلّم أي جائزة تلقائيًا.", "Each task counts once a day for 300 points. Points are stored on your device; prizes are reviewed and paid manually by the developer after you message him on WhatsApp, never automatically.") + '</p>';
    $("#v-pts").innerHTML = '<div class="vhead"><h1>' + T2("المسابقات", "Contest") + '</h1><p>' + T2("اقرأ وتفاعل واجمع النقاط", "Read, engage and collect points") + '</p></div>' + h;
    const el = $("#ptsNum"); if (el && !window.__ptsAnim) { window.__ptsAnim = 1; const to = P.pts, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = gold(Math.round(to * e)); if (k < 1) requestAnimationFrame(f); else window.__ptsAnim = 0; })(t0); }
  }
  window.__renderPts = render;
  $("#v-pts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-claim]"); if (!b) return; const m = MIL.find((x) => x[0] === +b.dataset.claim); if (!m || P.pts < m[0]) return;
    if (!P.cl.includes(m[0])) P.cl.push(m[0]); save();
    const msg = "السلام عليكم، أنا " + (nm() || "مستخدم Elmarwa") + ". وصلت إلى " + P.pts + " نقطة في تطبيق Elmarwa وأطلب جائزة " + m[1] + " جنيه. رمز التحقق: " + code();
    window.open("https://wa.me/201039288029?text=" + encodeURIComponent(msg), "_blank", "noopener"); render();
  });
  setTimeout(() => award("visit"), 1500);

  /* ---- sheet picker (shared by reciters + cities) ---- */
  function sheet(o) {
    const old = $("#shx"); if (old) old.remove();
    const w = document.createElement("div"); w.id = "shx"; w.className = "shx"; w.dir = document.documentElement.dir; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
    w.innerHTML = '<div class="shbk"></div><div class="shp"><i class="shg"></i><h3>' + escH(o.title) + '</h3><div class="shl">' + o.items.map((it, i) =>
      '<button type="button" class="shi' + (it.id === o.cur ? " on" : "") + '" data-id="' + escH(String(it.id)) + '" style="animation-delay:' + Math.min(i, 12) * 35 + 'ms"><span class="sha' + (it.img ? " img" : "") + '">' + (it.img ? '<img alt="" src="' + escH(it.img) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : "") + escH(it.ic || "") + '</span><span class="shm"><b>' + escH(it.t) + '</b>' + (it.s ? '<small>' + escH(it.s) + '</small>' : "") + '</span><span class="shc">✓</span></button>').join("") + '</div></div>';
    document.body.appendChild(w); requestAnimationFrame(() => w.classList.add("on"));
    w.querySelectorAll(".sha img").forEach((im) => { im.addEventListener("error", () => { const p2 = im.parentNode; if (p2) { p2.classList.remove("img"); im.remove(); } }); });
    const close = () => { w.classList.remove("on"); setTimeout(() => w.remove(), 320); document.removeEventListener("keydown", kd); };
    const kd = (e) => { if (e.key === "Escape") close(); }; document.addEventListener("keydown", kd);
    w.addEventListener("click", (e) => { if (e.target.classList.contains("shbk")) { close(); return; } const b2 = e.target.closest(".shi"); if (!b2) return; buzz(10); o.pick(b2.dataset.id); close(); });
    const on = w.querySelector(".shi.on"); if (on) setTimeout(() => { try { on.scrollIntoView({ block: "center" }); } catch (e) {} }, 60);
  }
  window.__sheet = sheet;

  /* ---- recitation (everyayah.com, needs internet): gapless 2-player chain ---- */
  const REC = [
    ["Alafasy_128kbps", "مشاري العفاسي", "Mishary Alafasy", "مرتّل", "Murattal"],
    ["qarafi", "عبد الله القرافي", "Abdullah Al-Qarafi", "السورة كاملة", "Full surah", "https://cdn.mp3quran.net/download/audio/abdullah-qarafi/r1/"],
    ["binhameed", "أحمد بن طالب حميد", "Ahmad Talib bin Humaid", "السورة كاملة", "Full surah", "https://server16.mp3quran.net/a_binhameed/Rewayat-Hafs-A-n-Assem/"],
    ["Minshawy_Murattal_128kbps", "محمد صديق المنشاوي", "Al-Minshawi", "مرتّل", "Murattal"],
    ["Minshawy_Mujawwad_192kbps", "المنشاوي (مجوّد)", "Al-Minshawi (Mujawwad)", "مجوّد", "Mujawwad"],
    ["Husary_128kbps", "محمود خليل الحصري", "Mahmoud Al-Husary", "مرتّل", "Murattal"],
    ["Abdul_Basit_Murattal_192kbps", "عبد الباسط عبد الصمد", "Abdul Basit", "مرتّل", "Murattal"],
    ["Abdul_Basit_Mujawwad_128kbps", "عبد الباسط (مجوّد)", "Abdul Basit (Mujawwad)", "مجوّد", "Mujawwad"],
    ["Abdurrahmaan_As-Sudais_192kbps", "عبد الرحمن السديس", "Abdurrahman As-Sudais", "مرتّل", "Murattal"],
    ["Saood_ash-Shuraym_128kbps", "سعود الشريم", "Saud Ash-Shuraim", "مرتّل", "Murattal"],
    ["MaherAlMuaiqly128kbps", "ماهر المعيقلي", "Maher Al-Muaiqly", "مرتّل", "Murattal"],
    ["Hudhaify_128kbps", "علي الحذيفي", "Ali Al-Hudhaify", "مرتّل", "Murattal"],
    ["Abu_Bakr_Ash-Shaatree_128kbps", "أبو بكر الشاطري", "Abu Bakr Ash-Shaatri", "مرتّل", "Murattal"],
    ["Hani_Rifai_192kbps", "هاني الرفاعي", "Hani Ar-Rifai", "مرتّل", "Murattal"],
    ["Ghamadi_40kbps", "سعد الغامدي (حجم صغير)", "Saad Al-Ghamdi (small size)", "مرتّل", "Murattal"],
    ["Abdullah_Basfar_192kbps", "عبد الله بصفر", "Abdullah Basfar", "مرتّل", "Murattal"],
    ["Abdullah_Matroud_128kbps", "عبد الله المطرود", "Abdullah Al-Matroud", "مرتّل", "Murattal"],
    ["Muhammad_Ayyoub_128kbps", "محمد أيوب", "Muhammad Ayyub", "مرتّل", "Murattal"],
    ["Yasser_Ad-Dussary_128kbps", "ياسر الدوسري", "Yasser Ad-Dosari", "مرتّل", "Murattal"],
    ["Nasser_Alqatami_128kbps", "ناصر القطامي", "Nasser Al-Qatami", "مرتّل", "Murattal"],
    ["Salah_Al_Budair_128kbps", "صلاح البدير", "Salah Al-Budair", "مرتّل", "Murattal"]
  ];
  let who = store.get("reciter", REC[0][0]); if (!REC.some((r) => r[0] === who)) who = REC[0][0];
  let auto = store.get("recauto", true) !== false;
  const nameOf = (id) => { const r = REC.find((x) => x[0] === id) || REC[0]; return window.__LANG === "en" ? r[2] : r[1]; };
  const au = [new Audio(), new Audio()]; au.forEach((x) => { x.preload = "auto"; });
  let on = false, idx = 0, seq = [], heard = 0, k = 0, tries = 0, wait = 0;
  const ico = $("#recIco"), PL = "M8 5v14l11-7z", PA = "M7 5h4v14H7zM13 5h4v14h-4z";
  const pad = (n, w) => String(n).padStart(w, "0");
  const RB = {}; REC.forEach((r) => { if (r[5]) RB[r[0]] = r[5]; }); window.__recList = REC.map((r) => [r[1], r[2]]);
  const url = (f) => urlOfW(f, who);
  function drawWho() { const b2 = $("#recWhoBtn"); if (b2) b2.querySelector("span").textContent = nameOf(who); const lb = $("#recAuto"); if (lb) { lb.classList.toggle("on", auto); lb.setAttribute("aria-pressed", String(auto)); } }
  function prog() { const r = $("#recRing"); if (!r) return; let f = 0; if (on && seq.length) { const x = au[k]; const fr = x && x.duration > 0 ? Math.min(1, x.currentTime / x.duration) : 0; f = Math.min(1, (idx + fr) / seq.length); } r.style.strokeDashoffset = String(100 - Math.round(f * 1000) / 10); }
  setInterval(() => { if (on && !document.hidden) prog(); }, 350);
  function ui() { const en = window.__LANG === "en"; ico.setAttribute("d", on ? PA : PL); $("#recbar").classList.toggle("on", on); $("#recbar").classList.toggle("buf", on && !!wait);
    $("#recTxt").textContent = on ? (wait ? (en ? "Loading…" : "جارٍ التحميل…") : (en ? "Playing…" : "جارٍ الاستماع…")) : (en ? "Listen to the surah" : "استمع للسورة");
    $("#recSub").textContent = on && seq[idx] && seq[idx].a ? (en ? "Ayah " : "الآية ") + seq[idx].a : (on && seq[idx] && seq[idx].whole ? (en ? "Full surah" : "السورة كاملة") : (en ? "For those who can't read" : "للذي لا يستطيع القراءة")); drawWho(); prog(); }
  function mark(a) { $$(".ay.rec").forEach((e) => e.classList.remove("rec")); const el = a && $('.ay[data-a="' + a + '"]'); if (el) { el.classList.add("rec"); try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} } }
  const AC = "almarwa-audio", urlOfW = (f, w) => (RB[w] || ("https://everyayah.com/data/" + w + "/")) + f + ".mp3";
  /* ---- offline state: verified per-surah download status ---- */
  const dlBase = (w) => (RB[w] || ("https://everyayah.com/data/" + w + "/"));
  function dlNeeded(n, w) { const sd = S[n]; if (!sd) return 0; if (RB[w]) return 1; return sd.ayat.length; }
  async function dlIndex(w) { const base = dlBase(w), out = {}; try { if (!window.caches) return out; const c = await caches.open(AC); for (const req of await c.keys()) { const u = req.url; if (u.indexOf(base) !== 0) continue; const m = u.slice(base.length).match(/^(\d{3})(\d{3})?\.mp3$/); if (!m) continue; const sid = +m[1]; if (!(sid >= 1 && sid <= 114)) continue; out[sid] = (out[sid] || 0) + 1; } } catch (e) {} return out; }
  async function dlPresent(list, w) { const out = []; try { const c = await caches.open(AC); for (const f of list) { const r = await c.match(urlOfW(f, w)); if (!r || !r.ok) continue; const cl = +(r.headers.get("content-length") || 0); if (cl && cl < 1024) continue; out.push(f); } } catch (e) {} return out; }
  window.__dl = { index: dlIndex, present: dlPresent, needed: dlNeeded,
    async paintReader() { const el = $("#rMark"); if (!el) return; const sd = cur && S[cur]; if (!sd) { el.hidden = true; return; } const n = +sd.n || +cur, ix = await dlIndex(who), need = dlNeeded(n, who), got = ix[n] || 0, en = window.__LANG === "en";
      if (got > 0 && need > 0) { const full = got >= need; el.hidden = false; el.className = "rmark" + (full ? "" : " part"); el.textContent = full ? (en ? "\u2713 on device" : "\u2713 \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643") : (en ? "partly saved" : "\u0645\u062d\u0641\u0648\u0638\u0629 \u062c\u0632\u0626\u064a\u064b\u0627"); } else el.hidden = true; },
    async paint() { const idx = await dlIndex(who), en = window.__LANG === "en"; $$("#qBody [data-sid]").forEach((el) => { const sid = +el.dataset.sid, need = dlNeeded(sid, who), got = idx[sid] || 0; const meta = el.querySelector(".meta"); if (!meta) return; const old = meta.querySelector(".dlb"); if (old) old.remove(); el.removeAttribute("data-dl"); if (got > 0 && need > 0) { const full = got >= need; el.setAttribute("data-dl", full ? "full" : "part"); const sp = document.createElement("span"); sp.className = "dlb" + (full ? "" : " part"); sp.textContent = full ? (en ? "\u2713 on device" : "\u2713 \u0639\u0644\u0649 \u062c\u0647\u0627\u0632\u0643") : (en ? "partly saved" : "\u0645\u062d\u0641\u0648\u0638\u0629 \u062c\u0632\u0626\u064a\u064b\u0627"); meta.appendChild(sp); } }); } };
  let altHost = false; const AY2 = "https://www.everyayah.com/data/";
  let tok = 0;
  async function srcOf(x, f) {
    try { if (window.caches) { const c = await caches.open(AC), m = await c.match(urlOfW(f, who)); if (m) { const bl = new Blob([await m.arrayBuffer()], { type: "audio/mpeg" }); if (x._u) URL.revokeObjectURL(x._u); x._u = URL.createObjectURL(bl); return x._u; } } } catch (e) {}
    return (altHost && !RB[who]) ? (AY2 + who + "/" + f + ".mp3") : url(f);
  }
  async function pre(i) { const q = seq[i]; if (!q) return; const o = au[1 - k], key = q.f + who; if (o.dataset.f === key || o.dataset.p === key) return; o.dataset.p = key; const sr = await srcOf(o, q.f); if (o.dataset.p !== key) return; o.src = sr; o.dataset.f = key; delete o.dataset.p; try { o.load(); } catch (e) {} }
  async function play() {
    if (!on || !seq[idx]) { finish(); return; }
    const q = seq[idx], x = au[k], key = q.f + who, my = ++tok;
    if (x.dataset.f !== key) { const sr = await srcOf(x, q.f); if (my !== tok || !on) return; x.src = sr; x.dataset.f = key; }
    mark(q.a); ui(); pre(idx + 1);
    const pr = x.play(); if (pr && pr.catch) pr.catch(() => { if (on && my === tok) retry(); });
  }
  function retry() { if (!on) return; if (tries < 2) { tries++; const x = au[k]; x.dataset.f = ""; setTimeout(play, 700 * tries); return; } if (!altHost && !RB[who]) { altHost = true; tries = 0; au.forEach((x) => { x.dataset.f = ""; }); setTimeout(play, 350); return; } const off = (typeof navigator !== "undefined" && navigator.onLine === false); toast(off ? TX("لا يوجد اتصال بالإنترنت", "No internet connection") : TX("تعذر تشغيل هذا القارئ. جرّب قارئًا آخر أو أعد المحاولة.", "Couldn't load this reciter. Try another or retry.")); stop(); }
  function stop() { on = false; wait = 0; tok++; au.forEach((x) => { try { x.pause(); } catch (e) {} }); mark(0); ui(); }
  function finish() {
    if (heard >= 5) award("listen"); const i = SURAHS.findIndex((x) => x.id === cur);
    if (auto && on && SURAHS[i + 1] && !$("#reader").hidden) { openSurah(SURAHS[i + 1].id, 1); setTimeout(startSurah, 400); return; }
    stop();
  }
  window.__recStop = () => { stop(); };
  au.forEach((x, n) => {
    x.addEventListener("ended", () => { if (n !== k || !on) return; if (seq[idx] && seq[idx].a) heard++; if (heard >= 5) award("listen"); idx++; tries = 0; wait = 0; k = 1 - k; play(); });
    x.addEventListener("error", () => { if (n === k && on) retry(); });
    x.addEventListener("waiting", () => { if (n === k && on) { wait = 1; ui(); } });
    x.addEventListener("timeupdate", () => { if (n === k && on && seq[idx] && seq[idx].whole && x.currentTime > 20 && heard < 5) { heard = 5; award("listen"); } });
    x.addEventListener("playing", () => { if (n === k && wait) { wait = 0; ui(); } });
    x.addEventListener("stalled", () => { if (n === k && on) setTimeout(() => { if (on && wait && x.readyState < 3) { try { x.load(); x.play().catch(() => {}); } catch (e) {} } }, 5000); });
  });
  function startSurah() { altHost = false;
    const sd = cur && S[cur]; if (!sd) return; const n = +sd.n || +cur; if (!(n >= 1 && n <= 114)) return;
    seq = []; if (RB[who]) { seq.push({ f: pad(n, 3), a: 0, whole: 1 }); au.forEach((x) => { x.dataset.f = ""; }); idx = 0; heard = 0; tries = 0; k = 0; on = true; play(); return; }
    if (sd.basmala && n !== 1 && n !== 9) seq.push({ f: "001001", a: 0 });
    for (let i = (selAy || 1); i <= sd.ayat.length; i++) seq.push({ f: pad(n, 3) + pad(i, 3), a: i });
    au.forEach((x) => { x.dataset.f = ""; }); idx = 0; heard = 0; tries = 0; k = 0; on = true; play();
  }
  $("#recPlay").addEventListener("click", () => { if (on) { stop(); return; } startSurah(); });
  $("#recWhoBtn").addEventListener("click", async () => { const en0 = window.__LANG === "en", n0 = (cur && S[cur]) ? (+S[cur].n || +cur) : 0, dlm = {}; if (n0) { for (const r of REC) { try { const ix = await dlIndex(r[0]); const nd = dlNeeded(n0, r[0]); if (ix[n0] > 0 && nd > 0) dlm[r[0]] = ix[n0] >= nd ? 1 : 2; } catch (e) {} } } sheet({ title: window.__LANG === "en" ? "Choose reciter" : "اختر القارئ", cur: who, items: REC.map((r) => ({ id: r[0], t: window.__LANG === "en" ? r[2] : r[1], s: (dlm[r[0]] === 1 ? (en0 ? "\u2713 on device \u00b7 " : "\u2713 على جهازك \u00b7 ") : dlm[r[0]] === 2 ? (en0 ? "partly saved \u00b7 " : "محفوظة جزئيًا \u00b7 ") : "") + (en0 ? r[4] : r[3]), ic: (window.__LANG === "en" ? r[2] : r[1]).charAt(0), img: r[6] || "" })).concat([{ id: "__test", t: window.__LANG === "en" ? "Test this reciter" : "اختبار هذا القارئ", s: window.__LANG === "en" ? "Plays one second" : "يشغّل ثانية واحدة للتأكد", ic: "✓" }]),
    pick: (id) => { if (id === "__test") { recTest(); return; } who = id; store.set("reciter", id); altHost = false; drawWho(); try { window.__dl.paint(); } catch (e) {} if (on) { au.forEach((x) => { x.dataset.f = ""; }); tries = 0; play(); } } }); });
  $("#recAuto").addEventListener("click", () => { auto = !auto; store.set("recauto", auto); drawWho(); toast(auto ? (window.__LANG === "en" ? "Continues to the next surah" : "سيكمل للسورة التالية") : (window.__LANG === "en" ? "Stops at the end of the surah" : "سيتوقف عند نهاية السورة")); });

  function recTest() {
    const en = window.__LANG === "en", n = (cur && S[cur]) ? (+S[cur].n || +cur) : 1;
    const f = RB[who] ? pad(n, 3) : "001001";
    const a = new Audio(); a.preload = "auto";
    a.src = (altHost && !RB[who]) ? (AY2 + who + "/" + f + ".mp3") : url(f);
    toast(en ? "Testing this reciter…" : "جارٍ اختبار هذا القارئ…");
    const done = (ok) => { clearTimeout(tm); try { a.pause(); } catch (e) {}
      toast(ok ? (en ? "✓ This reciter works" : "✓ هذا القارئ يعمل") : (en ? "This reciter's server is not responding" : "سيرفر هذا القارئ لا يستجيب")); };
    const tm = setTimeout(() => done(false), 7000);
    a.addEventListener("playing", () => { clearTimeout(tm); setTimeout(() => { try { a.pause(); } catch (e) {} }, 1000); toast(en ? "✓ This reciter works" : "✓ هذا القارئ يعمل"); });
    a.addEventListener("error", () => done(false));
    try { const pr = a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) { done(false); }
  }

  /* ---- sleep timer (stops recitation gently) ---- */
  (function () {
    let slEnd = 0, slT = 0, slTick = 0, slPrev = null, slSurah = false; const slBtn = $("#rSleep"), slBdg = $("#sleepT"); if (!slBtn) return;
    const slDraw = () => { const left = slEnd ? Math.max(0, slEnd - Date.now()) : 0; slBtn.classList.toggle("on", !!(slEnd || slSurah)); slBdg.textContent = slEnd ? Math.max(1, Math.ceil(left / 60000)) + TX("د", "m") : (slSurah ? "●" : ""); };
    const slClear = () => { clearTimeout(slT); clearInterval(slTick); slEnd = 0; slSurah = false; if (slPrev !== null) { auto = slPrev; slPrev = null; drawWho(); } slDraw(); };
    const slStop = (soft) => { const v0 = au.map((x) => x.volume), t0 = Date.now(), fin = () => { stop(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} au.forEach((x) => { try { x.volume = 1; } catch (e) {} }); };
      if (!soft || !on) { fin(); return; } const iv = setInterval(() => { const p = Math.min(1, (Date.now() - t0) / 6000); au.forEach((x, i) => { try { x.volume = v0[i] * (1 - p); } catch (e) {} }); if (p >= 1) { clearInterval(iv); fin(); } }, 200); };
    const slFire = () => { slClear(); slStop(true); toast(TX("تصبح على خير، تم إيقاف التلاوة", "Good night — playback stopped")); };
    const slSet = (m) => { slClear(); slEnd = Date.now() + m * 60000; slT = setTimeout(slFire, m * 60000); slTick = setInterval(() => { if (Date.now() >= slEnd) slFire(); else slDraw(); }, 15000); slDraw(); toast(TX("سيتوقف الصوت بعد " + m + " دقيقة", "Audio will stop in " + m + " min")); };
    document.addEventListener("visibilitychange", () => { if (slEnd && Date.now() >= slEnd) slFire(); else slDraw(); });
    setInterval(() => { if (slSurah && !on) { slClear(); toast(TX("انتهت السورة، تصبح على خير", "Surah finished — good night")); } }, 1500);
    slBtn.addEventListener("click", () => {
      const items = [10, 15, 30, 45, 60, 90].map((m) => ({ id: "m" + m, ic: "☾", t: TX(m + " دقيقة", m + " minutes"), s: m >= 60 ? TX((m / 60) + (m === 60 ? " ساعة" : " ساعة ونصف"), m === 60 ? "1 hour" : "1.5 hours") : "" }));
      items.push({ id: "end", ic: "●", t: TX("حتى نهاية السورة", "Until the surah ends"), s: TX("يتوقف دون الانتقال للسورة التالية", "Stops without moving to the next surah") });
      if (slEnd || slSurah) items.push({ id: "off", ic: "✕", t: TX("إلغاء المنبّه", "Cancel timer") });
      sheet({ title: TX("منبّه النوم", "Sleep timer"), items, cur: slSurah ? "end" : "", pick: (id) => {
        if (id === "off") { slClear(); toast(TX("تم إلغاء المنبّه", "Timer cancelled")); return; }
        if (id === "end") { if (!on) { toast(TX("ابدأ الاستماع أولاً", "Start listening first")); return; } slClear(); slSurah = true; slPrev = auto; auto = false; drawWho(); slDraw(); toast(TX("سيتوقف عند نهاية السورة", "Will stop at the end of the surah")); return; }
        slSet(+id.slice(1));
      } });
    });
  })();
  drawWho();

  /* ---- offline download manager ---- */
  (function () {
    const btn = $("#recDl"); let abort = null;
    const T2 = (a, b) => (window.__LANG === "en" ? b : a);
    const files = () => { const sd = cur && S[cur]; if (!sd) return []; const n = +sd.n || +cur; if (!(n >= 1 && n <= 114)) return []; if (RB[who]) return [pad(n, 3)]; const l = []; if (sd.basmala && n !== 1 && n !== 9) l.push("001001"); for (let i = 1; i <= sd.ayat.length; i++) l.push(pad(n, 3) + pad(i, 3)); return l; };
    async function have(list) { return dlPresent(list, who); }
    btn.addEventListener("click", async () => {
      if (!window.caches) { toast(T2("المتصفح لا يدعم التخزين للاستماع بدون إنترنت", "This browser can't store audio offline")); return; }
      const list = files(); if (!list.length) return;
      const old = $("#shx"); if (old) old.remove();
      const w = document.createElement("div"); w.id = "shx"; w.className = "shx"; w.dir = $("#app").dir || "rtl";
      w.innerHTML = '<div class="shbk"></div><div class="shp"><i class="shg"></i><h3>' + T2("الاستماع بدون إنترنت", "Listen offline") + '</h3><div class="shl setl"><div class="dlcard"><b id="dlWho"></b><small id="dlSur"></small><div class="ptsbar"><i id="dlBar" style="width:0%"></i></div><p id="dlTxt"></p></div>' +
        '<button type="button" class="shi" id="dlGo"><span class="sha">⬇</span><span class="shm"><b id="dlGoT"></b><small>' + T2("يفضّل الاتصال بشبكة واي فاي", "Wi-Fi recommended") + '</small></span></button>' +
        '<button type="button" class="shi" id="dlDel"><span class="sha">🗑</span><span class="shm"><b>' + T2("حذف تحميل هذه السورة", "Delete this surah's download") + '</b></span></button>' +
        '<p class="ptsnote" style="margin:4px 4px 0">' + T2("يُحفظ صوت هذا القارئ لهذه السورة على جهازك، وبعدها يعمل بدون إنترنت. حجم السور الطويلة قد يصل لعشرات الميجابايت، ويمكنك حذفه في أي وقت. قد يحذف المتصفح الملفات إذا امتلأت مساحة الجهاز.", "Saves this reciter's audio for this surah on your device so it plays without internet. Long surahs can reach tens of MB; delete anytime. The browser may evict files if the device runs low on space.") + '</p></div></div>';
      document.body.appendChild(w); requestAnimationFrame(() => w.classList.add("on"));
      const close = () => { if (abort) abort.abort(); w.classList.remove("on"); setTimeout(() => w.remove(), 320); };
      const sd = S[cur] || SURAHS[0]; w.querySelector("#dlWho").textContent = nameOf(who); w.querySelector("#dlSur").textContent = (window.__LANG === "en" ? snm(sd) : sd.name) + " · " + list.length + " " + T2("ملف", "files");
      const draw = async (n) => { const got = n == null ? (await have(list)).length : n, pc = Math.round((got / list.length) * 100); w.querySelector("#dlBar").style.width = pc + "%"; w.querySelector("#dlTxt").textContent = got >= list.length ? T2("✓ متاحة بدون إنترنت", "✓ Available offline") : T2("المحمّل: ", "Downloaded: ") + got + " / " + list.length; w.querySelector("#dlGoT").textContent = abort ? T2("إلغاء", "Cancel") : (got >= list.length ? T2("مُحمّلة بالكامل", "Fully downloaded") : (got > 0 ? T2("إكمال التحميل / إعادة المحاولة", "Resume / retry") : T2("تحميل السورة", "Download surah"))); };
      draw();
      w.addEventListener("click", async (e) => {
        if (e.target.classList.contains("shbk")) { close(); return; }
        const b = e.target.closest(".shi"); if (!b) return;
        if (b.id === "dlDel") { try { const c = await caches.open(AC); await Promise.all(list.map((f) => c.delete(urlOfW(f, who)))); } catch (x) {} await draw(); try { window.__dl.paint(); } catch (x) {} toast(T2("تم الحذف", "Deleted")); return; }
        if (b.id === "dlGo") {
          if (abort) { abort.abort(); return; }
          const got = await have(list); if (got.length >= list.length) return;
          abort = new AbortController(); const sig = abort.signal; draw(got.length);
          try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (x) {}
          const c = await caches.open(AC); let fail = 0; const todo = list.filter((f) => !got.includes(f)); let done = got.length, i = 0;
          const bad = new Set(); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
          const worker = async () => { while (i < todo.length && !sig.aborted && bad.size < 3) { const f = todo[i++]; let ok = false; for (let t = 0; t < 3 && !ok && !sig.aborted; t++) { try { if (t) await sleep(t === 1 ? 600 : 1500); const r = await fetch(urlOfW(f, who), { mode: "cors", signal: sig }); if (!r.ok) throw new Error("http"); const bl = await r.blob(); if (bl.size < 1024) throw new Error("short"); await c.put(urlOfW(f, who), new Response(bl, { headers: { "content-type": "audio/mpeg", "content-length": String(bl.size) } })); ok = true; done++; draw(done); } catch (x) { if (sig.aborted) return; } } if (!ok) bad.add(f); } };
          await Promise.all([worker(), worker(), worker()]);
          const ab = sig.aborted; abort = null; fail = bad.size; await draw(); try { window.__dl.paint(); } catch (x) {}
          if (!ab && fail >= 3) toast(T2("تعذّر التحميل. تأكد من الإنترنت أو جرّب قارئًا آخر.", "Download failed. Check your connection or try another reciter."));
          else if (!ab) { toast(T2("تم التحميل. السورة تعمل الآن بدون إنترنت.", "Done. This surah now works offline.")); buzz(30); }
        }
      });
    });
  })();

  /* ---- city picker ---- */
  (function () {
    const lb = $(".citysel"), sel = $("#city"); if (!lb || !sel) return;
    const btn = document.createElement("button"); btn.type = "button"; btn.id = "cityBtn"; btn.className = "citybtn"; btn.setAttribute("aria-label", "المدينة");
    btn.innerHTML = lb.querySelector("svg").outerHTML + '<span></span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    lb.replaceWith(btn);
    const keep = document.createElement("div"); keep.hidden = true; keep.appendChild(sel); document.body.appendChild(keep);
    const draw = () => { btn.querySelector("span").textContent = cn(CITIES[cityIdx]); };
    const en = (n) => { try { const m = window.__tr && window.__tr(n); return m || n; } catch (e) { return n; } };
    const norm = (t) => String(t || "").toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
    const base = []; let acc = 0; GROUPS.forEach((g) => { base.push(acc); acc += g.c.length; });
    function cityPicker() {
      const old = $("#shx"); if (old) old.remove(); const en = window.__LANG === "en";
      const w = document.createElement("div"); w.id = "shx"; w.className = "shx cps"; w.dir = document.documentElement.dir; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
      const chips = GROUPS.map((g, gi) => '<button type="button" class="cchip" data-g="' + gi + '">' + escH(en ? g.ge : g.g) + "</button>").join("");
      w.innerHTML = '<div class="shbk"></div><div class="shp"><i class="shg"></i><h3>' + TX("اختر المدينة", "Choose city") + '</h3><small class="cnote">' + TX("تُحسب مواقيت الصلاة بحسب طريقة الجهة الرسمية لكل بلد", "Prayer times follow each country's official method") + '</small><label class="csr"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="csIn" type="search" autocomplete="off" maxlength="40" placeholder="' + TX("ابحث عن مدينة أو محافظة", "Search city or governorate") + '" aria-label="' + TX("بحث", "Search") + '"></label><div class="cchips">' + chips + '</div><div class="shl" id="csL"></div></div>';
      document.body.appendChild(w); requestAnimationFrame(() => w.classList.add("on"));
      const L = w.querySelector("#csL"), close = () => { w.classList.remove("on"); setTimeout(() => w.remove(), 320); document.removeEventListener("keydown", kd); }, kd = (e) => { if (e.key === "Escape") close(); }; document.addEventListener("keydown", kd);
      const build = (q) => { q = norm(q.trim()); let h = "", any = false;
        GROUPS.forEach((g, gi) => { const gm = q && (norm(g.g).includes(q) || norm(g.ge).includes(q) || norm("محافظة " + g.g).includes(q));
          const rows = []; g.c.forEach((c, ci) => { if (!q || gm || norm(c[0]).includes(q) || norm(c[1]).includes(q)) rows.push(base[gi] + ci); });
          if (!rows.length) return; any = true;
          h += '<h4 class="cgh" data-g="' + gi + '"><span>' + escH(gnm(g)) + "</span><em>" + rows.length + "</em></h4>" + rows.map((k) => { const c = CITIES[k];
            return '<button type="button" class="shi cit' + (k === cityIdx ? " on" : "") + '" data-i="' + k + '"><span class="sha">' + (g.gov ? "◉" : "✦") + '</span><span class="shm"><b>' + escH(cn(c)) + "</b><small>" + escH(g.gov ? (en ? "Egypt" : "مصر") : mnm(c.m)) + '</small></span><span class="shc">✓</span></button>'; }).join(""); });
        L.innerHTML = any ? h : '<p class="cnone">' + TX("لا توجد نتائج", "No results") + "</p>"; };
      build("");
      w.querySelector("#csIn").addEventListener("input", (e) => { build(e.target.value); L.scrollTop = 0; });
      w.addEventListener("click", (e) => {
        if (e.target.classList.contains("shbk")) { close(); return; }
        const ch = e.target.closest(".cchip"); if (ch) { w.querySelector("#csIn").value = ""; build(""); const el = L.querySelector('.cgh[data-g="' + ch.dataset.g + '"]'); if (el) L.scrollTo({ top: el.offsetTop - L.offsetTop, behavior: "smooth" }); return; }
        const b2 = e.target.closest(".cit"); if (!b2) return; buzz(10); sel.value = b2.dataset.i; sel.dispatchEvent(new Event("change")); draw(); close(); });
      const on = L.querySelector(".cit.on"); if (on) setTimeout(() => { try { L.scrollTo({ top: on.offsetTop - L.offsetTop - 80 }); } catch (e) {} }, 80);
    }
    window.__cityPicker = cityPicker; btn.addEventListener("click", cityPicker);
    sel.addEventListener("change", draw); draw();
  })();

  /* ---- reader settings ---- */
  (function () {
    const R = $("#reader"), root = document.documentElement;
    const st = { lh: num(store.get("lh", 2.25), 1.7, 3.2, 2.25), ff: ["q", "c", "n"].includes(store.get("ff", "q")) ? store.get("ff", "q") : "q", pp: ["def", "ivory", "sepia", "black"].includes(store.get("pp", "def")) ? store.get("pp", "def") : "def", nums: store.get("nums", true) !== false };
    function apply() { root.style.setProperty("--lh", st.lh); root.dataset.ff = st.ff; root.dataset.nums = st.nums ? "1" : "0"; R.dataset.pp = st.pp; }
    apply();
    $("#rSet").addEventListener("click", () => {
      const en = window.__LANG === "en", T2 = (a, b) => (en ? b : a);
      const old = $("#shx"); if (old) old.remove();
      const w = document.createElement("div"); w.id = "shx"; w.className = "shx"; w.dir = root.dir;
      const seg = (k, arr) => '<div class="sseg" data-k="' + k + '">' + arr.map((o) => '<button type="button" data-v="' + o[0] + '"' + '>' + o[1] + '</button>').join("") + '</div>';
      w.innerHTML = '<div class="shbk"></div><div class="shp"><i class="shg"></i><h3>' + T2("إعدادات القراءة", "Reading settings") + '</h3><div class="shl setl">' +
        '<div class="sprev"><span class="ayat" id="spv">﴿ بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ﴾</span></div>' +
        '<label class="srow"><b>' + T2("حجم الخط", "Font size") + '<em id="sFsV"></em></b><input type="range" id="sFs" min="20" max="54" step="1"></label>' +
        '<label class="srow"><b>' + T2("تباعد الأسطر", "Line spacing") + '<em id="sLhV"></em></b><input type="range" id="sLh" min="1.7" max="3.2" step="0.1"></label>' +
        '<div class="srow"><b>' + T2("نوع الخط", "Font") + '</b>' + seg("ff", [["q", T2("أميري قرآن", "Amiri Quran")], ["c", T2("كايرو", "Cairo")], ["n", T2("نسخ", "Naskh")]]) + '</div>' +
        '<div class="srow"><b>' + T2("لون الصفحة", "Page color") + '</b><div class="sseg pps" data-k="pp"><button type="button" data-v="def" class="p0"></button><button type="button" data-v="ivory" class="p1"></button><button type="button" data-v="sepia" class="p2"></button><button type="button" data-v="black" class="p3"></button></div></div>' +
        '<div class="srow"><b>' + T2("وضع القراءة الليلي", "Night reading") + '</b>' + seg("warm", [["off", T2("متوقف", "Off")], ["auto", T2("تلقائي", "Auto")], ["on", T2("دائم", "On")]]) + '</div>' +
        '<div class="srow"><b>' + T2("أرقام الآيات", "Ayah numbers") + '</b>' + seg("nums", [["1", T2("إظهار", "Show")], ["0", T2("إخفاء", "Hide")]]) + '</div>' +
        '<button type="button" class="sreset" id="sRst">' + T2("استعادة الافتراضي", "Reset to default") + '</button></div></div>';
      document.body.appendChild(w); requestAnimationFrame(() => w.classList.add("on"));
      const close = () => { w.classList.remove("on"); setTimeout(() => w.remove(), 320); document.removeEventListener("keydown", kd); };
      const kd = (e) => { if (e.key === "Escape") close(); }; document.addEventListener("keydown", kd);
      const pv = w.querySelector("#spv"), fs = w.querySelector("#sFs"), lh = w.querySelector("#sLh");
      const sync = () => { fs.value = fsVal(); lh.value = st.lh; w.querySelector("#sFsV").textContent = fsVal(); w.querySelector("#sLhV").textContent = (+st.lh).toFixed(1);
        pv.style.fontSize = Math.min(fsVal(), 40) + "px"; pv.style.lineHeight = st.lh;
        const cur2 = { ff: st.ff, pp: st.pp, warm: warm, nums: st.nums ? "1" : "0" }; w.querySelectorAll(".sseg").forEach((g) => g.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === cur2[g.dataset.k]))); };
      sync();
      fs.addEventListener("input", () => { store.set("fs", +fs.value); applyFs(); sync(); });
      lh.addEventListener("input", () => { st.lh = +lh.value; store.set("lh", st.lh); apply(); sync(); });
      w.addEventListener("click", (e) => {
        if (e.target.classList.contains("shbk")) { close(); return; }
        if (e.target.id === "sRst") { store.set("fs", 30); st.lh = 2.25; st.ff = "q"; st.pp = "def"; st.nums = true; store.set("lh", 2.25); store.set("ff", "q"); store.set("pp", "def"); store.set("nums", true); warm = "off"; store.set("warm", "off"); applyFs(); applyWarm(); apply(); sync(); return; }
        const b2 = e.target.closest(".sseg button"); if (!b2) return; const k2 = b2.parentNode.dataset.k, v = b2.dataset.v; buzz(8);
        if (k2 === "ff") { st.ff = v; store.set("ff", v); } else if (k2 === "pp") { st.pp = v; store.set("pp", v); } else if (k2 === "nums") { st.nums = v === "1"; store.set("nums", st.nums); } else if (k2 === "warm") { warm = v; store.set("warm", v); applyWarm(); }
        apply(); sync();
      });
    });
  })();

  /* ---- app bar: back + global settings ---- */
  (function () {
    const bar = $("#appbar"), T2 = (a, b) => (window.__LANG === "en" ? b : a);
    const NAMES_T = { home: ["المروة", "Al-Marwa"], quran: ["المصحف", "Mushaf"], adhkar: ["الأذكار", "Adhkar"], tasbih: ["السبحة", "Tasbih"], wird: ["الورد اليومي", "Daily wird"], dev: ["المطوّر", "Developer"], names: ["أسماء الله الحسنى", "99 Names"], pts: ["المسابقات", "Contest"] };
    function upd() {
      const r = $("#reader"), hide = (r && !r.hidden && !$("#v-quran").hidden) || ($("#auth") && !$("#auth").hidden) || ($("#splash") && document.body.contains($("#splash")));
      bar.hidden = !!hide; document.body.classList.toggle("hasbar", !hide);
      const t = NAMES_T[__curTab] || NAMES_T.home; $("#abTitle").textContent = T2(t[0], t[1]);
      $("#abBack").style.visibility = __curTab === "home" && !(r && !r.hidden) ? "hidden" : "visible";
    }
    window.__barUpd = upd; bar.dir = $("#app").dir || "rtl";
    new MutationObserver(upd).observe($("#reader"), { attributes: true, attributeFilter: ["hidden"] });
    if ($("#auth")) new MutationObserver(upd).observe($("#auth"), { attributes: true, attributeFilter: ["hidden"] });
    $("#abBack").addEventListener("click", () => { buzz(8); goBack(); });
    setTimeout(upd, 100); setTimeout(upd, 4200);
    $("#abSet").addEventListener("click", () => {
      const old = $("#shx"); if (old) old.remove();
      const en = window.__LANG === "en", root = document.documentElement, light = root.getAttribute("data-theme") === "light";
      const w = document.createElement("div"); w.id = "shx"; w.className = "shx"; w.dir = $("#app").dir || "rtl";
      const SV = (k) => ({ pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/></svg>', bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>', book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>', user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>', ref: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-4M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/></svg>', head: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>', info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>', trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' })[k];
      const row = (id, ic, t, sub) => '<button type="button" class="shi srw" id="' + id + '"><span class="sha">' + SV(ic) + '</span><span class="shm"><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : "") + '</span><i class="sgc">' + (en ? "›" : "‹") + '</i></button>';
      const VER = String(((document.querySelector('meta[name="build"]') || {}).content || "").replace(/^v/, "")), cc = CITIES[cityIdx];
      const sg = (t) => '<h4 class="sgh">' + t + '</h4>';
      w.innerHTML = '<div class="shbk"></div><div class="shp"><i class="shg"></i><div class="sthd"><img src="icons/icon-192.png" alt="" width="48" height="48"><div><h3>' + T2("الإعدادات", "Settings") + '</h3><small>' + T2("Elmarwa · الإصدار ", "Elmarwa · version ") + VER + '</small></div></div><div class="shl setl">' +
        sg(T2("المظهر واللغة", "Appearance & language")) + '<div class="sgrp">' +
        '<div class="srow"><b>' + T2("اللغة", "Language") + '</b><div class="sseg" data-k="lang"><button type="button" data-v="ar">العربية</button><button type="button" data-v="en">English</button></div></div>' +
        '<div class="srow"><b>' + T2("المظهر", "Theme") + '</b><div class="sseg" data-k="theme"><button type="button" data-v="dark">' + T2("داكن", "Dark") + '</button><button type="button" data-v="light">' + T2("فاتح", "Light") + '</button></div></div>' +
        '<div class="srow"><b>' + T2("وضع الأداء الخفيف", "Light performance mode") + '</b><div class="sseg" data-k="perf"><button type="button" data-v="auto">' + T2("تلقائي", "Auto") + '</button><button type="button" data-v="on">' + T2("تشغيل", "On") + '</button><button type="button" data-v="off">' + T2("إيقاف", "Off") + '</button></div></div></div>' +
        sg(T2("الصلاة والموقع", "Prayer & location")) + '<div class="sgrp">' +
        row("stCity", "pin", T2("المدينة والمحافظة", "City & governorate"), escH(cn(cc)) + " · " + escH(gnm(GROUPS[cc.g]))) +
        row("stNtf", "bell", T2("تنبيهات الصلاة", "Prayer notifications"), T2("التنبيه والأذان والاهتزاز", "Alerts, adhan and vibration")) + '</div>' +
        sg(T2("القراءة", "Reading")) + '<div class="sgrp">' +
        row("stRd", "book", T2("إعدادات القراءة", "Reading settings"), T2("الخط والتباعد والصفحة والوضع الليلي", "Font, spacing, page and night mode")) + '</div>' +
        sg(T2("الحساب", "Account")) + '<div class="sgrp">' +
        row("stAcc", "user", T2("حسابي وخلفية التطبيق", "My account & background"), T2("الاسم والصورة والخلفية", "Name, avatar and background")) + '</div>' +
        sg(T2("المساعدة", "Help")) + '<div class="sgrp">' +
        row("stUp", "ref", T2("التحقق من التحديثات", "Check for updates"), "") +
        row("stSup", "head", T2("الدعم الفني", "Technical support"), T2("راسلنا على تيليجرام", "Message us on Telegram")) +
        row("stAbout", "info", T2("عن التطبيق والمطوّر", "About & developer"), T2("المهندس عثمان", "Eng. Osman")) + '</div>' +
        '<div class="sgrp dng">' + row("stClr", "trash", T2("مسح بيانات التطبيق", "Clear app data"), T2("يمسح التقدّم والإعدادات ويُبقي حسابك", "Clears progress and settings, keeps your account")) + '</div></div></div>';
      document.body.appendChild(w); requestAnimationFrame(() => w.classList.add("on"));
      const close = () => { w.classList.remove("on"); setTimeout(() => w.remove(), 320); };
      const pfv = () => { try { return localStorage.getItem("ui_perf") || "auto"; } catch (x) { return "auto"; } };
      const mark = () => w.querySelectorAll(".sseg").forEach((g) => g.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === (g.dataset.k === "lang" ? (en ? "en" : "ar") : g.dataset.k === "perf" ? pfv() : (root.getAttribute("data-theme") === "light" ? "light" : "dark")))));
      mark();
      w.addEventListener("click", (e) => {
        if (e.target.classList.contains("shbk")) { close(); return; }
        const sg = e.target.closest(".sseg button");
        if (sg) { const k = sg.parentNode.dataset.k, v = sg.dataset.v;
          if (k === "perf") { try { localStorage.setItem("ui_perf", v); } catch (x) {} const nv = navigator, low = (nv.hardwareConcurrency && nv.hardwareConcurrency <= 4) || (nv.deviceMemory && nv.deviceMemory <= 3); root.classList.toggle("lite", v === "on" || (v === "auto" && !!low)); mark(); toast(T2("تم تطبيق الإعداد", "Applied")); return; }
          if (k === "lang" && v !== (en ? "en" : "ar")) { try { localStorage.setItem("ui_lang", v); } catch (x) {} location.reload(); return; }
          if (k === "theme" && v !== (root.getAttribute("data-theme") === "light" ? "light" : "dark")) { $("#bTheme").click(); mark(); } return; }
        const b = e.target.closest(".shi"); if (!b) return; buzz(8);
        if (b.id === "stCity") { close(); setTimeout(() => { if (window.__cityPicker) window.__cityPicker(); }, 330); }
        else if (b.id === "stAcc") { close(); go("home"); setTimeout(() => { const c = $(".pcard"); if (c) c.click(); }, 450); }
        else if (b.id === "stNtf") { close(); go("home"); setTimeout(() => { const n = $("#ntf"); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" }); }, 350); }
        else if (b.id === "stRd") { close(); go("quran"); if (!cur) { openSurah("1"); } setTimeout(() => { const g = $("#rSet"); if (g) g.click(); }, 500); }
        else if (b.id === "stUp") { close(); if (window.__chkUpd) window.__chkUpd(); toast(T2("جارٍ التحقق من التحديثات…", "Checking for updates…")); try { navigator.serviceWorker.getRegistration().then((r) => r ? r.update() : null).then(() => setTimeout(() => toast(T2("التطبيق محدّث. لو ظهر شريط التحديث اضغط عليه.", "You're up to date. If an update banner appears, tap it.")), 1500)).catch(() => {}); } catch (x) {} }
        else if (b.id === "stSup") { close(); try { navigator.clipboard.writeText(T2(SUP_MSG, "Hello Eng! I have a problem and I'd like you to explain or fix it for me.")); } catch (x) {} window.open(supLink(), "_blank", "noopener,noreferrer"); }
        else if (b.id === "stAbout") { close(); go("dev"); }
        else if (b.id === "stClr") { if (window.confirm(T2("مسح تقدّمك وإعداداتك على هذا الجهاز؟ حسابك لن يُحذف.", "Clear your progress and settings on this device? Your account stays."))) { try { const keep = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(auth_|prof_|ui_lang|ui_theme|onb_done)/.test(k)) keep.push([k, localStorage.getItem(k)]); } localStorage.clear(); keep.forEach((x) => localStorage.setItem(x[0], x[1])); } catch (x) {} location.reload(); } }
      });
    });
  })();
})();

applyFs();
go(location.hash.slice(1) || (function () { try { return localStorage.getItem("ui_last_tab") || "home"; } catch (e) { return "home"; } })());
(window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 2500 }) : (f) => setTimeout(f, 1200))(() => setTimeout(loadFullQuran, 600));
setInterval(tickHome, 1000);
