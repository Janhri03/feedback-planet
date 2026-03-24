// ── DOM refs ────────────────────────────────────────────────────────────────
const infoBtn           = document.getElementById("infoBtn");
const infoBox           = document.getElementById("infoBox");
const feedbackModal     = document.getElementById("feedbackModal");
const closeModalBtn     = document.getElementById("closeModalBtn");
const planetName        = document.getElementById("planetName");
const planetDescription = document.getElementById("planetDescription");
const planetButtons     = document.querySelectorAll(".planet");
const optionButtons     = document.querySelectorAll(".option");
const submitFeedbackBtn  = document.getElementById("submitFeedbackBtn");
const feedbackText       = document.getElementById("feedbackText");
const improveText        = document.getElementById("improveText");
const improveFieldWrap   = document.getElementById("improveFieldWrap");
const toast             = document.getElementById("toast");

const positiveCountEl   = document.getElementById("positiveCount");
const suggestionCountEl = document.getElementById("suggestionCount");
const negativeCountEl   = document.getElementById("negativeCount");
const healthScoreNumber = document.getElementById("healthScoreNumber");
const healthFill        = document.getElementById("healthFill");
const featureSummary    = document.getElementById("featureSummary");
const planetStage       = document.getElementById("planetStage");
const planetStageText   = document.getElementById("planetStageText");

let selectedFeedbackType = "";
let currentPlanet = "";

// ── Planet metadata ─────────────────────────────────────────────────────────
const planetDescriptions = {
  "Library":   "Quiet study environments and individual focus spaces",
  "Open Area": "Open collaboration areas and shared social learning zones",
  "Classroom": "Teaching spaces, learning experience, and classroom comfort"
};

// ── Storage ─────────────────────────────────────────────────────────────────
const STORAGE_KEY = "feedbackPlanetData";

function makeDefault() {
  return {
    "Library":   { positive: 0, suggestion: 0, negative: 0, entries: [] },
    "Open Area": { positive: 0, suggestion: 0, negative: 0, entries: [] },
    "Classroom": { positive: 0, suggestion: 0, negative: 0, entries: [] }
  };
}

let feedbackData = loadData();

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeDefault();
    const parsed = JSON.parse(raw);
    const d = makeDefault();
    for (const k of Object.keys(d)) {
      if (parsed[k]) d[k] = { ...d[k], ...parsed[k] };
    }
    return d;
  } catch { return makeDefault(); }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackData));
}

// ── Twinkling stars ─────────────────────────────────────────────────────────
(function spawnStars() {
  for (let i = 0; i < 55; i++) {
    const s = document.createElement("div");
    s.className = "star-dot";
    const size = Math.random() * 2.5 + 1;
    s.style.cssText = `width:${size}px;height:${size}px;top:${Math.random()*100}vh;left:${Math.random()*100}vw;--dur:${(Math.random()*4+2).toFixed(1)}s;--delay:-${(Math.random()*6).toFixed(1)}s`;
    document.body.appendChild(s);
  }
})();

// ── Helpers ─────────────────────────────────────────────────────────────────
const rnd = (min, max) => Math.random() * (max - min) + min;

function getPlanetEls(key) {
  const btn = document.querySelector(`.planet[data-planet="${key}"]`);
  return {
    button:    btn,
    plants:    btn.querySelector(".plants"),
    buildings: btn.querySelector(".buildings"),
    cracks:    btn.querySelector(".cracks"),
    fireflies: btn.querySelector(".fireflies"),
    storm:     btn.querySelector(".planet-storm"),
    ring:      btn.querySelector(".planet-ring")
  };
}

