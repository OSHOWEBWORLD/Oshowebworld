"use strict";
(() => {
  const icon = d => '<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
  const guide = icon("M3 18V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4z M8 10h8m-8 4h5");
  const pen = icon("M4 20l1-5L17 3l4 4L9 19zM14 6l4 4M14 20h7");
  const close = icon("M6 6l12 12M18 6L6 18");
  const spark = icon("M10 3q1 9 8 10-7 1-8 9-1-8-8-9 7-1 8-10ZM19 2v6m-3-3h6");
  $("main").insertAdjacentHTML("afterbegin", `
    <section class="ww-bar" aria-label="Community">
      <div><button class="ww-ask" data-guide aria-haspopup="dialog">${guide} Ask the guide</button>
      <button data-comment aria-haspopup="dialog">${pen} Feedback</button></div>
      <button id="wwStats" aria-haspopup="dialog"><i></i><span id="wwNow">Visitor counts</span><span id="wwVisits"></span></button>
    </section>`);
  $("#rdMove").insertAdjacentHTML("afterbegin",`<button class="ico" data-guide aria-label="Ask about this discourse" title="Ask the guide">${guide}</button>`);
  document.body.insertAdjacentHTML("beforeend",`
  <dialog class="ww" id="wwChat" aria-labelledby="wwTitle">
    <div class="ww-head"><span class="ww-symbol">${spark}</span><div><h2 id="wwTitle">Library guide</h2><small>Search in English or Hindi</small></div>
      <button class="ico" id="wwReset" title="Clear chat" aria-label="Clear chat">${icon("M4 10a8 8 0 1 1 1 7M4 4v6h6")}</button>
      <button class="ico" data-dismiss aria-label="Close guide">${close}</button></div>
    <div role="log" aria-label="Guide replies" id="wwLog"></div>
    <div class="ww-foot"><div id="wwOptions"></div>
      <form id="wwPrompt"><input id="wwInput" aria-label="Ask the library guide" placeholder="Try “Maha Geeta 4 transcript”" maxlength="200" autocomplete="off" required>
      <button aria-label="Send question">${icon("M12 20V4M5 11l7-7 7 7")}</button></form>
      <div class="ww-note">Searches titles and links on this device. <button data-comment>Give feedback</button></div>
    </div>
  </dialog>`);
  const chat = $("#wwChat"), log = $("#wwLog"), input = $("#wwInput");
  let context = null, talk = null, started = false, source = null;
  const all = [...tracks.values()].filter(t => t.num);
  const topics = [
    [/^(meditation|meditate|dhyan|ध्यान)$/, "dhyan", "Meditation", "Try Dhyan-Sutra for a series devoted to meditation."],
    [/^(love|prem|प्रेम)$/, "prem", "Love", "Prem Darshan is one place to start exploring love."],
    [/^(witness|witnessing|awareness|sakshi|साक्षी|साक्षीभाव)$/, "sakshi", "Witnessing", "Witnessing means noticing thoughts and feelings as they arise. Try Maha Geeta 4 or 8."],
    [/^(peace|shanti|शांति)$/, "shanti", "Peace", "Sukh Aur Shanti explores happiness and peace."],
    [/^(death|mrityu|मृत्यु)$/, "mrityu", "Death", "Try Main Mrityu Sikhata Hun."],
    [/^(buddha|बुद्ध|बुद्धा)$/, "buddha", "Buddha", "The catalogue groups these talks under Buddha."],
    [/^(kabir|कबीर)$/, "kabir", "Kabir", "Here are series from the Kabir collection."],
  ];
  function bubble(html, me=false) {
    const el = document.createElement("div");
    el.className = me ? "ww-me" : "ww-answer";
    el.innerHTML = html;
    log.append(el);
    while (log.children.length > 40) log.firstChild.remove();
    log.scrollTop = log.scrollTop + el.getBoundingClientRect().top - log.getBoundingClientRect().top - 12;
  }
  function options(list) {
    $("#wwOptions").innerHTML = list.map(v => `<button data-question="${safe(v)}">${safe(v)}</button>`).join("");
  }
  const examples = ["Ashtavakra Gita", "Meditation", "साक्षी", "How to read"];
  function cardFor(t) {
    const authors = Object.entries(t.refs || {}).map(([k,v]) =>
      `<a target="_blank" rel="noopener noreferrer" href="${safe(v)}">${names[k]} ↗</a>`).join("");
    return `<div class="ww-result"><small>${safe(t.book.n)} · ${t.label} · ${clock(t.dur)}</small>
      ${t.title ? '<strong>'+safe(t.title)+'</strong>' : ''}
      <div><button data-listen="${t.key}">${icons.play} Play</button>
      ${t.refs ? `<button data-text="${t.key}">${bookIcon} Transcript</button>` : '<small>No transcript linked</small>'}
      <button data-browse="${t.book.id}">Series</button></div>
      ${authors ? '<div class="ww-editions">'+authors+'</div>' : ''}</div>`;
  }
  function showTalk(t, intro="") {
    talk=t; context=t.book;
    bubble(intro + cardFor(t));
    options(["Next talk", "Previous talk", "Series details", "How to read"]);
  }
  function showSeries(b, texts=false) {
    context=b; talk=null;
    const first = texts ? b.readable[0] : b.t[0];
    const about = b.id === 100 ? "Osho discusses the dialogue between Ashtavakra and King Janaka about self-knowledge and freedom. " : "";
    bubble(`<strong>${safe(b.n)}</strong> · ${safe(b.h || b.tag)}<br>${about}${b.t.filter(t=>t.num).length} discourses, ${b.readable.length} linked transcripts. ${first ? 'Here’s the first '+(texts?'with a transcript':'recording')+'.'+cardFor(first) : 'No transcript is linked for this series.'}`);
    talk=first;
    options(["Discourse 2", "Next talk", "How to read"]);
  }
  function welcome() {
    log.replaceChildren(); input.value="";
    source=reading || selected || current;
    context=source?.book || selected || null;
    talk=source?.book ? source : null;
    started=true;
    bubble("Which discourse are you looking for? I can find a series, play a talk or open a published Hindi transcript.");
    if(talk) showTalk(talk, reading ? "You’re reading" : "In the player");
    else if(context) showSeries(context);
    else options(examples);
  }
  function answer(raw) {
    const text = raw.trim();
    if (!text) return;
    bubble(safe(text), true);
    input.value="";
    options(examples);
    const words=text.toLowerCase().normalize("NFC").replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406))
      .replace(/[^\p{L}\p{N}\p{M}]+/gu," ").trim();
    const key=norm(words);
    if (/^(hi|hello|help|hey|नमस्ते|howtoread|howtofindtranscripts?)$/.test(key))
      return bubble("Enter a series and number, like “अष्टावक्र ४”. Choose Transcript to read it, or use a source link to open another edition. To find a phrase inside a chapter, use Find on Page on the source website. I can’t search the full text of external pages.");
    if (/^(next|previous|prev|अगला|पिछला)(talk|discourse|प्रवचन)?$/.test(key)) {
      const other=talk?.book.t[talk.i+(/^(next|अगला)/.test(key)?1:-1)];
      if(other) return showTalk(other);
      return bubble(talk?"There’s no further recording in that direction.":"Choose a talk first, for example “Dhyan Sutra 1”.");
    }
    if(key==="seriesdetails" && context) return showSeries(context);
    if(/^(nowplaying|current|currenttalk|this|thistranscript|currenttranscript|thisdiscourse)$/.test(key)) {
      const t=reading||current||talk;
      return t?showTalk(t):bubble("Pick a recording or open a transcript first.");
    }
    const texts = /transcri|लिपि|पाठ|\bread\b/.test(words);
    const n=words.match(/\d+/)?.[0];
    const omit=new Set("i me am show give need can you get want what where is find see a the an for of from in please read open play listen to talk talks discourse discourses transcript transcripts transcription transcriptions text hindi series chapter number no part about on how many are there does have osho explain tell which audiobook has मुझे का की के में दिखाओ प्रवचन पाठ सुनाओ और ओशो".split(" "));
    let k=norm(words.split(" ").filter(w=>!omit.has(w)).join(" ")).replace(/\d+/g,"");
    if(!k && n==null && talk && texts) return showTalk(talk);
    if(!k && n==null && texts && !context)
      return bubble("There are "+fmt(readCount)+" linked Hindi transcripts. Try “Maha Geeta 4 transcript” or use the Transcripts filter in the library.");
    const topic=topics.find(([re])=>re.test(k));
    if(topic) k=topic[1];
    const titleKey = norm(words).replace(/\d+/g,"");
    const exact = library.find(b=>[b.n,b.h].some(v=>v && norm(v)===titleKey));
    let books = exact ? [exact] : k ? library.filter(b=>b.key.includes(k)) : (context && (n!=null || texts) ? [context] : []);
    if(!exact && /^(ashtavakra|astavakra|ashtawakra|ashtavakra(geeta|gita|mahageeta|mahagita)|अष्टावक्र(गीता|महागीता)?|mahageeta|mahagita|महागीता)$/.test(k)) books=[featured];
    books.sort((a,b)=>Number(norm(b.n)===k)-Number(norm(a.n)===k));
    if(topic) {
      const recommended = {dhyan:32, prem:130, sakshi:155, shanti:166, mrityu:106}[k];
      if(recommended) books.sort((a,b)=>Number(b.id===recommended)-Number(a.id===recommended));
    }
    if ((!topic || n!=null) && (books.length===1 || (books.length && norm(books[0].n)===k))) {
      const b=books[0];
      if(n==null) return showSeries(b,texts);
      const t=b.t.find(t=>t.num===Number(n));
      if(t) return showTalk(t);
      context=b; talk=null;
      return bubble(`I can’t find discourse ${safe(n)} in ${safe(b.n)}. <button data-browse="${b.id}">See available recordings</button>`);
    }
    let matches = k ? all.filter(t=>t.title && (norm(t.title).includes(k) || (titleKey && norm(t.title)===titleKey)) && (!texts||t.refs) && (n==null || t.num===Number(n))) : [];
    if(topic && k==="sakshi" && n==null) matches=[featured.t[3],featured.t[7]];
    if(!books.length && matches.length===1) return showTalk(matches[0]);
    if(!books.length && !matches.length) {
      if(n!=null && !k) return bubble("Which series do you mean? Include its name with the number.");
      return bubble("I couldn’t match that to a title. Try a series name, a topic like “love”, or a numbered talk like “Maha Geeta 8”. I can’t identify a passage from a quote alone.");
    }
    context=null; talk=null;
    const choices=books.slice(0,4).map(b=>`<button class="ww-choice" data-pick="${b.id}" data-number="${n||''}" data-texts="${+texts}">${safe(b.n)} <small>${b.readable.length} texts ›</small></button>`).join("");
    bubble((topic ? topic[3] : "Select a match to explore it.")+choices+matches.slice(0,2).map(cardFor).join(""));
  }
  document.addEventListener("click",e=>{
    if(!e.target.closest("[data-guide]")) return;
    chat.showModal();
    if(!started || source!==(reading || selected || current)) welcome();
    if(innerWidth>700) input.focus();
  });
  $("#wwReset").onclick=welcome;
  $("#wwPrompt").onsubmit=e=>{e.preventDefault(); answer(input.value)};
  chat.onclick=e=>{
    const b=e.target.closest("button");
    if(!b) return;
    const d=b.dataset;
    if(b.hasAttribute("data-comment")) {
      const t=talk || context;
      b.dataset.related=t?.book ? t.book.n+" · "+t.label+(t.title?" · "+t.title:"") : t?.n || "";
    }
    if(d.question) answer(d.question);
    if(d.pick) {
      const s=series.get(+d.pick);
      if(d.number) answer(s.n+" "+d.number);
      else {bubble(safe(s.n),true);showSeries(s,!!+d.texts)}
    }
    if(d.listen || d.text || d.browse) {
      chat.close();
      if(d.listen) {if(reading && reading.key!==d.listen) closeRead(); play(tracks.get(d.listen))}
      if(d.text) openReader(tracks.get(d.text));
      if(d.browse) {resetFilter();openSeries(d.browse)}
    }
  };
})();
