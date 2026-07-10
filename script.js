const POINTS = {
  upper: { teamAuto: 10, teamTeleop: 5, goldAuto: 20, goldTeleop: 10 },
  lower: { teamAuto: 4, teamTeleop: 2, goldAuto: 10, goldTeleop: 5 }
};

const PARK_VALUE = { none: 0, partial: 5, full: 10 };
const CONTROL_POINTS = 25;
const TOPPLE_TOP_POINTS = 20;
const TOPPLE_BOTTOM_POINTS = 10;

function emptyCell() {
  return { teamAuto: 0, teamTeleop: 0, goldAuto: 0, goldTeleop: 0 };
}

function makeStake() {
  return {
    upper: { red: emptyCell(), blue: emptyCell() },
    lower: { red: emptyCell(), blue: emptyCell() }
  };
}

const state = {
  stakes: [makeStake(), makeStake(), makeStake()],
  ducky: {
    red: { placed: false, stake: 0, level: "upper", blocks: 0 },
    blue: { placed: false, stake: 0, level: "upper", blocks: 0 }
  },
  control: {
    red: [false, false, false],
    blue: [false, false, false]
  },
  penalties: {
    red: { top: 0, bottom: 0 },
    blue: { top: 0, bottom: 0 }
  },
  parking: {
    red: { auto: "none", final: "none" },
    blue: { auto: "none", final: "none" }
  }
};

let activeTab = "red";

function rowLabel(text) {
  const d = document.createElement("div");
  d.className = "row-label";
  d.textContent = text;
  return d;
}

function createPhaseHeader(title, subtitle) {
  const wrap = document.createElement("div");
  wrap.style.cssText = "margin-top:14px;padding:8px 4px 6px 4px;border-bottom:3px solid #111111;";

  const h = document.createElement("div");
  h.textContent = title;
  h.style.cssText = "font-weight:800;font-size:1.15rem;text-transform:uppercase;letter-spacing:0.05em;color:#111111;";
  wrap.appendChild(h);

  if (subtitle) {
    const sub = document.createElement("div");
    sub.textContent = subtitle;
    sub.style.cssText = "font-size:0.78rem;color:#444444;margin-top:2px;";
    wrap.appendChild(sub);
  }

  return wrap;
}

function createCounter(stakeIdx, level, color, field, displayAs) {
  const wrap = document.createElement("div");
  wrap.className = "counter";
  wrap.dataset.color = displayAs;

  const minus = document.createElement("button");
  minus.type = "button";
  minus.textContent = "\u2212";
  minus.addEventListener("click", () => adjust(stakeIdx, level, color, field, -1));

  const count = document.createElement("span");
  count.className = "count";
  count.id = `c-${stakeIdx}-${level}-${color}-${field}`;
  count.textContent = state.stakes[stakeIdx][level][color][field];

  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "+";
  plus.addEventListener("click", () => adjust(stakeIdx, level, color, field, 1));

  wrap.append(minus, count, plus);
  return wrap;
}

function createGenericCounter(id, value, displayAs, onChange) {
  const wrap = document.createElement("div");
  wrap.className = "counter";
  wrap.dataset.color = displayAs;

  const minus = document.createElement("button");
  minus.type = "button";
  minus.textContent = "\u2212";
  minus.addEventListener("click", () => onChange(-1));

  const count = document.createElement("span");
  count.className = "count";
  count.id = id;
  count.textContent = value;

  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "+";
  plus.addEventListener("click", () => onChange(1));

  wrap.append(minus, count, plus);
  return wrap;
}

