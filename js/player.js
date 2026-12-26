"use strict";

let pending = 0,
  mirror = false,
  checkpoint = 0,
  generation = 0;
function status(text) {
  $("#status").textContent = text;
}
function updateControls() {
  syncRead();
  if (!current) return;
  const t = current;
  $("#play").innerHTML = audio.paused ? icons.play : icons.pause;
  $("#play").setAttribute("aria-label", audio.paused ? "Play" : "Pause");
  $("#previous").disabled = t.i === 0;
  $("#next").disabled = t.i === t.book.t.length - 1;
  $("#mark").classList.toggle("on", saved.has(t.key));
  $("#mark").setAttribute("aria-pressed", saved.has(t.key));
  $("#start").innerHTML = startText(featured);
  if (selected) $("#begin").innerHTML = startText(selected);
  $$(".track").forEach((el) => {
    const on = el.dataset.key === t.key;
    if (on || el.classList.contains("current")) {
      el.classList.toggle("current", on);
      el.querySelector(".trackmain .ico").innerHTML = on && !audio.paused ? icons.pause : icons.play;
    }
  });
  $$(".cover[data-play]").forEach((el) => {
    const on = el.dataset.play === t.key && !audio.paused;
    if (on || el.classList.contains("playing")) {
      el.classList.toggle("playing", on);
      el.querySelector(".i").outerHTML = on ? icons.pause : icons.play;
    }
  });
}
function remember(done = false) {
  if (!current || pending > 0 || (!done && audio.currentTime < 0.5)) return;
  progress[current.key] = { pos: done ? 0 : audio.currentTime, done, when: Date.now() };
  store("progress", progress);
  checkpoint = Date.now();
}
function timeline() {
  const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : current.dur;
  const pos = pending || audio.currentTime || 0;
  $("#seek").max = duration;
  $("#seek").value = pos;
  $("#elapsed").textContent = clock(pos);
  $("#total").textContent = clock(duration);
}
function attempt() {
  const n = ++generation;
  status("Loading audio…");
  audio.play().catch((err) => {
    if (n !== generation || err.name === "AbortError" || err.name === "NotSupportedError") return;
    status("Playback paused. Press play to continue.");
  });
}
function play(t, force = false) {
  if (!t) return;
  if (!force && current === t && !audio.error) {
    if (audio.paused) attempt();
    else audio.pause();
    return;
  }
  remember(audio.ended);
  audio.pause();
  current = t;
  mirror = false;
  pending = progress[t.key]?.pos || 0;
  $("#dock").hidden = false;
  document.body.classList.add("listening");
  $("#song").innerHTML =
    `<span class="cover">${art(t.book.id)}</span><span><strong>${safe(t.name)}</strong><small>${safe(t.title ? t.book.n + " · " + t.label : t.book.tag + " · Hindi")}</small></span>`;
  $("#source").href = url(t);
  if (!t.num) $("#source").download = "Shunya_Ki_Naon_fragment.mp3";
  else $("#source").removeAttribute("download");
  if ("mediaSession" in navigator && window.MediaMetadata) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.name,
      artist: "Osho",
      album: t.book.n,
    });
  }
  audio.src = url(t);
  audio.playbackRate = Number($("#speed").value);
  timeline();
  updateControls();
  attempt();
}
audio.onloadedmetadata = () => {
  if (!current) return;
  if (pending > 0 && pending < (audio.duration || current.dur) - 2) audio.currentTime = pending;
  pending = 0;
  audio.playbackRate = +$("#speed").value;
  timeline();
};
audio.onerror = () => {
  if (!current) return;
  if (current.num && !mirror) {
    mirror = true;
    pending = pending || audio.currentTime;
    audio.src = url(current).replace(
      "https://archive.org/download/",
      "https://ia800702.us.archive.org/5/items/",
    );
    attempt();
    status("Trying the archive mirror…");
    return;
  }
  status(
    "Could not load this MP3. Check your connection, then press play to retry or open the MP3 link.",
  );
  updateControls();
};
audio.onplay = () => updateControls();
audio.onplaying = () => {
  status("");
  updateControls();
};
audio.onwaiting = () => {
  if (current && !audio.paused) status("Buffering…");
};
audio.onpause = () => {
  if (current) {
    if (!audio.error) status("");
    remember(audio.ended);
    updateControls();
  }
};
audio.ontimeupdate = () => {
  if (current) {
    timeline();
    if (!audio.paused && Date.now() - checkpoint > 4500) remember(audio.ended);
  }
};
audio.onended = () => {
  if (!current) return;
  remember(true);
  const next = current.book.t[current.i + 1];
  if (next && next.num) {
    const follow = reading === current;
    current = null;
    play(next, true);
    if (follow && next.refs) openReader(next);
  } else {
    status("End of recording");
    updateControls();
  }
};
function seek(pos) {
  if (!current) return;
  const v = Math.min(Math.max(0, pos), Number.isFinite(audio.duration) ? audio.duration : current.dur);
  if (audio.readyState) audio.currentTime = v;
  else pending = v;
  timeline();
}
$("#seek").oninput = (e) => seek(+e.target.value);
$("#back").onclick = () => seek((pending || audio.currentTime) - 15);
$("#forward").onclick = () => seek((pending || audio.currentTime) + 15);
$("#previous").onclick = () => play(current.book.t[current.i - 1]);
$("#next").onclick = () => play(current.book.t[current.i + 1]);
$("#play").onclick = () => play(current);
$("#mark").onclick = () => mark(current.key);
$("#song").onclick = () => openSeries(current.book.id);
$("#speed").value = read("speed", "1");
$("#speed").onchange = (e) => {
  audio.playbackRate = +e.target.value;
  store("speed", e.target.value);
};
$("#close").onclick = () => {
  remember(audio.ended);
  audio.pause();
  generation++;
  current = null;
  audio.removeAttribute("src");
  audio.load();
  $("#dock").hidden = true;
  document.body.classList.remove("listening");
  status("");
  syncRead();
  show();
};
window.addEventListener("pagehide", () => remember(audio.ended));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) remember(audio.ended);
});
