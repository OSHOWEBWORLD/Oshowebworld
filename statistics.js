"use strict";
(() => {
  const info = $("#wwInfo"), allow = $("#wwAllow"), button = $("#wwStats");
  const config = window.WEBWORLD.firebase;
  const sdk = "https://www.gstatic.com/firebasejs/12.7.0/";
  const idle = 30 * 60 * 1000, lifetime = 90000;
  const dayKey = ms => new Date(ms + 19800000).toISOString().slice(0,10);
  const hasPage = /^https?:$/.test(location.protocol);
  const visible = () => !document.hidden || !audio.paused;
  const enabled = () => hasPage && allow.checked;
  const stamp = () => Date.now() + offset;
  let offset = 0, connection, client, running = false, lastSync = 0;
  let stopWatch = [], listenersAt = 0, expiryTimer, generation = 0;
  let live = null, total = null, connected = false;
  let played = null, playedSeconds = 0, counted = false, unreported = 0;
  let lastAudio = 0, lastWall = 0, pendingPlays = new Map(), sending = false;

  function clear(note) {
    button.classList.remove("live");
    $("#wwNow").textContent = "Visitor counts";
    $("#wwVisits").textContent = "";
    $("#wwInfoMsg").textContent = note;
    $("#wwNumbers").hidden = true;
  }
  // Keep successful metrics visible. Never show a guessed count on permission errors.
  const issues = new Map();
  const labels = {
    AUTH: "anonymous sign-in", SESSION: "session read", VISIT: "new visit",
    PULSE: "session update", ONLINE: "online count", TOTAL: "total visits",
    TODAY: "today’s visits", TIME: "listening time", RATING: "average rating",
    TOP: "most played", AUDIO: "playback update", VOTE: "rating update"
  };
  function message() {
    if (!enabled()) return;
    $("#wwInfoMsg").textContent = [...issues.values()].join(" ");
    const retry = $("#wwRetry");
    if (retry) retry.hidden = !issues.size;
  }
  function problem(step, error) {
    if (!enabled()) return;
    const raw = String(error?.code || error?.message || "").toLowerCase();
    let why = /denied|permission/.test(raw) ? "Firebase denied" : "Could not complete";
    if (/auth\/operation-not-allowed|auth\/admin-restricted-operation/.test(raw))
      why = "Enable";
    const suffix = /^auth\/[a-z-]+$/.test(raw) ? " ("+raw+")" : "";
    issues.set(step, "[" + step + "] " + why + " " + labels[step] + suffix + ".");
    message();
  }
  function ok(step) {if (issues.delete(step)) message();}
  function paint() {
    if (!enabled() || !connected) return;
    const online = live === null ? null : Object.values(live).filter(t => t > stamp() - lifetime).length;
    const available = online !== null || total !== null;
    $("#wwNow").textContent = online !== null ? fmt(online) + " online" : "Visitor counts";
    $("#wwVisits").textContent = total === null ? "" : fmt(total) + (total === 1 ? " visit" : " visits");
    $("#wwOnline").textContent = online === null ? "—" : fmt(online);
    $("#wwTotal").textContent = total === null ? "—" : fmt(total);
    $("#wwNumbers").hidden = !available;
    if (online === null) button.classList.remove("live"); else button.classList.add("live");
    message();
  }
  function stop() {
    for (const unsubscribe of stopWatch) unsubscribe();
    stopWatch = [];
    clearInterval(expiryTimer);
    live = total = null;
    listenersAt = 0;
  }
  async function startFirebase() {
    const [appSDK, authSDK, dbSDK] = await Promise.all(
      ["app","auth","database"].map(name => import(sdk + "firebase-" + name + ".js"))
    );
    if (!enabled()) throw Error("disabled");
    const app = appSDK.getApps().find(a => a.name === "webworld-stats") ||
      appSDK.initializeApp({...config}, "webworld-stats");
    const auth = authSDK.getAuth(app);
    await auth.authStateReady();
    if (!enabled()) throw Error("disabled");
    const user = auth.currentUser || (await authSDK.signInAnonymously(auth)).user;
    if (user.isAnonymous === false) throw Error("auth/anonymous-required");
    if (user.getIdToken) await user.getIdToken();
    const db = dbSDK.getDatabase(app);
    const at = path => dbSDK.ref(db, "webworld/" + path);
    const readValue = async atRef => (await dbSDK.get(atRef)).val();
    const write = data => dbSDK.update(dbSDK.ref(db, "webworld"), data);
    const me = "sessions/" + user.uid;
    client = {dbSDK, db, at, readValue, write, me, user};
    dbSDK.onValue(dbSDK.ref(db, ".info/serverTimeOffset"), s => offset = s.val() || 0);
    dbSDK.onValue(dbSDK.ref(db, ".info/connected"), s => {
      connected = s.val() === true;
      if (!enabled()) return;
      if (!connected) {stop(); clear("Waiting for a connection to Firebase…");}
      else if (!running) sync(true);
    });
    if (!enabled()) dbSDK.goOffline(db);
    return client;
  }
  function connect() {
    if (!connection) connection = startFirebase().catch(e => {connection = null; throw e;});
    return connection;
  }

  // Server timestamps and a single multi-path write coordinate overlapping tabs.
  async function checkIn(c, epoch) {
    const {at, readValue, write, me, dbSDK:f} = c;
    for (let attempt = 0; attempt < 2; attempt++) {
      let last;
      try {
        last = await readValue(at(me));
        ok("SESSION");
      } catch(e) {problem("SESSION",e); return;}
      if (!enabled() || epoch !== generation) return;
      const now = stamp(), newSession = !last?.key || now - last.seen >= idle;
      const key = newSession ? crypto.randomUUID() : last.key;
      const change = {
        [me + "/seen"]: f.serverTimestamp(), [me + "/key"]: key,
        ["active/" + key]: f.serverTimestamp()
      };
      if (newSession) {
        change[me + "/day"] = dayKey(now);
        change.visits = f.increment(1);
        change["days/" + dayKey(now)] = f.increment(1);
      }
      try {
        await write(change);
        ok("VISIT"); ok("PULSE");
        return;
      }
      catch (e) {
        // Another tab may already have started this session. Re-read its key.
        if (attempt || !/permission/i.test(String(e.code) + e.message)) {
          problem(newSession ? "VISIT" : "PULSE",e);
          return;
        }
      }
    }
  }

  function watch(c) {
    if (stopWatch.length && !issues.has("ONLINE") && !issues.has("TOTAL") && stamp() - listenersAt < 240000) return;
    stop();
    const {at, dbSDK:f} = c;
    listenersAt = stamp();
    const active = f.query(at("active"), f.orderByValue(), f.startAt(listenersAt - lifetime));
    stopWatch.push(f.onValue(active, s => {
      live = s.val() || {}; ok("ONLINE"); paint();
    }, error => {live = null; problem("ONLINE",error); paint();}));
    stopWatch.push(f.onValue(at("visits"), s => {
      total = s.val() || 0; ok("TOTAL"); paint();
    }, error => {total = null; problem("TOTAL",error); paint();}));
    expiryTimer = setInterval(paint, 5000);
  }

  async function details(c) {
    if (!info.open || !enabled()) return;
    const {at, dbSDK:f, readValue} = c;
    const epoch = generation;
    async function metric(code, path) {
      try { const val = await readValue(path); ok(code); return val; }
      catch (e) { if(epoch === generation) problem(code,e); return undefined; }
    }
    const [today, seconds, buckets, plays] = await Promise.all([
      metric("TODAY",at("days/" + dayKey(stamp()))), metric("TIME",at("seconds")),
      metric("RATING",at("ratings")), metric("TOP",f.query(at("plays"), f.orderByValue(), f.limitToLast(3)))
    ]);
    if (!enabled() || epoch !== generation) return;
    $("#wwDay").textContent = today === undefined ? "—" : fmt(today || 0);
    $("#wwTime").textContent = seconds === undefined ? "—" : (seconds || 0) < 60 ? (seconds || 0) + " sec" : hours(seconds);
    let sum = 0, count = 0;
    for (let i = 1; i <= 5; i++) {
      const n = buckets?.["s" + i] || 0;
      sum += i*n;
      count += n;
    }
    $("#wwAverage").textContent = buckets === undefined ? "—" : count ? (sum / count).toFixed(1) + " / 5 · " + fmt(count) : "No ratings yet";
    const best = Object.entries(plays || {}).filter(([k]) => tracks.has(k)).sort((a,b) => b[1]-a[1]);
    $("#wwPopular").innerHTML = plays === undefined ? "<small>Unavailable</small>" : best.map(([key,n]) => {
      const t = tracks.get(key);
      return '<button data-popular="'+safe(key)+'"><span>'+safe(t.book.n + " · " + t.label)+
        '</span><small>'+fmt(n)+(n===1?" play":" plays")+'</small></button>';
    }).join("") || "<small>Waiting for the first play.</small>";
  }

  async function sync(force = false) {
    if (!enabled() || running || !visible() || (!force && Date.now()-lastSync < 12000)) return;
    const epoch = generation;
    running = true;
    const waiting = setTimeout(() => {
      if (enabled() && !button.classList.contains("live")) clear("Statistics are taking longer than expected. Check your internet connection.");
    }, 12000);
    try {
      const c = await connect();
      ok("AUTH");
      if (!enabled() || epoch !== generation) return;
      await checkIn(c, epoch);
      if (!enabled() || epoch !== generation || !visible()) return;
      lastSync = Date.now();
      watch(c);
      await details(c);
      flush();
    } catch (e) {if (epoch === generation) problem(client ? "SESSION" : "AUTH",e);}
    finally {clearTimeout(waiting); running = false;}
  }

  // Count wall time only while the audio timeline is advancing. Discard seek jumps.
  function sample() {
    const now = performance.now(), pos = audio.currentTime;
    const t = current?.key || null;
    if (played !== t) {played = t; counted = false; playedSeconds = 0; lastWall = 0;}
    if (lastWall && t && enabled() && !audio.seeking) {
      const dt = Math.min(60, (now-lastWall)/1000);
      const advance = (pos-lastAudio)/(audio.playbackRate || 1);
      const elapsed = advance > 0 && advance <= dt + 1 ? Math.min(dt,advance) : 0;
      unreported += elapsed;
      playedSeconds += elapsed;
      if (!counted && playedSeconds >= 10) {
        counted = true;
        pendingPlays.set(t,(pendingPlays.get(t)||0)+1);
        flush();
      }
    }
    lastWall = audio.paused || audio.seeking ? 0 : now;
    lastAudio = pos;
  }
  async function flush() {
    if (sending || !enabled() || !client || !connected) return;
    const {dbSDK:f, write} = client;
    const seconds = Math.min(120,Math.floor(unreported));
    const update = {};
    if (seconds) update.seconds = f.increment(seconds);
    const keys = [...pendingPlays.keys()];
    for (const k of keys) update["plays/" + k] = f.increment(1);
    if (!Object.keys(update).length) return;
    sending = true;
    unreported -= seconds;
    for (const k of keys) {
      const n = pendingPlays.get(k);
      if (n > 1) pendingPlays.set(k,n-1);
      else pendingPlays.delete(k);
    }
    try {await write(update); ok("AUDIO");}
    catch(e) {problem("AUDIO",e);}
    finally {sending = false;}
  }
  for (const event of ["playing","timeupdate","pause","ended","seeking","seeked","ratechange"])
    audio.addEventListener(event,sample);
  audio.addEventListener("playing", () => sync());
  audio.addEventListener("pause", () => flush());
  window.addEventListener("pagehide", () => flush());
  window.addEventListener("ww:rating",async event => {
    const rating = event.detail;
    if (!enabled() || !Number.isInteger(rating) || rating < 1 || rating > 5) return;
    try {
      const c = await connect();
      if (!enabled()) return;
      const session = await c.readValue(c.at(c.me));
      if (!session || session.rated) return;
      if (!enabled()) return;
      await c.write({[c.me+"/rated"]:true, ["ratings/s"+rating]:c.dbSDK.increment(1)});
      ok("VOTE");
    } catch (e) {problem("VOTE",e);}
  });

  $("#wwPopular").onclick = e => {
    const key = e.target.closest("button")?.dataset.popular;
    if (key && tracks.has(key)) {info.close(); play(tracks.get(key));}
  };
  button.onclick = () => {
    info.showModal();
    if (enabled() && client && connected) details(client).catch(e => problem("TOP",e));
    sync();
  };
  const retry = $("#wwRetry");
  if (retry) retry.onclick = async () => {
    if (!enabled() || running) return;
    retry.disabled = true;
    try {
      if (client?.user?.getIdToken) await client.user.getIdToken(true);
      stop();
      await sync(true);
    } catch(e) { problem("AUTH",e); }
    finally {retry.disabled = false;}
  };
  function preference() {
    issues.clear();
    if (retry) retry.hidden = true;
    generation++;
    stop();
    if (!enabled()) {
      if (client) client.dbSDK.goOffline(client.db);
      unreported = playedSeconds = lastWall = 0;
      pendingPlays.clear();
      clear(hasPage ? "Counting is off on this browser. Previous activity expires from the online count within 90 seconds." :
        "Local preview. Open the published site to see visitor counts.");
      return;
    }
    clear("Connecting to the library…");
    if (client) client.dbSDK.goOnline(client.db);
    sync(true);
  }
  $("#wwOpt").hidden = !hasPage;
  allow.checked = read("allowStats", true);
  allow.onchange = () => {store("allowStats",allow.checked); preference();};
  window.addEventListener("storage", e => {
    if (e.key === pref+"allowStats") {allow.checked = read("allowStats",true); preference();}
  });
  window.addEventListener("online", () => sync(true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {flush(); if (audio.paused) stop();}
    else sync(true);
  });
  setInterval(() => {if (visible()) sync(true); else stop();},45000);
  preference();
})();