// ═══════════════════════════════════════════════════════════════════════════
//  PLANTS RENDERER  —  5 tiers based on positive count
// ═══════════════════════════════════════════════════════════════════════════
function renderPlants(container, fireflyContainer, count) {
  container.innerHTML = "";
  fireflyContainer.innerHTML = "";
  if (count <= 0) return;

  if (count <= 2) {
    // Tier 1: tiny grass sprouts
    for (let i = 0; i < count; i++) {
      const el = div("plant-item plant-sprout");
      el.style.left   = `${18 + i * 40}px`;
      el.style.bottom = "10px";
      setSway(el, 2.2, 3.2);
      for (let b = 0; b < 3; b++) { el.appendChild(div("blade")); }
      container.appendChild(el);
    }

  } else if (count <= 4) {
    // Tier 2: bushes + flower
    const n = Math.min(count, 3);
    for (let i = 0; i < n; i++) {
      const el = div("plant-item plant-bush");
      el.style.left   = `${12 + i * 28}px`;
      el.style.bottom = "10px";
      setSway(el, 2.8, 3.8);
      el.appendChild(div("bush-body"));
      container.appendChild(el);
    }
    const fl = div("plant-item plant-flower");
    fl.style.left   = `${12 + n * 28}px`;
    fl.style.bottom = "13px";
    setSway(fl, 2.0, 2.8);
    const fh = div("flower-head"); fh.appendChild(div("flower-center")); fl.appendChild(div("flower-stem")); fl.appendChild(fh);
    container.appendChild(fl);

  } else if (count <= 7) {
    // Tier 3: trees with canopies
    const n = Math.min(count - 2, 5);
    for (let i = 0; i < n; i++) {
      const el = div("plant-item plant-tree");
      el.style.left   = `${8 + i * 20}px`;
      el.style.bottom = `${6 + (i % 2) * 5}px`;
      setSway(el, 3.0, 4.5);
      const trunk = div("tree-trunk"); trunk.style.height = `${10 + (i % 2) * 7}px`; el.appendChild(trunk);
      el.appendChild(div("tree-canopy"));
      container.appendChild(el);
    }

  } else if (count <= 10) {
    // Tier 4: lush forest + fireflies
    for (let i = 0; i < 5; i++) {
      const el = div("plant-item plant-tree plant-tree--lush");
      el.style.left   = `${5 + i * 19}px`;
      el.style.bottom = `${5 + (i % 2) * 6}px`;
      setSway(el, 3.5, 5.0);
      const trunk = div("tree-trunk"); trunk.style.height = "16px"; el.appendChild(trunk);
      el.appendChild(div("tree-canopy tree-canopy--big"));
      el.appendChild(div("tree-canopy tree-canopy--mid"));
      container.appendChild(el);
    }
    spawnFireflies(fireflyContainer, 6, false);

  } else {
    // Tier 5: ancient giant trees + vines + many fireflies
    for (let i = 0; i < 5; i++) {
      const el = div("plant-item plant-tree plant-tree--ancient");
      el.style.left   = `${3 + i * 20}px`;
      el.style.bottom = `${3 + (i % 3) * 7}px`;
      setSway(el, 4.0, 6.0);
      const trunk = div("tree-trunk tree-trunk--thick"); trunk.style.height = "22px"; el.appendChild(trunk);
      el.appendChild(div("tree-canopy tree-canopy--giant"));
      el.appendChild(div("tree-canopy tree-canopy--giant2"));
      container.appendChild(el);
    }
    for (let i = 0; i < 4; i++) {
      const vine = div("vine");
      vine.style.left = `${8 + i * 25}px`;
      vine.style.top  = `${8 + (i % 2) * 22}px`;
      vine.style.setProperty("--vine-delay", `-${rnd(0,2).toFixed(1)}s`);
      container.appendChild(vine);
    }
    spawnFireflies(fireflyContainer, 9, true);
  }
}

