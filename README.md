# Osho Webworld • Compact Firebase edition

Your Firebase web configuration, Realtime Database address and Formspree endpoint are already in `js/config.js`. Keep your existing hosting and web address. No additional website URL is required.

## Open the website

Extract the whole ZIP and open **index.html**. Keep the four folders beside it. The page loads its layout from `js/layout.js` through `js/bootstrap.js`. No installation is needed for a local preview.

## Go live

1. Open [Firebase Authentication](https://console.firebase.google.com/project/oshowebworld/authentication/providers) for **oshowebworld**. Select **Get started** if prompted. Under **Sign-in method**, enable **Anonymous** and save. Visitors do not need a login screen.
2. Open [Realtime Database](https://console.firebase.google.com/project/oshowebworld/database) and select **oshowebworld-default-rtdb**. In **Rules**, paste the contents of `data/database.rules.json` and select **Publish**. The included file assumes a dedicated database. If you already use this database for other apps, preserve their rules and merge the `webworld` branch. Check for broad permissions higher in the tree. The rules file belongs in Firebase, not the site's HTML.
3. Open [Formspree](https://formspree.io/forms), select the form ending in **xqpbwdyo** and check its target email and notification settings. Verify the receiving inbox. If you have restricted submissions by domain, allow the host you publish to.
4. Extract the ZIP. Upload **index.html** and the four folders **assets**, **css**, **data** and **js** together to your GitHub Pages publishing folder. Uploading the rules file to GitHub does not apply it to Firebase. The top level should contain `index.html`, `assets`, `data`, `js` and `css`. Keep all five together. Keep the original domain and project path to retain access to saved bookmarks and listening progress.
5. Open your published HTTPS page and refresh. The first online session starts the counter. You can also open `index.html` directly for a local catalogue preview. A local file does not count visits. The feedback form uses the real endpoint when you press Send.

## Check the result

| Try this | Expected result |
| --- | --- |
| Open **Ask the guide**, enter “अष्टावक्र ४”, then “next talk” | Maha Geeta 04, followed by 05, with audio and transcript actions |
| Refresh or open another tab in the same browser | Normally the same visit |
| Open the site on another device | Both browsers appear online |
| Tap the visitor counts | Today’s visits, total visits, listening time, top three talks and the average rating |
| Play a talk for over ten seconds, then pause | A play and elapsed listening time contribute to the next statistics refresh |
| Submit feedback from the published website | Check the Formspree dashboard first, then the target inbox and spam folder |

The guide searches the included catalogue and links to available editions. It cannot search inside external pages or generate text. Audio streams and external transcripts need internet access. Guide queries stay in the current page. Formspree receives the message, category, optional stars and any title the visitor chooses to include. A successful submission confirms acceptance by Formspree. Email delivery depends on your form and mailbox settings.

## How counting works

- A visible page or playing audio sends a check-in every 45 seconds. Online shows sessions active within 90 seconds. Browser suspension can affect that figure. After 30 minutes of inactivity a return starts a new visit. Today counts sessions started since midnight in India. Historical traffic is not imported.
- The site uses Firebase anonymous authentication. The database stores the latest session per anonymous account and a random presence key with a timestamp per visit. Only recent presence entries are requested for online counting. Expired entries no longer count but remain in the database until cleaned up. Review retention and usage in the Firebase console periodically. Visitors can turn off statistics in the counts dialog.
- Playback statistics count elapsed time while audio advances. Skips and pauses are excluded. A recording counts once after ten seconds per player selection. Abruptly closing a page can lose the final seconds. Only the first submitted star rating per anonymous account contributes to the average while counting is enabled. All feedback goes to Formspree independently.
- These are approximate browser statistics. New devices, privacy settings, cleared storage and automated traffic can affect totals. They are unsuitable for billing or verified audience reporting. If the site grows, consider Firebase App Check and server-side aggregation. This edition does not initialize Google Analytics.
- The web configuration is public. Keep private credentials and account passwords out of the published files.

## Updating an existing site

Keep your existing database and hosting address. From this ZIP, update `index.html`, `js/bootstrap.js`, `js/community.js` and `js/statistics.js` together. The updated bootstrap requests the new files with a version tag. The configuration, audio, guide and Formspree settings remain unchanged. The updated `data/database.rules.json` is compatible with the same database paths. If other features use this database, merge only the webworld section. Do not remove existing data or open public read/write access.

## Troubleshooting

Tap the visitor count and select **Retry statistics** if it appears. The code in brackets identifies the operation. You can share the code without sending any IDs, tokens, or personal information.

| Code | What to check |
| --- | --- |
| AUTH | Anonymous sign-in, web app configuration and Firebase SDK loading |
| SESSION | Access to the current anonymous session on the configured database |
| VISIT or PULSE | New visit or subsequent check-in. Compare the webworld rules with the bundled version |
| ONLINE or TOTAL | Active browser query or total visits read. The other count can remain visible |
| TODAY, TIME, TOP or RATING | Only the named detail failed to load |
| AUDIO or VOTE | Listening or rating update. Feedback goes separately to Formspree |

If all database requests are denied even though Anonymous sign-in is enabled, confirm you published to **Realtime Database** on **oshowebworld-default-rtdb**. Check whether App Check enforcement requires an app integration. This package does not initialize an App Check provider. Leave protection enabled and configure your registered provider if your project uses enforcement.


If the counter says **Visitor counts**, tap it for details. Check anonymous sign-in and the published Realtime Database rules. The browser needs access to Firebase services and the Google SDK CDN. If the site is still showing the older version, check the Pages publishing folder and refresh. For a rejected message, the draft stays in the form and can be copied. Review the submission list before retrying after a timeout.

[Firebase anonymous sign-in](https://firebase.google.com/docs/auth/web/anonymous-auth) · [Realtime Database rules](https://firebase.google.com/docs/database/security) · [Formspree email settings](https://help.formspree.io/articles/form-and-project-settings/changing-a-form-email-address)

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

## Community features

The guide runs locally. The feedback form uses your Formspree endpoint. The stats panel uses the Firebase Realtime Database and anonymous sign-in. The public parameters are in `js/config.js`. No Cloudflare Worker, private keys, npm installation or generative AI service is required. Use the setup steps above before publishing.

| File | Purpose |
| --- | --- |
| `js/config.js` | Public Firebase configuration and Formspree endpoint |
| `data/database.rules.json` | Rules to publish in Firebase |
| `js/guide.js` | Local guide, topic suggestions, transcript and playback actions |
| `js/community.js` | Statistics dialog and Formspree feedback |
| `js/statistics.js` | Firebase connections, activity and listening metrics |
| `css/community.css` | Toolbar, dialogs and mobile layouts |
