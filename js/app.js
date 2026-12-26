"use strict";

function card(s) {
  const t = recent(s) || s.t[0];
  return `<article class="card"><button class="cover ${isPlaying(t) ? "playing" : ""}" data-play="${t.key}" aria-label="Play ${safe(s.n)}">${art(s.id)}${isPlaying(t) ? icons.pause : icons.play}</button><button class="cardopen" data-series="${s.id}"><span class="tag">${safe(s.tag)}</span><strong>${safe(s.n)}</strong><small>${s.t.filter((t) => t.num).length} discourses · ${hours(s.time)}${onlyRead ? " · " + s.readable.length + " texts" : ""}</small></button>${fav("s" + s.id, "series")}</article>`;
}
function mp3(t) {
  return `<a class="file" href="${url(t)}" ${t.num ? 'target="_blank" rel="noopener"' : 'download="Shunya_Ki_Naon_fragment.mp3"'} title="${t.num ? "Open" : "Save"} MP3 · ${(t.size / 1e6).toFixed(1)} MB" aria-label="Open MP3 for ${safe(t.name)}">${icons.ext}<span>MP3</span></a>`;
}
function trackRow(t) {
  const p = progress[t.key],
    meta =
      (t.title ? t.book.n + " · " + t.label : t.book.tag) +
      (p?.done ? " · Finished" : p?.pos > 1 ? " · Resume " + clock(p.pos) : "");
  return `<div class="track ${current === t ? "current" : ""}" data-key="${t.key}"><button class="trackmain" data-play="${t.key}"><span class="num">${t.num ? pad(t.num) : "—"}</span><span class="ico">${isPlaying(t) ? icons.pause : icons.play}</span><span><strong>${safe(t.name)}</strong><small>${safe(meta)}</small></span></button><span class="time">${clock(t.dur)}</span>${readButton(t)}${fav(t.key, "discourse")}${mp3(t)}</div>`;
}
const tracklist = (arr) =>
  arr.length ? '<div class="tracklist">' + arr.map(trackRow).join("") + "</div>" : "";
const portals = {
  77: "https://oshowebworld.github.io/jeevan-ki-khoj-audio-book.archive/",
  37: "https://oshowebworld.github.io/IK_ONKAR_SATNAM_BY_OSHO.archive/",
  32: "https://oshowebworld.github.io/DHYAN_SUTRA_ARCHIVE/DHYAN-SUTRA.html",
  8: "https://oshowebworld.github.io/audio-library-osho/apne-mahin-tatol.html",
};
const featured = series.get(100);
$("#featuremeta").innerHTML =
  `Hindi <b></b> ${featured.t.length} discourses <b></b> ${hours(featured.time)}`;