function spawnFireflies(container, n, bright) {
  for (let i = 0; i < n; i++) {
    const ff = div("firefly" + (bright ? " firefly--bright" : ""));
    ff.style.left = `${rnd(12, 88)}px`;
    ff.style.top  = `${rnd(12, 80)}px`;
    ff.style.setProperty("--ff-dur",   `${rnd(1.2, 2.6).toFixed(1)}s`);
    ff.style.setProperty("--ff-delay", `-${rnd(0, 3).toFixed(1)}s`);
    container.appendChild(ff);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
//  BUILDINGS RENDERER  —  5 tiers based on suggestion count
// ═══════════════════════════════════════════════════════════════════════════
function renderBuildings(container, ringEl, count) {
  container.innerHTML = "";
  ringEl.classList.remove("ring-active");
  if (count <= 0) return;

  if (count <= 2) {
    // Tier 1: small huts / tents
    for (let i = 0; i < count; i++) {
      const el = div("building-item building-hut");
      el.style.left   = `${20 + i * 42}px`;
      el.style.bottom = "10px";
      el.appendChild(div("hut-body"));
      el.appendChild(div("hut-roof"));
      container.appendChild(el);
    }

  } else if (count <= 4) {
    // Tier 2: proper buildings with lit windows
    const n = Math.min(count, 4);
    for (let i = 0; i < n; i++) {
      const h = 22 + (i % 3) * 10, w = 14 + (i % 2) * 4;
      const el = makeBuilding("b-facade", h, w, `${8 + i * 25}px`, false, Math.floor(h/9), 2);
      container.appendChild(el);
    }

  } else if (count <= 7) {
    // Tier 3: skyscrapers with blinking antennas
    const n = Math.min(count, 5);
    for (let i = 0; i < n; i++) {
      const h = 30 + (i % 3) * 14, w = 11 + (i % 2) * 5;
      const el = makeBuilding("b-facade b-facade--sky", h, w, `${6 + i * 20}px`, true, Math.floor(h/8), 2);
      container.appendChild(el);
    }

  } else if (count <= 10) {
    // Tier 4: futuristic dome + energy beams
    const dome = div("building-dome");
    dome.style.left   = "24px";
    dome.style.bottom = "10px";
    dome.appendChild(div("dome-glass"));
    dome.appendChild(div("dome-base"));
    container.appendChild(dome);
    for (let i = 0; i < 2; i++) {
      const el = makeBuilding("b-facade b-facade--future", 36, 12, `${i === 0 ? 4 : 76}px`, true, 4, 2);
      const beam = div("energy-beam"); beam.style.setProperty("--beam-delay", `${i * 0.7}s`); el.appendChild(beam);
      container.appendChild(el);
    }

  } else {
    // Tier 5: space station ring orbiting the planet
    for (let i = 0; i < 3; i++) {
      const h = 30 + (i % 2) * 12;
      const el = makeBuilding("b-facade b-facade--future", h, 12, `${12 + i * 30}px`, true, Math.floor(h/8), 2);
      const beam = div("energy-beam"); beam.style.setProperty("--beam-delay", `${i * 0.4}s`); el.appendChild(beam);
      container.appendChild(el);
    }
    ringEl.classList.add("ring-active");
  }
}

function makeBuilding(facadeClass, h, w, left, antenna, winRows, winCols) {
  const el = div("building-item");
  el.style.cssText = `left:${left};bottom:10px;width:${w}px;height:${h}px;`;
  el.appendChild(div(facadeClass));
  for (let r = 0; r < winRows; r++) {
    const row = div("b-winrow");
    row.style.top = `${3 + r * 9}px`;
    for (let c = 0; c < winCols; c++) {
      const w2 = div("b-win" + (Math.random() > 0.35 ? " b-win--lit" : ""));
      w2.style.setProperty("--fd",    `${rnd(2, 5).toFixed(1)}s`);
      w2.style.setProperty("--fdel",  `-${rnd(0, 4).toFixed(1)}s`);
      row.appendChild(w2);
    }
    el.appendChild(row);
  }
  if (antenna) {
    const ant = div("b-antenna");
    ant.style.setProperty("--bdel", `-${rnd(0, 1.3).toFixed(1)}s`);
    el.appendChild(ant);
  }
  return el;
}

// ═══════════════════════════════════════════════════════════════════════════
//  CRACKS RENDERER  —  5 tiers based on negative count
// ═══════════════════════════════════════════════════════════════════════════
const CRACK_SLOTS = [
  {x:26,y:22},{x:60,y:16},{x:74,y:44},{x:36,y:58},{x:64,y:64},
  {x:18,y:70},{x:84,y:26},{x:48,y:36},{x:42,y:80},{x:72,y:74}
];

function renderCracks(container, stormEl, planetBtn, count) {
  container.innerHTML = "";
  stormEl.classList.remove("storm-active");
  planetBtn.classList.remove("planet--dark", "planet--very-dark");
  if (count <= 0) return;

  if (count <= 2) {
    // Tier 1: hairline cracks
    for (let i = 0; i < count; i++) {
      container.appendChild(makeCrack(CRACK_SLOTS[i], 18, false, false));
    }

  } else if (count <= 4) {
    // Tier 2: deep glowing lava cracks
    for (let i = 0; i < Math.min(count, 4); i++) {
      container.appendChild(makeCrack(CRACK_SLOTS[i], 26, true, false));
    }

  } else if (count <= 7) {
    // Tier 3: cracks + craters + smoke
    for (let i = 0; i < Math.min(count, 5); i++) {
      container.appendChild(makeCrack(CRACK_SLOTS[i], 22, true, false));
    }
    const craterCount = Math.min(count - 5, 3);
    for (let i = 0; i < craterCount; i++) {
      const s = CRACK_SLOTS[5 + i];
      const c = div("crater");
      c.style.left = `${s.x}px`;
      c.style.top  = `${s.y}px`;
      const smoke = div("smoke");
      smoke.style.setProperty("--sm-delay", `-${rnd(0,2).toFixed(1)}s`);
      c.appendChild(smoke);
      container.appendChild(c);
    }

  } else if (count <= 10) {
    // Tier 4: large fissures + planet darkens
    for (let i = 0; i < Math.min(count, 8); i++) {
      container.appendChild(makeCrack(CRACK_SLOTS[i % CRACK_SLOTS.length], 32, true, true));
    }
    planetBtn.classList.add("planet--dark");

  } else {
    // Tier 5: all fissures + very dark planet + toxic storm
    for (let i = 0; i < 10; i++) {
      container.appendChild(makeCrack(CRACK_SLOTS[i], 30, true, true));
    }
    planetBtn.classList.add("planet--very-dark");
    stormEl.classList.add("storm-active");
  }
}

function makeCrack(slot, size, lava, thick) {
  const wrap = div("crack-item");
  wrap.style.cssText = `left:${slot.x}px;top:${slot.y}px;width:${size}px;height:${size}px;`;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.setAttribute("width",  size);
  svg.setAttribute("height", size);
  svg.style.overflow = "visible";

  const mx = size / 2;
  const mainD   = `M${mx},2 L${mx-4},${size*0.4} L${mx+3},${size*0.65} L${mx-2},${size-2}`;
  const branchD = `M${mx-4},${size*0.4} L${mx-11},${size*0.62}`;
  const branch2D= `M${mx+3},${size*0.65} L${mx+10},${size*0.82}`;

  const sw = thick ? 2.6 : 1.6;
  addPath(svg, mainD,   `rgba(45,12,4,0.95)`, sw);
  addPath(svg, branchD, `rgba(45,12,4,0.8)`,  sw - 0.6);
  addPath(svg, branch2D,`rgba(45,12,4,0.8)`,  sw - 0.6);

  if (lava) {
    const glow = addPath(svg, mainD, `rgba(255,110,20,0.7)`, 1.3);
    glow.style.animation = `lavaGlow ${rnd(2, 3.5).toFixed(1)}s ease-in-out infinite -${rnd(0,2).toFixed(1)}s`;
  }
  wrap.appendChild(svg);
  return wrap;
}

function addPath(svg, d, stroke, strokeWidth) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", d);
  p.setAttribute("stroke", stroke);
  p.setAttribute("stroke-width", strokeWidth);
  p.setAttribute("fill", "none");
  p.setAttribute("stroke-linecap", "round");
  svg.appendChild(p);
  return p;
}

// ═══════════════════════════════════════════════════════════════════════════
//  MASTER RENDER
// ═══════════════════════════════════════════════════════════════════════════
function renderPlanetDecor() {
  planetButtons.forEach(btn => {
    const planet = btn.dataset.planet;
    const data   = feedbackData[planet];
    const els    = getPlanetEls(planet);

    renderPlants(els.plants, els.fireflies, data.positive);
    renderBuildings(els.buildings, els.ring, data.suggestion);
    renderCracks(els.cracks, els.storm, els.button, data.negative);

    // Health glow colour on planet edge
    const health = getHealthScore(data);
    if (health >= 75) {
      els.button.style.filter = "drop-shadow(0 0 18px rgba(80,255,140,0.55))";
    } else if (data.negative >= 8) {
      els.button.style.filter = "drop-shadow(0 0 14px rgba(200,40,40,0.5))";
    } else {
      els.button.style.filter = "";
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  STATS & MODAL
// ═══════════════════════════════════════════════════════════════════════════
function getHealthScore(data) {
  return Math.max(0, Math.min(100, (data.positive * 12) + (data.suggestion * 6) - (data.negative * 10)));
}

function getStage(score) {
  if (score >= 75) return { title: "Thriving 🌟", text: "This planet is flourishing with life and creativity!" };
  if (score >= 40) return { title: "Developing 🌱", text: "Growing with potential and showing signs of improvement." };
  if (score >= 15) return { title: "Emerging 🌑", text: "Still in progress — needs more feedback and support." };
  return { title: "Starting Out", text: "This planet is just beginning its journey." };
}

function getFeatureSummary(data) {
  const parts = [];
  if      (data.positive > 10) parts.push("🌳 Ancient giant trees & crawling vines");
  else if (data.positive >= 8) parts.push("🌲 Lush forest with glowing fireflies");
  else if (data.positive >= 5) parts.push("🌲 Trees with full canopies");
  else if (data.positive >= 3) parts.push("🌿 Bushes and flowers sprouting");
  else if (data.positive >= 1) parts.push("🌱 Tiny grass sprouts emerging");

  if      (data.suggestion > 10) parts.push("🛸 Space station ring orbiting the planet");
  else if (data.suggestion >= 8) parts.push("🔮 Futuristic dome city with energy beams");
  else if (data.suggestion >= 5) parts.push("🏙️ Skyscrapers with blinking antennas");
  else if (data.suggestion >= 3) parts.push("🏠 Proper buildings with lit windows");
  else if (data.suggestion >= 1) parts.push("⛺ Small huts taking shape");

  if      (data.negative > 10) parts.push("☠️ Toxic storm clouds swirling the planet");
  else if (data.negative >= 8) parts.push("🌋 Large fissures — planet is darkening");
  else if (data.negative >= 5) parts.push("💨 Craters with rising smoke");
  else if (data.negative >= 3) parts.push("🔥 Deep glowing lava cracks");
  else if (data.negative >= 1) parts.push("🕸️ Hairline surface cracks");

  return parts.length ? parts.join("  •  ") : "No feedback yet. Be the first to share!";
}

function updateModalStats(planet) {
  const data   = feedbackData[planet];
  const health = getHealthScore(data);
  const stage  = getStage(health);

  document.getElementById("positiveCount").textContent   = data.positive;
  document.getElementById("suggestionCount").textContent  = data.suggestion;
  document.getElementById("negativeCount").textContent    = data.negative;
  document.getElementById("healthScoreNumber").textContent = health;
  document.getElementById("healthFill").style.width       = `${health}%`;
  document.getElementById("planetStage").textContent      = stage.title;
  document.getElementById("planetStageText").textContent  = stage.text;
  document.getElementById("featureSummary").textContent   = getFeatureSummary(data);

  // ── Feedback history ────────────────────────────────────────────────────
  const historyEl = document.getElementById("feedbackHistory");
  if (!historyEl) return;
  const entries = (data.entries || []).slice().reverse();
  if (entries.length === 0) {
    historyEl.innerHTML = '<p class="history-empty">No feedback submitted yet.</p>';
    return;
  }
  const typeMap = {
    "Positive":   { emoji: "👍", slug: "positive" },
    "Suggestion": { emoji: "💡", slug: "suggestion" },
    "Needs Work": { emoji: "👎", slug: "negative" }
  };
  historyEl.innerHTML = entries.map(e => {
    const m = typeMap[e.type] || { emoji: "❓", slug: "positive" };
    const dateStr = e.createdAt
      ? new Date(e.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
      : "";
    const textHtml = e.text
      ? `<div class="history-text">${e.text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>`
      : "";
    return `
      <div class="history-entry">
        <div class="history-badge history-badge--${m.slug}">${m.emoji}</div>
        <div class="history-body">
          <div class="history-type history-type--${m.slug}">${e.type}</div>
          ${textHtml}
          <div class="history-time">${dateStr}</div>
        </div>
      </div>`;
  }).join("");
}

// ═══════════════════════════════════════════════════════════════════════════
//  UI EVENTS
// ═══════════════════════════════════════════════════════════════════════════
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

infoBtn.addEventListener("click", () => {
  infoBox.classList.toggle("active");
  infoBtn.classList.toggle("active");
});

planetButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    currentPlanet = btn.dataset.planet;
    openModal(currentPlanet);
  });
});

function openModal(planet) {
  planetName.textContent        = `${planet} Planet`;
  planetDescription.textContent = planetDescriptions[planet] || "Share feedback about your experience.";
  feedbackModal.classList.add("show");
  selectedFeedbackType = "";
  feedbackText.value   = "";
  improveText.value    = "";
  improveFieldWrap.style.display = "none";
  optionButtons.forEach(b => b.classList.remove("selected"));
  updateModalStats(planet);
}

function closeModal() { feedbackModal.classList.remove("show"); }

closeModalBtn.addEventListener("click", closeModal);
feedbackModal.addEventListener("click", e => { if (e.target === feedbackModal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

optionButtons.forEach(opt => {
  opt.addEventListener("click", () => {
    optionButtons.forEach(b => b.classList.remove("selected"));
    opt.classList.add("selected");
    selectedFeedbackType = opt.dataset.type;
    improveFieldWrap.style.display = selectedFeedbackType === "Needs Work" ? "block" : "none";
    if (selectedFeedbackType !== "Needs Work") improveText.value = "";
  });
});

submitFeedbackBtn.addEventListener("click", () => {
  if (!selectedFeedbackType) { showToast("⚠️ Please select a feedback type first."); return; }

  const data = feedbackData[currentPlanet];
  if      (selectedFeedbackType === "Positive")    data.positive   += 1;
  else if (selectedFeedbackType === "Suggestion")  data.suggestion += 1;
  else if (selectedFeedbackType === "Needs Work")  data.negative   += 1;

  data.entries.push({ type: selectedFeedbackType, improve: selectedFeedbackType === "Needs Work" ? improveText.value.trim() : "", text: feedbackText.value.trim(), createdAt: new Date().toISOString() });

  saveData();
  renderPlanetDecor();
  updateModalStats(currentPlanet);

  selectedFeedbackType = "";
  feedbackText.value   = "";
  improveText.value    = "";
  improveFieldWrap.style.display = "none";
  optionButtons.forEach(b => b.classList.remove("selected"));
  showToast(`✅ Feedback submitted for ${currentPlanet} Planet!`);
});

// ═══════════════════════════════════════════════════════════════════════════
//  UTILITY
// ═══════════════════════════════════════════════════════════════════════════
function div(className) {
  const el = document.createElement("div");
  el.className = className;
  return el;
}

function setSway(el, minDur, maxDur) {
  el.style.setProperty("--sway-dur",   `${rnd(minDur, maxDur).toFixed(1)}s`);
  el.style.setProperty("--sway-delay", `-${rnd(0, 3).toFixed(1)}s`);
}

// ── Init ────────────────────────────────────────────────────────────────────
renderPlanetDecor();
