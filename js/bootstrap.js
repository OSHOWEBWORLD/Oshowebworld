"use strict";

// Classic scripts work over both file:// and HTTPS. Load in parallel and execute in order.
const scripts = [
  "data/catalogue.js",
  "data/transcripts.js",
  "js/layout.js",
  "js/artwork.js",
  "js/core.js",
  "js/reader.js",
  "js/app.js",
  "js/player.js",
  "js/config.js",
  "js/guide.js",
  "js/community.js",
  "js/statistics.js",
];

function loadScript(path) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.async = false;
    script.src = path + (location.protocol === 'file:' ? '' : '?v=firebase1');
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load " + path));
    document.head.appendChild(script);
  });
}

Promise.all(scripts.map(loadScript))
  .then(() => show())
  .catch((error) => {
    const warning = document.createElement("p");
    warning.setAttribute("role", "alert");
    warning.textContent =
      "Osho Webworld could not start. Please extract the full ZIP and keep the folders beside index.html. " +
      error.message;
    document.body.prepend(warning);
  });
