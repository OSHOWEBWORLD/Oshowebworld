"use strict";

const icons = {
  library:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M3 4v16M8 4v16M13 4v16M17 4l4 16" /></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z" /></svg>',
  history:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l4 2" /></svg>',
  search:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z" /></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M21 13A9.2 9.2 0 1 1 11 3a7.3 7.3 0 0 0 10 10Z" /></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor"/></svg>',
  pause:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M5 4h4v16H5zM15 4h4v16h-4z" fill="currentColor"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M21 12H3m7-7-7 7 7 7" /></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 18 18 6M7 6h11v11" /></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="m6 9 6 6 6-6" /></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" /></svg>',
  grid: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z" /></svg>',
  previous:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M5 4v16M19 4v16L7 12Z" fill="currentColor"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M19 4v16M5 4v16l12-8Z" fill="currentColor"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M5 5l14 14M5 19 19 5" /></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M4 9a9 9 0 1 1 0 8M4 4v5h5" /><text fill="currentColor" stroke="none" x="12" y="16" text-anchor="middle" font-family="DM" font-size="9" font-weight="700">15</text></svg>',
  forward:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M20 9a9 9 0 1 0 0 8M20 4v5h-5" /><text fill="currentColor" stroke="none" x="12" y="16" text-anchor="middle" font-family="DM" font-size="9" font-weight="700">15</text></svg>',
};
const palettes = [
  "#f7d5a7 #dd8353 #b34b29 #642a25",
  "#d9e1cb #90a893 #507d70 #224b4c",
  "#ecd4be #ca9985 #985873 #522e50",
  "#e5d5aa #c3a05b #957236 #50412d",
  "#cedbe1 #85a4b5 #4c718d #263e5c",
  "#edd1a8 #cb7853 #99432e #592624",
  "#d6dac2 #b1ad79 #72844c #354435",
  "#eddde8 #bd9bba #88668e #473351",
];
function art(id) {
  let seed = id * 1847;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const colors = palettes[(id - 1) % palettes.length].split(" ");
  let x = 22 + rand() * 55,
    y = 25 + rand() * 17;
  let v = `<rect width="100" height="100" fill="${colors[0]}"/><circle cx="${x}" cy="${y}" r="${14 + rand() * 10}" fill="#fff8d9"/>`;
  for (let k = 0; k < 3; k++) {
    let p = "M-1 101",
      curve = rand() * 5,
      amp = 7 + rand() * 10;
    for (let j = 0; j < 105; j += 2)
      p +=
        "L" +
        j +
        " " +
        Math.round(
          46 + 17 * k + amp * Math.sin(j / 27 + curve) + Math.sin(j / 8 + curve) * 3 + rand() * 3,
        );
    v += `<path d="${p}V101Z" fill="${colors[k + 1]}"/>`;
  }
  if (id % 3 === 1) {
    for (let i = 0; i < 4; i++)
      v += `<path d="M${10 + rand() * 70} ${11 + rand() * 21}q3 0 4 2q1-3 4-3" stroke="${colors[3]}" fill="none" stroke-width=".9"/>`;
  } else if (id % 3 === 2) {
    for (let i = 0; i < 13; i++) {
      let h = 17 + rand() * 38,
        xx = rand() * 42;
      v += `<path transform="translate(${xx} ${95 - h}) scale(${h / 40})" fill="${colors[3]}" d="M0 0l-5 17h2l-5 12h3l-6 14h22L5 29h3L3 17h2Z"/>`;
    }
  } else {
    v += `<path d="M0 72H100V100H0Z" fill="${colors[3]}"/>`;
    for (let i = 0; i < 26; i++)
      v += `<path d="M${rand() * 98} ${74 + rand() * 25}h${2 + rand() * 20}" stroke="${colors[0]}" opacity=".46" stroke-width=".7"/>`;
  }
  return `<svg class="art" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">${v}</svg>`;
}
