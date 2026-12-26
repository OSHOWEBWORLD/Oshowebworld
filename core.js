"use strict";

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const safe = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x],
  );
const base = "https://archive.org/download/osho-audio-discourses-collection/OSHO_WORLD/Hindi/";
const encode = (s) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
const fmt = (n) => n.toLocaleString("en-US");
const pad = (n) => String(n).padStart(2, "0");
const clock = (t) => {
  t = Math.floor(t || 0);
  return (
    (t >= 3600 ? Math.floor(t / 3600) + ":" + pad(Math.floor(t / 60) % 60) : Math.floor(t / 60)) +
    ":" +
    pad(t % 60)
  );
};
const hours = (t) => Math.floor(t / 3600) + "h " + Math.floor((t % 3600) / 60) + "m";
const norm = (s) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 2406))
    .replace(/[^\p{L}\p{N}\p{M}]/gu, "");
const series = new Map(),
  tracks = new Map();
const fragmentURL = "assets/audio/Shunya_Ki_Naon_fragment.mp3";
function url(t) {
  if (!t.num) return fragmentURL;
  return base + encode(t.book.dir) + "/" + encode(t.file);
}
for (const s of library) {
  series.set(s.id, s);
  s.key = norm([s.n, s.h, s.aka, s.tag, s.dir, s.id === 37 ? "Ik Onkar Satnam" : ""].join(" "));
  s.time = 0;
  s.t = s.t.map(([file, num, title, dur, size, md5], i) => {
    const key = s.id + "-" + i;
    const label = num ? "Discourse " + pad(num) : "Fragment";
    const name = title || s.n + " · " + label;
    const t = {
      key,
      file,
      num,
      title,
      dur,
      size,
      md5,
      label,
      name,
      i,
      book: s,
      search: norm(
        [
          title,
          label,
          file,
          s.n + " " + pad(num),
          s.n + " " + num,
          s.h + " " + num,
          s.n + " Discourse " + pad(num),
        ].join(" "),
      ),
    };
    tracks.set(key, t);
    s.time += dur;
    return t;
  });
}
const pref = "osho-hindi.v1.";
function read(k, def) {
  try {
    return JSON.parse(localStorage.getItem(pref + k)) ?? def;
  } catch {
    return def;
  }
}
function store(k, v) {
  try {
    localStorage.setItem(pref + k, JSON.stringify(v));
  } catch {
    notify("Storage unavailable. Changes last for this session.");
  }
}
let timer;
function notify(msg) {
  clearTimeout(timer);
  $("#toast").textContent = msg;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 2700);
}
const saved = new Set(read("saved", [])),
  progress = read("progress", {});
const audio = $("#audio"),
  q = $("#query"),
  results = $("#results"),
  hero = $("#hero"),
  detail = $("#detail");
let current = null,
  mode = "library",
  selected = null,
  query = "",
  compact = read("compact", false),
  origin = null;
const fav = (key, label) =>
  `<button class="ico save ${saved.has(key) ? "on" : ""}" aria-pressed="${saved.has(key)}" aria-label="Save ${label}" data-save="${key}" title="${saved.has(key) ? "Remove from saved" : "Save " + label}">${icons.save}</button>`;
const isPlaying = (t) => current === t && !audio.paused;
const sortRecent = (a, b) => progress[b.key].when - progress[a.key].when;
const recent = (s) => s.t.filter((t) => progress[t.key] && !progress[t.key].done).sort(sortRecent)[0];
