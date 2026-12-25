import "@fontsource-variable/manrope";
import "@fontsource-variable/unbounded";
import "./style.css";
import { colors, graphic } from "./art.js";
import { copy, descriptions, rules } from "./lang.js";
import {
  modes,
  generate,
  check,
  shuffle,
  label,
  nextRound,
  remember,
} from "./engine.js";
import { firstCoach } from "./rankings.js";
import { index } from "./search.js";
const $ = (x) => document.querySelector(x),
  root = $("#app"),
  dialog = $("dialog");
const version = "bk3";
const storageKey = "bk1";
const defaults = () => ({
  en: 0,
  d: 0,
  edition: version,
  n: 1,
  active: {},
  history: [],
  stats: {},
  recent: {},
});
let s = JSON.parse(localStorage.getItem(storageKey) || "null") || defaults(),
  r,
  db,
  board,
  toastTimer,
  drag;
// Retain language and lifetime stats but invalidate fixtures from the old database.
if (s.edition !== version) {
  s = {
    ...defaults(),
    en: s.en,
    motion: s.motion,
    stats: s.stats,
    history: s.history,
  };
}
const save = () => localStorage.setItem(storageKey, JSON.stringify(s));
const t = (k) => copy[k][s.en];
const diff = (d) => t(["easy", "hard", "expert"][d]);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const btn = (act, text, v = "", cls = "", disabled = false) =>
  `<button data-act="${act}" data-v="${esc(v)}" class="${cls}" ${disabled ? "disabled" : ""}>${text}</button>`;
