const POINTS = {
  upper: { teamAuto: 10, teamTeleop: 5, goldAuto: 20, goldTeleop: 10 },
  lower: { teamAuto: 4, teamTeleop: 2, goldAuto: 10, goldTeleop: 5 }
};

const PARK_VALUE = { none: 0, partial: 5, full: 10 };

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
    red: { placed: false, stake: 0, level: "upper" },
    blue: { placed: false, stake: 0, level: "upper" }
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


function createLevelBlock(stakeIdx, level, color) {
  const box = document.createElement("div");
  box.className = "level-block";

  const title = document.createElement("div");
  title.className = "level-title";
  title.textContent = level === "upper" ? "Upper Stake" : "Lower Stake";
  box.appendChild(title);

  const grid = document.createElement("div");
  grid.className = "counter-grid";

  const rows = [
    [`Team Block \u2013 Auto`, "teamAuto", color],
    [`Team Block \u2013 Teleop`, "teamTeleop", color],
    [`Yellow Block \u2013 Auto`, "goldAuto", "yellow"],
    [`Yellow Block \u2013 Teleop`, "goldTeleop", "yellow"]
  ];

  rows.forEach(([label, field, displayColor]) => {
    grid.appendChild(rowLabel(label));
    grid.appendChild(createCounter(stakeIdx, level, color, field, displayColor));
  });

  box.appendChild(grid);
  return box;
}

function renderStakes(color) {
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
    body.appendChild(createLevelBlock(idx, "upper", color));
    body.appendChild(createLevelBlock(idx, "lower", color));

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
      btn.textContent = lvl === "upper" ? "Upper" : "Lower";
      btn.classList.toggle("active", state.ducky[color].level === lvl);
      btn.addEventListener("click", () => setDuckyLevel(color, lvl));
      levelGroup.appendChild(btn);
    });
    levelRow.appendChild(levelGroup);
    panel.appendChild(levelRow);
  }

  return panel;
}


function createParkingPanel(color) {
  const panel = document.createElement("section");
  panel.className = "panel";

  const h = document.createElement("h2");
  h.textContent = "Parking";
  panel.appendChild(h);

  [["auto", "Post-Auto"], ["final", "Final"]].forEach(([checkpoint, label]) => {
    const wrap = document.createElement("div");
    wrap.className = "park-group-wrap";

    const row = document.createElement("div");
    row.className = "btn-row";
    row.appendChild(rowLabel(label));

    const group = document.createElement("div");
    group.className = "btn-group";
    ["none", "partial", "full"].forEach(val => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = val === "none" ? "None" : val === "partial" ? "Partial" : "Full";
      btn.classList.toggle("active", state.parking[color][checkpoint] === val);
      btn.addEventListener("click", () => setParking(color, checkpoint, val));
      group.appendChild(btn);
    });

    row.appendChild(group);
    wrap.appendChild(row);
    panel.appendChild(wrap);
  });

  return panel;
}


function renderTab() {
  const container = document.getElementById("tabContent");
  container.innerHTML = "";
  container.appendChild(renderStakes(activeTab));
  container.appendChild(createDuckyPanel(activeTab));
  container.appendChild(createParkingPanel(activeTab));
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
  renderTab();
  compute();
}

function setDuckyLevel(color, level) {
  state.ducky[color].level = level;
  renderTab();
  compute();
}

function setParking(color, checkpoint, val) {
  state.parking[color][checkpoint] = val;
  renderTab();
  compute();
}


function compute() {
  const totals = {
    red: { team: 0, gold: 0, ducky: 0, parking: 0, control: 0 },
    blue: { team: 0, gold: 0, ducky: 0, parking: 0, control: 0 }
  };

  state.stakes.forEach((stake, idx) => {
    ["upper", "lower"].forEach(level => {
      const pts = POINTS[level];
      ["red", "blue"].forEach(color => {
        const c = stake[level][color];
        totals[color].team += c.teamAuto * pts.teamAuto + c.teamTeleop * pts.teamTeleop;
        totals[color].gold += c.goldAuto * pts.goldAuto + c.goldTeleop * pts.goldTeleop;
      });
    });

    const redUpperTeam = stake.upper.red.teamAuto + stake.upper.red.teamTeleop;
    const blueUpperTeam = stake.upper.blue.teamAuto + stake.upper.blue.teamTeleop;
    if (redUpperTeam > blueUpperTeam) totals.red.control += 25;
    else if (blueUpperTeam > redUpperTeam) totals.blue.control += 25;
  });

  ["red", "blue"].forEach(color => {
    const d = state.ducky[color];
    if (!d.placed) return;
    const stake = state.stakes[d.stake];
    const cellRed = stake[d.level].red;
    const cellBlue = stake[d.level].blue;
    const blocksAtLevel =
      cellRed.teamAuto + cellRed.teamTeleop + cellRed.goldAuto + cellRed.goldTeleop +
      cellBlue.teamAuto + cellBlue.teamTeleop + cellBlue.goldAuto + cellBlue.goldTeleop;
    const perBlock = d.level === "upper" ? 5 : 3;
    totals[color].ducky += blocksAtLevel * perBlock;
  });

  // Parking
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
    red: { placed: false, stake: 0, level: "upper" },
    blue: { placed: false, stake: 0, level: "upper" }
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
