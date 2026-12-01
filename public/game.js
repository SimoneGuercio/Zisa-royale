const WIDTH = 600,
  DEPTH = 960,
  CENTER = DEPTH / 2,
  BANK = 32,
  END = 48;
let nextUnit = 0,
  matchId = 0;

let media = {};
try {
  media = JSON.parse(localStorage.zisaMedia) || {};
} catch {}
function mediaKey() {
  return String(+document.querySelector("#pick").value || 0);
}
function showMedia() {
  let img = document.querySelector("#portraitPreview"),
    v = media[mediaKey()]?.portrait;
  img.hidden = !v;
  if (v) img.src = v;
  else img.removeAttribute("src");
}
function setMedia(key, field, value) {
  let next = { ...media, [key]: { ...media[key], [field]: value } };
  localStorage.zisaMedia = JSON.stringify(next);
  media = next;
  showMedia();
  cardsUI();
  document.querySelector("#mediaStatus").textContent =
    "Salvato su questo dispositivo";
}
async function savePortrait(file, key) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    scale = Math.min(1, 320 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  setMedia(key, "portrait", canvas.toDataURL("image/jpeg", 0.76));
}
function readData(f) {
  return new Promise((res, rej) => {
    let r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(f);
  });
}
document.querySelector("#portraitFile").onchange = async (e) => {
  let f = e.target.files[0],
    key = mediaKey();
  if (!f || !f.type.startsWith("image/")) return;
  try {
    await savePortrait(f, key);
  } catch {
    document.querySelector("#mediaStatus").textContent = "Foto non valida";
  }
};
document.querySelector("#audioFile").onchange = async (e) => {
  let f = e.target.files[0],
    key = mediaKey();
  if (!f || !f.type.startsWith("audio/") || f.size > 500000) {
    document.querySelector("#mediaStatus").textContent = "Audio massimo 500 KB";
    return;
  }
  try {
    setMedia(key, "audio", await readData(f));
  } catch {}
};
function playVoice(key) {
  let src = media[key]?.audio;
  if (src) {
    new Audio(src).play().catch(() => {});
    return true;
  }
  return false;
}
document.querySelector("#testVoice").onclick = () => playVoice(mediaKey());
document.querySelector("#clearMedia").onclick = () => {
  setMedia(mediaKey(), "portrait", null);
  setMedia(mediaKey(), "audio", null);
};
const defaults = [
  ["Bush", "🍷", 130, 12, 30, 50, 3, "heal", 18, "Calma suprema"],
  ["Campione", "💨", 150, 18, 26, 65, 4, "slow", 15, "Risata localizzante"],
  ["Iona", "🌀", 105, 24, 55, 35, 3, "area", 12, "Atletico rotante"],
  ["Ferotti", "🧪", 120, 25, 30, 70, 4, "area", 16, "Nemico del giorno"],
  ["Gambe", "🎵", 190, 28, 40, 30, 4, "rage", 35, "Furia musicale"],
  ["Geraci", "⛰️", 360, 22, 17, 35, 6, "none", 10, "Gigante colossale"],
  ["Passiglia", "🎸", 110, 23, 60, 30, 3, "rage", 20, "Side quest"],
  ["Crivello", "💎", 125, 18, 30, 85, 4, "drain", 12, "Crypto guru"],
  ["Piero", "📡", 150, 16, 20, 90, 4, "stun", 20, "Omega Click"],
  ["Riggio", "🕺", 130, 15, 40, 45, 3, "heal", 12, "Techno rave"],
  ["Carlaccio", "🎧", 115, 24, 25, 100, 4, "area", 15, "DJ set"],
  ["Albanese", "🌲", 90, 28, 60, 25, 3, "rage", 25, "Mimetizzazione"],
  ["Meli", "🎯", 110, 30, 25, 120, 4, "none", 10, "Nerf"],
  ["Guercio", "🔧", 145, 22, 35, 65, 4, "stun", 18, "Switch"],
  ["Marco Iacchi", "🏎️", 210, 32, 55, 25, 5, "area", 10, "Turbo"],
];
function savedRoster() {
  try {
    const saved = JSON.parse(localStorage.zisa);
    if (
      Array.isArray(saved) &&
      saved.length >= 4 &&
      saved.every((p) => Array.isArray(p) && p.length >= 8)
    )
      return saved;
  } catch {}
  return defaults.map((p) => [...p]);
}
function savedDeck(cards) {
  try {
    const ids = [...new Set(JSON.parse(localStorage.zisaDeck))]
      .filter((i) => Number.isInteger(i) && cards[i])
      .slice(0, 8);
    if (ids.length >= 4) return ids;
  } catch {}
  return cards.slice(0, 8).map((_, i) => i);
}
let roster = savedRoster();
const c = document.querySelector("canvas"),
  g = c.getContext("2d"),
  ed = document.querySelector("#editor"),
  pick = document.querySelector("#pick"),
  fields = document.querySelector("#fields"),
  power = document.querySelector("#power");
