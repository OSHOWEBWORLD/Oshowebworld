"use strict";
(() => {
  const api = window.WEBWORLD.form;
  const cross='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const heading=(name,id)=>`<div class="ww-head"><h2 id="${id}">${name}</h2><button class="ico" data-dismiss aria-label="Close">${cross}</button></div>`;
  document.body.insertAdjacentHTML("beforeend",`
  <dialog class="ww" id="wwInfo" aria-labelledby="wwInfoTitle">
    ${heading("Visitor counts","wwInfoTitle")}
    <div class="ww-body">
      <p id="wwInfoMsg" role="status">Connecting to the library…</p>
      <button id="wwRetry" class="action" type="button" hidden>Retry statistics</button>
      <div id="wwNumbers" hidden>
        <div class="ww-metrics">
          <div><small>Online now</small><b id="wwOnline">—</b></div>
          <div><small>Visits today · IST</small><b id="wwDay">—</b></div>
          <div><small>Total visits</small><b id="wwTotal">—</b></div>
          <div><small>Listening time</small><b id="wwTime">—</b></div>
        </div>
        <div class="ww-score"><span>Listener rating</span><strong id="wwAverage">—</strong></div>
        <h3>Most played</h3>
        <div id="wwPopular"></div>
      </div>
      <details class="ww-about"><summary>How are these counted?</summary>
        <p>Online counts browsers active in the last 90 seconds. A visible tab or playing audio checks in every 45 seconds. A visit starts after 30 minutes away. Today starts at midnight in India.</p>
        <p>A play counts after 10 seconds of listening. Time excludes pauses and seeking. Figures are approximate. A separate device or private window can count separately.</p>
        <p>Firebase uses an anonymous sign-in, a session ID and check-in times. Shared statistics include play counts per recording, listening time and ratings. Your guide questions, feedback text and bookmarks never go to this database.</p>
      </details>
      <label id="wwOpt"><input type="checkbox" id="wwAllow"> Include this browser in statistics</label>
    </div>
  </dialog>
  <dialog class="ww" id="wwFeedback" aria-labelledby="wwFbTitle">
    ${heading("Share feedback","wwFbTitle")}
    <form class="ww-body" id="wwForm">
      <label>What’s this about?<select id="wwType"><option>General</option><option>Audio</option><option>Transcript</option><option>Suggestion</option></select></label>
      <label id="wwAttach" hidden><input type="checkbox" id="wwInclude"> <span></span></label>
      <fieldset><legend>Rating <small>· Optional</small></legend><div id="wwStars">
      ${[1,2,3,4,5].map(v=>`<button type="button" data-rating="${v}" aria-label="${v} out of 5" aria-pressed="false">★</button>`).join("")}<small id="wwRating"></small></div></fieldset>
      <label>Message<textarea id="wwMessage" rows="4" placeholder="What worked well, or what could we improve?" required minlength="3" maxlength="1200"></textarea></label>
      <small id="wwPrivacy"></small>
      <p id="wwStatus" role="status"></p>
      <div class="between"><button type="button" id="wwCopy">Copy feedback</button><button class="action" id="wwSend">Send feedback</button></div>
    </form>
  </dialog>`);
  const fb=$("#wwFeedback"), form=$("#wwForm"), state=$("#wwStatus"),
    message=$("#wwMessage"), attach=$("#wwAttach"), send=$("#wwSend");
  document.addEventListener("click",e=>{
    if(e.target.closest("[data-dismiss]")) e.target.closest("dialog").close();
    const btn=e.target.closest("[data-comment]");
    if(btn) openFeedback(btn.dataset.related);
  });
  $$(".ww").forEach(dialog=>dialog.addEventListener("click",e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  }));
  // Only a deliberate form submission sends a message. Never retry a POST automatically.
  async function post(d) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const fields = {
        subject: "Osho Webworld · " + d.category,
        category: d.category,
        message: d.message
      };
      if (d.discourse) fields.discourse = d.discourse;
      if (d.rating) fields.rating = d.rating + " / 5";
      const res = await fetch(api, {
        method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(fields), credentials: "omit", referrerPolicy: "strict-origin",
        signal: controller.signal
      });
      if (!res.ok) throw Error(String(res.status));
      const result = await res.json();
      if (result.ok === false || result.errors?.length || result.error) throw Error("rejected");
    } finally { clearTimeout(timer); }
  }
  let rating=null, linked="", pending=false;
  function rate(value) {
    rating=value;
    $$("[data-rating]").forEach(b=>{
      b.classList.toggle("lit",+b.dataset.rating<=rating);
      b.setAttribute("aria-pressed",String(+b.dataset.rating===rating));
    });
    $("#wwRating").textContent=rating?rating+" / 5":"";
  }
  function openFeedback(related) {
    $("#wwChat").close();
    if(!pending && !message.value.trim() && !rating) {
      state.textContent="";
      const t=reading||current;
      linked=related || (t?t.book.n+" · "+t.label+(t.title?" · "+t.title:""):selected?.n||"");
      attach.hidden=!linked; $("#wwInclude").checked=false;
      $("#wwAttach span").textContent="Include "+linked;
      $("#wwType").value=reading?"Transcript":current?"Audio":"General";
    }
    fb.showModal();
  }
  send.hidden = !api;
  $("#wwPrivacy").textContent = "Your feedback goes to the site team through Formspree. Leave out personal details. If statistics are enabled, your first rating also contributes to the public average.";
  $("#wwStars").onclick=e=>{
    const num=Number(e.target.closest("button")?.dataset.rating);
    if(num && !pending)rate(num===rating?null:num);
  };
  function draft(){
    return {category:$("#wwType").value,rating,discourse:$("#wwInclude").checked?linked:"",message:message.value.trim()};
  }
  $("#wwCopy").onclick=async()=>{
    const d=draft();
    if(!d.message){message.focus();state.textContent="Write a message first.";return}
    try {
      await navigator.clipboard.writeText([d.category,d.rating?d.rating+"/5":"",d.discourse,d.message].filter(Boolean).join("\n"));
      state.textContent="Copied to clipboard.";
    } catch {message.focus();message.select();state.textContent="Select Copy to copy the highlighted message."}
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!api||pending) return;
    const d=draft();
    if(d.message.length<3){state.textContent="Please write at least three characters.";return}
    pending=true;
    const controls=[...form.elements];
    controls.forEach(el=>el.disabled=true);
    state.textContent="Sending…";
    try {
      await post(d);
      form.reset();
      rate(null);
      state.textContent="Thank you. Formspree accepted your feedback.";
      if (d.rating) window.dispatchEvent(new CustomEvent("ww:rating", {detail:d.rating}));
    } catch(err) {
      state.textContent = err.message === "429" ? "Too many submissions. Please try again later." :
        "Delivery couldn’t be confirmed. Your message is still here. Please retry later or copy it.";
    } finally {pending=false;controls.forEach(el=>el.disabled=false)}
  };
})();
