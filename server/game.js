'use strict';

const SIZE = 24;
const DISTRICT_SIZE = 12;
const TICK_MS = 5000;

const BUILDINGS = {
  road:     { name: 'Straße',          cost: 10,  upkeep: 0.5, cat: 'infra',       desc: 'Verbindet die Stadt' },
  house:    { name: 'Einfamilienhaus', cost: 50,  upkeep: 1,   power: 1, water: 1, residents: 4,  tax: 2,  cat: 'wohnen', desc: '4 Einwohner, zahlt Steuern' },
  rowhouse: { name: 'Mehrfamilienhaus',cost: 120, upkeep: 2,   power: 2, water: 2, residents: 10, tax: 5,  cat: 'wohnen', desc: '10 Einwohner' },
  tower:    { name: 'Hochhaus',        cost: 400, upkeep: 6,   power: 4, water: 4, residents: 30, tax: 16, cat: 'wohnen', desc: '30 Einwohner, braucht viel Strom & Wasser' },
  plant:    { name: 'Kraftwerk',       cost: 500, upkeep: 10,  powerRadius: 6, cat: 'versorgung', desc: 'Versorgt Gebäude im Umkreis mit Strom' },
  water:    { name: 'Wasserwerk',      cost: 300, upkeep: 7,   waterRadius: 6, cat: 'versorgung', desc: 'Versorgt Gebäude im Umkreis mit Wasser' },
  pole:     { name: 'Strommast',       cost: 40,  upkeep: 0.5, powerRadius: 4, cat: 'versorgung', desc: 'Verlängert die Strom-Reichweite' },
  park:     { name: 'Park',            cost: 80,  upkeep: 2,   happy: 6,  radius: 4, cat: 'oeffentlich', desc: 'Macht die Gegend fröhlicher' },
  school:   { name: 'Schule',          cost: 250, upkeep: 5,   happy: 10, radius: 5, cat: 'oeffentlich', desc: 'Kinder lieben Schulen' },
  police:   { name: 'Polizei',         cost: 200, upkeep: 6,   happy: 3,  radius: 4, cat: 'oeffentlich', desc: 'Hält die Stadt sicher' },
  fire:     { name: 'Feuerwehr',       cost: 220, upkeep: 6,   radius: 5, cat: 'oeffentlich', desc: 'Löscht Brände automatisch im Umkreis' },
  shop:     { name: 'Laden',           cost: 150, upkeep: 4,   income: 8, needsResidents: 8, radius: 4, cat: 'gewerbe', desc: 'Braucht Kunden aus Wohnhäusern in der Nähe' },
  factory:  { name: 'Fabrik',          cost: 350, upkeep: 8,   power: 3, water: 2, income: 20, happy: -10, radius: 4, cat: 'gewerbe', desc: 'Bringt viel Geld, macht aber Lärm' },
  cityhall: { name: 'Rathaus',         cost: 1000,upkeep: 20,  happy: 5,  radius: 24, cat: 'spezial', unique: true, desc: 'Stolz der ganzen Stadt — darf es nur einmal geben' },
};

const START_MONEY = 1000;

function idx(x, y) { return y * SIZE + x; }
function inBounds(x, y) { return x >= 0 && y >= 0 && x < SIZE && y < SIZE; }
function districtOf(x, y) { return (x >= DISTRICT_SIZE ? 1 : 0) + (y >= DISTRICT_SIZE ? 2 : 0); }

function createState() {
  return {
    grid: new Array(SIZE * SIZE).fill(null),
    money: START_MONEY,
    happiness: 50,
    residents: 0,
    incomePerTick: 0,
    districts: [
      { name: 'Nordwest' }, { name: 'Nordost' },
      { name: 'Südwest' }, { name: 'Südost' },
    ],
    fires: [],
    tick: 0,
    lastFireAt: Date.now(),
    nextFireIn: 45000 + Math.random() * 45000,
  };
}

function dist(x1, y1, x2, y2) { return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2)); }

function eachBuilding(state, fn) {
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const b = state.grid[idx(x, y)];
      if (b) fn(b, x, y);
    }
  }
}

function addRadius(set, cx, cy, r) {
  for (let y = Math.max(0, cy - r); y <= Math.min(SIZE - 1, cy + r); y++) {
    for (let x = Math.max(0, cx - r); x <= Math.min(SIZE - 1, cx + r); x++) {
      if (dist(cx, cy, x, y) <= r) set.add(idx(x, y));
    }
  }
}

function computeSupply(state) {
  const powered = new Set();
  const watered = new Set();
  eachBuilding(state, (b, x, y) => {
    const d = BUILDINGS[b];
    if (d.powerRadius) addRadius(powered, x, y, d.powerRadius);
    if (d.waterRadius) addRadius(watered, x, y, d.waterRadius);
  });
  // Strommasten, die selbst am Stromnetz hängen, verlängern die Reichweite (2 Durchläufe für Ketten)
  for (let pass = 0; pass < 2; pass++) {
    eachBuilding(state, (b, x, y) => {
      const d = BUILDINGS[b];
      if (b === 'pole' && d.powerRadius && powered.has(idx(x, y))) addRadius(powered, x, y, d.powerRadius);
    });
  }
  return { powered, watered };
}