let hand = [],
  queue = [],
  deck = savedDeck(roster);
let online = false,
  host = false,
  remoteHand = [],
  remoteQueue = [],
  net = null;
let paused = false;
function toggleEditor() {
  ed.hidden = !ed.hidden;
  if (!ed.hidden) ed.scrollIntoView({ block: "start" });
}
function togglePause() {
  paused = !paused;
  document.querySelector("#pauseBtn").textContent = paused
    ? "Riprendi"
    : "Pausa";
}
function exportRoster() {
  let a = document.createElement("a");
  let url = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, roster, deck }, null, 2)], {
      type: "application/json",
    }),
  );
  a.href = url;
  a.download = "zisa-carte.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.querySelector("#restore").onchange = async (e) => {
  try {
    let v = JSON.parse(await e.target.files[0].text());
    if (
      !Array.isArray(v.roster) ||
      v.roster.length < 4 ||
      v.roster.length > 100 ||
      !v.roster.every(
        (p) =>
          Array.isArray(p) &&
          typeof p[0] === "string" &&
          typeof p[1] === "string" &&
          p.slice(2, 7).length === 5 &&
          p
            .slice(2, 7)
            .every((n) => Number.isFinite(n) && n >= 1 && n <= 1000) &&
          p[6] <= 10 &&
          ["none", "slow", "area", "heal", "rage", "drain", "stun"].includes(
            p[7],
          ),
      ) ||
      !Array.isArray(v.deck) ||
      v.deck.length < 4 ||
      v.deck.length > 8 ||
      new Set(v.deck).size !== v.deck.length ||
      !v.deck.every((i) => Number.isInteger(i) && i >= 0 && i < v.roster.length)
    )
      throw Error("Backup non valido");
    roster = v.roster;
    deck = v.deck;
    localStorage.zisa = JSON.stringify(roster);
    localStorage.zisaDeck = JSON.stringify(deck);
    pick.value = "0";
    reset();
    ui();
    document.querySelector("#notice").textContent = "Carte ripristinate";
  } catch (err) {
    document.querySelector("#notice").textContent = err.message;
  } finally {
    e.target.value = "";
  }
};
let effects = [];
let speechOn = false;
document.querySelector("#voice").onchange = (e) =>
  (speechOn = e.target.checked);
let units,
  towers,
  energy,
  enemyEnergy,
  remaining,
  bot,
  selected = 0,
  ended;
const names = ["Nome", "Icona", "Vita", "Danno", "Velocità", "Raggio", "Costo"];
const cardArt = new Map(),
  cardColors = new Map();
