"use strict";

// Static page markup, including the credits dialog and player.
document.body.insertAdjacentHTML(
  "afterbegin",
  `
<header>
  <div class="shell row">
    <button class="logo" data-nav="library" title="Osho Webworld" aria-label="Osho Webworld home">
      <svg aria-hidden="true" class="logo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="30" fill="#1e1e1e" stroke="#d4af37" stroke-width="2" />
        <path d="M32 14c-4 8-8 16-8 23a8 8 0 0 0 16 0c0-7-4-15-8-23z" fill="#d4af37" />
        <path d="M22 28c-4 6-5 12-2 16 3 3 8 1 10-3-1-5-4-9-8-13z" fill="#d4af37" opacity="0.75" />
        <path d="M42 28c4 6 5 12 2 16-3 3-8 1-10-3 1-5 4-9 8-13z" fill="#d4af37" opacity="0.75" />
        <circle cx="32" cy="36" r="3.5" fill="#1e1e1e" /></svg
      ><span>Osho <em>Webworld</em></span>
    </button>
    <nav>
      <button data-nav="library">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
          <path d="M3 4v16M8 4v16M13 4v16M17 4l4 16" />
        </svg>
        Library</button
      ><button data-nav="saved">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z" />
        </svg>
        Saved</button
      ><button data-nav="history">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
          <path d="M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v6l4 2" />
        </svg>
        History
      </button>
    </nav>
    <label class="search"
      ><svg viewBox="0 0 24 24" aria-hidden="true" class="i">
        <path d="M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z" /></svg
      ><input
        type="search"
        id="query"
        aria-label="Search series and discourse titles"
        placeholder="Search the library"
        autocomplete="off"
      /><kbd>/</kbd></label
    >
    <button class="ico" id="theme" aria-label="Switch theme" title="Switch theme">
      <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
        <path d="M21 13A9.2 9.2 0 1 1 11 3a7.3 7.3 0 0 0 10 10Z" />
      </svg>
    </button>
  </div>
</header>
<dialog id="creditsPanel" aria-labelledby="creditsTitle">
  <div class="creditHead between">
    <span class="tag">Osho Webworld</span
    ><button class="ico" id="creditClose" autofocus aria-label="Close credits">
      <svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M5 5l14 14M5 19 19 5" /></svg>
    </button>
  </div>
  <div class="creditText">
    <h2 id="creditsTitle">Credits &amp; Attribution</h2>
    <p>
      Osho Webworld helps listeners find the full Hindi discourses behind the short clips they encounter
      online.
    </p>
    <h3>Audio archive</h3>
    <p>
      Osho’s recordings stream from the
      <a
        href="https://archive.org/download/osho-audio-discourses-collection/OSHO_WORLD/Hindi/"
        target="_blank"
        rel="noopener noreferrer"
        >Osho World Hindi collection on Internet Archive</a
      >. We credit
      <a href="https://oshoworld.com/audio-series-home-hindi" target="_blank" rel="noopener noreferrer"
        >Osho World</a
      >
      as an original source. The separate Shunya Ki Naon fragment was recovered from a partial file.
    </p>
    <h3>Hindi transcripts</h3>
    <p>
      Read published chapters from
      <a href="https://oshoganga.blogspot.com/" target="_blank" rel="noopener noreferrer">Osho Ganga</a> in
      the reader. Other editions open at
      <a href="https://osholive.com/discourses#hindi" target="_blank" rel="noopener noreferrer">Osho Live</a>,
      <a href="https://listenosho.com/hindi" target="_blank" rel="noopener noreferrer">Listen Osho</a> and
      <a href="https://www.oshofragrance.org/books" target="_blank" rel="noopener noreferrer"
        >Osho Fragrance</a
      >.
    </p>
    <p>
      Matches use series names and discourse numbers, with adjustments for volumes. Published editions can
      differ in wording and numbering. The text does not scroll in sync with the audio. Opening a chapter
      connects to its host.
    </p>
    <h3>Ownership &amp; permissions</h3>
    <p>
      Osho Webworld claims no ownership of third-party recordings, images or texts. Credit the original
      sources. Before copying, redistributing or making commercial use of material, check its licence and
      obtain permission from the rights holder where required.
    </p>
    <h3>Design &amp; curation</h3>
    <p>
      <a href="https://instagram.com/garry.sfe" target="_blank" rel="noopener noreferrer">@garry.sfe</a>
      curated Osho Webworld. The portrait and lotus emblem come from the original site. DM Sans, Newsreader
      and Noto Sans Devanagari are included under the
      <a
        href="https://openfontlicense.org/open-font-license-official-text/"
        target="_blank"
        rel="noopener noreferrer"
        >SIL Open Font License 1.1</a
      >.
    </p>
    <div class="between creditEnd">
      <span>© 2026 Osho Webworld</span
      ><a
        href="https://oshowebworld.github.io/Credit-Related-information/oshowebworld_credit.html"
        target="_blank"
        rel="noopener noreferrer"
        >Original credits ↗</a
      >
    </div>
  </div>
</dialog>
<section id="reader" hidden aria-labelledby="readTitle">
  <div class="readerHeader">
    <div class="between readerTop">
      <button class="back" id="readerBack">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M21 12H3m7-7-7 7 7 7" /></svg> Back
      </button>
      <div class="rdName"><strong id="readTitle"></strong><small id="rdChapter"></small></div>
      <button class="action" id="rdPlay"></button>
    </div>
    <div class="between readerBase">
      <div id="editions"></div>
      <div id="rdMove">
        <button
          id="rdPrev"
          class="ico"
          aria-label="Previous available transcript"
          title="Previous available transcript"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M21 12H3m7-7-7 7 7 7" />
          </svg></button
        ><button
          id="rdNext"
          class="ico"
          aria-label="Next available transcript"
          title="Next available transcript"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  </div>
  <div id="readingArea">
    <p id="readStatus" role="status"></p>
    <div id="readFrame"></div>
  </div>
</section>

<main class="shell">
  <section class="hero" id="hero">
    <img
      class="portrait"
      alt="Osho"
      data-source="https://ik.imagekit.io/oshowebworldcr/osho.jpg"
      src="assets/images/osho.jpg"
    />
    <div class="intro">
      <p class="kicker">Featured series</p>
      <h1>Maha Geeta</h1>
      <p class="hi" lang="hi">अष्टावक्र महागीता</p>
      <div class="meta" id="featuremeta"></div>
      <div class="row">
        <button class="action" id="start">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" />
          </svg>
          Start listening</button
        ><button class="plain" data-series="100">
          View series
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M3 12h18m-7-7 7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  </section>
  <section id="links" aria-label="Audiobook links">
    <div class="portals">
      <a
        class="portal"
        href="https://oshowebworld.github.io/jeevan-ki-khoj-audio-book.archive/"
        rel="noopener noreferrer"
        target="_blank"
        title="Open Jeevan Ki Khoj on Osho Webworld"
        ><span class="disc"
          ><svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polygon points="5 3 19 12 5 21 5 3"></polygon></svg></span
        ><span>Jeevan Ki Khoj</span
        ><svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 18 18 6M7 6h11v11" /></svg></a
      ><a
        class="portal"
        href="https://oshowebworld.github.io/IK_ONKAR_SATNAM_BY_OSHO.archive/"
        rel="noopener noreferrer"
        target="_blank"
        title="Open Ik Onkar Satnam on Osho Webworld"
        ><span class="disc"
          ><svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polygon points="5 3 19 12 5 21 5 3"></polygon></svg></span
        ><span>Ik Onkar Satnam</span
        ><svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 18 18 6M7 6h11v11" /></svg></a
      ><a
        class="portal"
        href="https://oshowebworld.github.io/DHYAN_SUTRA_ARCHIVE/DHYAN-SUTRA.html"
        rel="noopener noreferrer"
        target="_blank"
        title="Open Dhyan Sutra on Osho Webworld"
        ><span class="disc"
          ><svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polygon points="5 3 19 12 5 21 5 3"></polygon></svg></span
        ><span>Dhyan Sutra</span
        ><svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 18 18 6M7 6h11v11" /></svg></a
      ><a
        class="portal"
        href="https://oshowebworld.github.io/audio-library-osho/apne-mahin-tatol.html"
        rel="noopener noreferrer"
        target="_blank"
        title="Open Apne Mahin Tatol on Osho Webworld"
        ><span class="disc"
          ><svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polygon points="5 3 19 12 5 21 5 3"></polygon></svg></span
        ><span>Apne Mahin Tatol</span
        ><svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 18 18 6M7 6h11v11" /></svg
      ></a>
    </div>
    <div class="creditline">
      <button type="button" data-credits class="credits" aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
          <path d="M3 4v16M8 4v16M13 4v16M17 4l4 16" />
        </svg>
        Credits &amp; Attribution</button
      ><a class="curator" href="https://instagram.com/garry.sfe" rel="noopener noreferrer" target="_blank"
        ><svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
        Curated by @garry.sfe</a
      >
    </div>
  </section>
  <div id="detail"></div>
  <div class="between heading">
    <div>
      <h2 id="title">Hindi Discourses</h2>
      <p class="label" id="count" aria-live="polite"></p>
    </div>
    <div class="row filterbox" style="flex-wrap: wrap; gap: 7px">
      <button
        id="readFilter"
        class="readFilter"
        aria-pressed="false"
        title="Only show items with transcripts"
      ></button>
      <div class="controls" id="options">
        <div class="select">
          <select id="sort" aria-label="Sort library">
            <option value="archive">Archive order</option>
            <option value="name">Title A–Z</option>
            <option value="count">Most talks</option>
            <option value="long">Longest first</option>
            <option value="short">Shortest first</option></select
          ><svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="m6 9 6 6 6-6" /></svg>
        </div>
        <button class="ico" id="view" aria-label="Change layout">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" />
          </svg>
        </button>
      </div>
    </div>
  </div>
  <div id="results"></div>
  <footer class="between">
    <div>
      Audio from
      <a
        rel="noopener"
        target="_blank"
        href="https://archive.org/download/osho-audio-discourses-collection/OSHO_WORLD/Hindi/"
        >Internet Archive</a
      >
      · Osho Webworld
    </div>
    <div class="row">
      <button class="footerCredits" data-credits aria-haspopup="dialog">Credits &amp; Attribution</button
      ><button id="csv" title="Save all titles and direct MP3 links as a CSV">Export catalogue</button
      ><button id="top">Back to top ↑</button>
    </div>
  </footer>
</main>
<div id="toast" role="status" hidden></div>
<div class="dock" id="dock" hidden>
  <div id="status" role="status"></div>
  <div class="shell player">
    <button class="song" id="song" title="Show current series"></button>
    <div class="middle">
      <div class="transport">
        <button class="ico" id="previous" title="Previous discourse" aria-label="Previous discourse">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M5 4v16M19 4v16L7 12Z" fill="currentColor" />
          </svg>
        </button>
        <button class="ico jump" id="back" title="Back 15 seconds" aria-label="Back 15 seconds">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M4 9a9 9 0 1 1 0 8M4 4v5h5" />
            <text
              fill="currentColor"
              stroke="none"
              x="12"
              y="16"
              text-anchor="middle"
              font-family="DM"
              font-size="9"
              font-weight="700"
            >
              15
            </text>
          </svg>
        </button>
        <button class="ico" id="play" aria-label="Play">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M6 4Q6 2 8 3l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" />
          </svg>
        </button>
        <button class="ico jump" id="forward" title="Forward 15 seconds" aria-label="Forward 15 seconds">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M20 9a9 9 0 1 0 0 8M20 4v5h-5" />
            <text
              fill="currentColor"
              stroke="none"
              x="12"
              y="16"
              text-anchor="middle"
              font-family="DM"
              font-size="9"
              font-weight="700"
            >
              15
            </text>
          </svg>
        </button>
        <button class="ico" id="next" title="Next discourse" aria-label="Next discourse">
          <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
            <path d="M19 4v16M5 4v16l12-8Z" fill="currentColor" />
          </svg>
        </button>
      </div>
      <div class="timeline">
        <span class="time" id="elapsed">0:00</span
        ><input id="seek" type="range" aria-label="Seek" min="0" max="100" step=".1" value="0" /><span
          id="total"
          class="time"
          >0:00</span
        >
      </div>
    </div>
    <div class="tools">
      <select id="speed" title="Playback speed" aria-label="Playback speed">
        <option value=".75">0.75×</option>
        <option value="1" selected>1×</option>
        <option value="1.25">1.25×</option>
        <option value="1.5">1.5×</option>
        <option value="1.75">1.75×</option>
        <option value="2">2×</option>
      </select>
      <button
        hidden
        id="rdOpen"
        class="ico"
        title="Read this discourse"
        aria-label="Read this discourse"
      ></button
      ><button class="ico save" id="mark" aria-label="Bookmark discourse">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z" />
        </svg>
      </button>
      <a class="file" id="source" target="_blank" rel="noopener" title="Open MP3" aria-label="Open MP3"
        ><svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M6 18 18 6M7 6h11v11" /></svg
        ><span>MP3</span></a
      >
      <button class="ico" id="close" title="Close player" aria-label="Close player">
        <svg viewBox="0 0 24 24" aria-hidden="true" class="i"><path d="M5 5l14 14M5 19 19 5" /></svg>
      </button>
    </div>
  </div>
</div>
<audio id="audio" preload="none" playsinline></audio>
`,
);