function createLevelBlockPhase(stakeIdx, level, color, phase) {
  const box = document.createElement("div");
  box.className = "level-block";

  const title = document.createElement("div");
  title.className = "level-title";
  const pts = POINTS[level];
  const teamPts = phase === "auto" ? pts.teamAuto : pts.teamTeleop;
  const goldPts = phase === "auto" ? pts.goldAuto : pts.goldTeleop;
  title.textContent =
    (level === "upper" ? "Upper Stake" : "Lower Stake") +
    ` (Team ${teamPts}pt / Yellow ${goldPts}pt)`;
  box.appendChild(title);

  const grid = document.createElement("div");
  grid.className = "counter-grid";

  const teamField = phase === "auto" ? "teamAuto" : "teamTeleop";
  const goldField = phase === "auto" ? "goldAuto" : "goldTeleop";

  grid.appendChild(rowLabel("Team Block"));
  grid.appendChild(createCounter(stakeIdx, level, color, teamField, color));

  grid.appendChild(rowLabel("Yellow Block"));
  grid.appendChild(createCounter(stakeIdx, level, color, goldField, "yellow"));

  box.appendChild(grid);
  return box;
}

function renderStakesPhase(color, phase) {
  const frag = document.createDocumentFragment();

  state.stakes.forEach((_, idx) => {
    const section = document.createElement("section");
    section.className = "stake";

    const header = document.createElement("div");
    header.className = `stake-header ${color}`;
    header.textContent = `Stake ${idx + 1}`;
    section.appendChild(header);

    const body = document.createElement("div");
    body.className = "stake-body";
    body.appendChild(createLevelBlockPhase(idx, "upper", color, phase));
    body.appendChild(createLevelBlockPhase(idx, "lower", color, phase));

    section.appendChild(body);
    frag.appendChild(section);
  });

  return frag;
}

function createDuckyPanel(color) {
  const panel = document.createElement("section");
  panel.className = "panel";

  const h = document.createElement("h2");
  h.textContent = "Ducky";
  panel.appendChild(h);

  const placeRow = document.createElement("div");
  placeRow.className = "btn-row";
  placeRow.appendChild(rowLabel("Placed on:"));

  const placeGroup = document.createElement("div");
  placeGroup.className = "btn-group";

  const offBtn = document.createElement("button");
  offBtn.type = "button";
  offBtn.textContent = "Not placed";
  offBtn.classList.toggle("active", !state.ducky[color].placed);
  offBtn.addEventListener("click", () => setDuckyPlacement(color, false, null));
  placeGroup.appendChild(offBtn);

  [0, 1, 2].forEach(idx => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `Stake ${idx + 1}`;
    btn.classList.toggle("active", state.ducky[color].placed && state.ducky[color].stake === idx);
    btn.addEventListener("click", () => setDuckyPlacement(color, true, idx));
    placeGroup.appendChild(btn);
  });

  placeRow.appendChild(placeGroup);
  panel.appendChild(placeRow);

  if (state.ducky[color].placed) {
    const levelRow = document.createElement("div");
    levelRow.className = "btn-row";
    levelRow.appendChild(rowLabel("Level:"));

    const levelGroup = document.createElement("div");
    levelGroup.className = "btn-group";
    ["upper", "lower"].forEach(lvl => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = lvl === "upper" ? "Upper (+5/block)" : "Lower (+3/block)";
      btn.classList.toggle("active", state.ducky[color].level === lvl);
      btn.addEventListener("click", () => setDuckyLevel(color, lvl));
      levelGroup.appendChild(btn);
    });
    levelRow.appendChild(levelGroup);
    panel.appendChild(levelRow);

    const blocksRow = document.createElement("div");
    blocksRow.className = "btn-row";
    blocksRow.appendChild(rowLabel("Blocks on that Stake at final position:"));
    blocksRow.appendChild(
      createGenericCounter(`ducky-blocks-${color}`, state.ducky[color].blocks, "yellow", (delta) =>
        adjustDuckyBlocks(color, delta)
      )
    );
    panel.appendChild(blocksRow);
  }

  return panel;
}

