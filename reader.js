"use strict";

const names = { g: "Osho Ganga", l: "Osho Live", s: "Listen Osho", p: "Osho Fragrance PDF" };
const bookIcon =
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q7 3 2 4v15q6-1 10 2 4-3 10-2V4q-5-1-10 2v15"/></svg>';
const creditDialog = $("#creditsPanel"),
  reader = $("#reader"),
  filterRead = $("#readFilter");
let onlyRead = false,
  reading = null,
  readScroll = 0,
  rdFocus = null,
  loadTimer = 0;
for (const t of tracks.values()) t.refs = textSources[t.book.id + "-" + t.num] || null;
for (const b of library) b.readable = b.t.filter((t) => t.refs);
const readCount = Object.keys(textSources).length;
function readButton(t) {
  if (!t.refs) return "";
  const label = "Read " + t.book.n + " · " + t.label;
  const attrib = `class="readControl" aria-label="${safe(label)}"`;
  if (t.refs.g)
    return `<button ${attrib} data-read="${t.key}" title="Read the Hindi transcript in Osho Webworld">${bookIcon} Transcript</button>`;
  const [code, href] = Object.entries(t.refs)[0];
  return `<a ${attrib} href="${safe(href)}" target="_blank" rel="noopener noreferrer" title="Read on ${names[code]} in a new tab">${bookIcon} Transcript ${icons.ext.replace('class="i"', 'class="i external"')}</a>`;
}
function height() {
  const h = $("#dock").getBoundingClientRect().height;
  document.documentElement.style.setProperty("--playerHeight", h + "px");
}
new ResizeObserver(height).observe($("#dock"));
function syncRead() {
  $("#rdOpen").hidden = !current?.refs;
  if (!reading) return;
  const t = reading,
    arr = t.book.readable,
    ix = arr.indexOf(t);
  $("#rdPrev").disabled = ix < 1;
  $("#rdNext").disabled = ix === arr.length - 1;
  $("#rdPlay").innerHTML = isPlaying(t) ? icons.pause + " Pause" : icons.play + " Play";
}
function openReader(t) {
  if (!t?.refs) return;
  if (!reading) {
    rdFocus = document.activeElement;
    readScroll = scrollY;
  }
  reading = t;
  document.body.classList.add("reading");
  reader.hidden = false;
  $("#readTitle").textContent = t.title || t.book.n;
  $("#rdChapter").textContent = (t.title ? t.book.n + " · " : "") + t.label + " · Hindi";
  const urls = Object.entries(t.refs);
  $("#editions").innerHTML = urls
    .map(
      ([k, v]) =>
        `<a class="editionLink" target="_blank" rel="noopener noreferrer" href="${safe(v)}" title="Open at ${names[k]}">${names[k]} ${icons.ext}</a>`,
    )
    .join("");
  $("#readFrame").replaceChildren();
  clearTimeout(loadTimer);
  if (t.refs.g) {
    const frame = document.createElement("iframe");
    frame.title = "Hindi discourse on Osho Ganga";
    frame.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    frame.referrerPolicy = "no-referrer";
    const msg = $("#readStatus");
    msg.textContent = "Loading the Hindi transcript from Osho Ganga…";
    frame.onload = () => {
      if (reading === t) {
        clearTimeout(loadTimer);
        msg.textContent = "";
      }
    };
    loadTimer = setTimeout(() => {
      if (reading === t) msg.textContent = "";
    }, 13000);
    frame.src = t.refs.g + "?m=1#main";
    $("#readFrame").appendChild(frame);
  } else {
    const [k, v] = urls[0];
    $("#readStatus").innerHTML =
      `<div><h2>Hindi transcript</h2><p>Read this edition in a new tab while listening here.</p><a href="${safe(v)}" target="_blank" rel="noopener noreferrer">Open ${names[k]} ↗</a></div>`;
  }
  syncRead();
  height();
  $("#readerBack").focus({ preventScroll: true });
}
function closeRead() {
  if (!reading) return;
  reading = null;
  reader.hidden = true;
  clearTimeout(loadTimer);
  $("#readFrame").replaceChildren();
  document.body.classList.remove("reading");
  if (rdFocus?.isConnected) rdFocus.focus({ preventScroll: true });
  scrollTo(0, readScroll);
}
function stepText(direction) {
  const a = reading.book.readable;
  openReader(a[a.indexOf(reading) + direction]);
}
$("#rdPlay").onclick = () => play(reading);
$("#rdPrev").onclick = () => stepText(-1);
$("#rdNext").onclick = () => stepText(1);
$("#readerBack").onclick = closeRead;
$("#rdOpen").onclick = () => {
  if (current?.refs) openReader(current);
};
$("#song").addEventListener("click", closeRead, true);
$("#creditClose").onclick = () => creditDialog.close();
creditDialog.onclick = (e) => {
  if (e.target !== creditDialog) return;
  const r = creditDialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    creditDialog.close();
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.hasAttribute("data-credits")) {
    creditDialog.showModal();
    creditDialog.scrollTop = 0;
  }
  if (b.dataset.read) openReader(tracks.get(b.dataset.read));
});
filterRead.onclick = () => {
  onlyRead = !onlyRead;
  show();
};
function resetFilter() {
  onlyRead = false;
}

$("#rdOpen").innerHTML = bookIcon;
filterRead.innerHTML = bookIcon + "Transcripts";