function canBuild(state, x, y, b) {
  if (!inBounds(x, y)) return { ok: false, reason: 'Außerhalb der Karte' };
  const d = BUILDINGS[b];
  if (!d) return { ok: false, reason: 'Unbekanntes Gebäude' };
  if (state.grid[idx(x, y)] !== null) return { ok: false, reason: 'Hier steht schon etwas' };
  if (d.unique) {
    let exists = false;
    eachBuilding(state, (g) => { if (g === b) exists = true; });
    if (exists) return { ok: false, reason: 'Es gibt schon ein ' + d.name };
  }
  if (state.money < d.cost) return { ok: false, reason: 'Nicht genug Geld (' + d.cost + ' € nötig)' };
  return { ok: true };
}

function build(state, x, y, b) {
  const check = canBuild(state, x, y, b);
  if (!check.ok) return check;
  state.grid[idx(x, y)] = b;
  state.money -= BUILDINGS[b].cost;
  return { ok: true };
}

function bulldoze(state, x, y) {
  if (!inBounds(x, y)) return { ok: false };
  const i = idx(x, y);
  if (state.grid[i] === null) return { ok: false, reason: 'Hier ist nichts zum Abreißen' };
  state.grid[i] = null;
  for (let f = state.fires.length - 1; f >= 0; f--) {
    if (state.fires[f].x === x && state.fires[f].y === y) state.fires.splice(f, 1);
  }
  return { ok: true };
}

function renameDistrict(state, d, name) {
  if (d < 0 || d > 3 || typeof name !== 'string') return;
  name = name.trim().slice(0, 20);
  if (name) state.districts[d].name = name;
}

function simulateTick(state) {
  state.tick++;
  const { powered, watered } = computeSupply(state);

  let income = 0;
  let upkeep = 0;
  let residents = 0;
  let happy = 50;

  eachBuilding(state, (b, x, y) => {
    const d = BUILDINGS[b];
    upkeep += d.upkeep || 0;
    if (d.happy) happy += d.happy;
    const i = idx(x, y);
    const supplied = powered.has(i) && watered.has(i);
    const needsSupply = (d.power || d.water);
    if (d.tax && (!needsSupply || supplied)) {
      residents += d.residents || 0;
      income += d.tax * (state.happiness >= 30 ? 1 : 0.5);
    }
    if (d.income && b === 'shop') {
      let nearbyResidents = 0;
      eachBuilding(state, (g, gx, gy) => {
        const gd = BUILDINGS[g];
        if (gd.residents && dist(x, y, gx, gy) <= d.radius) nearbyResidents += gd.residents;
      });
      if ((!needsSupply || supplied) && nearbyResidents >= (d.needsResidents || 0)) income += d.income;
    }
    if (d.income && b === 'factory' && (!needsSupply || supplied)) income += d.income;
  });

  state.happiness = Math.max(0, Math.min(100, Math.round(happy)));
  state.residents = residents;
  state.incomePerTick = Math.round((income - upkeep) * 10) / 10;
  state.money = Math.round((state.money + income - upkeep) * 10) / 10;
}

function updateFires(state, now, events) {
  // Neue Brände spawnen
  if (now - state.lastFireAt >= state.nextFireIn) {
    const houses = [];
    eachBuilding(state, (b, x, y) => {
      const d = BUILDINGS[b];
      if (d && d.residents) houses.push({ x, y });
    });
    if (houses.length > 0) {
      const h = houses[Math.floor(Math.random() * houses.length)];
      state.fires.push({ x: h.x, y: h.y, start: now });
      events.push({ kind: 'fire', x: h.x, y: h.y });
    }
    state.lastFireAt = now;
    state.nextFireIn = 45000 + Math.random() * 60000;
  }
  // Brände abarbeiten
  for (let i = state.fires.length - 1; i >= 0; i--) {
    const f = state.fires[i];
    let covered = false;
    eachBuilding(state, (b, x, y) => {
      if (b === 'fire' && dist(x, y, f.x, f.y) <= BUILDINGS.fire.radius) covered = true;
    });
    const age = now - f.start;
    if (covered && age >= 10000) {
      state.fires.splice(i, 1);
      events.push({ kind: 'extinguished', x: f.x, y: f.y });
    } else if (!covered && age >= 25000) {
      state.grid[idx(f.x, f.y)] = null;
      state.money = Math.round((state.money - 50) * 10) / 10;
      state.fires.splice(i, 1);
      events.push({ kind: 'burned', x: f.x, y: f.y });
    }
  }
}

function serialize(state) {
  return {
    grid: state.grid,
    money: state.money,
    happiness: state.happiness,
    residents: state.residents,
    incomePerTick: state.incomePerTick,
    districts: state.districts,
    fires: state.fires,
    tick: state.tick,
    size: SIZE,
  };
}

module.exports = {
  SIZE, BUILDINGS, TICK_MS,
  createState, canBuild, build, bulldoze, renameDistrict,
  simulateTick, updateFires, serialize, districtOf,
};