function createControlPanel(color) {
  const panel = document.createElement("section");
  panel.className = "panel";

  const h = document.createElement("h2");
  h.textContent = "Stake Control (Who has the most blocks at top of stake?)";
  panel.appendChild(h);

  [0, 1, 2].forEach(idx => {
    const row = document.createElement("div");
    row.className = "btn-row";
    row.appendChild(rowLabel(`Stake ${idx + 1}`));

    const group = document.createElement("div");
    group.className = "btn-group";

    const noBtn = document.createElement("button");
    noBtn.type = "button";
    noBtn.textContent = "No Control";
    noBtn.classList.toggle("active", !state.control[color][idx]);
    noBtn.addEventListener("click", () => setControl(color, idx, false));

    const yesBtn = document.createElement("button");
    yesBtn.type = "button";
    yesBtn.textContent = `Control (+${CONTROL_POINTS})`;
    yesBtn.classList.toggle("active", state.control[color][idx]);
    yesBtn.addEventListener("click", () => setControl(color, idx, true));

    group.append(noBtn, yesBtn);
    row.appendChild(group);
    panel.appendChild(row);
  });

  return panel;
}

function createPenaltyPanel(color) {
  const panel = document.createElement("section");
  panel.className = "panel";

  const h = document.createElement("h2");
  h.textContent = "Toppling Penalty. How many blocks of this team did the opponent team knock out the respective areas?";
  panel.appendChild(h);

  const topRow = document.createElement("div");
  topRow.className = "btn-row";
  topRow.appendChild(rowLabel(`Blocks knocked off Top (+${TOPPLE_TOP_POINTS} each)`));
  topRow.appendChild(
    createGenericCounter(`penalty-top-${color}`, state.penalties[color].top, color, (delta) =>
      adjustPenalty(color, "top", delta)
    )
  );
  panel.appendChild(topRow);

  const bottomRow = document.createElement("div");
  bottomRow.className = "btn-row";
  bottomRow.appendChild(rowLabel(`Blocks knocked off Bottom (+${TOPPLE_BOTTOM_POINTS} each)`));
  bottomRow.appendChild(
    createGenericCounter(`penalty-bottom-${color}`, state.penalties[color].bottom, color, (delta) =>
      adjustPenalty(color, "bottom", delta)
    )
  );
  panel.appendChild(bottomRow);

  return panel;
}

function createParkingPanel(color, checkpoint, label) {
  const panel = document.createElement("section");
  panel.className = "panel";

  const h = document.createElement("h2");
  h.textContent = `Parking \u2013 ${label}`;
  panel.appendChild(h);

  const row = document.createElement("div");
  row.className = "btn-row";

  const group = document.createElement("div");
  group.className = "btn-group";
  ["none", "partial", "full"].forEach(val => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent =
      val === "none" ? "None (0)" : val === "partial" ? "Partial (5)" : "Full (10)";
    btn.classList.toggle("active", state.parking[color][checkpoint] === val);
    btn.addEventListener("click", () => setParking(color, checkpoint, val));
    group.appendChild(btn);
  });

  row.appendChild(group);
  panel.appendChild(row);
  return panel;
}

function renderTab() {
  const container = document.getElementById("tabContent");
  container.innerHTML = "";

  container.appendChild(createPhaseHeader("Auto", "Blocks score at increased value. Parking check."));
  container.appendChild(renderStakesPhase(activeTab, "auto"));
  container.appendChild(createParkingPanel(activeTab, "auto", "Post-Auto"));

  container.appendChild(createPhaseHeader("Teleop", "Normal value."));
  container.appendChild(renderStakesPhase(activeTab, "teleop"));

  container.appendChild(createPhaseHeader("Endgame", "Ducky and final Parking."));
  container.appendChild(createDuckyPanel(activeTab));
  container.appendChild(createParkingPanel(activeTab, "final", "Final"));
  container.appendChild(createPenaltyPanel(activeTab));

  container.appendChild(createPhaseHeader("Post-Match", "Control, then compare."));
  container.appendChild(createControlPanel(activeTab));
}

function switchTab(color) {
  activeTab = color;
  document.getElementById("tabRedBtn").classList.toggle("active", color === "red");
  document.getElementById("tabBlueBtn").classList.toggle("active", color === "blue");
  renderTab();
}

function adjust(stakeIdx, level, color, field, delta) {
  const cell = state.stakes[stakeIdx][level][color];
  const next = cell[field] + delta;
  if (next < 0) return;
  cell[field] = next;
  document.getElementById(`c-${stakeIdx}-${level}-${color}-${field}`).textContent = next;
  compute();
}

