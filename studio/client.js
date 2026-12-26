// Script of the admin panel, kept as text: Cloudflare's bundler renames things inside functions,
// which breaks a script sent to the browser. Do not use backticks in it.
export const client = String.raw`(() => {
const $ = (id) => document.getElementById(id);
const NAMES = { P: "Pintu", S: "Sharma ji", V: "Voiceover" };
const REEL_STATES = ["To review", "Script approved", "Changes needed", "Video approved", "Posted"];
const PIECE = 600000; // bytes, divisible by 3 so the pieces join cleanly
let reels = [], items = [], filters = {};

// Every kind of entry and the fields its form shows. A field: [key, label, type or list of choices]
const APPROVAL = ["To review", "Approved", "Rejected"];
const FORMS = {
  task: { one: "task", fields: [["name", "Task", "wide"], ["status", "Status", ["To do", "Done", "Later", "Undecided"]], ["due", "Due", "date"], ["minutes", "Minutes", "number"], ["done", "Done when", "long"], ["note", "Notes", "long"]] },
  program: { one: "program", fields: [["name", "Program", "wide"], ["approval", "Your approval", APPROVAL], ["status", "Sign-up", ["Not applied", "Applied", "Active", "Declined"]], ["priority", "Priority", ["1 Apply now", "2 After first posts", "3 Skip for now"]], ["pays", "What it pays", "text"], ["join", "Sign-up page", "url"], ["mylink", "Your link", "url"], ["steps", "How to sign up", "long"], ["ready", "Have ready", "long"], ["payout", "First payout", "text"], ["cost", "Cost to you", "text"], ["watch", "Watch out for", "long"], ["careful", "Sign-up notes", "long"], ["account", "Account", "text"], ["use", "Use it in", "text"], ["rate", "Rate comes from", "text"], ["source", "Source", "url"]] },
  idea: { one: "idea", fields: [["name", "Hook", "wide"], ["approval", "Your approval", ["To review", "Approved", "Rewrite", "Posted"]], ["topic", "Topic", "text"], ["script", "Script", "long"], ["show", "What to show", "long"], ["caption", "Caption", "long"], ["dm", "Auto-DM message", "long"], ["sends", "Sends people to", "text"], ["youtube", "YouTube last line", "text"], ["disclosure", "Disclosure", "long"]] },
  income: { one: "example", fields: [["name", "What you sell", "wide"], ["value", "Order value (₹)", "number"], ["usd", "Or value in dollars", "number"], ["keep", "You keep (%)", "number"], ["how", "How the example is set", "long"]] },
  earning: { one: "earning", fields: [["name", "From", "wide"], ["date", "Date received", "date"], ["amount", "Amount (₹)", "number"], ["note", "Notes", "long"]] },
  note: { one: "note", fields: [["name", "Title", "wide"], ["body", "Note", "long"]] },
  setting: { one: "settings", fields: [["slot1", "First post time", "time"], ["slot2", "Second post time", "time"], ["target", "Monthly target (₹)", "number"], ["usd", "Rupees per US dollar", "number"], ["buyers", "Buyers per 100 clicks", "number"]] },
};
const RESULTS = [["views", "Views", "number"], ["comments", "Comments", "number"], ["saves", "Saves", "number"], ["visits", "Guide visits", "number"], ["best", "Best platform", ["", "Instagram", "YouTube", "Facebook"]], ["link", "Post link", "url"], ["learned", "What you learned", "long"]];

// ---------- helpers ----------
let quiet;
const say = (text) => { clearTimeout(quiet); $("said").textContent = text; ($("panel").open ? $("panel") : document.body).append($("said")); quiet = setTimeout(() => { $("said").textContent = ""; }, 6000); };
function el(tag, props = {}, ...children) {
  const { data, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  Object.assign(node.dataset, data);
  node.append(...children.filter((c) => c != null));
  return node;
}
async function call(path, options) {
  const reply = await fetch("/studio/api/" + path, options);
  if (reply.status === 401) location.reload();
  if (!reply.ok) throw new Error(await reply.text());
  return reply;
}
const put = (path, body) => call(path, { method: "PUT", body });
const guard = (work) => async (...a) => { try { await work(...a); } catch (e) { say(e.message); } };
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const today = () => iso(new Date());
const addDays = (date, n) => { const d = new Date(date + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
const day = (date, more) => date ? new Date(date + "T12:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", ...more }) : "No date";
const rupees = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
const count = (n) => (n || 0).toLocaleString("en-IN");
const of = (kind) => items.filter((x) => x.kind === kind);
const get = (kind, id) => items.find((x) => x.kind === kind && x.id === id);
const setting = () => ({ slot1: "13:00", slot2: "20:00", target: 25000, usd: 90, buyers: 2, ...get("setting", "main")?.data });
const plan = (reel) => get("plan", reel.id)?.data || {};
const clock = (slot) => { const [h, m] = setting()["slot" + slot].split(":").map(Number); return (h % 12 || 12) + (m ? ":" + pad(m) : "") + (h < 12 ? " am" : " pm"); };
const byDate = (a, b) => (a || "9999").localeCompare(b || "9999");
const planned = () => reels.slice().sort((a, b) => byDate(plan(a).date, plan(b).date) || (plan(a).slot || 0) - (plan(b).slot || 0));

async function save(entries) {
  await put("items?mode=save", JSON.stringify(entries));
  for (const x of entries) {
    const old = get(x.kind, x.id);
    if (old) old.data = x.data; else items.push(x);
  }
}
async function remove(kind, id) {
  await call("item/" + kind + "/" + id, { method: "DELETE" });
  items = items.filter((x) => x.kind !== kind || x.id !== id);
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); say(done); } catch { say("Copying was blocked by the browser."); }
}

// What a reel needs next: [words, colour]
function next(reel) {
  const video = reel.video || reel.src;
  if (reel.status === "Posted") return ["Posted", ""];
  if (reel.status === "Changes needed") return ["Script changes", "bad"];
  if (reel.status === "Video approved") return ["Ready to post", "go"];
  if (video) return ["Review video", "warn"];
  return reel.status === "Script approved" ? ["Make video", "info"] : ["Review script", "warn"];
}
const COLOURS = { Done: "go", Active: "go", Approved: "go", Applied: "info", "To do": "warn", "To review": "warn", Rejected: "bad", Declined: "bad", Rewrite: "bad", Undecided: "info" };
const tag = (words, colour = COLOURS[words] || "") => el("span", { className: "tag " + colour }, words);
const nextTag = (reel) => tag(...next(reel));

function box(title, ...content) {
  const extra = content[0]?.tagName === "BUTTON" ? content.shift() : null;
  return el("section", { className: "box" }, el("header", {}, el("h2", {}, title), extra), ...content);
}
const button = (label, onclick, className = "") => el("button", { type: "button", className, onclick }, label);
const empty = (text) => el("p", { className: "empty" }, text);

// columns: [heading, value or node, class]. On a phone each row becomes a small card.
function table(rows, columns, open) {
  if (!rows.length) return empty("Nothing here yet.");
  const body = rows.map((row) => el("tr", { onclick: () => open(row) }, ...columns.map(([, value, className = ""], i) => {
    const v = value(row);
    return el("td", { className }, i ? (v ?? "") : el("button", { type: "button", className: "link" }, v));
  })));
  return el("div", { className: "scroll" }, el("table", { className: "stack" },
    el("thead", {}, el("tr", {}, ...columns.map(([name, , className = ""]) => el("th", { className, scope: "col" }, name)))), el("tbody", {}, ...body)));
}

// ---------- side panel ----------
function panel(title, ...content) {
  const p = $("panel");
  document.body.append($("said"));
  p.replaceChildren(el("div", { className: "ph" }, el("h2", { id: "panel-title" }, title), button("Close", () => p.close())), el("div", { className: "pb" }, ...content));
  if (!p.open) p.showModal();
  p.scrollTop = 0;
}
function fields(list, values) {
  const inputs = {};
  const form = el("div", { className: "form" }, ...list.map(([key, label, type]) => {
    let input;
    if (Array.isArray(type)) {
      const options = values[key] && !type.includes(values[key]) ? [values[key], ...type] : type;
      input = el("select", {}, ...options.map((o) => el("option", { value: o }, o || "Not set")));
      input.value = values[key] ?? options[0];
    } else if (type === "long") {
      input = el("textarea", { value: values[key] ?? "" });
      input.rows = Math.min(14, 1 + input.value.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 58)), 0));
    } else input = el("input", { type: type === "wide" ? "text" : type, value: values[key] ?? "", step: "any" });
    inputs[key] = [input, type];
    return el("label", { className: type === "long" || type === "wide" || type === "url" ? "wide" : "" }, label, input);
  }));
  const read = () => Object.fromEntries(Object.entries(inputs).map(([key, [input, type]]) => [key, type === "number" ? (input.value === "" ? null : Number(input.value)) : input.value.trim()]).filter(([, v]) => v !== "" && v !== null));
  return [form, read];
}
function edit(kind, item) {
  const { one, fields: list } = FORMS[kind];
  const [form, read] = fields(list, item?.data || (kind === "earning" ? { date: today() } : {}));
  const links = ["join", "mylink", "source"].filter((k) => /^https?:\/\//.test(item?.data[k] || "")).map((k) =>
    el("a", { href: item.data[k], target: "_blank", rel: "noopener noreferrer" }, { join: "Open sign-up page", mylink: "Open your link", source: "Open source" }[k]));
  let sure = false;
  const drop = button("Delete", guard(async () => {
    if (!sure) { sure = true; drop.textContent = "Tap again to delete"; return; }
    await remove(kind, item.id); $("panel").close(); draw(); say("Deleted.");
  }), "plain danger");
  panel(item ? item.data.name || "Settings" : "New " + one,
    links.length ? el("p", { className: "row" }, ...links) : null, links.length ? el("h3", {}, "Details") : null, form,
    el("div", { className: "end" }, button("Save", guard(async () => {
      const data = read();
      if (kind !== "setting" && !data.name) return say("Give it a name first.");
      const id = item?.id || (kind === "setting" ? "main" : kind + "-" + Date.now().toString(36));
      await save([{ kind, id, data }]);
      $("panel").close(); draw(); say("Saved.");
    }), "main"), item && kind !== "setting" ? drop : null));
}
const add = (kind, label) => button(label || "Add " + FORMS[kind].one, () => edit(kind), "main");

// ---------- one reel ----------
async function sendVideo(reel, file) {
  const total = Math.ceil(file.size / PIECE);
  if (file.type !== "video/mp4") throw new Error("Choose an .mp4 file.");
  if (total > 100) throw new Error("That video is over 60 MB.");
  for (let n = 0; n < total; n++) {
    say("Uploading: " + Math.round((n / total) * 100) + "%");
    const text = await new Promise((ok, bad) => {
      const reader = new FileReader();
      reader.onload = () => ok(reader.result.split(",")[1]);
      reader.onerror = () => bad(new Error("Could not read the file."));
      reader.readAsDataURL(file.slice(n * PIECE, (n + 1) * PIECE));
    });
    await put("video/" + reel.id + "/" + n + "?total=" + total, text);
  }
  reel.video = total;
}
async function showVideo(reel, place) {
  if (!reel.video && !reel.src) { place.replaceChildren(); return; }
  let src = reel.src;
  if (reel.video) {
    place.textContent = "Loading the video…";
    const parts = await Promise.all([...Array(reel.video).keys()].map(async (n) => {
      const text = atob(await (await call("video/" + reel.id + "/" + n)).text());
      return Uint8Array.from(text, (c) => c.charCodeAt(0));
    }));
    src = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
  }
  place.replaceChildren(el("video", { controls: true, playsInline: true, preload: "metadata", src }));
}
function openReel(reel) {
  const p = plan(reel);
  const place = el("div");
  const load = guard(() => showVideo(reel, place));
  const file = el("input", { type: "file", accept: "video/mp4" });
  file.onchange = guard(async () => { if (file.files[0]) { await sendVideo(reel, file.files[0]); say("Video uploaded."); draw(); openReel(reel); } });
  const note = el("textarea", { value: reel.note, maxLength: 5000 });
  const decide = (status) => guard(async () => {
    if (status === "Changes needed" && !note.value.trim()) { say("Write what should change first."); note.focus(); return; }
    await put("review/" + reel.id, JSON.stringify({ status, note: note.value }));
    Object.assign(reel, { status, note: note.value });
    if (status === "Posted" && !p.posted) await save([{ kind: "plan", id: reel.id, data: { ...plan(reel), posted: today() } }]);
    draw(); openReel(reel); say(status + ". Saved.");
  });
  const hasVideo = reel.video || reel.src;
  const main = { "Review script": ["Approve script", "Script approved"], "Script changes": ["Approve script", "Script approved"], "Review video": ["Approve video", "Video approved"], "Ready to post": ["Mark as posted", "Posted"] }[next(reel)[0]];
  const others = [["Ask for changes", "Changes needed"], ["Back to review", "To review"]].filter(([, s]) => s !== reel.status);

  const [when, readWhen] = fields([["date", "Post date", "date"], ["slot", "Time", ["1", "2"]]], { date: p.date, slot: String(p.slot || 1) });
  [...when.querySelectorAll("option")].forEach((o) => { o.textContent = clock(o.value); });
  const move = guard(async () => {
    const { date, slot } = readWhen();
    const changed = [{ kind: "plan", id: reel.id, data: { ...plan(reel), date, slot: Number(slot) } }];
    const other = date && reels.find((r) => r !== reel && plan(r).date === date && plan(r).slot === Number(slot));
    if (other && other.status === "Posted") return say("That slot already has a posted reel.");
    if (other) changed.push({ kind: "plan", id: other.id, data: { ...plan(other), date: p.date, slot: p.slot } });
    await save(changed);
    draw(); openReel(reel); say(other ? "Swapped with " + other.name + "." : "Moved.");
  });

  const [numbers, readNumbers] = fields(RESULTS, p);
  const keep = guard(async () => {
    const rest = { ...plan(reel) };
    RESULTS.forEach(([k]) => delete rest[k]);
    await save([{ kind: "plan", id: reel.id, data: { ...rest, ...readNumbers() } }]);
    draw(); say("Results saved.");
  });

  const stills = [];
  const list = el("ol", { className: "scenes" + (reel.stills ? "" : " words") }, ...reel.scenes.map((s, i) => {
    const still = reel.stills ? el("div", { className: "still", role: "img", ariaLabel: "Scene " + (i + 1) }) : null;
    if (still) stills.push(still);
    return el("li", {}, still, el("div", {},
      el("p", { className: "who", data: { w: s.who } }, (i + 1) + ". " + (NAMES[s.who] || s.who)), el("p", { className: "line", lang: "hi" }, s.say),
      s.title ? el("p", { className: "soft" }, "On screen: " + s.title.join(" ")) : null));
  }));
  if (stills.length) guard(async () => {
    const strip = await (await call("strip/" + reel.id)).text();
    stills.forEach((still, i) => {
      still.style.backgroundImage = "url(" + strip + ")";
      still.style.backgroundSize = stills.length * 100 + "% 100%";
      still.style.backgroundPosition = (i / Math.max(1, stills.length - 1)) * 100 + "% 0";
    });
  })();

  const upload = el("label", { className: "pick" }, hasVideo ? "Replace the video" : "Upload the video", file);
  panel(reel.name,
    el("p", { className: "row" }, nextTag(reel), el("span", { className: "soft" }, (p.date ? day(p.date) + ", " + clock(p.slot) : "Not scheduled") + " · " + reel.topic + (reel.look ? " · " + reel.look : ""))),
    el("h3", {}, "Video"), place, el("div", { className: "row" }, upload),
    reel.make && !hasVideo ? el("p", { className: "soft" }, "Make it on your PC: ", el("code", {}, reel.make)) : null,
    el("h3", {}, "Your decision"), el("div", { className: "form" }, el("label", { className: "wide" }, "Notes or changes", note)),
    el("div", { className: "end row" }, main ? button(main[0], decide(main[1]), "main") : null, ...others.map(([label, s]) => button(label, decide(s))), button("Save note", decide(reel.status))),
    reel.info ? el("h3", {}, "Good to know") : null, reel.info ? el("p", {}, reel.info) : null,
    el("h3", {}, "Schedule"), when, el("div", { className: "end" }, button("Save date", move)),
    reel.caption ? el("h3", {}, "Instagram and Facebook caption") : null, reel.caption ? el("p", { className: "pre" }, reel.caption) : null,
    reel.caption ? button("Copy caption", () => copy(reel.caption, "Caption copied.")) : null,
    reel.youtube ? el("h3", {}, "YouTube caption") : null, reel.youtube ? el("p", { className: "pre" }, reel.youtube) : null,
    reel.youtube ? button("Copy YouTube caption", () => copy(reel.youtube, "YouTube caption copied.")) : null,
    reel.tags ? el("h3", {}, "YouTube tags") : null, reel.tags ? el("p", { className: "pre" }, reel.tags) : null,
    reel.tags ? button("Copy YouTube tags", () => copy(reel.tags, "YouTube tags copied.")) : null,
    el("h3", {}, "Script"), list,
    ...(reel.status === "Posted" ? [el("h3", {}, "Results"), numbers, el("div", { className: "end" }, button("Save results", keep, "main"))] : []));
  load();
}

// ---------- sections ----------
const openTasks = () => of("task").filter((t) => t.data.status === "To do").sort((a, b) => byDate(a.data.due, b.data.due));
const editTask = (t) => edit("task", t);
const reelLine = (reel, slot) => el("li", {}, el("button", { type: "button", className: "item timed", onclick: () => openReel(reel) }, el("small", {}, clock(slot)), el("span", {}, reel.name), nextTag(reel)));

const VIEWS = {
  overview: ["Overview", "M4 5h7v6H4zM13 5h7v3h-7zM13 11h7v8h-7zM4 14h7v5H4z", () => {
    const now = today(), left = planned().filter((r) => r.status !== "Posted");
    const waiting = left.filter((r) => /^Review/.test(next(r)[0]));
    const last = left.map((r) => plan(r).date).filter(Boolean).pop();
    const month = of("earning").filter((e) => (e.data.date || "").startsWith(now.slice(0, 7))).reduce((n, e) => n + (e.data.amount || 0), 0);
    const tile = (n, words, go) => el("li", {}, el("button", { type: "button", className: "tile", onclick: () => { location.hash = go; } }, el("b", {}, String(n)), el("span", {}, words)));
    const late = left.filter((r) => plan(r).date && plan(r).date < now);
    const days = [0, 1, 2, 3].map((n) => addDays(left.length && plan(left[0]).date > now ? plan(left[0]).date : now, n));
    return el("div", {},
      el("ul", { className: "tiles" }, tile(waiting.length, "waiting for your review", "reels"), tile(left.filter((r) => next(r)[0] === "Ready to post").length, "ready to post", "reels"),
        tile(last ? day(last, { weekday: undefined }) : "None", "last day with a reel", "calendar"), tile(openTasks().length, "open tasks", "tasks"), tile(rupees(month), "earned this month, target " + rupees(setting().target), "income")),
      el("div", { className: "cols" }, el("div", {},
        late.length ? box("Missed their day", el("ul", {}, ...late.map((r) => reelLine(r, plan(r).slot)))) : null,
        ...days.map((d) => box(d === now ? "Today" : day(d), el("ul", {}, ...[1, 2].map((slot) => {
          const reel = reels.find((r) => plan(r).date === d && plan(r).slot === slot);
          return reel ? reelLine(reel, slot) : el("li", {}, el("p", { className: "empty" }, clock(slot) + ": no reel yet"));
        }))))),
      el("div", {}, box("Next tasks", button("All tasks", () => { location.hash = "tasks"; }, "plain"), openTasks().length ? el("ul", {}, ...openTasks().slice(0, 7).map((t) => el("li", {}, el("button", { type: "button", className: "item", onclick: () => editTask(t) }, el("span", {}, t.data.name), t.data.due ? tag(t.data.due < now ? "Late" : day(t.data.due, { weekday: undefined }), t.data.due < now ? "bad" : "") : null)))) : empty("All done.")))));
  }],
  calendar: ["Calendar", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", () => {
    const now = today(), dates = reels.map((r) => plan(r).date).filter(Boolean).sort();
    const from = filters.from || (dates.find((d) => d >= now) ? now : dates[0] || now);
    const start = addDays(from, -((new Date(from + "T12:00").getDay() + 6) % 7));
    const cells = [...Array(21).keys()].map((n) => {
      const d = addDays(start, n);
      const here = [1, 2].map((slot) => {
        const reel = reels.find((r) => plan(r).date === d && plan(r).slot === slot);
        return reel ? el("button", { type: "button", className: "slot " + next(reel)[1], onclick: () => openReel(reel) }, el("span", {}, clock(slot) + " · " + next(reel)[0]), reel.name)
          : d >= now ? button(clock(slot) + ": free", () => pick(d, slot), "slot free") : null;
      });
      return el("div", { className: "day" + (d === now ? " now" : d < now ? " past" : "") + (d < now && !here.some(Boolean) ? " blank" : "") }, el("p", {}, d === now ? "Today" : day(d)), ...here);
    });
    const jump = (n) => () => { filters.from = addDays(start, n); draw(); };
    return el("div", {}, el("div", { className: "filters" }, button("Earlier", jump(-21)), button("Later", jump(21)), button("Move unposted reels one day later", guard(async () => {
      const moving = reels.filter((r) => r.status !== "Posted" && plan(r).date >= now);
      if (!moving.length) return say("Nothing to move.");
      await save(moving.map((r) => ({ kind: "plan", id: r.id, data: { ...plan(r), date: addDays(plan(r).date, 1) } })));
      draw(); say(moving.length + " reels moved one day later.");
    }))), el("div", { className: "cal" }, ...["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => el("div", { className: "dow" }, d)), ...cells));
  }],
  reels: ["Reels", "M7 3h10v18H7zM11 9l4 3-4 3z", () => {
    const list = planned().filter((r) => !filters.reel || next(r)[0] === filters.reel);
    const states = ["Review script", "Make video", "Review video", "Script changes", "Ready to post", "Posted"];
    return el("div", {}, el("div", { className: "filters" }, choose("reel", "All reels", states), button("Copy my notes", () => {
      const text = reels.filter((r) => r.note).map((r) => r.id + " (" + r.status + "): " + r.note).join("\n");
      if (text) copy(text, "Notes copied. Paste them in the chat."); else say("No notes written yet.");
    })), el("div", { className: "box" }, table(list, [["Reel", (r) => r.name], ["Posts on", (r) => plan(r).date ? day(plan(r).date) + ", " + clock(plan(r).slot) : "Not scheduled"], ["Topic", (r) => r.topic, "hide"], ["Look", (r) => r.look || "", "hide"], ["Next step", nextTag]], openReel)));
  }],
  ideas: ["Ideas", "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.500 1 2.500h6c0-1 .3-1.800 1-2.500A6 6 0 0 0 12 3z", () => listing("idea", [["Hook", (x) => x.data.name], ["Topic", (x) => x.data.topic], ["Sends people to", (x) => x.data.sends, "hide"], ["Your approval", (x) => tag(x.data.approval || "To review")]], "topic", "All topics")],
  tasks: ["Tasks", "M4 6l2 2 3-3M4 13l2 2 3-3M12 7h8M12 14h8M5 20h15", () => {
    const order = ["To do", "Undecided", "Later", "Done"];
    return el("div", {}, ...order.map((s) => {
      const list = of("task").filter((t) => t.data.status === s).sort((a, b) => byDate(a.data.due, b.data.due));
      return list.length ? box(s + " (" + list.length + ")", table(list, [["Task", (t) => t.data.name], ["Due", (t) => day(t.data.due)], ["Minutes", (t) => t.data.minutes || "", "num hide"], ["", (t) => {
        const done = t.data.status === "Done";
        return button(done ? "Reopen" : "Mark done", (e) => { e.stopPropagation(); guard(async () => { await save([{ ...t, data: { ...t.data, status: done ? "To do" : "Done" } }]); draw(); say("Saved."); })(); });
      }]], editTask)) : null;
    }).filter(Boolean));
  }],
  results: ["Results", "M4 20V4M4 20h16M8 16v-5M13 16V7M18 16v-8", () => {
    const list = planned().filter((r) => r.status === "Posted");
    const sum = (k) => list.reduce((n, r) => n + (plan(r)[k] || 0), 0);
    return el("div", {}, el("ul", { className: "tiles" }, ...[["Posted", list.length], ["Views", sum("views")], ["Comments", sum("comments")], ["Saves", sum("saves")], ["Guide visits", sum("visits")]].map(([k, n]) => el("li", { className: "tile" }, el("b", {}, count(n)), el("span", {}, k)))),
      el("div", { className: "box" }, list.length ? table(list, [["Reel", (r) => r.name], ["Posted", (r) => day(plan(r).posted || plan(r).date)], ["Views", (r) => count(plan(r).views), "num"], ["Comments", (r) => count(plan(r).comments), "num hide"], ["Saves", (r) => count(plan(r).saves), "num hide"], ["Best platform", (r) => plan(r).best, "hide"]], openReel) : empty("Mark a reel as posted, then add its numbers here.")));
  }],
  programs: ["Programs", "M4 7h16v13H4zM9 7V4h6v3M4 12h16", () => listing("program", [["Program", (x) => x.data.name], ["What it pays", (x) => x.data.pays], ["Priority", (x) => x.data.priority, "hide"], ["Your approval", (x) => tag(x.data.approval || "To review"), "hide"], ["Sign-up", (x) => tag(x.data.status || "Not applied")]], "priority", "All priorities")],
  income: ["Income", "M7 5h10M7 9h10M7 5c7 0 7 8 0 8l7 7", () => {
    const s = setting();
    const work = (x) => { const value = x.data.usd ? x.data.usd * s.usd : x.data.value || 0, each = value * (x.data.keep || 0) / 100, sales = each ? Math.ceil(s.target / each) : 0; return { value, each, sales, clicks: s.buyers ? Math.ceil(sales / (s.buyers / 100) - 1e-9) : 0 }; };
    const got = of("earning").sort((a, b) => byDate(b.data.date, a.data.date));
    return el("div", {}, box("Money received", add("earning"), got.length ? table(got, [["From", (x) => x.data.name], ["Date", (x) => day(x.data.date)], ["Amount", (x) => rupees(x.data.amount), "num"]], (x) => edit("earning", x)) : empty("Nothing received yet.")),
      box("What it takes to earn " + rupees(s.target) + " a month", add("income"), table(of("income"), [["What you sell", (x) => x.data.name], ["Order value", (x) => rupees(work(x).value), "num hide"], ["You keep", (x) => (x.data.keep || 0) + "%", "num hide"], ["Per sale", (x) => rupees(work(x).each) + " a sale", "num"], ["Sales needed", (x) => count(work(x).sales) + " sales", "num"], ["Clicks needed", (x) => count(work(x).clicks), "num hide"]], (x) => edit("income", x)),
        el("p", { className: "empty" }, "Assumes " + s.buyers + " buyers per 100 clicks and ₹" + s.usd + " a dollar. Change these under Settings.")));
  }],
  notes: ["Notes", "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5", () => el("div", { className: "box" }, table(of("note"), [["Note", (x) => x.data.name], ["", (x) => (x.data.body || "").slice(0, 90), "hide"]], (x) => edit("note", x)))],
};
const ADD = { ideas: "idea", tasks: "task", programs: "program", notes: "note" };

function choose(key, all, options) {
  const select = el("select", { ariaLabel: all, onchange: () => { filters[key] = select.value; draw(); } }, el("option", { value: "" }, all), ...options.map((o) => el("option", { value: o }, o)));
  select.value = filters[key] || "";
  return select;
}
function listing(kind, columns, group, all) {
  const rows = of(kind).sort((a, b) => (a.data.priority || "").localeCompare(b.data.priority || ""));
  const place = el("div", { className: "box" });
  const show = () => {
    const words = (filters[kind + "text"] || "").toLowerCase();
    place.replaceChildren(table(rows.filter((x) => (!filters[kind] || x.data[group] === filters[kind]) && JSON.stringify(x.data).toLowerCase().includes(words)), columns, (x) => edit(kind, x)));
  };
  const search = el("input", { type: "search", placeholder: "Search", ariaLabel: "Search", value: filters[kind + "text"] || "" });
  search.oninput = () => { filters[kind + "text"] = search.value; show(); };
  show();
  return el("div", {}, el("div", { className: "filters" }, search, choose(kind, all, [...new Set(rows.map((x) => x.data[group]).filter(Boolean))])), place);
}
function pick(date, slot) {
  const list = planned().filter((r) => r.status !== "Posted");
  panel(day(date) + ", " + clock(slot), el("p", { className: "soft" }, "Choose a reel to move here."), el("ul", {}, ...list.map((r) => el("li", {}, el("button", { type: "button", className: "item", onclick: guard(async () => {
    await save([{ kind: "plan", id: r.id, data: { ...plan(r), date, slot } }]);
    $("panel").close(); draw(); say(r.name + " moved.");
  }) }, el("span", {}, r.name), el("small", {}, day(plan(r).date)))))));
}

// ---------- page ----------
const NS = "http://www.w3.org/2000/svg";
function draw() {
  const key = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
  const [title, , view] = VIEWS[key];
  const badge = { reels: reels.filter((r) => /^Review/.test(next(r)[0])).length, tasks: openTasks().length };
  $("nav").replaceChildren(...Object.entries(VIEWS).map(([k, [name, path]]) => {
    const svg = document.createElementNS(NS, "svg"), shape = document.createElementNS(NS, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); shape.setAttribute("d", path); svg.append(shape);
    const a = el("a", { href: "#" + k }, svg, name, badge[k] ? el("span", { className: "n" }, String(badge[k])) : null);
    if (k === key) a.setAttribute("aria-current", "page");
    return a;
  }));
  $("title").textContent = title;
  $("tools").replaceChildren(...(ADD[key] ? [add(ADD[key])] : key === "income" || key === "calendar" ? [button("Settings", () => edit("setting", { id: "main", data: setting() }))] : []));
  $("main").replaceChildren(reels.length || items.length ? view() : empty("Nothing here yet. Choose Import file and pick dashboard-import.json from the automation folder."));
}
const menu = (open) => { $("side").classList.toggle("open", open); $("menu").setAttribute("aria-expanded", open); };
$("menu").onclick = (e) => { e.stopPropagation(); menu(!$("side").classList.contains("open")); };
document.addEventListener("click", (e) => { if (!$("side").contains(e.target) || e.target.closest("a")) menu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu(false); });
$("panel").onclick = (e) => { if (e.target === $("panel")) $("panel").close(); };
$("panel").onclose = () => { document.body.append($("said")); $("panel").replaceChildren(); };
addEventListener("hashchange", () => { filters.from = ""; draw(); scrollTo(0, 0); $("main").focus({ preventScroll: true }); });

async function load() { ({ reels, items } = await (await call("all")).json()); draw(); }
$("import").onchange = guard(async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const all = JSON.parse(await file.text());
  event.target.value = "";
  if (!Array.isArray(all.reels) || !Array.isArray(all.items)) return say("Pick dashboard-import.json from the automation folder.");
  for (const [i, reel] of all.reels.entries()) {
    say("Importing reel " + (i + 1) + " of " + all.reels.length + "…");
    await put("reel/" + reel.id, JSON.stringify(reel));
  }
  await put("items?mode=add", JSON.stringify(all.items));
  await load(); menu(false);
  say(all.reels.length + " reels and " + all.items.length + " entries imported.");
});
guard(load)();
})();`;