const icon = (act, path) =>
  btn(
    act,
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg><span class="sr">${t(act)}</span>`,
    "",
    "icon",
  );
const base = location.href.split("#")[0];
const hash = (a) => [version, a.m, a.seed, a.d, a.n].join("-");
const stats = (i) =>
  s.stats[i] || {
    games: 0,
    wins: 0,
    loss: 0,
    run: 0,
    best: 0,
    hints: 0,
    errors: 0,
    correct: 0,
  };
function toast(key) {
  $("#toast").textContent = t(key);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2200);
}
function header() {
  return `<header><nav><button data-act="home" class="brand"><img src="./ball.svg" alt="">Ball<span>Knowledge</span></button><div class="langs">${["RU", "EN"].map((x, i) => btn("lang", x, i, i === s.en ? "active" : "")).join("")}</div>${icon("stats", '<path d="M5 20V10M12 20V4M19 20v-7"/>')}${icon("settings", '<path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>')}${icon("share", '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4M9 13l6 4"/>')}</nav></header>`;
}
function home() {
  const a = stats("all");
  return `<main><section class="intro"><div><div class="tag"><i></i>${t("tag")}</div><h1>${t("title")}<em>.</em></h1></div><button class="numbers" data-act="stats">${["games", "wins", "run"].map((k) => `<div><b>${a[k]}</b>${t(k)}</div>`).join("")}</button></section><section class="levels" aria-label="${t("difficulty")}">${[0, 1, 2].map((i) => btn("difficulty", diff(i), i, s.d === i ? "active" : "")).join("")}</section><section class="cards">${modes.map((x, i) => btn("game", `<div style="--c:${colors[i]}"><small>${String(i + 1).padStart(2, "0")}</small><h2>${x}</h2><p>${descriptions[i][s.en]}</p><b><svg width="21" height="21" viewBox="0 0 24 24"><path d="M5 19L19 5M5 5H19V19" fill="none" stroke="currentColor" stroke-width="2"/></svg></b>${graphic(i)}</div>`, i, "card")).join("")}</section></main>`;
}
function game() {
  const { m, done, errors, max, hints, found, answers } = r;
  const tries = [2, 4, 8, 9].includes(m);
  return `<main class="game"><div class="bar game-nav">${btn("home", "← " + t("back"))}${btn("next", '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 2v6h-6"/></svg>' + t("next"), "", "fresh")}${btn("rules", "ⓘ " + t("rules"))}</div><h1>${modes[m]}</h1>${m === 0 ? "" : `<p>${descriptions[m][s.en]}</p><div class="bar meter"><span>${diff(r.d)}</span><span>${found.length} / ${answers.length}</span><span>${tries && !done ? t("left") + " " + (max - errors) : t("errors") + " " + errors + (max && !done ? " · " + t("allow") + " " + (max - 1) : "")}</span></div>`}
${done ? `<section class="result"><h2>${t(done === 1 ? "won" : "lost")}</h2><p>${m === 0 ? "" : t("hints") + " · " + hints + "　"}${t("run")} · ${stats("all").run}</p>${btn("result", t("shareResult"))}</section>` : ""}
<section class="board">${board(r, db, t, s.en, btn, esc)}</section><div class="actions">${done ? btn("next", t("next"), "", "primary") : btn("give", t("give"))}${btn("challenge", t("challenge"))}</div></main>`;
}
function render() {
  document.documentElement.lang = s.en ? "en" : "ru";
  document.body.classList.toggle("still", !!s.motion);
  root.innerHTML =
    header() +
    (r ? game() : home()) +
    "<footer>BallKnowledge · " +
    btn("foot", t("foot")) +
    "</footer>";
  const v = $("video");
  if (v) {
    v.onloadeddata = () => {
      if ($("#ready")) $("#ready").hidden = false;
    };
    v.onerror = () => {
      if ($("#broken")) {
        $("#broken").hidden = false;
        $("#ready").hidden = true;
      }
    };
  }
  save();
}
function modal(k) {
  let html = "";
  if (k === "settings")
    html =
      "<h3>" +
      t("difficulty") +
      "</h3>" +
      [0, 1, 2]
        .map((i) => btn("difficulty", diff(i), i, s.d === i ? "active" : ""))
        .join("") +
      "<p>" +
      t("soon") +
      "</p>" +
      btn("motion", t("motion"), " ", s.motion ? "active" : "") +
      btn("reset", t("reset"));
  if (k === "rules") html = rules[r.m][s.en];
  if (k === "foot")
    html = `<p>${t("credit")} · <a href="https://github.com/jfjelstul/worldcup">The Fjelstul World Cup Database</a> © 2023 Joshua C. Fjelstul, Ph.D. · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · <a href="https://github.com/openfootball/clubs">OpenFootball CC0</a></p><a href="./manrope.txt">Manrope</a> · <a href="./unbounded.txt">Unbounded</a> · OFL · <a href="./flags/LICENSE.txt">flag-icons MIT</a><p><a href="./credits.html">${t("media")}</a></p><p><a href="https://github.com/dcaribou/transfermarkt-datasets">Transfermarkt datasets</a> · <a href="https://github.com/statsbomb/open-data"><img width="112" height="28" src="./statsbomb.jpg" alt="StatsBomb Open Data" loading="lazy"></a> · <a href="https://github.com/yagomodril2004-art/ballknowledge/blob/main/SOURCES.md">${t("foot")}</a></p>`;
  if (k === "stats") {
    const a = stats("all");
    html =
      Object.entries({
        ...a,
        rate: Math.round((100 * a.wins) / (a.games || 1)),
      })
        .map(([x, y]) => '<div class="line">' + t(x) + "<b>" + y + "</b></div>")
        .join("") +
      "<h3>" +
      t("wins") +
      " / " +
      t("games") +
      "</h3>" +
      modes
        .map(
          (x, i) =>
            '<div class="line">' +
            x +
            "<b>" +
            stats(i).wins +
            " / " +
            stats(i).games +
            "</b></div>",
        )
        .join("") +
      "<h3>" +
      t("recent") +
      "</h3>" +
      s.history
        .map(
          (x) =>
            "<p>" +
            modes[x.m] +
            " · " +
            t(x.done === 1 ? "won" : "lost") +
            " · " +
            x.date +
            "</p>",
        )
        .join("");
  }
  dialog.innerHTML =
    '<div class="bar"><h2>' +
    t(k) +
    "</h2>" +
    btn("close", "×") +
    "</div>" +
    html;
  if (!dialog.open) dialog.showModal();
}
let loading;
async function load() {
  if (!loading)
    loading = Promise.all([
      fetch("./db.json?v=3").then((x) => x.json()),
      import("./board.js"),
    ]).then(([data, mod]) => {
      db = data;
      board = mod.board;
    });
  return loading;
}
function fresh(m, n = s.n) {
  return nextRound(db, s.recent, m, s.d, n);
}
function navigate(a) {
  r = a;
  if (a) s.active[a.m] = a;
  history.pushState(null, "", a ? "#" + hash(a) : base);
  render();
  scrollTo(0, 0);
}
async function route() {
  let h = location.hash.slice(1);
  // Only legacy fixtures whose exact mapping is still guaranteed are migrated.
  const legacy = h.match(/^bk2-([04])-(\d{1,10})-([012])-([13])$/);
  if (
    legacy &&
    (legacy[1] === "4" || [firstCoach, firstCoach + 1].includes(+legacy[2]))
  ) {
    h = [
      version,
      legacy[1],
      legacy[1] === "4" ? +legacy[2] % 6 : legacy[2],
      legacy[3],
      legacy[4],
    ].join("-");
    history.replaceState(null, "", "#" + h);
  }
  if (!h) {
    r = null;
    render();
    return;
  }
  if (!/^bk3-[0-9]-\d{1,10}-[012]-[13]$/.test(h)) {
    navigate(null);
    toast("old");
    return;
  }
  const [, m, seed, d, n] = h.split("-").map(Number);
  await load();
  if (location.hash !== "#" + h) return;
  r =
    s.active[m] && hash(s.active[m]) === h
      ? s.active[m]
      : JSON.parse(localStorage.getItem(h) || "null") ||
        generate(db, m, seed, d, n);
  s.active[m] = r;
  remember(s.recent, r);
  render();
}
function finish() {
  for (const k of ["all", r.m]) {
    let a = (s.stats[k] = stats(k));
    a.games++;
    a.wins += +(r.done === 1);
    a.loss = a.games - a.wins;
    a.run = r.done === 1 ? a.run + 1 : 0;
    a.best = Math.max(a.run, a.best);
    a.hints += r.hints;
    a.errors += r.errors;
    a.correct += r.found.length;
  }
  s.history.unshift({
    m: r.m,
    done: r.done,
    date: new Date().toISOString().slice(0, 10),
  });
  s.history.length = Math.min(12, s.history.length);
  const key = hash(r);
  const recent = (s.completed ??= []);
  recent.push(key);
  if (recent.length > 150) localStorage.removeItem(recent.shift());
  localStorage.setItem(key, JSON.stringify(r));
  scrollTo(0, 0);
}
function answer(input) {
  let msg = check(r, input);
  if (msg) toast(msg);
  if (r.done) finish();
  render();
}
async function share(act) {
  const text =
    (act === "result"
      ? `BallKnowledge · ${modes[r.m]} · ${diff(r.d)} · ${t("progress")} ${r.found.length}/${r.answers.length} · ${t("errors")} ${r.errors}\n`
      : "") + (act === "share" ? base : base + "#" + hash(r));
  try {
    await navigator.clipboard.writeText(text);
    toast("copied");
  } catch {
    prompt(t("share"), text);
  }
}
function move(i, j) {
  if (
    i === j ||
    j < 0 ||
    j >= r.order.length ||
    r.found.includes(i) ||
    r.found.includes(j)
  )
    return;
  [r.order[i], r.order[j]] = [r.order[j], r.order[i]];
  render();
}
document.addEventListener("click", async (e) => {
  const el = e.target.closest("button[data-act]");
  if (!el || el.disabled) return;
  const { act: a, v } = el.dataset,
    i = +v;
  if (["settings", "rules", "stats", "foot"].includes(a)) return modal(a);
  if (a === "close") return dialog.close();
  if (a === "home") return navigate(null);
  if (a === "lang") {
    s.en = i;
    return render();
  }
  if (a === "difficulty" || a === "motion") {
    if (a === "motion") s.motion = !s.motion;
    else s.d = i;
    render();
    if (dialog.open) modal("settings");
    return;
  }
  if (a === "reset") {
    if (confirm(t("confirm"))) {
      Object.keys(localStorage)
        .filter(
          (k) =>
            k === storageKey ||
            k.startsWith(storageKey + "-") ||
            k.startsWith(version + "-"),
        )
        .forEach((k) => localStorage.removeItem(k));
      s = defaults();
      dialog.close();
      navigate(null);
    }
    return;
  }
  if (["share", "challenge", "result"].includes(a)) return share(a);
  if (a === "game") {
    try {
      if (!db) {
        el.disabled = true;
        await load();
      }
      if (el.isConnected) navigate(fresh(i));
    } catch (err) {
      console.error(err);
      loading = null;
      el.disabled = false;
      toast("fail");
    }
    return;
  }
  if (!r) return;
  if (a === "next" || a === "pass") return navigate(fresh(r.m, r.n));
  if (r.done) return;
  if (a === "give") {
    r.done = -1;
    finish();
    return render();
  }
  if (a === "hide") {
    if (r.n !== i) {
      s.n = i;
      navigate(fresh(5));
    }
    return;
  }
  if (a === "pick") return answer(v);
  if (
    (a === "skip" && r.errors + r.hints < 4) ||
    (a === "hint" && r.errors === 4 && !r.hints)
  )
    r.hints++;
  if (a === "clear") r.sel = [];
  if (a === "select") {
    if (r.sel.includes(v)) r.sel = r.sel.filter((x) => x !== v);
    else if (r.sel.length < 4) r.sel.push(v);
  }
  if (a === "pair") {
    const [side, id] = v.split("-").map(Number);
    r.sel[side] = id;
    if (r.sel[0] != null && r.sel[1] != null) return answer([...r.sel]);
  }
  if (a === "mix") {
    if (r.m === 1) r.order = shuffle(r.order);
    else {
      const free = shuffle(r.order.filter((_, j) => !r.found.includes(j)));
      r.order = r.order.map((x, j) => (r.found.includes(j) ? x : free.pop()));
    }
  }
  if (a === "up" || a === "down") {
    const step = a === "up" ? -1 : 1;
    let j = i + step;
    while (r.found.includes(j)) j += step;
    return move(i, j);
  }
  if (a === "check")
    return answer(
      r.m === 1
        ? [...r.sel].sort()
        : r.order
            .map((x) => label(r, x))
            .map((x, i) => r.q.findIndex((y) => y.slice(5) === x)),
    );
  render();
});
document.addEventListener(
  "error",
  (event) => {
    const img = event.target;
    if (img.matches?.(".avatar img, .badge img")) img.remove();
  },
  true,
);
const indexes = {};
let cursor = -1;
document.addEventListener("input", (e) => {
  if (e.target.id !== "query") return;
  const isClub = r.m === 8,
    search = (indexes[isClub] ??= index(db, isClub));
  const out = search(e.target.value);
  cursor = -1;
  $("#options").innerHTML =
    out
      .map(({ id, name }) =>
        btn(
          "pick",
          esc(name) +
            (out.some((x) => x.id !== id && x.name === name) ? " · " + id : ""),
          id,
        ),
      )
      .join("") || (e.target.value ? t("empty") : "");
});
document.addEventListener("keydown", (e) => {
  if (e.target.id !== "query") return;
  const opts = [...document.querySelectorAll("#options button")];
  if (e.key === "Escape") $("#options").innerHTML = "";
  if (e.key === "Enter" && (cursor >= 0 || opts.length === 1))
    opts[Math.max(0, cursor)]?.click();
  if (["ArrowUp", "ArrowDown"].includes(e.key) && opts.length) {
    e.preventDefault();
    cursor =
      (cursor + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
    opts.forEach((x, i) => x.classList.toggle("active", i === cursor));
    opts[cursor].scrollIntoView({ block: "nearest" });
  }
});
document.addEventListener("pointerdown", (e) => {
  if (e.target.dataset.grip != null) {
    drag = +e.target.dataset.grip;
    e.target.setPointerCapture(e.pointerId);
  }
});
document.addEventListener("pointermove", (e) => {
  if (drag != null) {
    $(".over")?.classList.remove("over");
    document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-row]")
      ?.classList.add("over");
  }
});
document.addEventListener("pointercancel", () => (drag = null));
document.addEventListener("pointerup", (e) => {
  if (drag != null) {
    const row = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-row]");
    $(".over")?.classList.remove("over");
    if (row) move(drag, +row.dataset.row);
    drag = null;
  }
});
window.onpopstate = route;
route().catch(() => {
  navigate(null);
  toast("fail");
  loading = null;
});
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