function setDuckyPlacement(color, placed, stakeIdx) {
  state.ducky[color].placed = placed;
  if (placed) state.ducky[color].stake = stakeIdx;
  else state.ducky[color].blocks = 0;
  renderTab();
  compute();
}

function setDuckyLevel(color, level) {
  state.ducky[color].level = level;
  renderTab();
  compute();
}

function adjustDuckyBlocks(color, delta) {
  const next = state.ducky[color].blocks + delta;
  if (next < 0) return;
  state.ducky[color].blocks = next;
  document.getElementById(`ducky-blocks-${color}`).textContent = next;
  compute();
}

function setControl(color, stakeIdx, value) {
  state.control[color][stakeIdx] = value;
  renderTab();
  compute();
}

function adjustPenalty(color, which, delta) {
  const next = state.penalties[color][which] + delta;
  if (next < 0) return;
  state.penalties[color][which] = next;
  document.getElementById(`penalty-${which}-${color}`).textContent = next;
  compute();
}

function setParking(color, checkpoint, val) {
  state.parking[color][checkpoint] = val;
  renderTab();
  compute();
}

function compute() {
  const totals = {
    red: { team: 0, gold: 0, ducky: 0, control: 0, penalty: 0, parking: 0 },
    blue: { team: 0, gold: 0, ducky: 0, control: 0, penalty: 0, parking: 0 }
  };

  state.stakes.forEach(stake => {
    ["upper", "lower"].forEach(level => {
      const pts = POINTS[level];
      ["red", "blue"].forEach(color => {
        const c = stake[level][color];
        totals[color].team += c.teamAuto * pts.teamAuto + c.teamTeleop * pts.teamTeleop;
        totals[color].gold += c.goldAuto * pts.goldAuto + c.goldTeleop * pts.goldTeleop;
      });
    });
  });

  ["red", "blue"].forEach(color => {
    const controlledCount = state.control[color].filter(Boolean).length;
    totals[color].control = controlledCount * CONTROL_POINTS;
  });

  ["red", "blue"].forEach(color => {
    const d = state.ducky[color];
    if (!d.placed) return;
    const perBlock = d.level === "upper" ? 5 : 3;
    totals[color].ducky += d.blocks * perBlock;
  });

  ["red", "blue"].forEach(color => {
    totals[color].penalty =
      state.penalties[color].top * TOPPLE_TOP_POINTS +
      state.penalties[color].bottom * TOPPLE_BOTTOM_POINTS;
  });

  ["red", "blue"].forEach(color => {
    totals[color].parking =
      PARK_VALUE[state.parking[color].auto] + PARK_VALUE[state.parking[color].final];
  });

  const redTotal = Object.values(totals.red).reduce((a, b) => a + b, 0);
  const blueTotal = Object.values(totals.blue).reduce((a, b) => a + b, 0);

  document.getElementById("redTotal").textContent = redTotal;
  document.getElementById("blueTotal").textContent = blueTotal;
}

function resetAll() {
  if (!confirm("Reset the match? All counts will be cleared.")) return;
  state.stakes = [makeStake(), makeStake(), makeStake()];
  state.ducky = {
    red: { placed: false, stake: 0, level: "upper", blocks: 0 },
    blue: { placed: false, stake: 0, level: "upper", blocks: 0 }
  };
  state.control = {
    red: [false, false, false],
    blue: [false, false, false]
  };
  state.penalties = {
    red: { top: 0, bottom: 0 },
    blue: { top: 0, bottom: 0 }
  };
  state.parking = {
    red: { auto: "none", final: "none" },
    blue: { auto: "none", final: "none" }
  };
  renderTab();
  compute();
}

document.getElementById("resetBtn").addEventListener("click", resetAll);
document.getElementById("tabRedBtn").addEventListener("click", () => switchTab("red"));
document.getElementById("tabBlueBtn").addEventListener("click", () => switchTab("blue"));

renderTab();
compute();