function lead(s) {
  return current?.book === s ? current : recent(s) || s.t[0];
}
function startText(s) {
  const t = lead(s);
  return isPlaying(t)
    ? icons.pause + " Pause"
    : icons.play + (progress[t.key]?.pos > 0 ? " Resume" : " Start listening");
}
function responsive() {
  q.placeholder = innerWidth < 550 ? "Search…" : "Search series or discourses";
  if (innerWidth >= 550 && innerWidth < 1100) q.placeholder = "Search the library";
}
responsive();
window.addEventListener("resize", responsive);
function show() {
  let books = [],
    songs = [],
    title = "",
    count = "",
    info = "";
  const find = norm(query),
    home = !selected && mode === "library" && !find;
  document
    .querySelectorAll("nav button")
    .forEach((btn) => btn.classList.toggle("active", btn.dataset.nav === mode));
  hero.hidden = !home;
  $("#links").hidden = !home;
  $("#options").hidden = !home;
  $("#start").innerHTML = startText(featured);
  results.classList.toggle("list", compact);
  $("#view").innerHTML = compact ? icons.grid : icons.list;
  $("#view").title = compact ? "Grid view" : "List view";
  if (selected) {
    const s = selected;
    info = `<button class="back" id="return">${icons.left} Back to ${find ? "search" : mode}</button><div class="detail"><div class="cover">${art(s.id)}</div><div><span class="tag">Series ${String(s.id).padStart(3, "0")} · ${safe(s.tag)}</span><h1>${safe(s.n)}</h1>${s.h ? '<p class="hi" lang="hi">' + safe(s.h) + "</p>" : ""}<div class="meta">Hindi <b></b> ${s.t.filter((t) => t.num).length} discourses <b></b> ${hours(s.time)}</div><div class="row"><button class="action" id="begin">${startText(s)}</button>${fav("s" + s.id, "series")}<a class="plain" target="_blank" rel="noopener" href="${base + encode(s.dir)}/">Archive ${icons.ext}</a></div></div></div>`;
    if (portals[s.id])
      info +=
        '<a class="also" target="_blank" rel="noopener noreferrer" href="' +
        portals[s.id] +
        '">Open the dedicated audiobook page ' +
        icons.ext +
        "</a>";
    const notes = {
      33: "The archive has 25 of the 30 numbered talks. The original numbering is preserved.",
      40: "This folder contains discourses 1–18 and 100–181. The original numbering is preserved.",
      115: "Discourse 04 is missing. The last item is a playable fragment from the .004 file and has no confirmed discourse number.",
      161: "The source has 22 of the 28 numbered recordings. The original numbering is preserved.",
      162: "The archive lists 22 recordings for this 23-part series.",
      170: "The folder is labelled 01–127. The archive contains recordings 1–100.",
    };
    if (notes[s.id]) info += '<p class="note">' + notes[s.id] + "</p>";
    title = "Discourses";
    songs = s.t;
  } else if (find) {
    books = library.filter((s) => s.key.includes(find));
    songs = Array.from(tracks.values()).filter(
      (t) => t.search.includes(find) && !books.includes(t.book),
    );
    title = "Search results";
    count = books.length + " series · " + fmt(songs.length) + " individual matches";
  } else if (mode === "saved") {
    books = library.filter((s) => saved.has("s" + s.id));
    songs = Array.from(tracks.values()).filter((t) => saved.has(t.key));
    title = "Saved";
    count = "Bookmarked on this device";
  } else if (mode === "history") {
    songs = Array.from(tracks.values())
      .filter((t) => progress[t.key])
      .sort(sortRecent);
    title = "Listening history";
    count = "On this device";
  } else {
    books = [...library];
    const sort = $("#sort").value;
    if (sort === "name") books.sort((a, b) => a.n.localeCompare(b.n));
    if (sort === "long") books.sort((a, b) => b.time - a.time);
    if (sort === "short") books.sort((a, b) => a.time - b.time);
    if (sort === "count") books.sort((a, b) => b.t.length - a.t.length);
    title = "Hindi Discourses";
    count = "160 series · 2,283 discourses · 1 audio fragment";
  }
  if (!home && !selected) info = '<div style="height:32px"></div>';
  const allSongs = songs.length;
  const available = songs.filter((t) => t.refs).length;
  const totalReadable = books.reduce((n, b) => n + b.readable.length, 0) + available;
  filterRead.hidden = !totalReadable && !onlyRead;
  filterRead.setAttribute("aria-pressed", String(onlyRead));
  if (onlyRead) {
    books = books.filter((b) => b.readable.length);
    songs = songs.filter((t) => t.refs);
    if (!selected) count = books.length + " series · " + fmt(totalReadable) + " transcripts";
  }
  if (home && !onlyRead) count = "160 series · 2,283 discourses · " + fmt(readCount) + " transcripts";
  if (selected)
    count = available
      ? fmt(available) + " of " + allSongs + " recordings have a Hindi transcript"
      : "No matched Hindi transcripts for this edition.";
  detail.innerHTML = info;
  $("#title").textContent = title;
  $("#count").textContent = count;
  results.innerHTML = books.map(card).join("") + tracklist(songs);
  if (!books.length && !songs.length)
    results.innerHTML = `<div class="empty"><h2>${find ? "No matches" : mode === "saved" ? "No bookmarks yet" : "No listening history yet"}</h2>${find ? "Try a series name, such as Maha Geeta, or a Hindi discourse title." : mode === "saved" ? "Select the bookmark beside a series or recording to save it here." : "Play a discourse to keep your place here."}<p><button class="plain" data-nav="library">Browse library ${icons.arrow}</button></p></div>`;
}
function navigate(where) {
  resetFilter();
  selected = null;
  mode = where;
  query = "";
  q.value = "";
  origin = null;
  show();
  scrollTo(0, 0);
}
function openSeries(id) {
  if (reading) closeRead();
  if (!selected) origin = scrollY;
  selected = series.get(Number(id));
  show();
  scrollTo(0, 0);
}
function goBack() {
  selected = null;
  show();
  scrollTo(0, origin || 0);
}
function mark(key) {
  if (saved.has(key)) saved.delete(key);
  else saved.add(key);
  store("saved", [...saved]);
  notify(saved.has(key) ? "Saved to bookmarks" : "Removed from bookmarks");
  if (mode === "saved" && !selected) show();
  $$("[data-save]")
    .filter((x) => x.dataset.save === key)
    .forEach((b) => {
      b.classList.toggle("on", saved.has(key));
      b.setAttribute("aria-pressed", saved.has(key));
      b.title = saved.has(key) ? "Remove from saved" : "Bookmark";
    });
  updateControls();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.nav) navigate(d.nav);
  else if (d.series) openSeries(d.series);
  else if (d.play) play(tracks.get(d.play));
  else if (d.save) mark(d.save);
  else if (b.id === "return") goBack();
  else if (b.id === "begin") play(lead(selected));
  else if (b.id === "start") play(lead(featured));
});
q.oninput = () => {
  resetFilter();
  selected = null;
  query = q.value;
  mode = "library";
  show();
  scrollTo(0, 0);
};
$("#view").onclick = () => {
  compact = !compact;
  store("compact", compact);
  show();
};
$("#sort").onchange = show;
function theme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme").innerHTML = dark ? icons.sun : icons.moon;
}
theme(read("dark", true));
$("#theme").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  theme(dark);
  store("dark", dark);
};
$("#top").onclick = () => scrollTo(0, 0);
document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (reading) {
    if (e.key === "Escape") closeRead();
    return;
  }
  if (e.key === "Escape" && selected) {
    goBack();
    return;
  }
  if (e.target.matches("input,button,select,a")) return;
  if (e.key === "/") {
    e.preventDefault();
    q.focus();
  }
  if (e.code === "Space" && current) {
    e.preventDefault();
    play(current);
  }
});
$("#csv").onclick = () => {
  const rows = [
    [
      "Series ID",
      "Series",
      "Discourse",
      "Title",
      "Duration",
      "Size (bytes)",
      "MP3 URL or local file",
      "Osho Ganga",
      "Osho Live",
      "Listen Osho",
      "Osho Fragrance",
    ],
  ];
  for (const t of tracks.values())
    rows.push([
      t.book.id,
      t.book.n,
      t.num || "Fragment",
      t.name,
      clock(t.dur),
      t.size,
      url(t),
      ...["g", "l", "s", "p"].map((k) => t.refs?.[k] || ""),
    ]);
  const csv = rows
    .map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = "Osho_Webworld_Catalogue.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