function makeCardArt(p, key, local = true) {
  const visual = document.createElement("span");
  visual.className = "card-art";
  visual.setAttribute("aria-hidden", "true");
  const src = (local && media[key]?.portrait) || cardArt.get(p[0]);
  if (src) {
    const image = new Image();
    image.src = src;
    image.alt = "";
    visual.append(image);
  } else visual.textContent = p[1];
  return visual;
}
const hud = {
  status: document.querySelector("#status"),
  boost: document.querySelector("#boost"),
  energy: document.querySelector("#energyValue"),
  meter: document.querySelector("#energybar"),
  player: document.querySelector("#playerScore"),
  rival: document.querySelector("#rivalScore"),
  result: document.querySelector("#battleResult"),
  title: document.querySelector("#resultTitle"),
  score: document.querySelector("#resultScore"),
  rematch: document.querySelector("#rematch"),
  deploy: document.querySelector("#deployMessage"),
  options: document.querySelector("#battleOptions"),
  hand: document.querySelector("#cards"),
};
const levelChip = document.querySelector("#playerLevel");
const soundToggle = document.querySelector("#gameSound");
try {
  soundToggle.checked = localStorage.zisaGameSound === "1";
} catch {}
let audio;
soundToggle.onchange = () => {
  try {
    localStorage.zisaGameSound = soundToggle.checked ? "1" : "0";
  } catch {}
  if (soundToggle.checked) playSound("card");
};
function playSound(kind) {
  if (!soundToggle.checked) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const pitches =
      kind === "deploy"
        ? [196, 294, 392]
        : kind === "win"
          ? [262, 330, 392, 523]
          : kind === "loss"
            ? [294, 224, 174]
            : [376, 483];
    const start = audio.currentTime;
    for (const [i, pitch] of pitches.entries()) {
      const tone = audio.createOscillator(),
        gain = audio.createGain(),
        at = start + i * 0.075;
      tone.type = kind === "card" ? "sine" : "triangle";
      tone.frequency.value = pitch;
      gain.gain.setValueAtTime(0.001, at);
      gain.gain.exponentialRampToValueAtTime(0.042, at + 0.013);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.15);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start(at);
      tone.stop(at + 0.16);
    }
  } catch {}
}
function setText(node, value) {
  if (node.textContent !== String(value)) node.textContent = value;
}
function notifyDeploy(text) {
  hud.deploy.textContent = text;
  hud.deploy.hidden = false;
  clearTimeout(notifyDeploy.timer);
  notifyDeploy.timer = setTimeout(() => {
    hud.deploy.hidden = true;
  }, 1300);
}
function costBadge(cost) {
  const badge = document.createElement("span");
  badge.className = "cost";
  badge.textContent = cost;
  badge.setAttribute("aria-hidden", "true");
  return badge;
}
function cardName(p) {
  const label = document.createElement("span");
  label.className = "card-name";
  label.textContent = p[0];
  return label;
}
function cardsUI() {
  const el = hud.hand;
  el.replaceChildren();
  for (const i of hand) {
    const p = roster[i],
      b = document.createElement("button");
    b.dataset.card = i;
    b.setAttribute("aria-label", p[0] + " · " + p[6] + " energia");
    b.setAttribute("aria-pressed", String(i === selected));
    if (i === selected) b.classList.add("sel");
    if (cardColors.has(p[0]))
      b.style.setProperty("--card-color", cardColors.get(p[0]));
    b.append(makeCardArt(p, i, !online), cardName(p), costBadge(p[6]));
    b.onclick = () => {
      selected = i;
      playSound("card");
      cardsUI();
      el.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    };
    el.append(b);
  }
  const next = document.querySelector("#nextcard"),
    p = roster[queue[0]],
    text = document.createElement("span");
  text.textContent = "DOPO";
  next.replaceChildren(text);
  next.setAttribute(
    "aria-label",
    p ? "Prossima carta · " + p[0] : "Nessuna carta in coda",
  );
  next.title = p ? p[0] : "Nessuna carta in coda";
  if (p) next.append(makeCardArt(p, queue[0], !online));
}
const dropZone = document.querySelector("#deploymentZone");
let drag;
hud.hand.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || drag || paused || ended || !ed.hidden) return;
  const card = e.target.closest("[data-card]");
  if (card)
    drag = {
      pointer: e.pointerId,
      card: Number(card.dataset.card),
      x: e.clientX,
      y: e.clientY,
    };
});
document.addEventListener("pointermove", (e) => {
  if (!drag || drag.pointer !== e.pointerId) return;
  if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9)
    return;
  if (!drag.ghost) {
    const p = roster[drag.card],
      ghost = document.createElement("div");
    ghost.className = "drag-card";
    ghost.setAttribute("aria-hidden", "true");
    ghost.append(makeCardArt(p, drag.card, !online));
    document.body.append(ghost);
    drag.ghost = ghost;
    dropZone.hidden = false;
  }
  drag.ghost.style.transform =
    "translate3d(" +
    e.clientX +
    "px," +
    e.clientY +
    "px,0) translate(-50%,-55%)";
  const point = boardPoint(e.clientX, e.clientY);
  dropZone.classList.toggle(
    "ready",
    !!point && inDeployment(point.x, point.y) && energy >= roster[drag.card][6],
  );
});
function finishDrag(e, cancelled) {
  if (!drag || drag.pointer !== e.pointerId) return;
  const { card, ghost } = drag;
  drag = undefined;
  if (!ghost) return;
  ghost.remove();
  dropZone.hidden = true;
  if (cancelled) return;
  selected = card;
  cardsUI();
  const point = boardPoint(e.clientX, e.clientY);
  if (point) play(point.x, point.y);
}
document.addEventListener("pointerup", (e) => finishDrag(e, false));
document.addEventListener("pointercancel", (e) => finishDrag(e, true));
function boardPoint(x, y) {
  if (window.zisaPoint) return window.zisaPoint(x, y);
  const r = c.getBoundingClientRect();
  if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  return {
    x: ((x - r.left) * WIDTH) / r.width,
    y: ((y - r.top) * DEPTH) / r.height,
  };
}
function ui() {
  cardsUI();
  let old = pick.value;
  pick.replaceChildren(...roster.map((p, i) => new Option(p[0], i)));
  pick.value = roster[Number(old)] ? old || "0" : "0";
  load();
}
function inDeployment(x, y) {
  return x >= 0 && x <= WIDTH && y > CENTER + BANK && y < DEPTH - END;
}
function play(x, y) {
  const p = roster[selected];
  if (!p || !hand.includes(selected) || paused || ended || !ed.hidden)
    return false;
  if (!inDeployment(x, y)) {
    notifyDeploy("Schiera una carta nella tua metà");
    return false;
  }
  if (energy < p[6]) {
    notifyDeploy("Energia insufficiente");
    return false;
  }
  playSound("deploy");
  if (online && !host) {
    net.emit("deploy", { card: selected, x: WIDTH - x, y: DEPTH - y });
    return true;
  }
  energy -= p[6];
  spawn(p, 1, x, y);
  effects.push({
    id: ++nextUnit,
    x,
    y,
    fromX: x,
    fromY: y,
    kind: "deployment",
    life: 0.5,
  });
  if (queue.length) {
    const k = hand.indexOf(selected);
    queue.push(selected);
    hand[k] = queue.shift();
    selected = hand[k];
  }
  cardsUI();
  return true;
}
function load() {
  showMedia();
  let p = roster[+pick.value || 0];
  fields.replaceChildren();
  names.forEach((n, i) => {
    let l = document.createElement("label"),
      a = document.createElement("input");
    a.id = "f" + i;
    a.value = p[i];
    if (i > 1) {
      a.type = "number";
      a.min = 1;
    }
    l.append(n + " ", a);
    fields.append(l);
  });
  power.value = p[7];
  document.querySelector("#strength").value = p[8] || 10;
  document.querySelector("#phrase").value = p[9] || "";
  document.querySelector("#inDeck").checked = deck.includes(+pick.value);
}
function save() {
  let p = names.map((_, i) => {
    let v = document.querySelector("#f" + i).value;
    return i > 1
      ? Math.max(1, Math.min(i === 6 ? 10 : 1000, Number(v) || 1))
      : v.slice(0, 30);
  });
  p.push(
    power.value,
    Math.max(
      1,
      Math.min(100, +document.querySelector("#strength").value || 10),
    ),
    document.querySelector("#phrase").value,
  );
  let i = +pick.value;
  if (document.querySelector("#inDeck").checked && !deck.includes(i)) {
    if (deck.length >= 8) {
      alert("Mazzo pieno: rimuovi prima una carta");
      return;
    }
    deck.push(i);
  } else if (!document.querySelector("#inDeck").checked && deck.includes(i)) {
    if (deck.length <= 4) {
      alert("Servono almeno 4 carte");
      return;
    }
    deck = deck.filter((v) => v !== i);
  }
  localStorage.zisaDeck = JSON.stringify(deck);
  roster[+pick.value] = p;
  localStorage.zisa = JSON.stringify(roster);
  ui();
}
function add() {
  roster.push(["Nuovo", "👤", 100, 15, 30, 40, 3, "none"]);
  ui();
  pick.value = roster.length - 1;
  load();
}
function reset() {
  if (online) return;
  matchId++;
  hud.deploy.hidden = true;
  recorded = false;
  paused = false;
  document.querySelector("#pauseBtn").textContent = "Pausa";
  hand = deck.slice(0, 4);
  queue = deck.slice(4);
  selected = hand[0];
  effects = [];
  cardsUI();
  units = [];
  towers = [];
  for (let s of [0, 1])
    for (let x of [140, 300, 460]) {
      let king = x === 300;
      towers.push({
        id: "tower-" + matchId + "-" + s + "-" + x,
        s,
        x,
        y: s ? DEPTH - (king ? 86 : 233) : king ? 86 : 233,
        hp: king ? 850 : 500,
        max: king ? 850 : 500,
        king,
        cd: 0,
      });
    }
  energy = 5;
  enemyEnergy = 5;
  remaining = 180;
  bot = 1;
  ended = "";
}
function spawn(p, s, x, y) {
  if (s && (p[9] || (!online && media[roster.indexOf(p)]?.audio))) {
    if (
      !(!online && playVoice(roster.indexOf(p))) &&
      speechOn &&
      p[9] &&
      window.speechSynthesis
    ) {
      let a = new SpeechSynthesisUtterance(p[9]);
      a.lang = "it-IT";
      speechSynthesis.speak(a);
    }
  }
  units.push({
    id: "unit-" + ++nextUnit,
    p: [...p],
    s,
    x,
    y,
    hp: p[2],
    max: p[2],
    cd: 0,
    slow: 0,
  });
}
c.onclick = (e) => {
  const point = boardPoint(e.clientX, e.clientY);
  if (point) play(point.x, point.y);
};
function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
function movementTarget(u, t) {
  const bank = Math.sign(u.y - CENTER);
  if (bank === Math.sign(t.y - CENTER) && Math.abs(u.y - CENTER) > BANK + 4) {
    u.bridge = undefined;
    return t;
  }
  u.bridge ??= u.x + t.x < WIDTH ? 140 : 460;
  const entry = CENTER + bank * (BANK + 5);
  const exit = CENTER + Math.sign(t.y - CENTER) * (BANK + 5);
  if (Math.abs(u.y - CENTER) > BANK + 4 && Math.abs(u.x - u.bridge) > 2)
    return { x: u.bridge, y: entry };
  return { x: u.bridge, y: exit };
}
function tick(dt) {
  if (!online && page !== "battle") return;
  if (online && !host) return;
  if (ended || !ed.hidden || paused) return;
  remaining -= dt;
  effects.forEach((e) => (e.life -= dt));
  effects = effects.filter((e) => e.life > 0);
  energy = Math.min(10, energy + dt * (remaining < 60 ? 1.3 : 0.65));
  enemyEnergy = Math.min(10, enemyEnergy + dt * (remaining < 60 ? 1.3 : 0.65));
  for (const u of units) if (u.hp <= 0) u.defeat = (u.defeat || 0) + dt;
  bot -= dt;
  if (!online && bot <= 0) {
    let a = roster.filter((p) => p[6] <= enemyEnergy);
    if (a.length) {
      let p = a[Math.floor(Math.random() * a.length)];
      enemyEnergy -= p[6];
      spawn(p, 0, Math.random() < 0.5 ? 140 : 460, 290);
    }
    bot =
      (2 + Math.random() * 2) *
      Number(document.querySelector("#difficulty").value);
  }
  for (let u of units) {
    if (u.hp <= 0) continue;
    u.cd -= dt;
    u.slow -= dt;
    u.special = Math.max(0, (u.special || 0) - dt);
    u.giant = Math.max(0, (u.giant || 0) - dt);
    u.turbo = Math.max(0, (u.turbo || 0) - dt);
    let targets = [...units, ...towers]
      .filter((t) => t.s !== u.s && t.hp > 0)
      .sort((a, b) => dist(u, a) - dist(u, b));
    let t = targets[0];
    if (!t) continue;
    let d = dist(u, t);
    u.angle = Math.atan2(t.x - u.x, t.y - u.y);
    u.walk = d >= u.p[5] + 15;
    u.attack = Math.max(0, (u.attack || 0) - dt);
    if (d < u.p[5] + 15) {
      if (u.cd <= 0) {
        let damage = u.p[3];
        const allies = units
          .filter((a) => a.s === u.s && a.hp > 0 && dist(a, u) < 120)
          .map((a) => a.p[0]);
        if (
          (u.p[0] === "Carlaccio" && allies.includes("Riggio")) ||
          (u.p[0] === "Riggio" && allies.includes("Carlaccio")) ||
          (u.p[0] === "Piero" && allies.includes("Campione"))
        )
          damage *= 1.25;
        if (
          u.p[0] === "Guercio" &&
          allies.includes("Passiglia") &&
          allies.includes("Gambe")
        )
          damage *= 1.5;
        if (
          (u.p[0] === "Ferotti" && t.p?.[0] === "Crivello") ||
          (u.p[0] === "Crivello" && t.p?.[0] === "Ferotti")
        )
          damage *= 1.25;
        if (u.p[0] === "Ferotti" && t.p?.[0] === "Passiglia") damage *= 0.5;
        t.hp -= damage;
        u.cd =
          u.p[7] === "rage"
            ? Math.max(0.25, 0.75 - (u.p[8] || 10) / 200)
            : 0.75;
        if (u.p[7] === "drain") u.hp = Math.min(u.max, u.hp + (u.p[8] || 10));
        if (u.p[7] === "stun")
          t.cd = Math.max(t.cd || 0, Math.min(2, (u.p[8] || 10) / 20));
        u.attack = 0.42;
        u.special = 0.65;
        if (u.p[0] === "Geraci") {
          u.giant = 4;
          u.hp = Math.min(u.max, u.hp + 12);
        }
        if (u.p[0] === "Iona")
          targets
            .filter((a) => a !== t && dist(a, u) < 85)
            .forEach((a) => (a.hp -= 12));
        if (u.p[0] === "Piero")
          targets
            .filter((a) => dist(a, t) < 80)
            .forEach((a) => (a.cd = Math.max(a.cd || 0, 1.2)));
        if (u.p[0] === "Marco Iacchi") u.turbo = 2;
        if (u.p[0] === "Riggio" && allies.includes("Carlaccio"))
          units
            .filter((a) => a.s === u.s && dist(a, u) < 120)
            .forEach((a) => (a.cd = Math.min(a.cd, 0.15)));
        effects.push({
          id: ++nextUnit,
          x: t.x,
          y: t.y,
          fromX: u.x,
          fromY: u.y,
          kind: u.p[0] === "Ferotti" ? "slow" : u.p[7],
          life: 0.5,
        });
        if (u.p[7] === "slow") t.slow = (u.p[8] || 10) / 5;
        if (u.p[7] === "area")
          targets
            .filter((a) => a !== t && dist(a, t) < 65)
            .forEach((a) => (a.hp -= (u.p[3] * (u.p[8] || 10)) / 20));
        if (u.p[7] === "heal")
          units
            .filter((a) => a.s === u.s && dist(a, u) < 80)
            .forEach((a) => (a.hp = Math.min(a.max, a.hp + (u.p[8] || 10))));
      }
    } else {
      const aim = movementTarget(u, t),
        gap = dist(u, aim);
      if (gap > 0) {
        const step = Math.min(
          gap,
          u.p[4] * dt * (u.slow > 0 ? 0.45 : 1) * (u.turbo > 0 ? 1.8 : 1),
        );
        u.angle = Math.atan2(aim.x - u.x, aim.y - u.y);
        u.x += ((aim.x - u.x) / gap) * step;
        u.y += ((aim.y - u.y) / gap) * step;
      }
    }
  }
  for (let t of towers) {
    if (t.hp <= 0) continue;
    t.cd -= dt;
    let a = units
      .filter((u) => u.s !== t.s && u.hp > 0 && dist(t, u) < 115)
      .sort((a, b) => dist(t, a) - dist(t, b))[0];
    if (a && t.cd <= 0) {
      a.hp -= 19;
      t.cd = 0.85;
      effects.push({
        id: ++nextUnit,
        x: a.x,
        y: a.y,
        fromX: t.x,
        fromY: t.y,
        kind: "tower",
        life: 0.5,
      });
    }
  }
  units = units.filter((u) => u.hp > 0 || (u.defeat || 0) < 0.8);
  let k = towers.filter((t) => t.king);
  if (k.some((t) => t.hp <= 0))
    ended = k[0].hp <= 0 ? "VITTORIA!" : "SCONFITTA";
  else if (remaining <= 0) {
    let a = towers
        .filter((t) => t.s === 1)
        .reduce((s, t) => s + Math.max(0, t.hp), 0),
      b = towers
        .filter((t) => t.s === 0)
        .reduce((s, t) => s + Math.max(0, t.hp), 0);
    ended = a > b ? "VITTORIA!" : a < b ? "SCONFITTA" : "PAREGGIO";
  }
}
function rect(x, y, w, h, col) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}
function text(t, x, y, size = 20) {
  g.font = size + "px system-ui";
  g.textAlign = "center";
  g.fillStyle = "white";
  g.fillText(t, x, y);
}
function draw() {
  const current = energy.toFixed(1),
    elapsed = Math.floor(Math.max(0, remaining));
  hud.meter.firstElementChild.style.width = energy * 10 + "%";
  if (hud.meter.getAttribute("aria-valuenow") !== current)
    hud.meter.setAttribute("aria-valuenow", current);
  setText(hud.energy, current);
  setText(
    hud.status,
    Math.floor(elapsed / 60) + ":" + String(elapsed % 60).padStart(2, "0"),
  );
  hud.boost.hidden = remaining >= 60;
  const playerScore = towers.filter((t) => !t.s && t.hp <= 0).length;
  const rivalScore = towers.filter((t) => t.s && t.hp <= 0).length;
  setText(hud.player, playerScore);
  setText(hud.rival, rivalScore);
  hud.result.hidden = !ended;
  if (ended) {
    setText(hud.title, ended);
    setText(hud.score, "Torri distrutte · " + playerScore + " – " + rivalScore);
    hud.result.dataset.result = ended;
    hud.rematch.hidden = online;
  }
  for (const button of hud.hand.children)
    button.classList.toggle(
      "unaffordable",
      energy < roster[button.dataset.card][6],
    );
  if (window.draw3D) {
    window.draw3D();
    return;
  }
  rect(0, 0, WIDTH, DEPTH, "#62874d");
  for (let y = 0; y < DEPTH; y += 80) rect(0, y, WIDTH, 40, "#709755");
  for (let x of [105, 425]) rect(x, 0, 70, DEPTH, "#d4c195");
  rect(0, CENTER - BANK, WIDTH, BANK * 2, "#369daa");
  for (let x of [105, 425])
    rect(x, CENTER - BANK - 6, 70, BANK * 2 + 12, "#d4b68a");
  for (const t of towers) {
    rect(t.x - 27, t.y - 27, 54, 54, t.s ? "#317fc4" : "#b64c49");
    text(t.hp <= 0 ? "🪨" : t.king ? "🏰" : "🗼", t.x, t.y + 12, 38);
    rect(t.x - 26, t.y - 37, 52, 5, "#202020");
    rect(t.x - 26, t.y - 37, 52 * Math.max(0, t.hp / t.max), 5, "#a8ef83");
  }
  for (const u of units) {
    if (u.hp <= 0) continue;
    g.beginPath();
    g.arc(u.x, u.y, 15, 0, Math.PI * 2);
    g.fillStyle = u.s ? "#347fc4" : "#b64c49";
    g.fill();
    text(u.p[1], u.x, u.y + 8, 23);
    rect(u.x - 16, u.y - 22, 32, 4, "#222");
    rect(u.x - 16, u.y - 22, (32 * u.hp) / u.max, 4, "#a8ef83");
  }
}
let page = "battle",
  recorded = false,
  stats = { wins: 0, losses: 0, draws: 0, xp: 0, history: [] };
