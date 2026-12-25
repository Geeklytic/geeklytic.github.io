// The two pages of /studio. Colours follow guides/guides.css.
const css = `
:root{color-scheme:dark;--bg:oklch(0.16 0.028 255);--ink:oklch(0.95 0.01 245);--soft:oklch(0.78 0.024 250);--line:oklch(0.34 0.025 254);--card:oklch(0.21 0.03 254);--go:oklch(0.79 0.139 180);--warn:oklch(0.82 0.13 80)}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,"Noto Sans Devanagari",sans-serif}
main{max-width:860px;margin:auto;padding:20px 16px 80px}
h1{font-size:26px;margin:0}h2{font-size:20px;line-height:1.25;margin:0}h3{font-size:16px;margin:24px 0 8px}
p{margin:0}.soft{color:var(--soft)}
button,.pick,input,textarea,select{font:inherit;color:inherit;min-height:44px;border-radius:6px;border:1px solid var(--line);background:var(--card);padding:8px 14px}
button,.pick{cursor:pointer}.pick{display:inline-flex;align-items:center}.main{background:var(--go);color:oklch(0.18 0.03 200);border-color:var(--go);font-weight:600}
:focus-visible,.pick:focus-within{outline:3px solid var(--go);outline-offset:2px}
.pick input{position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0}
textarea{width:100%;min-height:90px;resize:vertical}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.top{justify-content:space-between;margin-bottom:16px}
#said{min-height:1.6em;margin:12px 0}
.reel{border-top:1px solid var(--line)}
summary{cursor:pointer;padding:16px 0;list-style:none;display:grid;grid-template-columns:1fr auto;gap:2px 14px;align-items:center}
summary::-webkit-details-marker{display:none}
.tag{font-size:14px;border:1px solid var(--line);border-radius:6px;padding:3px 9px;white-space:nowrap}
.tag[data-s="Script approved"],.tag[data-s="Video approved"]{border-color:var(--go);color:var(--go)}.tag[data-s="Changes needed"]{border-color:var(--warn);color:var(--warn)}.tag[data-s="Posted"]{color:var(--soft)}
.body{padding:0 0 28px}
.scenes{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.scenes li{display:grid;grid-template-columns:132px 1fr;gap:14px;align-items:start}.scenes.words li{grid-template-columns:1fr}
.still{width:132px;aspect-ratio:9/16;border-radius:6px;background-color:var(--card);background-repeat:no-repeat}
.who{font-weight:600}.who[data-w=S]{color:var(--warn)}.who[data-w=P]{color:var(--go)}
.line{font-size:18px}.screen{font-size:15px;color:var(--soft)}
video{display:block;width:min(100%,300px);aspect-ratio:9/16;background:#000;border-radius:8px;margin-bottom:12px}
.cap{white-space:pre-wrap;background:var(--card);padding:12px 14px;border-radius:6px;margin-bottom:10px;overflow-wrap:anywhere}
code{overflow-wrap:anywhere}
.login{max-width:360px;margin:16vh auto 0;display:grid;gap:14px}.login input{width:100%}
`;

