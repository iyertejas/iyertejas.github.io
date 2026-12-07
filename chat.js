/* Course assistant panel for the bandits course pages.
   The questions go to a small Cloudflare Worker (_tools/course-chat), which answers only
   from the course pages and shows an answer only if it quotes the notes correctly;
   otherwise it suggests emailing the lecturer. The conversation is kept in sessionStorage,
   so it survives following a source link to another page of the course. */
(() => {
"use strict";
const me = document.currentScript;
const ENDPOINT = me && me.dataset.endpoint;
const PAGE = me && me.dataset.page;
if (!ENDPOINT) return;

const KEY = "course-chat-v1";
const store = {
  load(){ try { return JSON.parse(sessionStorage.getItem(KEY)) || { open:false, messages:[] }; } catch { return { open:false, messages:[] }; } },
  save(s){ try { sessionStorage.setItem(KEY, JSON.stringify({ open:s.open, messages:s.messages.slice(-20) })); } catch {} }
};
const state = store.load();

/* ----- maths: KaTeX is already on the notes pages; load it on the others when first needed ----- */
const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
let katexReady = null;
function loadKatex(){
  if (window.renderMathInElement) return Promise.resolve();
  if (katexReady) return katexReady;
  const add = (tag, attrs) => new Promise((ok, fail) => {
    const el = document.createElement(tag);
    Object.assign(el, attrs, { crossOrigin:"anonymous", onload:ok, onerror:fail });
    document.head.appendChild(el);
  });
  katexReady = add("link", { rel:"stylesheet", href:KATEX + "katex.min.css" })
    .then(() => add("script", { src:KATEX + "katex.min.js" }))
    .then(() => add("script", { src:KATEX + "contrib/auto-render.min.js" }))
    .catch(() => {});
  return katexReady;
}
function typeset(el){
  loadKatex().then(() => {
    if (window.renderMathInElement) window.renderMathInElement(el, {
      delimiters:[{left:"\\[",right:"\\]",display:true},{left:"\\(",right:"\\)",display:false},{left:"$$",right:"$$",display:true}],
      throwOnError:false
    });
  });
}

/* ----- text: paragraphs and **bold** only, built as DOM nodes (never innerHTML) ----- */
function rich(text){
  const frag = document.createDocumentFragment();
  for (const para of text.split(/\n\s*\n/)) {
    const p = document.createElement("p");
    para.split(/\*\*(.+?)\*\*/gs).forEach((bit, i) => {
      if (i % 2) { const b = document.createElement("strong"); b.textContent = bit; p.appendChild(b); }
      else p.appendChild(document.createTextNode(bit));
    });
    frag.appendChild(p);
  }
  return frag;
}

/* ----- the panel ----- */
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

const opener = el("button", "cchat-open", "Ask about the notes");
opener.type = "button";
opener.setAttribute("aria-controls", "cchat");

const panel = el("div", "cchat");
panel.id = "cchat";
panel.setAttribute("role", "region");
panel.setAttribute("aria-label", "Course assistant");
panel.hidden = true;

const head = el("div", "cchat-head");
head.appendChild(el("h2", null, "Course assistant"));
const closer = el("button", "cchat-close", "Close");
closer.type = "button";
head.appendChild(closer);

const intro = el("p", "cchat-intro",
  "An AI model that answers only from the course notes, sheets and solutions, and links the passage it used. " +
  "It can be wrong: the notes are the reference. Questions are not stored.");

const log = el("div", "cchat-log");
log.setAttribute("aria-live", "polite");

const form = el("form", "cchat-form");
const input = el("textarea");
input.rows = 2;
input.maxLength = 1200;
input.placeholder = "For example: why does Thompson sampling explore?";
input.setAttribute("aria-label", "Your question");
const send = el("button", null, "Ask");
send.type = "submit";
form.append(input, send);

panel.append(head, intro, log, form);
document.body.append(opener, panel);

function sameCourse(url){ return /^course-rl-2026[\w-]*\.html(#.*)?$/.test(url); }

function sourceLinks(sources){
  const p = el("p", "cchat-src");
  p.appendChild(document.createTextNode("From "));
  sources.forEach((s, i) => {
    if (i) p.appendChild(document.createTextNode(i === sources.length - 1 ? " and " : ", "));
    const a = el("a", null, s.label);
    const onPage = s.url.split("#")[0] === PAGE;
    a.href = onPage && s.url.includes("#") ? "#" + s.url.split("#")[1] : (sameCourse(s.url) ? s.url : "#");
    a.title = "“" + s.quote + "”";
    a.addEventListener("click", () => { if (onPage && window.matchMedia("(max-width:640px)").matches) setOpen(false, false); });
    p.appendChild(a);
    if (!onPage) p.appendChild(document.createTextNode(" (" + s.pageTitle + ")"));
  });
  p.appendChild(document.createTextNode("."));
  return p;
}

function render(m){
  const box = el("div", "cchat-msg " + (m.role === "user" ? "cchat-user" : "cchat-bot" + (m.kind ? " cchat-" + m.kind : "")));
  if (m.role === "user") box.appendChild(el("p", null, m.content));
  else {
    box.appendChild(rich(m.content));
    if (m.sources && m.sources.length) box.appendChild(sourceLinks(m.sources));
    if (/\\\(|\\\[|\$\$/.test(m.content)) typeset(box);
  }
  log.appendChild(box);
  return box;
}

function setOpen(open, focus = true){
  state.open = open;
  panel.hidden = !open;
  opener.hidden = open;
  opener.setAttribute("aria-expanded", String(open));
  store.save(state);
  if (open) log.scrollTop = log.scrollHeight;
  if (focus) (open ? input : opener).focus({ preventScroll:true });
}

opener.addEventListener("click", () => setOpen(true));
closer.addEventListener("click", () => setOpen(false));
panel.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
});

let busy = false;
form.addEventListener("submit", async e => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q || busy) return;
  busy = true; send.disabled = true;
  input.value = "";
  const user = { role:"user", content:q };
  state.messages.push(user); render(user); store.save(state);
  const wait = el("p", "cchat-wait", "Searching the notes…");
  log.appendChild(wait); log.scrollTop = log.scrollHeight;
  // Say what is happening during the wait, roughly in step with the Worker.
  const stages = [[2500, "Writing an answer…"], [9000, "Checking the answer against the notes…"]];
  const timers = stages.map(([ms, text]) => setTimeout(() => { wait.textContent = text; }, ms));

  let reply;
  try {
    const res = await fetch(ENDPOINT.replace(/\/$/, "") + "/chat", {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body:JSON.stringify({
        page: PAGE,
        // Only the text goes to the model; for earlier answers, without their sources.
        messages: state.messages.slice(-8).map(m => ({ role:m.role, content:m.content }))
      })
    });
    const r = await res.json();
    if (r.status === "answer") reply = { role:"assistant", content:r.answer, sources:r.sources };
    else reply = { role:"assistant", content:r.message || "Something went wrong.", kind: r.status === "fallback" ? "fallback" : "note" };
  } catch {
    reply = { role:"assistant", content:"The assistant could not be reached. Please try again later.", kind:"note" };
  }
  timers.forEach(clearTimeout);
  wait.remove();
  state.messages.push(reply); store.save(state);
  render(reply);
  log.scrollTop = log.scrollHeight;
  busy = false; send.disabled = false;
  input.focus({ preventScroll:true });
});

state.messages.forEach(render);
setOpen(!!state.open, false);
})();