try {
  stats = { ...stats, ...JSON.parse(localStorage.zisaStats) };
} catch {}
function recordResult() {
  if (!ended || recorded) return;
  recorded = true;
  if (ended !== "PAREGGIO") playSound(ended === "VITTORIA!" ? "win" : "loss");
  let win = ended === "VITTORIA!",
    draw = ended === "PAREGGIO";
  stats[win ? "wins" : draw ? "draws" : "losses"]++;
  stats.xp += win ? 100 : draw ? 50 : 25;
  setText(levelChip, "Livello " + (1 + Math.floor(stats.xp / 300)));
  stats.history.unshift({
    result: ended,
    mode: online ? "Online" : "Bot",
    date: new Date().toISOString(),
  });
  stats.history = stats.history.slice(0, 30);
  try {
    localStorage.zisaStats = JSON.stringify(stats);
  } catch {}
  if (page === "stats") renderStats();
}
function renderStats() {
  let m = document.querySelector("#metrics");
  m.replaceChildren();
  for (let [label, val] of [
    ["Livello", 1 + Math.floor(stats.xp / 300)],
    ["XP", stats.xp],
    ["Vittorie", stats.wins],
    ["Sconfitte", stats.losses],
    ["Pareggi", stats.draws],
    [
      "Win rate",
      Math.round(
        (100 * stats.wins) /
          Math.max(1, stats.wins + stats.losses + stats.draws),
      ) + "%",
    ],
  ]) {
    let d = document.createElement("div"),
      b = document.createElement("strong");
    b.textContent = val;
    d.append(b, label);
    m.append(d);
  }
  let h = document.querySelector("#history");
  h.replaceChildren();
  for (let r of stats.history) {
    let p = document.createElement("p");
    p.textContent =
      r.result +
      " · " +
      r.mode +
      " · " +
      new Date(r.date).toLocaleString("it-IT");
    h.append(p);
  }
}
function renderCollection() {
  let grid = document.querySelector("#collectionGrid");
  grid.replaceChildren();
  document.querySelector("#deckCount").textContent =
    "Mazzo · " +
    deck.length +
    "/8 · Energia media " +
    (deck.reduce((sum, id) => sum + roster[id][6], 0) / deck.length).toFixed(1);
  const strip = document.querySelector("#deckStrip");
  strip.replaceChildren();
  for (const id of deck) {
    const button = document.createElement("button");
    button.className = "deck-card";
    button.setAttribute("aria-label", roster[id][0]);
    if (cardColors.has(roster[id][0]))
      button.style.setProperty("--card-color", cardColors.get(roster[id][0]));
    button.append(
      makeCardArt(roster[id], id),
      cardName(roster[id]),
      costBadge(roster[id][6]),
    );
    button.onclick = () =>
      grid.children[id]?.scrollIntoView({ block: "nearest" });
    strip.append(button);
  }
  roster.forEach((p, i) => {
    let d = document.createElement("div");
    d.className = "character";
    d.classList.toggle("in-deck", deck.includes(i));
    if (cardColors.has(p[0]))
      d.style.setProperty("--card-color", cardColors.get(p[0]));
    d.append(makeCardArt(p, i));
    let title = document.createElement("strong");
    title.textContent = p[0];
    let r = document.createElement("p");
    r.className = "rarity";
    r.textContent = p[6] >= 5 ? "Epica" : p[6] >= 3 ? "Rara" : "Comune";
    r.style.color = p[6] >= 5 ? "#d8a5ff" : p[6] >= 3 ? "#7fcaff" : "#b8c5ce";
    let info = document.createElement("small");
    info.textContent = "Vita " + p[2] + " · Danno " + p[3];
    let b = document.createElement("button");
    b.textContent = deck.includes(i) ? "Rimuovi" : "Aggiungi";
    b.disabled =
      online || (deck.includes(i) ? deck.length <= 4 : deck.length >= 8);
    b.onclick = () => {
      deck = deck.includes(i) ? deck.filter((n) => n !== i) : [...deck, i];
      localStorage.zisaDeck = JSON.stringify(deck);
      reset();
      renderCollection();
    };
    let edit = document.createElement("button");
    edit.textContent = "Modifica";
    edit.className = "edit";
    edit.disabled = online;
    edit.onclick = () => {
      showPage("battle");
      ed.hidden = false;
      pick.value = i;
      load();
      ed.scrollIntoView({ block: "start" });
    };
    d.append(costBadge(p[6]), title, r, info, b, edit);
    grid.append(d);
  });
}
function showPage(p) {
  if (online && p !== "battle") return;
  page = p;
  document.body.dataset.page = p;
  setText(levelChip, "Livello " + (1 + Math.floor(stats.xp / 300)));
  for (let k of ["home", "battle", "collection", "stats"])
    document.querySelector("#" + k + "Page").hidden = k !== p;
  document.querySelectorAll("#menu button").forEach((b) => {
    const active = b.dataset.page === p;
    b.classList.toggle("active", active);
    if (active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  if (p === "collection") renderCollection();
  if (p === "stats") renderStats();
}
document
  .querySelectorAll("#menu button")
  .forEach((b) => (b.onclick = () => showPage(b.dataset.page)));
document.querySelector("#quickBattle").onclick = () => showPage("battle");
document.querySelector("#quickOnline").onclick = () => {
  showPage("battle");
  hud.options.open = true;
  document.querySelector("#createRoom").scrollIntoView({ block: "nearest" });
};
if (matchMedia("(max-width: 690px)").matches) hud.options.open = false;
hud.rematch.onclick = () => reset();
document.querySelector("#resultExit").onclick = () => {
  if (online) document.querySelector("#leaveRoom").click();
  showPage("home");
};
reset();
ui();
showPage("home");
let last = performance.now();
function loop(now) {
  tick(Math.min(0.05, (now - last) / 1000));
  last = now;
  if (page === "battle") draw();
  recordResult();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
function setOnlineControls(inMatch, canLeave) {
  document
    .querySelectorAll(
      ".battle-controls button,#difficulty,#createRoom,#joinRoom,#roomCode,#menu button:not([data-page='battle'])",
    )
    .forEach((control) => {
      control.disabled = inMatch;
    });
  document.querySelector("#leaveRoom").disabled = !canLeave;
}
function initOnline() {
  if (online) return;
  if (!window.connectZisa) {
    document.querySelector("#onlineStatus").textContent =
      "Avvia il server Node per giocare online";
    return;
  }
  if (net) return;
  net = window.connectZisa();
  const status = document.querySelector("#onlineStatus"),
    modePill = document.querySelector("#modePill");
  net.on("room", (code) => {
    status.textContent = "Invita un amico: " + code;
    hud.options.open = true;
    setOnlineControls(false, true);
  });
  net.on("notice", (v) => (status.textContent = v));
  net.on("start", (v) => {
    online = false;
    showPage("battle");
    roster = defaults.map((p) => [...p]);
    deck = roster.slice(0, 8).map((_, i) => i);
    reset();
    ui();
    online = true;
    host = v.host;
    remoteHand = deck.slice(0, 4);
    remoteQueue = deck.slice(4);
    status.textContent = "Stanza " + v.code;
    modePill.textContent = "ONLINE";
    hud.options.open = !matchMedia("(max-width: 690px)").matches;
    ed.hidden = true;
    setOnlineControls(true, true);
  });
  net.on("deploy", (v) => {
    if (
      !online ||
      !host ||
      ended ||
      !remoteHand.includes(v.card) ||
      v.x < 0 ||
      v.x > WIDTH ||
      v.y <= END ||
      v.y >= CENTER - BANK
    )
      return;
    let p = roster[v.card];
    if (enemyEnergy < p[6]) return;
    enemyEnergy -= p[6];
    spawn(p, 0, v.x, v.y);
    effects.push({
      id: ++nextUnit,
      x: v.x,
      y: v.y,
      fromX: v.x,
      fromY: v.y,
      kind: "deployment",
      life: 0.5,
    });
    let k = remoteHand.indexOf(v.card);
    remoteQueue.push(v.card);
    remoteHand[k] = remoteQueue.shift();
  });
  net.on("state", (v) => {
    if (!online || host) return;
    const flip = (o) => ({
      ...o,
      id: "remote-" + matchId + "-" + o.id,
      s: 1 - o.s,
      x: WIDTH - o.x,
      y: DEPTH - o.y,
      angle: (o.angle || 0) + Math.PI,
    });
    units = v.units.map(flip);
    towers = v.towers.map(flip);
    effects = (v.effects || []).map((e) => ({
      ...e,
      id: "remote-" + matchId + "-" + e.id,
      x: WIDTH - e.x,
      y: DEPTH - e.y,
      fromX: WIDTH - e.fromX,
      fromY: DEPTH - e.fromY,
    }));
    energy = v.enemyEnergy;
    remaining = v.remaining;
    ended =
      v.ended === "VITTORIA!"
        ? "SCONFITTA"
        : v.ended === "SCONFITTA"
          ? "VITTORIA!"
          : v.ended;
    let changed = JSON.stringify(hand) !== JSON.stringify(v.hand);
    hand = v.hand;
    queue = v.queue;
    if (!hand.includes(selected)) selected = hand[0];
    if (changed) cardsUI();
  });
  function stop() {
    online = false;
    host = false;
    status.textContent = "Modalità bot";
    modePill.textContent = "BOT";
    setOnlineControls(false, false);
    roster = savedRoster();
    deck = savedDeck(roster);
    reset();
    ui();
  }
  net.on("peer-left", () => {
    stop();
    status.textContent = "L’altro giocatore ha lasciato la stanza";
  });
  net.on("disconnect", stop);
  document.querySelector("#leaveRoom").onclick = () => {
    net.emit("leave");
    stop();
  };
  setInterval(() => {
    if (online && host)
      net.emit("state", {
        units,
        towers,
        effects,
        enemyEnergy,
        remaining,
        ended,
        hand: remoteHand,
        queue: remoteQueue,
      });
  }, 80);
}
document.querySelector("#createRoom").onclick = () => {
  if (!online) {
    initOnline();
    net?.emit("create");
  }
};
document.querySelector("#joinRoom").onclick = () => {
  if (!online) {
    initOnline();
    net?.emit("join", document.querySelector("#roomCode").value);
  }
};