const head = (nonce, title) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${title}</title><style nonce="${nonce}">${css}</style></head><body>`;

export const loginPage = (nonce, message = "", closed = false) => `${head(nonce, "Studio sign in")}
<main><form class="login" method="post" action="/studio/login"><h1>Geeklytic Labs studio</h1>
<p role="alert">${message}</p>
${closed ? "" : `<label>Password<input name="password" type="password" autocomplete="current-password" required autofocus></label>
<button class="main">Sign in</button>`}</form></main></body></html>`;

// Kept as text: Cloudflare's bundler renames things inside functions, which breaks a script sent to the browser.
const client = String.raw`(() => {
  const $ = (id) => document.getElementById(id);
  const STATUSES = ["To review", "Script approved", "Changes needed", "Video approved", "Posted"];
  const NAMES = { P: "Pintu", S: "Sharma ji", V: "Voiceover" };
  const PIECE = 600000; // bytes, divisible by 3 so the pieces join cleanly
  let reels = [];

  const say = (text) => { $("said").textContent = text; };
  function el(tag, props = {}, ...children) {
    const { data, ...rest } = props;
    const node = Object.assign(document.createElement(tag), rest);
    Object.assign(node.dataset, data);
    node.append(...children);
    return node;
  }
  async function call(path, options) {
    const reply = await fetch("/studio/api/" + path, options);
    if (reply.status === 401) location.reload();
    if (!reply.ok) throw new Error(await reply.text());
    return reply;
  }
  const put = (path, body) => call(path, { method: "PUT", body });
  const day = (date) => new Date(date + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

  async function copy(text, done) {
    try { await navigator.clipboard.writeText(text); say(done); }
    catch { say("Copying was blocked by the browser."); }
  }

  async function sendVideo(reel, file) {
    const total = Math.ceil(file.size / PIECE);
    if (file.type !== "video/mp4") throw new Error("Choose an .mp4 file.");
    if (total > 100) throw new Error("That video is over 60 MB.");
    for (let n = 0; n < total; n++) {
      say("Uploading " + reel.name + ": " + (Math.round((n / total) * 100)) + "%");
      const text = await new Promise((ok, bad) => {
        const reader = new FileReader();
        reader.onload = () => ok(reader.result.split(",")[1]);
        reader.onerror = () => bad(new Error("Could not read the file."));
        reader.readAsDataURL(file.slice(n * PIECE, (n + 1) * PIECE));
      });
      await put("video/" + reel.id + "/" + n + "?total=" + total, text);
    }
    reel.video = total;
    say("" + reel.name + ": video uploaded.");
  }
  async function showVideo(reel, place) {
    if (!reel.video) return;
    place.textContent = "Loading the video…";
    const parts = await Promise.all([...Array(reel.video).keys()].map(async (n) => {
      const text = atob(await (await call("video/" + reel.id + "/" + n)).text());
      return Uint8Array.from(text, (c) => c.charCodeAt(0));
    }));
    const src = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
    place.replaceChildren(el("video", { controls: true, playsInline: true, src }));
  }

  function fill(reel, box, tag) {
    const place = el("div");
    const load = () => showVideo(reel, place).catch((e) => { place.textContent = e.message; });
    const file = el("input", { type: "file", accept: "video/mp4" });
    file.onchange = async () => {
      if (!file.files[0]) return;
      try { await sendVideo(reel, file.files[0]); await load(); } catch (e) { say(e.message); }
      file.value = "";
    };
    load();

    const list = el("ol", { className: "scenes" + (reel.stills ? "" : " words") });
    const stills = [];
    reel.scenes.forEach((s, i) => {
      const words = el("div", {},
        el("p", { className: "who", data: { w: s.who } }, "" + (i + 1) + ". " + (NAMES[s.who] || s.who)),
        el("p", { className: "line", lang: "hi" }, s.say));
      if (s.title) words.append(el("p", { className: "screen" }, "On screen: " + s.title.join(" ")));
      const li = el("li");
      if (reel.stills) { const still = el("div", { className: "still", role: "img", ariaLabel: "Scene " + (i + 1) }); stills.push(still); li.append(still); }
      li.append(words);
      list.append(li);
    });
    if (reel.stills) call("strip/" + reel.id).then((r) => r.text()).then((strip) => stills.forEach((still, i) => {
      still.style.backgroundImage = "url(" + strip + ")";
      still.style.backgroundSize = "" + (stills.length * 100) + "% 100%";
      still.style.backgroundPosition = "" + ((i / Math.max(1, stills.length - 1)) * 100) + "% 0";
    })).catch((e) => say(e.message));

    const note = el("textarea", { value: reel.note, maxLength: 5000 });
    const save = async (status) => {
      if (status === "Changes needed" && !note.value.trim()) { say("Write what should change first."); note.focus(); return; }
      try {
        await put("review/" + reel.id, JSON.stringify({ status, note: note.value }));
        Object.assign(reel, { status, note: note.value });
        tag.textContent = tag.dataset.s = status;
        count();
        say("" + reel.name + ": " + status + ". Saved.");
      } catch (e) { say(e.message); }
    };
    const button = (label, status, main) => el("button", { type: "button", className: main ? "main" : "", onclick: () => save(status || reel.status) }, label);

    box.append(
      el("h3", {}, "Your decision"),
      el("label", {}, "Notes or changes", note),
      el("div", { className: "row" },
        button("Approve script", "Script approved", true), button("Ask for changes", "Changes needed"),
        button("Approve video", "Video approved", true), button("Mark as posted", "Posted"), button("Save note only")),
      el("h3", {}, "Video"), place,
      el("div", { className: "row" }, el("label", { className: "pick" }, reel.video ? "Replace the video" : "Upload the video", file)));
    if (reel.make) box.append(el("p", { className: "soft" }, "Make it on your PC: ", el("code", {}, reel.make)));
    if (reel.info) box.append(el("h3", {}, "Good to know"), el("p", {}, reel.info));
    if (reel.caption) box.append(el("h3", {}, "Caption"), el("p", { className: "cap" }, reel.caption),
      el("button", { type: "button", onclick: () => copy(reel.caption, "Caption copied.") }, "Copy caption"));
    box.append(el("h3", {}, "Script"), list);
  }

  function count() {
    const waiting = reels.filter((r) => r.status === "To review").length;
    $("count").textContent = reels.length ? "" + reels.length + " reels, " + waiting + " waiting for your review" : "No reels yet. Choose Import and pick studio-reels.json from the automation folder.";
  }
  function show() {
    const pick = $("filter").value;
    $("list").replaceChildren(...reels.filter((r) => !pick || r.status === pick).map((reel) => {
      const tag = el("span", { className: "tag", data: { s: reel.status } }, reel.status);
      const box = el("div", { className: "body" });
      const card = el("details", { className: "reel" },
        el("summary", {}, el("h2", {}, reel.name), tag, el("p", { className: "soft" }, "" + (day(reel.date)) + " · " + reel.topic)), box);
      card.ontoggle = () => { if (card.open && !box.childElementCount) fill(reel, box, tag); };
      return card;
    }));
    count();
  }
  async function load() {
    reels = (await (await call("reels")).json()).sort((a, b) => a.date.localeCompare(b.date));
    show();
  }

  $("filter").append(...STATUSES.map((s) => el("option", { value: s }, s)));
  $("filter").onchange = show;
  $("import").onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const all = JSON.parse(await file.text());
      for (const [i, reel] of all.entries()) {
        say("Importing " + (i + 1) + " of " + all.length + "…");
        await put("reel/" + reel.id, JSON.stringify(reel));
      }
      await load();
      say("" + all.length + " reels imported.");
    } catch (e) { say("Import stopped: " + e.message); }
    event.target.value = "";
  };
  $("notes").onclick = () => {
    const text = reels.filter((r) => r.note).map((r) => "" + r.id + " (" + r.status + "): " + r.note).join("\n");
    if (text) copy(text, "Notes copied. Paste them in the chat."); else say("No notes written yet.");
  };
  load().catch((e) => say(e.message));
})();`;

export const studioPage = (nonce) => `${head(nonce, "Geeklytic Labs studio")}
<main><div class="row top"><div><h1>Reels to review</h1><p class="soft" id="count">Loading…</p></div>
<div class="row"><label class="pick">Import<input type="file" id="import" accept=".json"></label><button type="button" id="notes">Copy my notes</button>
<select id="filter" aria-label="Show"><option value="">All reels</option></select></div></div>
<p id="said" role="status"></p><div id="list"></div></main>
<script nonce="${nonce}">${client}</script></body></html>`;
