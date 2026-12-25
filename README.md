# Osho Webworld

Extract the entire ZIP and open `index.html` in a browser. Keep `css`, `js`, `data` and `assets` beside it. The site runs without installing packages or starting a server.

## GitHub Pages

Upload the extracted contents to your Pages publishing folder. Place `index.html` at the top of that folder. All local file paths are relative, so the site also works under a project URL.

## Where to edit

| File | Contents |
| --- | --- |
| `index.html` | Page title, metadata, favicon and startup links |
| `css/styles.css` | Layout, fonts, colours, dark mode and mobile styles |
| `js/bootstrap.js` | Script order and startup |
| `js/layout.js` | Page markup, original links, credits and player controls |
| `js/core.js` | Track lookup, archive URLs, bookmarks and history |
| `js/app.js` | Library views, search, sorting, dedicated series links and CSV export |
| `js/artwork.js` | Icons and series cover artwork |
| `js/player.js` | Playback, speed, seeking and resume |
| `js/reader.js` | Transcript filter, chapter navigation and credits dialog |
| `data/catalogue.js` | Series and track details for 2,283 discourses and one fragment |
| `data/transcripts.js` | Published transcript links for 2,219 discourses |
| `assets/` | Portrait, lotus icon, font files, licences and the local MP3 fragment |

## Listening and reading

The catalogue, search, images and fragment work locally. Full recordings stream from Internet Archive. Published transcripts open in the reader or on the source website. Both streaming and online reading require internet access.

The player uses the same browser storage keys as the single-file version. Bookmarks and history stay in the browser that saved them. A different website address or local file path may have separate storage.
