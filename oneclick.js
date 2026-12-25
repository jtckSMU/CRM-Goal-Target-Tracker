// One-click layer on top of index.html: Today, composer, log/later, power hour, recruit board, team, templates, scoreboard, birthday card, search, lock.
// Loaded after index.html's own script, and shares its variables (crm, rec, logs, ui, store, toast, setStage ...).

// ---------------- Stored data ----------------
// team, tpl and prof are declared in index.html so account sync can fill them.
const saveTeam = () => store(TKEY, team), saveTpl = () => store(TPKEY, tpl), saveProf = () => store(PRKEY, prof);
const P = () => ({ name: "Jonathan Tang", call: "Jonathan", agency: "PropNex", cea: "R069139C", phone: "", links: "", sign: true, ...prof });
// Built from your details until you write your own.
const autoSig = pr => [[pr.name, pr.agency].filter(Boolean).join(" | "), pr.phone, pr.links].filter(Boolean).join("\n");
const canSign = t => mc.k === "crm" && ["reply", "marketing"].includes(t.cat);
const listOf = k => k === "crm" ? crm : k === "rec" ? rec : team;
const person = (k, id) => listOf(k).find(x => x.id === id);
const saveKind = k => { if (k === "crm") { saveCrm(); renderCrm(); } else if (k === "rec") { saveRec(); renderRec(); } else { saveTeam(); renderTeam(); renderToday(); } drawActBoxes(k); };
const KIND = { crm: "Client", rec: "Recruit", team: "Team" };

// ---------------- People helpers ----------------
const dayDiff = d => Math.round((fromIso(d) - today0()) / 864e5);
const isTouch = h => !/^(Added as|Moved to)/.test(h.t || "");
const SOFT = ["in", "open", "edit", "next", "new"]; // logged, but not a contact you made
const lastTouch = p => (p.hist || []).filter(h => isTouch(h) && !SOFT.includes(h.k)).reduce((m, h) => h.d > m ? h.d : m, "");
const ago = d => { const n = -dayDiff(d); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 60 ? `${n} days ago` : shortDate(fromIso(d)) + " " + fromIso(d).getFullYear(); };
const tel = p => { let d = String(p.phone || "").replace(/\D/g, ""); if (d.length === 8) d = "65" + d; return d.length >= 10 ? "+" + d : ""; };
const stageOf = (k, p) => k === "crm" ? stageName(p.stage) : k === "rec" ? (RSTAGES.find(s => s[0] === p.stage) || ["", ""])[1] : p.role || "Team";
// How to address someone: what you confirmed before, else a careful guess (first name only when it's clearly "First Last").
function callName(p) {
  if (p.call) return p.call;
  let n = String(p.name || "").replace(/\(.*?\)/g, " ").split(/\s+[-–|\/]\s+|,/)[0].replace(/\s+/g, " ").trim() || String(p.name || "").trim(); // drops notes such as "- ERA"
  if (n.length > 3 && n === n.toUpperCase()) n = n.toLowerCase().replace(/(^|[\s'-])[a-z]/g, m => m.toUpperCase());
  const w = n.split(" ");
  if (/^(mr|mrs|ms|mdm|miss|dr|prof|uncle|auntie|aunty)\b/i.test(n) || /family/i.test(n) || w.length !== 2) return n;
  return w[0];
}
// The property field often holds your own notes. Only something that reads like a property goes into a message; otherwise the box stays empty for you.
function propName(p) {
  const t = String(p.prop || "").trim(), note = /\$|budget|tenant|owner|seller|buyer|rent|look|want|need|near|psf|\bfor\b|\bmth\b|\n/i;
  if (!t || (t.length <= 45 && !note.test(t))) return t;
  const a = t.match(/\b(?:blk\s*)?\d+[A-Z]?\s+(?:[A-Z][\w'.]*\s+){1,4}(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Cres|Crescent|Lane|Link|Close|Way|Walk|Central|Ring|Place|Terrace)\b\.?(?:\s+\d+)?/i);
  return a ? a[0].trim() : "";
}
function bdayInfo(p) {
  if (!p.bday) return null;
  const b = fromIso(p.bday), t = today0();
  const on = y => { const d = new Date(y, b.getMonth(), b.getDate()); return d.getMonth() === b.getMonth() ? d : new Date(y, b.getMonth(), 28); };
  let n = on(t.getFullYear()); if (n < t) n = on(t.getFullYear() + 1);
  const age = n.getFullYear() - b.getFullYear();
  return { days: Math.round((n - t) / 864e5), date: n, age: age >= 1 && age < 110 ? age : 0 };
}
const bdayWished = p => (p.hist || []).some(h => h.k === "bday" && -dayDiff(h.d) < 60);
const CONSENT = {
  "": ["", "No consent recorded", "Replying is fine. For marketing, check the DNC Registry first."],
  ok: ["ok", "OK to message", "They agreed to receive marketing."],
  reply: ["", "Reply only", "Answer what they ask. No marketing."],
  stop: ["stop", "Do not contact", "They asked you to stop."]
};
const exTag = p => p.ex ? ' <span class="tag-ex">Example</span>' : "";

function acts(k, p, o = {}) {
  const at = a => `data-act="${a}" data-k="${k}" data-id="${esc(p.id)}"`, wa = waLink(p.phone), stop = p.consent === "stop";
  const b = (a, l, c = "") => `<button type="button" class="act ${c}" ${at(a)}>${l}</button>`;
  if (o.mini) return `<div class="acts sm mini">${stop ? `<span class="consent stop"><b>Do not contact</b></span>` : (wa ? `<a class="act go" href="${wa}" target="_blank" rel="noopener" ${at("wa")}>WhatsApp</a>` : b("open", "Add number", "out")) + b("msg", "Message", "out")}</div>`; // one line, so list rows stay short
  return `<div class="acts ${o.sm ? "sm" : ""}">${
    stop ? `<span class="consent stop"><b>Do not contact</b></span>` :
    (wa ? `<a class="act go" href="${wa}" target="_blank" rel="noopener" ${at("wa")}>WhatsApp</a>` : b("open", "Add number", "out")) +
    b("msg", "Message", "out") + (tel(p) ? `<a class="act" href="tel:${tel(p)}" ${at("call")}>Call</a>` : "")
  }${b("log", "Log")}${k !== "team" && !o.noLater ? b("later", "Later") : ""}${o.extra || ""}</div>`;
}

// ---------------- Today ----------------
// Each person shows once, in the first lane that fits.
const LANES = [["waiting", "Waiting on you"], ["due", "Follow-up due"], ["bday", "Birthdays"], ["hot", "Hot"], ["recruits", "Recruits"], ["quiet", "Reconnect"]];
let lane = "all", showAllToday = false;
function todayList() {
  const out = [], T = todayIso(), add = (l, k, p, why, rank) => out.push({ l, k, p, why, rank });
  const each = (k, p) => {
    if (p.consent === "stop") return;
    const bd = bdayInfo(p);
    if (p.waiting) return add("waiting", k, p, `Waiting since ${ago(p.waiting.d || T)}`, dayDiff(p.waiting.d || T));
    if (bd && bd.days === 0 && !bdayWished(p)) return add("bday", k, p, `Birthday today${bd.age ? ` · turns ${bd.age}` : ""}`, 0);
    if (k === "team") return;
    const lt = lastTouch(p), said = lt ? `last contact ${ago(lt)}` : "never contacted", st = stageOf(k, p);
    const open = k === "crm" ? !["won", "lost"].includes(p.stage) : !["joined", "notnow"].includes(p.stage);
    if (p.next && dayDiff(p.next) <= 0 && (open || k === "crm" && p.stage === "won")) {
      const n = -dayDiff(p.next);
      return add(k === "rec" ? "recruits" : "due", k, p, `${n ? `Overdue ${n} day${n > 1 ? "s" : ""}` : "Due today"} · ${p.nextWhat || "Follow up"} · ${st}`, -n);
    }
    if (p.next || lt === T) return; // already planned, or already done today
    const quiet = -dayDiff(lt || gotDate(p) || T);
    if (k === "rec") { if (open && quiet >= 7) add("recruits", k, p, `${st} · ${said}`, -quiet); return; }
    if (open && (p.hot || p.stage === "appt" || p.stage === "nego") && quiet >= 2) return add("hot", k, p, `${st} · ${said}`, -quiet);
    if (open && (!lt || quiet >= 14)) return add("quiet", k, p, `${st} · ${said}`, -quiet);
    if (p.stage === "won" && quiet >= 90) add("quiet", k, p, `Past client · ${said}`, -quiet);
  };
  crm.forEach(p => each("crm", p)); rec.forEach(p => each("rec", p)); team.forEach(p => each("team", p));
  const o = Object.fromEntries(LANES.map(([l], i) => [l, i]));
  return out.sort((a, b) => o[a.l] - o[b.l] || a.rank - b.rank);
}
const allPeople = () => [...crm.filter(p => !p.ex).map(p => ["crm", p]), ...rec.map(p => ["rec", p]), ...team.map(p => ["team", p])];
const TALK = ["spoke", "appt", "met"];
function touchStats() {
  const [a, b] = periodRange("week"), f = iso(a), t = iso(b), T = todayIso();
  let today = 0, talks = 0, meets = 0;
  for (const [, p] of allPeople()) {
    const h = (p.hist || []).filter(x => x.k && !SOFT.includes(x.k));
    if (h.some(x => x.d === T)) today++;
    for (const x of h) if (x.d >= f && x.d <= t) { if (TALK.includes(x.k)) talks++; if (x.k === "appt") meets++; }
  }
  return { today, talks, meets, leads: crm.filter(c => !c.ex && gotDate(c) >= f && gotDate(c) <= t).length };
}
function personCard({ l, k, p, why }) {
  const c = CONSENT[p.consent || ""], bd = l === "bday";
  return `<article class="person"><div class="lane ${l}"><span>${LANES.find(x => x[0] === l)[1]}</span><span>${k === "crm" ? esc(p.source || "") : KIND[k]}</span></div>
    <h3><button class="namebtn" type="button" data-act="open" data-k="${k}" data-id="${esc(p.id)}">${esc(p.name)}</button>${exTag(p)}</h3>
    <p class="why">${esc(why)}</p>
    ${p.waiting && p.waiting.text ? `<blockquote>“${esc(p.waiting.text)}”</blockquote>` : p.prop ? `<p class="why">${esc(p.prop)}</p>` : ""}
    ${acts(k, p, { extra: bd ? `<button type="button" class="act" data-act="card" data-k="${k}" data-id="${esc(p.id)}">Birthday card</button>` : "" })}
    ${k === "crm" && p.consent !== "stop" ? `<p class="consent ${c[0]}"><b>${c[1]}.</b> ${c[2]}</p>` : ""}</article>`;
}
function renderToday() {
  const list = todayList(), s = touchStats(), h = new Date().getHours();
  $("tdHello").textContent = `Good ${h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"}, ${P().call}. ${longDate(today0())}`;
  $("tdNum").innerHTML = list.length ? `<b>${list.length}</b> ${list.length === 1 ? "person" : "people"} to reconnect` : "You're all caught up";
  const w = list.filter(x => x.l === "waiting").length;
  $("tdSub").textContent = [w ? `${w} waiting on you.` : "", `${s.today} contacted today.`].filter(Boolean).join(" ");
  $("phOpen").disabled = !list.length;
  if (lane !== "all" && !list.some(x => x.l === lane)) lane = "all";
  $("tdLanes").innerHTML = [["all", "All"], ...LANES].map(([l, n]) => { const c = l === "all" ? list.length : list.filter(x => x.l === l).length; return c || l === "all" ? `<button type="button" class="chip" data-lane="${l}" aria-pressed="${l === lane}">${n}<b>${c}</b></button>` : ""; }).join("");
  const shown = lane === "all" ? list : list.filter(x => x.l === lane), cap = showAllToday ? shown.length : 6;
  $("tdPeople").innerHTML = shown.slice(0, cap).map(personCard).join("") || `<p class="empty">Nobody is due. Tap + to add a lead, or set follow-up dates in the pipeline below.</p>`;
  $("tdMore").hidden = shown.length <= 6; $("tdMore").textContent = showAllToday ? "Show fewer" : `Show ${shown.length - 6} more`;
  $("tdGlance").innerHTML = [["New leads this week", s.leads], ["Conversations", s.talks], ["Meetings set", s.meets], ["Overdue", crm.filter(c => { const d = dueInfo(c); return d && d.diff < 0; }).length + rec.filter(r => (rDue(r) || {}).cls === "overdue").length]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  renderNav(list.length);
  if (!$("activity").hidden) renderActivity();
}

// ---------------- Log an outcome (one tap) ----------------
// key: [button, days to next follow-up, what to do next, history text]
const OUT = {
  sent: ["Sent a message", 3, "Check for a reply", "Message sent"],
  spoke: ["We spoke", 7, "Follow up", "Spoke"],
  noans: ["No answer", 1, "Try calling again", "No answer"],
  appt: ["Meeting set", 1, "Confirm the appointment", "Meeting set"],
  met: ["We met / viewed", 2, "Send a recap and the next step", "Met"],
  in: ["They're waiting on me", 0, "Reply", "They messaged"],
  coach: ["Coaching / training", null, "", "Coaching"], // team only
  no: ["Not interested", null, "", "Not interested"]
};
const UP = { // stage changes that follow from an outcome; never moves anyone backwards
  crm: { spoke: ["catchup", ["lead"]], appt: ["appt", ["lead", "catchup"]], met: ["appt", ["lead", "catchup"]], no: ["lost", ["lead", "catchup", "appt", "nego"]] },
  rec: { sent: ["contacted", ["prospect"]], spoke: ["contacted", ["prospect"]], appt: ["coffee", ["prospect", "contacted"]], met: ["coffee", ["prospect", "contacted"]], no: ["notnow", ["prospect", "contacted", "coffee", "talk", "interview"]] }
};
function logTouch(k, id, out, o = {}) {
  const p = person(k, id); if (!p) return "";
  const before = clone(p), T = todayIso(), [, days, what, txt] = OUT[out];
  const note = (o.note || "").trim();
  dropOpen(p);
  p.hist = [...(p.hist || []), { d: T, k: o.k || out, t: (o.text || txt) + (note ? ": " + note : "") }];
  if (out === "in") p.waiting = { d: T, text: note }; else delete p.waiting;
  if (k !== "team") {
    const keep = !o.next && p.next && dayDiff(p.next) > 0 && out !== "no" && out !== "in" && out !== "appt"; // a later date you set yourself stays
    if (o.next) { p.next = o.next; p.nextWhat = out === "appt" ? "Appointment" : what; }
    else if (out === "no") { p.next = ""; p.nextWhat = ""; }
    else if (!keep) { p.next = iso(addDays(today0(), k === "crm" && p.stage === "won" && out !== "in" ? 90 : days)); p.nextWhat = what; }
  }
  const up = (UP[k] || {})[out];
  let msg = "";
  if (k === "crm" && up && up[1].includes(p.stage)) { setStage(p, up[0], before); msg = $("toastMsg").textContent; }
  else {
    if (up && up[1].includes(p.stage)) { p.stage = up[0]; msg = `${p.name} moved to ${stageOf(k, p)}.`; } else msg = `Logged for ${p.name}.`;
    saveKind(k); lastUndo = { restore: () => { const L = listOf(k), i = L.findIndex(x => x.id === id); if (i >= 0) L[i] = before; saveKind(k); } };
  }
  if (p.next && k !== "team") msg += ` Next follow-up ${shortDate(fromIso(p.next))}.`;
  toast(msg, true);
  return msg;
}
let logFor = null, logNext = "", afterLog = null;
const CHIP = [["", "Auto"], [1, "Tomorrow"], [3, "3 days"], [7, "1 week"], [14, "2 weeks"], [30, "1 month"]];
function openLog(k, id, via) {
  const p = person(k, id); if (!p) return;
  logFor = [k, id]; logNext = "";
  $("lgTitle").textContent = p.name;
  $("lgSub").textContent = via === "call" ? `Calling ${tel(p)}. How did it go?` : via === "wa" ? "WhatsApp is opening. How did it go?" : via === "mail" ? "Your email app is opening. How did it go?" : "What happened? One tap saves it.";
  $("lgNote").value = ""; $("lgDate").value = "";
  $("lgNextBox").hidden = k === "team";
  $("lgOuts").innerHTML = Object.entries(OUT).filter(([o]) => k === "team" ? ["sent", "spoke", "noans", "met", "coach"].includes(o) : o !== "coach").map(([o, v]) => `<button type="button" class="act ${o === "spoke" ? "go" : ""}" data-out="${o}">${v[0]}</button>`).join("");
  drawLogChips(); if (!$("lgdlg").open) $("lgdlg").showModal();
}
const drawLogChips = () => { $("lgChips").innerHTML = CHIP.map(([n, l]) => `<button type="button" class="chip" data-n="${n}" aria-pressed="${String(n) === String(logNext) && !$("lgDate").value}">${l}</button>`).join(""); };

// ---------------- Later ----------------
let laterFor = null;
function openLater(k, id) {
  const p = person(k, id); if (!p) return; laterFor = [k, id];
  $("ltTitle").textContent = `Remind me about ${p.name}`; $("ltDate").value = "";
  $("ltChips").innerHTML = CHIP.slice(1).map(([n, l]) => `<button type="button" class="act" data-n="${n}">${l}<span class="muted">&nbsp;· ${shortDate(addDays(today0(), n))}</span></button>`).join("");
  $("ltdlg").showModal();
}
function snooze(date) {
  const [k, id] = laterFor, p = person(k, id); if (!p || !date) return;
  const before = clone(p); p.next = date; if (!p.nextWhat) p.nextWhat = "Follow up";
  $("ltdlg").close(); saveKind(k);
  lastUndo = { restore: () => { const L = listOf(k), i = L.findIndex(x => x.id === id); if (i >= 0) L[i] = before; saveKind(k); } };
  toast(`${p.name} is back on ${shortDate(fromIso(date))}.`, true);
  if (afterLog) afterLog();
}

// ---------------- Message composer ----------------
const nextDay = (dow, h) => { const t = today0(); let n = (dow - t.getDay() + 7) % 7; if (!n) n = 7; return addDays(t, n).toLocaleDateString("en-SG", { weekday: "short" }) + " " + h; };
const FIELDS = { // label, hint, how to guess it
  name: ["Call them", "How you address them. Remembered for next time.", p => callName(p)],
  listing: ["Property", "The unit or project, as they know it.", p => propName(p)],
  topic: ["Topic", "What you talked about.", (p, zh, k) => k === "crm" ? propName(p) || (p.type && p.type !== "Other" ? (zh ? "房产" : "your property plans") : "") : ""],
  slot1: ["Time 1", "First time you can offer.", (p, zh) => zh ? "星期六下午 2 点" : nextDay(6, "2pm")],
  slot2: ["Time 2", "Second time you can offer.", (p, zh) => zh ? "星期日上午 11 点" : nextDay(0, "11am")],
  when: ["Date and time", "e.g. Sat 9 Jan, 2pm", (p, zh) => p.next && dayDiff(p.next) >= 0 ? (zh ? `${fromIso(p.next).getMonth() + 1}月${fromIso(p.next).getDate()}日` : fromIso(p.next).toLocaleDateString("en-SG", { weekday: "short", day: "numeric", month: "short" })) : ""],
  place: ["Place", "Where to meet.", () => ""], event: ["Event", "Name of the event.", () => ""], referrer: ["Who referred", "The person who introduced you.", () => ""],
  doc: ["Document", "e.g. the floor plan and price list", () => ""], recap: ["Key point", "One short line.", () => ""], nextstep: ["Your next step", "e.g. send you the valuation", () => ""]
};
const CATS = { reply: ["Reply", "good"], personal: ["Personal", "blue"], marketing: ["Marketing · DNC check", "bad"], recruit: ["Recruit", "warn"] };
// Built-in templates with your own edits on top, then the ones you wrote.
// Removed ones are only hidden (tpl.hidden), so they can be brought back.
const allTpl = all => [...TEMPLATES.map(t => tpl.edits[t.id] ? { ...t, ...tpl.edits[t.id], edited: true } : t), ...tpl.custom].filter(t => all || !tpl.hidden.includes(t.id));
const findTpl = id => allTpl(true).find(t => t.id === id);
function suggest(k, p) {
  const bd = bdayInfo(p), r = []; if (bd && bd.days === 0) r.push("bday");
  if (k === "team") r.push("teamcheck", "welcome", "bday");
  else if (k === "rec") r.push(...({ prospect: ["recfirst", "reccoffee"], contacted: ["reccoffee", "recfirst"], coffee: ["recafter", "rectalk"], talk: ["rectalk", "recnext"], interview: ["recnext", "rectalk"], joined: ["welcome", "teamcheck"], notnow: ["reclater", "recfirst"] }[p.stage] || ["recfirst"]));
  else {
    const lt = lastTouch(p), quiet = lt ? -dayDiff(lt) : 0;
    if (p.waiting) r.push("enquiry", "senddoc");
    if (/confirm|appointment/i.test(p.nextWhat || "")) r.push("apptconfirm");
    if (quiet >= 30 && p.stage !== "won") r.push("quiet");
    r.push(...({ lead: lt ? ((p.hist || []).some(h => h.k === "sent") ? ["nudge", "firstmeet"] : ["firstmeet", "nudge"]) : [{ Doorknock: "doorknock", Telemarketer: "aftertele", Referral: "referral" }[p.source] || "enquiry", "firstmeet"], catchup: ["firstmeet", "nudge"], appt: ["afterview", "aftermeet", "apptconfirm"], nego: ["offer", "sellerupdate"], won: ["checkin", "askintro"], lost: ["quiet", "checkback"] }[p.stage] || []));
  }
  return [...new Set(r)].filter(i => findTpl(i) && !tpl.hidden.includes(i)).slice(0, 3);
}
let mc = null; // composer state: {k, id, t, v, zh, vals, edited}
function openMsg(k, id, tid) {
  const p = person(k, id); if (!p) return;
  if (!allTpl().length) return toast("You've removed every template. Bring some back in the Templates tab.");
  mc = { k, id, t: (findTpl(tid) && tid) || suggest(k, p)[0] || allTpl()[0].id, v: 0, zh: p.lang === "zh", vals: {}, own: {}, edited: false };
  drawMsg(true); if (!$("mdlg").open) $("mdlg").showModal(); $("mdlg").scrollTop = 0;
}
const fieldsIn = t => [...new Set((t.match(/\{(\w+)\}/g) || []).map(x => x.slice(1, -1)))].filter(f => FIELDS[f]);
const sysWords = (pr, zh) => ({ me: pr.call, agency: pr.agency, cea: pr.cea, intro: zh ? `我是 ${pr.agency} 的 ${pr.call}${pr.cea ? `（CEA 注册号 ${pr.cea}）` : ""}` : `${pr.call} from ${pr.agency} here${pr.cea ? ` (CEA Reg. No. ${pr.cea})` : ""}` });
function msgText() {
  const t = findTpl(mc.t), v = t.v[mc.v], pr = P(), src = (mc.zh && v[2]) || v[1] || v[2];
  const sys = sysWords(pr, mc.zh);
  let s = src.replace(/\{(\w+)\}/g, (m, f) => f in sys ? sys[f] : FIELDS[f] ? (mc.vals[f] || "").trim() || `[${FIELDS[f][0]}]` : m);
  const line = $("mLine").value.trim(); if (line) s += "\n" + line;
  if (pr.sign && canSign(t)) s += "\n\n" + (pr.sig || autoSig(pr));
  return s;
}
function drawMsg(fresh) {
  const p = person(mc.k, mc.id); let t = findTpl(mc.t); if (!t) { t = allTpl()[0]; if (!t) return $("mdlg").close(); mc.t = t.id; } // removed on another device
  if (!t.v[mc.v]) mc.v = 0;
  if (fresh) $("mLine").value = "";
  $("msTitle").textContent = p.name; $("mSub").textContent = [tel(p) || "No phone number yet", stageOf(mc.k, p)].filter(Boolean).join(" · ");
  $("mQuote").hidden = !(p.waiting && p.waiting.text); $("mQuote").textContent = p.waiting && p.waiting.text ? `“${p.waiting.text}”` : "";
  const sug = suggest(mc.k, p); if (!sug.includes(t.id)) sug.unshift(t.id);
  $("mSug").innerHTML = sug.slice(0, 3).map(i => findTpl(i)).filter(Boolean).map(x => `<button type="button" class="tpl-card" data-t="${esc(x.id)}" aria-pressed="${x.id === t.id}"><b>${esc(x.name)}</b><span>${esc(x.when)}</span></button>`).join("");
  $("mAll").innerHTML = Object.entries(CATS).map(([c, [n]]) => `<optgroup label="${n}">${allTpl().filter(x => x.cat === c).map(x => `<option value="${esc(x.id)}"${x.id === t.id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</optgroup>`).join("");
  $("mVar").innerHTML = t.v.map((v, i) => `<button type="button" data-v="${i}" aria-pressed="${i === mc.v}">${esc(v[0])}</button>`).join("");
  const hasZh = !!t.v[mc.v][2]; if (!hasZh) mc.zh = false; else if (!t.v[mc.v][1]) mc.zh = true;
  $("mLang").innerHTML = `<button type="button" data-z="" aria-pressed="${!mc.zh}"${t.v[mc.v][1] ? "" : " disabled"}>EN</button><button type="button" data-z="1" aria-pressed="${mc.zh}"${hasZh ? "" : " disabled"}>中文</button>`;
  const need = fieldsIn((mc.zh && t.v[mc.v][2]) || t.v[mc.v][1]);
  need.forEach(f => { if (!mc.own[f]) mc.vals[f] = FIELDS[f][2](p, mc.zh, mc.k) || ""; });
  $("mFields").innerHTML = need.map(f => `<label>${FIELDS[f][0]}<input class="inp" id="mf-${f}" data-f="${f}" autocomplete="off" value="${esc(mc.vals[f])}"><small class="hint">${FIELDS[f][1]}</small></label>`).join("");
  $("mFieldsBox").hidden = !need.length;
  const c = p.consent || "", bad = t.cat === "marketing" && c !== "ok";
  $("mConsent").className = "consent " + (c === "stop" || (bad && c === "reply") ? "stop" : bad ? "" : "ok");
  $("mConsent").innerHTML = c === "stop" ? "<b>Do not contact.</b> They asked you to stop." : bad && c === "reply" ? "<b>Reply only.</b> This is a marketing message and they haven't agreed to marketing." : bad ? "<b>Marketing message.</b> No consent recorded. Check their number on the DNC Registry before you send." : t.cat === "marketing" ? "<b>OK to send.</b> They agreed to marketing." : "<b>Fine to send.</b> It isn't marketing.";
  mc.edited = false; $("mText").value = msgText(); drawSend();
}
function drawSend() {
  const p = person(mc.k, mc.id), txt = $("mText").value, gaps = [...new Set(txt.match(/\[[^\]\n]{2,30}\]/g) || [])], wa = waLink(p.phone), t = findTpl(mc.t);
  const off = !wa || gaps.length || p.consent === "stop" || (t.cat === "marketing" && p.consent === "reply") || !txt.trim();
  const a = $("mSend"); a.classList.toggle("off", !!off); a.setAttribute("aria-disabled", !!off);
  if (off) a.removeAttribute("href"); else a.href = wa + "?text=" + encodeURIComponent(txt);
  $("mFields").querySelectorAll("input").forEach(i => i.classList.toggle("need", !i.value.trim()));
  $("mWarn").textContent = !wa ? "Add a phone number to this contact to open WhatsApp. You can still copy the message." : gaps.length ? `Fill in: ${gaps.map(g => g.slice(1, -1)).join(", ")}` : "WhatsApp opens with the words typed in. You press send there, then tap “I sent it” here.";
  $("mWarn").classList.toggle("warn", !!(gaps.length || !wa));
  $("mReset").hidden = !mc.edited; $("mSig").hidden = !canSign(t);
}
function msgSent() {
  const p = person(mc.k, mc.id), t = findTpl(mc.t); if (!p) return $("mdlg").close(); // removed on another device
  if (mc.vals.name && mc.vals.name !== callName(p)) p.call = mc.vals.name.trim();
  if (mc.zh !== (p.lang === "zh")) p.lang = mc.zh ? "zh" : "en";
  $("mdlg").close();
  logTouch(mc.k, mc.id, "sent", { k: t.id === "bday" ? "bday" : "sent", text: `WhatsApp: ${t.name}` });
  if (afterLog) afterLog();
}

// ---------------- Quick add ----------------
function parseLead(s) {
  const r = {}, ph = s.match(/(?:\+?65[\s-]?)?[3689]\d{3}[\s-]?\d{4}(?!\d)/); if (ph) r.phone = ph[0].replace(/^\+?65(?=[\s-]?[3689]\d{3}[\s-]?\d{4}$)/, "").replace(/\D/g, "");
  const nm = s.match(/name\s*[:：]\s*([^\n,]+)/i) || s.match(/\b(?:my name is|this is|i am|i'm)\s+([A-Z][\w'.-]*(?:\s+[A-Z][\w'.-]*){0,3})/);
  if (nm) r.name = nm[1].trim();
  else { const l = s.replace(ph ? ph[0] : "\0", "").split("\n").map(x => x.replace(/[,;:|-]+\s*$/, "").trim()).find(Boolean) || ""; if (l && l.split(/\s+/).length <= 4 && !/[?!\d]/.test(l) && !/^(hi|hello|hey|good)\b/i.test(l)) r.name = l; }
  const src = [[/propertyguru|99\.co|srx|edgeprop|carousell/i, "Property portal"], [/facebook|instagram|\bmeta\b|\bfb\b/i, "Meta Ads"], [/tiktok|xiaohongshu/i, "Social Media"], [/referred|introduced/i, "Referral"], [/door ?knock/i, "Doorknock"]].find(([x]) => x.test(s)); if (src) r.source = src[1];
  const pr = s.match(/(?:property|listing|unit|project)\s*[:：]\s*([^\n]+)/i) || s.match(/\b(?:saw|interested in|enquire about|asking about)\s+(?:your\s+|the\s+)?([^\n?.!]+?)(?:\s+on\s+(?:propertyguru|99|srx|facebook|carousell)|[?.!\n]|$)/i); if (pr) r.prop = pr[1].trim();
  return r;
}
let qaKind = "crm";
function openQuick() {
  ["qaPaste", "qaName", "qaPhone", "qaProp"].forEach(i => { $(i).value = ""; }); $("qaErr").hidden = true; $("qaDup").innerHTML = "";
  $("qaSource").value = ui.lastSource || "Doorknock"; setQaKind("crm"); $("qadlg").showModal(); $("qaPaste").focus();
}
function setQaKind(k) { qaKind = k; $("qaKind").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === k)); $("qaCrm").hidden = k !== "crm"; }
const sameNo = ph => { const d = String(ph).replace(/\D/g, "").slice(-8); return d.length === 8 ? allPeople().find(([, p]) => String(p.phone || "").replace(/\D/g, "").slice(-8) === d) : null; };
function qaCheck() { const d = sameNo($("qaPhone").value); $("qaDup").innerHTML = d ? `You already have this number: <button type="button" class="linkbtn" data-act="open" data-k="${d[0]}" data-id="${esc(d[1].id)}">${esc(d[1].name)}</button>` : ""; }
function saveQuick(reply) {
  const name = $("qaName").value.trim(), phone = $("qaPhone").value.trim(), msg = $("qaPaste").value.trim();
  if (!name) { $("qaErr").hidden = false; $("qaName").focus(); return; }
  const T = todayIso(); let id = uid();
  if (qaKind === "rec") {
    rec.unshift({ id, name, phone, created: T, stage: "prospect", source: "", now: "", next: "", nextWhat: "", notes: msg, hist: [{ d: T, t: "Added as Prospect" }] }); saveKind("rec"); toast(`Added ${name}.`);
  } else {
    ui.lastSource = $("qaSource").value; saveUi();
    const asked = msg && msg !== name && msg.replace(/\D/g, "") !== phone.replace(/\D/g, "") && msg.split(/\s+/).length > 4;
    const c = { id, created: T, counted: {}, hist: [], stage: "lead", name, phone, email: "", source: $("qaSource").value, type: "Other", prop: $("qaProp").value.trim(), next: T, nextWhat: "First reply", notes: "" };
    if (asked) c.waiting = { d: T, text: msg.slice(0, 600) };
    crm.unshift(c); setStage(c, "lead", null, true);
  }
  $("qadlg").close(); if (reply) openMsg(qaKind, id);
}

// ---------------- Search ----------------
function drawSearch() {
  const q = $("sq").value.trim().toLowerCase(), ph = q.replace(/\D/g, "");
  const hit = p => [p.name, p.prop, p.notes, p.role, p.cea, p.source, p.email, p.address].some(x => String(x || "").toLowerCase().includes(q)) || (ph.length >= 3 && String(p.phone || "").replace(/\D/g, "").includes(ph));
  const res = q ? [...crm.map(p => ["crm", p]), ...rec.map(p => ["rec", p]), ...team.map(p => ["team", p])].filter(([, p]) => hit(p)).slice(0, 12) : [];
  $("sRes").innerHTML = res.map(([k, p]) => `<div class="ritem" style="grid-template-columns:minmax(0,1fr)"><div><button type="button" class="namebtn" data-act="open" data-k="${k}" data-id="${esc(p.id)}">${esc(p.name)}</button>${exTag(p)}<p>${esc([KIND[k], stageOf(k, p), p.prop || p.phone].filter(Boolean).join(" · "))}</p></div>${acts(k, p, { sm: 1 })}</div>`).join("") || `<p class="empty">${q ? "No one matches that." : "Type a name, phone number, property or note."}</p>`;
}

// ---------------- Power hour ----------------
let ph = null, phTick = null;
function openPower() { const n = Math.min(todayList().length, 20); ph = null; $("phBody").innerHTML = `<div><h2>${n} ${n === 1 ? "person" : "people"}, one at a time</h2><p class="sub">WhatsApp or call, tap how it went, and the next person comes up. It stops when time is up or the list is done.</p></div><div class="chips">${[10, 20, 30, 60].map(m => `<button type="button" class="chip" data-min="${m}" aria-pressed="${m === (ui.phMin || 20)}">${m} min</button>`).join("")}</div><div class="acts"><button type="button" class="act go big" data-ph="start">Start</button><button type="button" class="act big" data-ph="close">Not now</button></div><p class="consent">Nothing is sent for you. WhatsApp and Call open your own apps, and you press send.</p>`; $("phdlg").showModal(); }
function phStart() {
  const min = ui.phMin || 20;
  ph = { q: todayList().slice(0, 20), i: 0, end: Date.now() + min * 6e4, total: min * 6e4, done: 0, last: "" };
  afterLog = () => { if (!ph) return; ph.done++; ph.last = $("toastMsg").textContent; ph.i++; phDraw(); };
  clearInterval(phTick); phTick = setInterval(phClock, 1000); phDraw();
}
function phClock() {
  if (!ph) return; const left = Math.max(ph.end - Date.now(), 0), t = $("phTime"); if (!t) return;
  t.textContent = `${Math.floor(left / 6e4)}:${String(Math.floor(left % 6e4 / 1000)).padStart(2, "0")}`; $("phFill").style.width = left / ph.total * 100 + "%";
  if (!left && !$("mdlg").open && !$("lgdlg").open) phEnd("Time's up");
}
function phDraw() {
  while (ph.i < ph.q.length && !person(ph.q[ph.i].k, ph.q[ph.i].p.id)) ph.i++;
  if (ph.i >= ph.q.length) return phEnd("List done");
  const x = { ...ph.q[ph.i] }; x.p = person(x.k, x.p.id);
  $("phBody").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline"><span class="ph-time" id="phTime"></span><span class="muted">${ph.i + 1} of ${ph.q.length}</span></div><div class="ph-bar"><i id="phFill"></i></div>${personCard(x)}
    <div class="outs">${["sent", "spoke", "noans", "appt"].map(o => `<button type="button" class="act" data-phout="${o}">${OUT[o][0]}</button>`).join("")}</div>
    <div class="acts"><button type="button" class="act" data-ph="skip">Skip</button><button type="button" class="act" data-ph="end">Finish</button></div>
    ${ph.last ? `<p class="consent" role="status">${esc(ph.last)}${lastUndo ? ' <button type="button" class="linkbtn" data-ph="undo">Undo</button>' : ""}</p>` : ""}`;
  phClock();
}
function phEnd(why) {
  clearInterval(phTick); afterLog = null; const n = ph ? ph.done : 0; ph = null;
  $("phBody").innerHTML = `<div><h2>${why}. You reached ${n} ${n === 1 ? "person" : "people"}.</h2><p class="sub">Everything is logged, and the next follow-ups are set.</p></div><div class="acts"><button type="button" class="act go big" data-ph="close">Done</button></div>`;
}

// ---------------- Recruit board ----------------
function renderRBoard() {
  const v = ui.recView === "board" ? "board" : "list";
  $("recView").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));
  $("rBoard").hidden = v !== "board"; $("rListWrap").hidden = v === "board"; if (v !== "board") return;
  const q = $("rq").value.trim().toLowerCase(), f = $("rfStage").value;
  $("rBoard").innerHTML = RSTAGES.filter(([s]) => !f || s === f).map(([s, n]) => {
    const L = rec.filter(r => r.stage === s && (!q || [r.name, r.phone, r.notes].join(" ").toLowerCase().includes(q))), nx = RSTAGES[RSTAGES.findIndex(x => x[0] === s) + 1];
    return `<section class="rstage ${L.length ? "" : "none"}"><div class="rstage-head"><b>${n}</b><span>${L.length}</span></div>${L.map(r => {
      const d = rDue(r), inTeam = team.some(t => t.rid === r.id);
      const mv = s === "joined" ? (inTeam ? "" : `<button type="button" class="act out" data-act="toteam" data-k="rec" data-id="${esc(r.id)}">Add to My Team</button>`) : s === "notnow" ? `<button type="button" class="act" data-act="move" data-to="contacted" data-k="rec" data-id="${esc(r.id)}">Move to Contacted</button>` : `<button type="button" class="act out" data-act="move" data-to="${nx[0]}" data-k="rec" data-id="${esc(r.id)}">Move to ${nx[1]}</button>${""}`;
      return `<div class="ritem"><div><button type="button" class="namebtn" data-act="open" data-k="rec" data-id="${esc(r.id)}">${esc(r.name)}</button><p>${d ? `<span class="due ${d.cls}">${d.text}</span> · ` : ""}${esc(r.nextWhat || r.now || r.notes || "No notes yet").slice(0, 160)}</p></div>${acts("rec", r, { sm: 1, extra: mv })}</div>`;
    }).join("")}</section>`;
  }).join("");
}
function moveRec(id, to) {
  const r = person("rec", id); if (!r) return; const before = clone(r);
  r.stage = to; r.hist = [...(r.hist || []), { d: todayIso(), t: `Moved to ${stageOf("rec", r)}` }]; saveKind("rec");
  lastUndo = { restore: () => { const i = rec.findIndex(x => x.id === id); if (i >= 0) rec[i] = before; saveKind("rec"); } };
  toast(`${r.name} moved to ${stageOf("rec", r)}.`, true);
}

// ---------------- My Team ----------------
let tEd = null, tPhoto = "";
const since = d => { const a = fromIso(d), t = today0(); let m = (t.getFullYear() - a.getFullYear()) * 12 + t.getMonth() - a.getMonth() - (t.getDate() < a.getDate() ? 1 : 0); return m < 0 ? "joining soon" : m < 1 ? "new" : m < 12 ? `${m} mo` : `${Math.floor(m / 12)} yr${m % 12 ? ` ${m % 12} mo` : ""}`; };
const initials = n => String(n).split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
function renderTeam() {
  const by = ui.teamSort === "bday" ? "bday" : "name"; $("tmSort").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === by));
  const L = [...team].sort((a, b) => by === "bday" ? (bdayInfo(a) || { days: 999 }).days - (bdayInfo(b) || { days: 999 }).days : a.name.localeCompare(b.name));
  const mth = today0().getMonth(), bd = allPeople().filter(([, p]) => p.bday && p.consent !== "stop" && (fromIso(p.bday).getMonth() === mth || bdayInfo(p).days <= 14)).map(([k, p]) => ({ k, p, i: bdayInfo(p) })).filter(x => x.i.days < 40).sort((a, b) => a.i.days - b.i.days);
  $("tmCount").textContent = team.length ? `${team.length} ${team.length === 1 ? "person" : "people"}` : "Add your team to keep their birthdays and numbers one tap away.";
  $("tmBdays").hidden = !bd.length;
  $("tmBdays").innerHTML = `<h3>Birthdays coming up</h3>` + bd.map(({ k, p, i }) => `<div class="bday-row"><div><b>${esc(p.name)}</b>${i.age ? ` turns ${i.age}` : ""}<br><span class="muted">${shortDate(i.date)} · ${i.days === 0 ? "today" : i.days === 1 ? "tomorrow" : `in ${i.days} days`} · ${KIND[k]}</span></div><div class="acts"><button type="button" class="act out" data-act="bmsg" data-k="${k}" data-id="${esc(p.id)}">Wish them</button><button type="button" class="act" data-act="card" data-k="${k}" data-id="${esc(p.id)}">Birthday card</button></div></div>`).join("");
  const typed = [...$("tmGrid").querySelectorAll(".abx")].map(b => [b.dataset.id, b.querySelector(".ab-t").value, b.querySelector(".ab-k").value, document.activeElement === b.querySelector(".ab-t")]); // keep half-typed entries when the cards redraw
  $("tmGrid").innerHTML = L.map(p => { const b = bdayInfo(p);
    return `<article class="mate"><div class="mate-pic">${/^data:image\//.test(p.photo || "") ? `<img src="${esc(p.photo)}" alt="">` : esc(initials(p.name))}${b && b.days === 0 ? "<em>Birthday today</em>" : p.joined && dayDiff(p.joined) > 0 ? "<em>Joining</em>" : ""}</div><div class="mate-body"><div><h3><button type="button" class="namebtn" data-act="open" data-k="team" data-id="${esc(p.id)}">${esc(p.name)}</button></h3><p class="role">${esc(p.role || "")}</p></div>
      <dl>${p.joined ? `<dt>Joined</dt><dd>${shortDate(fromIso(p.joined))} ${fromIso(p.joined).getFullYear()} · ${since(p.joined)}</dd>` : ""}${b ? `<dt>Birthday</dt><dd>${shortDate(b.date)} · ${b.days ? `in ${b.days} days` : "today"}</dd>` : ""}${p.cea ? `<dt>CEA</dt><dd>${esc(p.cea)}</dd>` : ""}${p.phone ? `<dt>Mobile</dt><dd>${esc(p.phone)}</dd>` : ""}${p.email ? `<dt class="long">Email</dt><dd class="long"><a href="mailto:${esc(p.email)}" data-act="mail" data-k="team" data-id="${esc(p.id)}">${esc(p.email)}</a></dd>` : ""}${p.address ? `<dt class="long">Address</dt><dd class="long">${esc(p.address)}</dd>` : ""}</dl><div class="mate-act abx" data-k="team" data-id="${esc(p.id)}"><b>Activity</b>${quickAct("team", p)}${(p.hist || []).map((x, i) => ({ ...x, i })).sort(newest).slice(0, 2).map(x => `<p><span class="muted">${shortDate(fromIso(x.d))}</span> ${esc(x.t)}</p>`).join("") || `<p class="muted">Nothing yet</p>`}<button type="button" class="linkbtn" data-act="open" data-k="team" data-id="${esc(p.id)}">View, edit or remove</button></div>${acts("team", p, { sm: 1 })}</div></article>`; }).join("") || `<p class="empty">No one here yet. When a recruit reaches Joined, one tap on the board adds them.</p>`;
  typed.forEach(([id, t, k, f]) => { const b = [...$("tmGrid").querySelectorAll(".abx")].find(x => x.dataset.id === id); if (b) { b.querySelector(".ab-t").value = t; b.querySelector(".ab-k").value = k; if (f) b.querySelector(".ab-t").focus(); } });
}
function openMate(id) {
  tEd = id ? person("team", id) : null; const p = tEd || {}; tPhoto = p.photo || "";
  $("tmTitle").textContent = tEd ? p.name : "New team member"; $("tmErr").hidden = true;
  [["tmName", "name"], ["tmRole", "role"], ["tmPhone", "phone"], ["tmCea", "cea"], ["tmJoined", "joined"], ["tmBday", "bday"], ["tmNotes", "notes"], ["tmEmail", "email"], ["tmAddr", "address"]].forEach(([i, f]) => { $(i).value = p[f] || ""; });
  $("tmDel").hidden = !tEd; $("tmDel").classList.remove("armed"); $("tmDel").textContent = "Remove"; drawPhoto();
  $("tmHist").innerHTML = tEd ? actBox("team", p) : ""; $("tmdlg").showModal();
}
const drawPhoto = () => { $("tmPic").hidden = !tPhoto; if (tPhoto) $("tmPic").src = tPhoto; $("tmPicDel").hidden = !tPhoto; };
function pickPhoto(file) { // shrink to a small portrait (about 15 KB) so the whole team fits in the synced data
  if (!file) return; const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => { const W = 220, H = 242, c = document.createElement("canvas"); c.width = W; c.height = H; const s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s; c.getContext("2d").drawImage(im, (W - w) / 2, (H - h) * .25, w, h); tPhoto = c.toDataURL("image/jpeg", .78); URL.revokeObjectURL(u); drawPhoto(); };
  im.onerror = () => { URL.revokeObjectURL(u); $("tmErr").hidden = false; $("tmErr").textContent = "That photo couldn't be read. Try a JPG or PNG."; }; im.src = u;
}
function saveMate() {
  const name = $("tmName").value.trim(); if (!name) { $("tmErr").hidden = false; $("tmErr").textContent = "Enter a name."; return; }
  const p = tEd || { id: uid(), hist: [] };
  Object.assign(p, { name, role: $("tmRole").value.trim(), phone: $("tmPhone").value.trim(), cea: $("tmCea").value.trim(), joined: $("tmJoined").value, bday: $("tmBday").value, notes: $("tmNotes").value.trim(), email: $("tmEmail").value.trim(), address: $("tmAddr").value.trim(), photo: tPhoto });
  if (!tEd) team.push(p); $("tmdlg").close(); saveKind("team"); toast(`Saved ${name}.`);
}

// ---------------- Templates ----------------
let tpCat = "all", tpEd = null;
function renderTpl() {
  const q = $("tpQ").value.trim().toLowerCase(), L = allTpl().filter(t => (tpCat === "all" || t.cat === tpCat) && (!q || JSON.stringify([t.name, t.when, t.v]).toLowerCase().includes(q)));
  $("tpCount").textContent = `${allTpl().length} templates, most in English and 中文. Edit any of them, or write your own.`;
  const gone = [...TEMPLATES, ...tpl.custom].filter(t => tpl.hidden.includes(t.id)).length;
  $("tpGone").hidden = !gone; $("tpGoneN").textContent = `${gone} removed.`;
  $("tpCats").innerHTML = [["all", ["All"]], ...Object.entries(CATS)].map(([c, [n]]) => `<button type="button" class="chip" data-c="${c}" aria-pressed="${c === tpCat}">${n.split(" · ")[0]}</button>`).join("");
  $("tpList").innerHTML = L.map(t => `<div class="tpl-row"><div><h3>${esc(t.name)}</h3><p>${esc(t.when)}</p><span class="pill ${CATS[t.cat][1]}">${CATS[t.cat][0]}</span> <span class="muted">${t.v.length} version${t.v.length > 1 ? "s" : ""}${t.edited ? " · edited by you" : ""}</span></div><div class="acts"><button type="button" class="act out" data-use="${esc(t.id)}">Use</button><button type="button" class="act" data-view="${esc(t.id)}">View</button><button type="button" class="act" data-edit="${esc(t.id)}">Edit</button><button type="button" class="act rm" data-rm="${esc(t.id)}" aria-label="Remove ${esc(t.name)}">Remove</button></div></div>`).join("") || `<p class="empty">No template matches.</p>`;
}
function openTplEdit(id) {
  tpEd = id ? clone(findTpl(id)) : { id: "", cat: "reply", name: "", when: "", v: [["Version 1", "Hi {name}, ", ""]] };
  $("teTitle").textContent = id ? "Edit template" : "New template"; $("teName").value = tpEd.name; $("teWhen").value = tpEd.when; $("teCat").value = tpEd.cat;
  if (id) tpEd.v.forEach(v => { v[1] = v[1] || null; v[2] = v[2] || null; });
  teLast = null; $("teErr").hidden = true; drawTplV(); $("teAlt").hidden = !id || (TEMPLATES.some(t => t.id === id) && !tpl.edits[id]); $("teAlt").textContent = TEMPLATES.some(t => t.id === id) ? "Reset to original" : "Delete template"; $("tedlg").showModal();
}
// In the editor, null means "no box for this language"; an empty string is an empty box.
let teLast = null;
const teX = (i, j, what) => `<button type="button" class="tx" data-del="${i}" data-j="${j}" aria-label="Remove ${esc(what)}" title="Remove">×</button>`;
function drawTplV() {
  const many = tpEd.v.length > 1;
  $("teV").innerHTML = tpEd.v.map((v, i) => `<div class="te-ver"><div class="te-box"><input class="inp" id="te-n${i}" data-i="${i}" data-j="0" value="${esc(v[0])}" aria-label="Name of version ${i + 1}">${many ? teX(i, 0, "version " + v[0]) : ""}</div>${[[1, "e", "English"], [2, "z", "中文"]].map(([j, c, l]) =>
    v[j] == null ? `<button type="button" class="linkbtn" data-put="${i}" data-j="${j}">+ Add ${l}</button>` : `<div class="te-box"><textarea class="inp" id="te-${c}${i}" data-i="${i}" data-j="${j}" aria-label="${l}, version ${i + 1}" placeholder="${l}">${esc(v[j])}</textarea>${teX(i, j, l + " message, " + v[0])}</div>`).join("")}</div>`).join("");
  $("teGone").hidden = !teLast; if (teLast) $("teGoneT").textContent = teLast.msg;
}
function teRemove(i, j) {
  const v = tpEd.v[i], before = clone(tpEd.v), whole = !j || (v[3 - j] == null && tpEd.v.length > 1); // its last message goes: drop the version too
  if (whole) tpEd.v.splice(i, 1); else v[j] = null;
  teLast = { v: before, msg: whole ? `Removed “${v[0]}”.` : `Removed the ${j === 1 ? "English" : "中文"} message in “${v[0]}”.` };
  $("teErr").hidden = true; drawTplV();
}
function saveTplEdit() {
  const name = $("teName").value.trim(), v = tpEd.v.map(x => [x[0].trim() || "Message", (x[1] || "").trim(), (x[2] || "").trim()]).filter(x => x[1] || x[2]); if (!name || !v.length) { $("teErr").hidden = false; return; }
  const d = { name, when: $("teWhen").value.trim(), cat: $("teCat").value, v };
  if (TEMPLATES.some(t => t.id === tpEd.id)) tpl.edits[tpEd.id] = d;
  else if (tpEd.id) tpl.custom = tpl.custom.map(t => t.id === tpEd.id ? { id: t.id, ...d } : t); else tpl.custom.push({ id: "c" + uid(), ...d });
  saveTpl(); $("tedlg").close(); renderTpl(); toast("Template saved.");
}
// View: every version of a template, to read or copy without choosing anyone.
let tv = null;
function openView(id) { const t = findTpl(id); if (!t) return; tv = { id, zh: false }; $("tvState").textContent = ""; drawView(); $("tvdlg").showModal(); $("tvdlg").scrollTop = 0; }
function viewText(v) { const zh = !!v[2] && (tv.zh || !v[1]), sys = sysWords(P(), zh); return (zh ? v[2] : v[1]).replace(/\{(\w+)\}/g, (m, f) => f in sys ? sys[f] : FIELDS[f] ? `[${f === "name" ? "Name" : FIELDS[f][0]}]` : m); }
function drawView() {
  const t = findTpl(tv.id), zh = t.v.some(v => v[2]);
  $("tvTitle").textContent = t.name; $("tvSub").textContent = [CATS[t.cat][0], t.when].filter(Boolean).join(" · ");
  $("tvLang").innerHTML = `<button type="button" data-z="" aria-pressed="${!tv.zh}">EN</button><button type="button" data-z="1" aria-pressed="${tv.zh}"${zh ? "" : " disabled"}>中文</button>`;
  $("tvBody").innerHTML = t.v.map((v, i) => `<section><div class="src-top"><h3>${esc(v[0])}</h3><button type="button" class="linkbtn" data-copy="${i}" aria-label="Copy ${esc(v[0])}">Copy</button></div><p class="quote view-msg">${esc(viewText(v))}</p>${tv.zh && !v[2] ? '<p class="consent">No Chinese version yet, so this is in English.</p>' : ""}</section>`).join("");
}
function removeTpl(id) {
  const t = findTpl(id); if (!t) return;
  tpl.hidden.push(id); saveTpl(); renderTpl();
  lastUndo = { restore: () => { tpl.hidden = tpl.hidden.filter(x => x !== id); saveTpl(); renderTpl(); } };
  toast(`Removed “${t.name}”.`, true);
}
let pickTpl = "";
function openPick(id) { pickTpl = id; $("pkTitle").textContent = id ? "Who is it for?" : "Who was it with?"; $("pkQ").value = ""; drawPick(); $("pkdlg").showModal(); $("pkQ").focus(); }
function drawPick() {
  const q = $("pkQ").value.trim().toLowerCase(), rc = !!pickTpl && findTpl(pickTpl).cat === "recruit";
  const L = [...(rc ? [] : crm.map(p => ["crm", p])), ...rec.map(p => ["rec", p]), ...team.map(p => ["team", p]), ...(rc ? crm.map(p => ["crm", p]) : [])].filter(([, p]) => (!pickTpl || p.consent !== "stop") && (!q || p.name.toLowerCase().includes(q))).slice(0, 30);
  $("pkList").innerHTML = L.map(([k, p]) => `<button type="button" class="act" data-act="${pickTpl ? "usetpl" : "picklog"}" data-k="${k}" data-id="${esc(p.id)}">${esc(p.name)}<span class="muted">&nbsp;· ${esc(stageOf(k, p))}</span></button>`).join("") || `<p class="empty">No one matches.</p>`;
}

// ---------------- Activity ----------------
// Every save of clients, recruits or team passes through audit(), which adds whatever changed to that person's own history.
const AUD = { "gtt-crm-v1": ["crm", "Added"], "gtt-rec-v1": ["rec", "Added"], "gtt-team-v1": ["team", "Added to My Team"] };
const LABEL = { name: "name", phone: "phone", email: "email", source: "source", type: "deal type", prop: "property", notes: "notes", bday: "birthday", consent: "consent", hot: "hot lead", created: "date", now: "current job", role: "role", cea: "CEA number", joined: "joined date", address: "address", photo: "photo" };
const RKEYS = ["gtt-crm-v1", "gtt-rec-v1", TKEY];
let seen = {}, skipAudit = false;
function auditSnap() { for (const key of RKEYS) seen[key] = new Map(listOf(AUD[key][0]).map(p => [p.id, clone(p)])); }
function auditSkip() { skipAudit = true; queueMicrotask(() => { skipAudit = false; }); } // undo and restore put things back; they aren't new activity
function audit(key) {
  if (!AUD[key]) return;
  const [k, added] = AUD[key], L = listOf(k), was = seen[key] || new Map(), d = todayIso(), at = Date.now(), here = new Set(L.map(p => p.id));
  if (skipAudit) {
    const n = act.length; act = act.filter(x => !here.has(x.pid)); // brought back by undo
    seen[key] = new Map(L.map(p => [p.id, clone(p)])); if (act.length !== n) store(AKEY, act); return;
  }
  for (const p of L) {
    if (p.ex) continue;
    const o = was.get(p.id), old = new Set(((o && o.hist) || []).map(h => JSON.stringify(h))), fresh = (p.hist || []).filter(h => !old.has(JSON.stringify(h)));
    fresh.forEach(h => { if (!h.at && h.d === d) h.at = at; });
    const add = (kk, t) => { p.hist = [...(p.hist || []), { d, at, ...(kk ? { k: kk } : {}), t }]; };
    if (!o) { if (!fresh.some(h => /^Added/.test(h.t))) add("new", k === "team" ? added : `Added as ${stageOf(k, p)}`); continue; }
    if (k !== "team" && o.stage !== p.stage && !fresh.some(h => /^(Moved to|Added as)/.test(h.t))) add("", `Moved to ${stageOf(k, p)}`);
    if (!fresh.length && ((o.next || "") !== (p.next || "") || (p.next && (o.nextWhat || "") !== (p.nextWhat || "")))) add("next", p.next ? `Follow-up set for ${shortDate(fromIso(p.next))}${p.nextWhat ? ": " + p.nextWhat : ""}` : "Follow-up cleared");
    const ch = Object.keys(LABEL).filter(f => String(o[f] || "") !== String(p[f] || "")).map(f => LABEL[f]);
    if (ch.length) {
      const last = p.hist && p.hist[p.hist.length - 1]; // several small edits in a row stay one line
      if (last && last.k === "edit" && last.d === d) { last.t = "Updated " + [...new Set([...last.t.replace(/^Updated /, "").split(", "), ...ch])].join(", "); last.at = at; }
      else add("edit", "Updated " + ch.join(", "));
    }
  }
  const gone = [...was.values()].filter(p => !here.has(p.id) && !p.ex);
  seen[key] = new Map(L.map(p => [p.id, clone(p)]));
  if (gone.length) { act = [...act, ...gone.map(p => ({ id: uid(), pid: p.id, name: p.name, kind: k, d, at, k: "new", t: k === "team" ? "Removed from My Team" : "Deleted" }))].slice(-500); store(AKEY, act); }
}
// Opening WhatsApp or Call is logged at once; choosing how it went replaces that line.
function dropOpen(p) { const h = p.hist || [], l = h[h.length - 1]; if (l && l.k === "open" && l.d === todayIso()) p.hist = h.slice(0, -1); }
function logOpen(k, id, t) { const p = person(k, id); if (!p) return; dropOpen(p); p.hist = [...(p.hist || []), { d: todayIso(), at: Date.now(), k: "open", t }]; saveKind(k); }

const ATYPE = { msg: ["Messages", "good"], call: ["Calls", "blue"], meet: ["Meetings", "warn"], note: ["Notes", "idle"], chg: ["Changes", "idle"] };
const typeOf = h => ["sent", "bday", "in"].includes(h.k) ? "msg" : ["spoke", "noans"].includes(h.k) ? "call" : ["appt", "met", "coach"].includes(h.k) ? "meet" : h.k === "open" ? (/Call/.test(h.t) ? "call" : "msg") : ["edit", "next", "new"].includes(h.k) || !isTouch(h) || h.k === "no" ? "chg" : "note";
const timeOf = h => h.at && iso(new Date(h.at)) === h.d ? new Date(h.at).toLocaleTimeString("en-SG", { hour: "numeric", minute: "2-digit" }) : "";
const newest = (a, b) => a.d === b.d ? (timeOf(b) ? b.at : 0) - (timeOf(a) ? a.at : 0) || b.i - a.i : a.d < b.d ? 1 : -1;
function allActivity() {
  const out = [];
  for (const [k, p] of allPeople()) {
    const h = p.hist || [];
    h.forEach((x, i) => { if (x.d) out.push({ ...x, i: i + 1, kind: k, name: p.name, pid: p.id, live: true }); });
    if (k !== "team" && p.created && !h.some(x => /^Added/.test(x.t || ""))) out.push({ d: p.created, i: 0, k: "new", t: "Added", kind: k, name: p.name, pid: p.id, live: true });
  }
  act.forEach((x, i) => out.push({ ...x, i }));
  return out.sort(newest);
}
// The activity box inside every client's, recruit's and team member's window: type an entry, or let the app add it.
const LOGAS = [["", "Note"], ["sent", "Message"], ["spoke", "Call"], ["met", "Meeting"], ["coach", "Coaching / training"]];
const histRow = x => `<div data-hrow="${x.i}"><time>${shortDate(fromIso(x.d))}${timeOf(x) ? ", " + timeOf(x) : ""}</time><span>${esc(x.t)}</span><button type="button" class="ab-x ab-e" data-abedit="${x.i}" aria-label="Edit: ${esc(x.t)}">Edit</button><button type="button" class="ab-x" data-abdel="${x.i}" aria-label="Remove: ${esc(x.t)}">Remove</button></div>`;
const histRows = p => (p.hist || []).map((x, i) => ({ ...x, i })).sort(newest).map(histRow).join("") || '<span class="muted">No activity yet.</span>';
const logOpts = k => LOGAS.filter(([v]) => k === "team" || v !== "coach").map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
// The short field on a team card: always dated today.
const quickAct = (k, p) => `<div class="ab-quick"><input class="inp ab-t" placeholder="What happened?" aria-label="Activity with ${esc(p.name)}" autocomplete="off"><select class="inp ab-k" aria-label="Type of activity">${logOpts(k)}</select><button type="button" class="btn primary ab-add">Add</button></div><p class="err ab-err" role="alert" hidden></p>`;
const actBox = (k, p) => `<div class="actbox abx" data-k="${k}" data-id="${esc(p.id)}"><h3>Activity</h3><p class="muted">Type it in here. Messages, calls and changes made in this app are added for you.</p>
  <div class="ab-new"><input class="inp ab-t" placeholder="What happened?" aria-label="What happened" autocomplete="off"><select class="inp ab-k" aria-label="Type of activity">${logOpts(k)}</select><input class="inp ab-d" type="date" value="${todayIso()}" max="${todayIso()}" aria-label="Date"><button type="button" class="btn primary ab-add">Add</button></div>
  <p class="err ab-err" role="alert" hidden></p><div class="hist">${histRows(p)}</div></div>`;
function drawActBoxes(k) { document.querySelectorAll(`dialog[open] .actbox[data-k="${k}"]`).forEach(b => { const p = person(k, b.dataset.id); if (p) b.querySelector(".hist").innerHTML = histRows(p); }); }
function addAct(box) {
  const { k, id } = box.dataset, p = person(k, id); if (!p) return;
  const t = box.querySelector(".ab-t"), kk = box.querySelector(".ab-k").value, d = box.querySelector(".ab-d"), err = box.querySelector(".ab-err"), txt = t.value.trim();
  const day = d ? d.value : todayIso(), bad = !txt && !kk ? "Type what happened first." : !day || day > todayIso() ? "Pick today or an earlier date." : "";
  err.hidden = !bad; err.textContent = bad; if (bad) return;
  const l = { sent: "Message sent", spoke: "Spoke", met: "Met", coach: "Coaching" }[kk];
  if (kk) dropOpen(p);
  p.hist = [...(p.hist || []), { d: day, ...(kk ? { k: kk } : {}), t: l ? l + (txt ? ": " + txt : "") : txt }];
  t.value = ""; box.querySelector(".ab-k").value = ""; if (d) d.value = todayIso(); saveKind(k);
  if (!d) toast(`Logged for ${p.name}.`);
}
function editAct(b) {
  const { k, id } = b.closest(".abx").dataset, p = person(k, id), i = +b.dataset.abedit, x = p && p.hist[i]; if (!x) return;
  const row = b.closest("[data-hrow]"); row.className = "ab-edit";
  row.innerHTML = `<input class="inp ab-et" value="${esc(x.t)}" aria-label="Activity" autocomplete="off"><input class="inp ab-ed" type="date" value="${esc(x.d)}" max="${todayIso()}" aria-label="Date"><button type="button" class="btn primary" data-absave="${i}">Save</button><button type="button" class="btn" data-abcancel>Cancel</button><p class="err" role="alert" hidden></p>`;
  row.querySelector(".ab-et").focus();
}
function saveAct(row) {
  const { k, id } = row.closest(".abx").dataset, p = person(k, id), x = p && p.hist[+row.dataset.hrow]; if (!x) return;
  const t = row.querySelector(".ab-et").value.trim(), d = row.querySelector(".ab-ed").value, err = row.querySelector(".err");
  err.textContent = !t ? "Type what happened, or cancel and use Remove." : !d || d > todayIso() ? "Pick today or an earlier date." : ""; err.hidden = !err.textContent; if (!err.hidden) return;
  if (d !== x.d) delete x.at; x.t = t; x.d = d; saveKind(k); // the old time no longer applies on another day
}
function delAct(b) {
  if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "Remove?"; return; }
  const { k, id } = b.closest(".abx").dataset, p = person(k, id); if (!p) return;
  p.hist = p.hist.filter((x, i) => i !== +b.dataset.abdel); saveKind(k);
}
document.addEventListener("click", e => { const a = e.target.closest(".ab-add"), x = e.target.closest("[data-abdel]"); if (a) addAct(a.closest(".abx")); else if (x) delAct(x);
  const b = e.target.closest("[data-abedit],[data-absave],[data-abcancel]"); if (!b) return;
  if ("abedit" in b.dataset) editAct(b); else if ("absave" in b.dataset) saveAct(b.closest("[data-hrow]")); else { const { k, id } = b.closest(".abx").dataset; b.closest(".hist").innerHTML = histRows(person(k, id)); } });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest(".ab-et, .ab-ed")) { e.preventDefault(); e.stopPropagation(); saveAct(e.target.closest("[data-hrow]")); }
  else if (e.key === "Enter" && e.target.closest(".ab-t, .ab-d")) { e.preventDefault(); e.stopPropagation(); addAct(e.target.closest(".abx")); } }, true); // before the form's own Enter-to-save
let acWho = "all", acCap = 60;
function renderActivity() {
  const all = allActivity(), T = todayIso(), [w0, w1] = periodRange("week").map(iso), wk = all.filter(x => x.d >= w0 && x.d <= w1), n = t => wk.filter(x => typeOf(x) === t && x.k !== "open").length;
  $("acStats").innerHTML = [["Today", all.filter(x => x.d === T).length], ["This week", wk.length], ["Messages and calls this week", n("msg") + n("call")], ["Meetings this week", n("meet")]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  const when = $("acWhen").value, [a, b] = when === "today" ? [T, T] : when === "all" ? ["", "9999"] : periodRange(when).map(iso), ty = $("acType").value, q = $("acQ").value.trim().toLowerCase();
  const base = all.filter(x => x.d >= a && x.d <= b && (!ty || typeOf(x) === ty) && (!q || (x.name + " " + x.t).toLowerCase().includes(q))), L = base.filter(x => acWho === "all" || x.kind === acWho);
  $("acWho").innerHTML = [["all", "Everyone"], ["crm", "Clients"], ["rec", "Recruits"], ["team", "My Team"]].map(([k, l]) => `<button type="button" class="chip" data-w="${k}" aria-pressed="${k === acWho}">${l}<b>${k === "all" ? base.length : base.filter(x => x.kind === k).length}</b></button>`).join("");
  let day = "", html = "";
  for (const x of L.slice(0, acCap)) {
    if (x.d !== day) { day = x.d; const df = dayDiff(day), c = L.filter(y => y.d === day).length; html += `<h3 class="ac-day">${df === 0 ? "Today, " : df === -1 ? "Yesterday, " : ""}${longDate(fromIso(day))}<span>${c}</span></h3>`; }
    const t = ATYPE[typeOf(x)];
    html += `<div class="ac-row"><time>${timeOf(x)}</time><div>${x.live ? `<button type="button" class="namebtn" data-act="open" data-k="${x.kind}" data-id="${esc(x.pid)}">${esc(x.name)}</button>` : `<b>${esc(x.name)}</b>`} <span class="muted">${KIND[x.kind]}</span><p>${esc(x.t)}</p></div><span class="pill ${t[1]}">${t[0].replace(/s$/, "")}</span></div>`;
  }
  $("acList").innerHTML = html || `<p class="empty">${all.length ? "Nothing matches. Try another period or type." : "Nothing yet. Every message, call, meeting and change will show here."}</p>`;
  $("acMore").hidden = L.length <= acCap;
}

// ---------------- Scoreboard ----------------
const GM = { deals: "closings", appts: "appointments", fus: "catch-ups", leads: "leads" };
function game() { const g = P().game || {}, [a, b] = yearRange(), m = GM[g.metric] ? g.metric : "deals"; return { metric: m, target: +g.target || (planReady() || plan.custom[m] != null ? +targets()[m] || 0 : 0), start: g.start || iso(a), end: g.end || iso(b), own: !!g.target }; }
function renderScore() {
  const g = game(), a = fromIso(g.start), b = fromIso(g.end), T = today0(), n = sumRange(a, b)[g.metric], word = GM[g.metric];
  const tot = Math.max(Math.round((b - a) / 864e5) + 1, 1), el = Math.min(Math.max(Math.round((T - a) / 864e5) + 1, 0), tot), left = tot - el, f = el / tot, land = el ? Math.round(n / el * tot) : 0, nice = x => x.toLocaleString("en-SG", { maximumFractionDigits: 1 });
  $("scPace").innerHTML = g.target > 0 ? `<p class="pace-line">${n >= g.target ? `Target hit: ${nice(n)} of ${nice(g.target)} ${word}` : !el ? `Starts ${shortDate(a)}: ${nice(g.target)} ${word} to go for` : left <= 0 ? `Ended at ${nice(n)} of ${nice(g.target)} ${word}` : `At this pace you'll land on ${land} of ${nice(g.target)} ${word}`}</p><div class="pace-bar" role="img" aria-label="${pctFmt(n / g.target)} done, ${pctFmt(f)} of the time gone"><i style="width:${Math.min(n / g.target, 1) * 100}%"></i><b style="left:${f * 100}%"></b></div><p class="consent">${pctFmt(n / g.target)} there. The line marks where today is, with ${left} days left until ${shortDate(b)} ${b.getFullYear()}.</p>
    <dl class="glance"><div><dt>Done</dt><dd>${nice(n)}</dd></div><div><dt>Needed a week</dt><dd>${left > 0 ? nice(Math.max(g.target - n, 0) / (left / 7)) : "–"}</dd></div><div><dt>A week so far</dt><dd>${el ? nice(n / Math.max(el / 7, 1)) : "–"}</dd></div><div><dt>In play now</dt><dd>${crm.filter(c => !c.ex && ["lead", "catchup", "appt", "nego"].includes(c.stage)).length}</dd></div></dl>` : `<p class="empty">Set a target to start the game, for example 100 appointments by 28 February.</p>`;
  const C = crm.filter(c => !c.ex), [w0] = periodRange("week"), W = [...Array(8)].map((_, i) => { const s = addDays(w0, (i - 7) * 7), e = iso(addDays(s, 6)); return { s, n: C.filter(c => gotDate(c) >= iso(s) && gotDate(c) <= e).length }; }), mx = Math.max(...W.map(w => w.n), 1);
  $("scWeeks").innerHTML = W.map((w, i) => `<div class="week ${i === 7 ? "now" : ""}"><div><b>${w.n}</b><i style="height:${w.n / mx * 82}%"></i></div><span>${i === 7 ? "This wk" : shortDate(w.s)}</span></div>`).join("");
  const rank = { lead: 0, catchup: 1, appt: 2, nego: 3, won: 4 }, far = c => Math.max(rank[c.stage] || 0, ...(c.hist || []).map(h => { const m = /^(?:Moved to|Added as) (.+)$/.exec(h.t || ""), s = m && STAGES.find(x => x[1] === m[1]); return s ? rank[s[0]] || 0 : 0; }), (c.counted || {}).deals ? 4 : (c.counted || {}).appts ? 2 : (c.counted || {}).fus ? 1 : 0);
  const S = Object.entries(C.reduce((o, c) => { (o[c.source || "No source"] = o[c.source || "No source"] || []).push(c); return o; }, {})).sort((x, y) => y[1].length - x[1].length), sm = S.length ? S[0][1].length : 1;
  $("scSrc").innerHTML = S.map(([s, L]) => { const w = L.filter(c => c.stage === "won").length, x = L.filter(c => c.stage === "lost").length, pl = L.length - w - x; return `<div class="src"><div class="src-top"><span>${esc(s)}</span><b>${L.length}</b></div><div class="stack3" style="width:${L.length / sm * 100}%">${[["won", w], ["play", pl], ["lost", x]].filter(y => y[1]).map(([c, v]) => `<i class="c-${c}" style="flex:${v}"></i>`).join("")}</div><p>${w} closed · ${pl} in play · ${pctFmt(L.filter(c => far(c) >= 2).length / L.length)} reached a meeting</p></div>`; }).join("") || `<p class="empty">Add contacts to see which source works best.</p>`;
  const F = ["Lead", "Catch-up", "Appointment", "Negotiating", "Closed"].map((l, i) => [l, C.filter(c => far(c) >= i).length]);
  $("scFar").innerHTML = F.map(([l, v], i) => `<div class="far"><b>${l}</b><div class="tr"><i style="width:${F[0][1] ? v / F[0][1] * 100 : 0}%"></i></div><span>${i && F[i - 1][1] ? pctFmt(v / F[i - 1][1]) + " " : ""}<b>${v}</b></span></div>`).join("");
}

// ---------------- Birthday card ----------------
let bc = null;
async function openCard(k, id) {
  const p = person(k, id); if (!p) return; bc = { k, id }; $("bcTitle").textContent = `Card for ${p.name}`; $("bcName").value = callName(p); $("bcWish").value = p.lang === "zh" ? "祝您身体健康，万事如意。" : "Wishing you good health and a great year ahead.";
  $("bcState").textContent = "Save or copy the card, then attach it in WhatsApp. WhatsApp links can carry words but not pictures."; $("bcdlg").showModal(); await drawCard();
  const d = await capDownloads(); $("bcSave").hidden = !d; if (!d) $("bcState").textContent = "Copy the card, or press and hold it to save, then attach it in WhatsApp.";
}
let dlCap; const capDownloads = async () => { if (dlCap === undefined) { try { dlCap = window.claude && claude.use ? await claude.use("downloads") : null; } catch (e) { dlCap = null; } } return dlCap; };
const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
async function drawCard(noLogo) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"), pr = P(), name = $("bcName").value.trim() || "you", F = '"Bricolage Grotesque","Segoe UI",sans-serif', B = '"IBM Plex Sans","Segoe UI",sans-serif';
  try { await document.fonts.load(`700 100px ${F}`); } catch (e) {}
  const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, "#3B1457"); g.addColorStop(1, "#7A379F"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  [["#F0C93A", 250, 300, 105], ["#C9302F", 455, 215, 125], ["#9A6330", 660, 320, 100], ["#B77AD6", 850, 230, 115]].forEach(([col, X, Y, r]) => { // balloons
    x.strokeStyle = "rgba(255,255,255,.45)"; x.lineWidth = 3; x.beginPath(); x.moveTo(X, Y + r * 1.2); x.bezierCurveTo(X - 40, Y + r + 140, 580, 520, 545, 640); x.stroke();
    x.fillStyle = col; x.beginPath(); x.ellipse(X, Y, r, r * 1.2, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(X - 14, Y + r * 1.2 + 16); x.lineTo(X + 14, Y + r * 1.2 + 16); x.lineTo(X, Y + r * 1.15); x.fill();
    x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.ellipse(X - r * .35, Y - r * .45, r * .16, r * .3, .5, 0, 7); x.fill(); });
  for (let i = 0; i < 46; i++) { x.fillStyle = ["#F0C93A", "#E4574F", "#FFF9EC", "#B77AD6"][i % 4]; x.save(); x.translate((i * 397) % 1080, (i * 211) % 660); x.rotate(i); x.fillRect(-7, -3, 14, 6); x.restore(); }
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = `500 62px ${B}`; x.fillText("Happy birthday,", 540, 760);
  let s = 170; do { x.font = `700 ${s}px ${F}`; s -= 6; } while (x.measureText(name).width > 940 && s > 40); x.fillStyle = "#F8DD78"; x.fillText(name, 540, 920);
  x.fillStyle = "#fff"; x.font = `400 40px ${B}`; const wish = $("bcWish").value.trim(), words = /[\u4e00-\u9fff]/.test(wish) ? [...wish] : wish.split(/(?<=\s)/); let ln = "", y = 1005; for (const w of words) { if (x.measureText(ln + w).width > 860) { x.fillText(ln.trim(), 540, y); y += 54; ln = w; } else ln += w; } x.fillText(ln.trim(), 540, y);
  x.fillStyle = "#fff"; x.fillRect(0, 1190, 1080, 160); const lg = noLogo ? null : await loadImg("jt-logo.png"); let tx = 60; if (lg) { const h = 120, w = lg.width / lg.height * h; x.drawImage(lg, 50, 1210, w, h); tx = 80 + w; }
  x.textAlign = "left"; x.fillStyle = "#33200F"; x.font = `700 38px ${F}`; x.fillText(pr.name, tx, 1262); x.font = `400 27px ${B}`; x.fillStyle = "#6F5B48"; x.fillText([pr.agency, pr.cea && `CEA Reg. No. ${pr.cea}`, pr.phone].filter(Boolean).join("  ·  "), tx, 1304);
  try { $("bcImg").src = c.toDataURL("image/png"); bc.blob = await new Promise(r => c.toBlob(r, "image/png")); } catch (e) { if (!noLogo) return drawCard(true); }
}

// ---------------- Profile, lock, navigation ----------------
let sigOwn = false;
function drawSig() {
  if (!sigOwn) $("pfSig").value = autoSig({ name: $("pfName").value.trim(), agency: $("pfAgency").value.trim(), phone: $("pfPhone").value.trim(), links: $("pfLinks").value.trim() });
  $("pfSigHint").textContent = sigOwn ? "This is your own signature. It stays exactly as you type it." : "Made from your details above. Type here to write your own.";
  $("pfSigAuto").hidden = !sigOwn;
}
function openSettings() {
  const p = P(), g = p.game || {}; [["pfName", p.name], ["pfCall", p.call], ["pfAgency", p.agency], ["pfCea", p.cea], ["pfPhone", p.phone], ["pfLinks", p.links]].forEach(([i, v]) => { $(i).value = v || ""; }); $("pfSign").checked = p.sign; sigOwn = !!p.sig; $("pfSig").value = p.sig || ""; drawSig();
  $("pinNew").value = ""; $("pinState").textContent = lockGet() ? "Screen lock is on for this device." : "Screen lock is off."; $("pinOff").hidden = !lockGet(); $("pfdlg").showModal();
}
function openGame() { const g = game(); $("gmMetric").value = g.metric; $("gmTarget").value = g.target || ""; $("gmStart").value = g.start; $("gmEnd").value = g.end; $("gmErr").hidden = true; $("gmdlg").showModal(); }
const LOCK = "gtt-lock-v1", lockGet = () => load(LOCK, null); // this device only, never synced
const hashPin = async (pin, salt) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + pin)))].map(b => b.toString(16).padStart(2, "0")).join("");
function lockNow() { if (!lockGet() || $("lockdlg").open) return; document.documentElement.classList.add("locked"); $("lockPin").value = ""; $("lockErr").textContent = ""; $("lockdlg").showModal(); $("lockPin").focus(); }
async function unlock() { const l = lockGet(); if (!l || await hashPin($("lockPin").value, l.s) === l.h) { document.documentElement.classList.remove("locked"); $("lockdlg").close(); } else { $("lockErr").textContent = "That PIN isn't right. Try again."; $("lockPin").value = ""; } }
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 3e5) lockNow(); });

function renderNav(n) {
  const cur = (document.querySelector('[role=tab][aria-selected="true"]') || { dataset: {} }).dataset.tab, act = crm.filter(c => FLOW.slice(0, 4).includes(c.stage)).length;
  $("botnav").innerHTML = [["today", n, "Today", cur === "crm"], ["pipe", act, "Pipeline", false], ["recruit", rec.filter(r => !["joined", "notnow"].includes(r.stage)).length, "Recruits", cur === "recruit"], ["team", team.length, "Team", cur === "team"], ["more", "•••", "More", ["activity", "templates", "score", "targets", "daily", "conversion"].includes(cur)]].map(([g, c, l, on]) => `<button type="button" data-go="${g}" aria-current="${on}"><b>${c}</b>${l}</button>`).join("");
}
function goTab(t) { document.querySelector(`[data-tab="${t}"]`).click(); document.querySelector(".tabs").scrollIntoView({ block: "start" }); }
const openPerson = (k, id) => k === "crm" ? openContact(id) : k === "rec" ? openRecruit(id) : openMate(id);
function closeAll() { document.querySelectorAll("dialog[open]").forEach(d => { if (d.id !== "lockdlg" && d.id !== "phdlg") d.close(); }); }

// Every one-click button on the page goes through here, before the boards and tables see the click.
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return; e.stopPropagation();
  const { act, k, id } = b.dataset;
  if (["wa", "call", "mail"].includes(act)) { setTimeout(() => { logOpen(k, id, { wa: "Opened WhatsApp", call: "Tapped Call", mail: "Opened email" }[act]); openLog(k, id, act); }, 350); return; } // the link itself opens WhatsApp or the phone
  if (act === "picklog") { $("pkdlg").close(); openLog(k, id); }
  else if (act === "open") { closeAll(); openPerson(k, id); }
  else if (act === "msg") openMsg(k, id); else if (act === "bmsg") openMsg(k, id, "bday");
  else if (act === "log") openLog(k, id); else if (act === "later") openLater(k, id);
  else if (act === "card") openCard(k, id); else if (act === "move") moveRec(id, b.dataset.to);
  else if (act === "usetpl") { $("pkdlg").close(); openMsg(k, id, pickTpl); }
  else if (act === "toteam") { const r = person("rec", id); if (team.some(t => t.rid === id)) return; team.push({ id: uid(), rid: id, name: r.name, phone: r.phone || "", bday: r.bday || "", joined: todayIso(), role: "", cea: "", notes: "", hist: [] }); saveKind("team"); renderRec(); toast(`${r.name} is in My Team.`); }
}, true);

const on = (id, ev, f) => $(id).addEventListener(ev, f);
on("tdLanes", "click", e => { const b = e.target.closest("[data-lane]"); if (b) { lane = b.dataset.lane; showAllToday = false; renderToday(); } });
on("tdMore", "click", () => { showAllToday = !showAllToday; renderToday(); });
on("phOpen", "click", openPower); on("fab", "click", openQuick); on("srchBtn", "click", () => { $("sq").value = ""; drawSearch(); $("sdlg").showModal(); $("sq").focus(); }); on("setBtn", "click", openSettings);
document.addEventListener("keydown", e => { if ((e.key === "/" && !e.target.closest("input,textarea,select,dialog") || (e.key === "k" && (e.ctrlKey || e.metaKey))) && !document.querySelector("dialog[open]")) { e.preventDefault(); $("srchBtn").click(); } });
on("sq", "input", drawSearch);
// Log
on("lgChips", "click", e => { const b = e.target.closest("[data-n]"); if (b) { logNext = b.dataset.n; $("lgDate").value = ""; drawLogChips(); } }); on("lgDate", "change", drawLogChips);
on("lgOuts", "click", e => { const b = e.target.closest("[data-out]"); if (!b || !logFor) return; const next = $("lgDate").value || (logNext ? iso(addDays(today0(), +logNext)) : ""); $("lgdlg").close(); logTouch(logFor[0], logFor[1], b.dataset.out, { next, note: $("lgNote").value }); if (afterLog) afterLog(); });
on("ltChips", "click", e => { const b = e.target.closest("[data-n]"); if (b) snooze(iso(addDays(today0(), +b.dataset.n))); }); on("ltDate", "change", e => { if (e.target.value >= todayIso()) snooze(e.target.value); });
// Composer
on("mSug", "click", e => { const b = e.target.closest("[data-t]"); if (b) { mc.t = b.dataset.t; mc.v = 0; drawMsg(); } }); on("mAll", "change", e => { mc.t = e.target.value; mc.v = 0; drawMsg(); });
on("mVar", "click", e => { const b = e.target.closest("[data-v]"); if (b) { mc.v = +b.dataset.v; drawMsg(); } }); on("mLang", "click", e => { const b = e.target.closest("[data-z]"); if (b) { mc.zh = !!b.dataset.z; drawMsg(); } });
on("mFields", "input", e => { const f = e.target.dataset.f; mc.vals[f] = e.target.value; mc.own[f] = true; mc.edited = false; $("mText").value = msgText(); drawSend(); });
on("mLine", "input", () => { if (!mc.edited) $("mText").value = msgText(); drawSend(); }); on("mText", "input", () => { mc.edited = true; drawSend(); }); on("mReset", "click", () => { mc.edited = false; $("mText").value = msgText(); drawSend(); });
on("mCopy", "click", () => { const t = $("mText"), no = () => { t.focus(); t.select(); $("mWarn").textContent = "Press and hold, then tap Copy."; }; navigator.clipboard ? navigator.clipboard.writeText(t.value).then(() => { $("mWarn").textContent = "Copied. Paste it in WhatsApp."; }, no) : no(); });
on("mSent", "click", msgSent);
// Quick add
on("qaKind", "click", e => { const b = e.target.closest("[data-v]"); if (b) setQaKind(b.dataset.v); }); on("qaPhone", "input", qaCheck);
on("qaPaste", "input", () => { const r = parseLead($("qaPaste").value); if (r.name) $("qaName").value = r.name; if (r.phone) $("qaPhone").value = r.phone; if (r.prop) $("qaProp").value = r.prop; if (r.source) $("qaSource").value = r.source; qaCheck(); });
on("qaSave", "click", () => saveQuick(false)); on("qaReply", "click", () => saveQuick(true));
// Power hour
on("phBody", "click", e => {
  const m = e.target.closest("[data-min]"), a = e.target.closest("[data-ph]"), o = e.target.closest("[data-phout]");
  if (m) { ui.phMin = +m.dataset.min; saveUi(); $("phBody").querySelectorAll("[data-min]").forEach(x => x.setAttribute("aria-pressed", x === m)); }
  else if (o && ph) { const x = ph.q[ph.i]; logTouch(x.k, x.p.id, o.dataset.phout); afterLog(); }
  else if (a) { const v = a.dataset.ph; if (v === "start") phStart(); else if (v === "close") $("phdlg").close(); else if (!ph) return; else if (v === "skip") { ph.i++; ph.last = ""; phDraw(); } else if (v === "end") phEnd("Good work"); else if (v === "undo") { undo(); ph.i = Math.max(ph.i - 1, 0); ph.done = Math.max(ph.done - 1, 0); ph.last = ""; phDraw(); } }
}); on("phdlg", "close", () => { clearInterval(phTick); ph = null; afterLog = null; renderToday(); });
// Recruits, team, templates, score
on("recView", "click", e => { const b = e.target.closest("[data-v]"); if (b) { ui.recView = b.dataset.v; saveUi(); renderRBoard(); } });
on("tmSort", "click", e => { const b = e.target.closest("[data-v]"); if (b) { ui.teamSort = b.dataset.v; saveUi(); renderTeam(); } }); on("tmAdd", "click", () => openMate(null)); on("tmSave", "click", saveMate);
on("tmFile", "change", e => { pickPhoto(e.target.files[0]); e.target.value = ""; }); on("tmPicDel", "click", () => { tPhoto = ""; drawPhoto(); });
on("tmDel", "click", e => { const b = e.currentTarget; if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "Click again to remove"; return; } const p = tEd; team = team.filter(x => x.id !== p.id); $("tmdlg").close(); saveKind("team"); lastUndo = { restore: () => { team.push(p); saveKind("team"); } }; toast(`Removed ${p.name}.`, true); });
on("tpQ", "input", renderTpl); on("tpBack", "click", () => { tpl.hidden = []; saveTpl(); renderTpl(); toast("All templates are back."); }); on("tpNew", "click", () => openTplEdit("")); on("tpCats", "click", e => { const b = e.target.closest("[data-c]"); if (b) { tpCat = b.dataset.c; renderTpl(); } });
on("tpList", "click", e => { const u = e.target.closest("[data-use]"), d = e.target.closest("[data-edit]"), x = e.target.closest("[data-rm]"), w = e.target.closest("[data-view]"); if (w) openView(w.dataset.view); else if (x) removeTpl(x.dataset.rm); else if (u) openPick(u.dataset.use); else if (d) openTplEdit(d.dataset.edit); }); on("pkQ", "input", drawPick);
on("tvLang", "click", e => { const b = e.target.closest("[data-z]"); if (b) { tv.zh = !!b.dataset.z; $("tvState").textContent = ""; drawView(); } });
on("tvBody", "click", async e => { const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText(viewText(findTpl(tv.id).v[+b.dataset.copy])); $("tvState").textContent = "Copied."; } catch (x) { $("tvState").textContent = "Copying is blocked here. Press and hold the message to copy it."; } });
on("tvUse", "click", () => { $("tvdlg").close(); openPick(tv.id); }); on("tvEdit", "click", () => { $("tvdlg").close(); openTplEdit(tv.id); });
$("acType").innerHTML = '<option value="">All types</option>' + Object.entries(ATYPE).map(([v, [l]]) => `<option value="${v}">${l}</option>`).join("");
["acQ", "acType", "acWhen"].forEach(i => on(i, "input", () => { acCap = 60; renderActivity(); })); on("acMore", "click", () => { acCap += 60; renderActivity(); });
on("acWho", "click", e => { const b = e.target.closest("[data-w]"); if (b) { acWho = b.dataset.w; acCap = 60; renderActivity(); } }); on("acAdd", "click", () => openPick("")); on("tdAll", "click", () => goTab("activity"));
on("mSend", "click", () => { if (mc && $("mSend").href) { const { k, id, t } = mc; setTimeout(() => logOpen(k, id, `Opened WhatsApp: ${findTpl(t).name}`), 350); } });
on("teV", "input", e => { teLast = null; $("teGone").hidden = true; tpEd.v[+e.target.dataset.i][+e.target.dataset.j] = e.target.value; }); on("teV", "click", e => { const d = e.target.closest("[data-del]"), a = e.target.closest("[data-put]"); if (d) teRemove(+d.dataset.del, +d.dataset.j); else if (a) { const { put, j } = a.dataset; tpEd.v[+put][+j] = ""; drawTplV(); $((j === "1" ? "te-e" : "te-z") + put).focus(); } });
on("teUndo", "click", () => { if (teLast) { tpEd.v = teLast.v; teLast = null; drawTplV(); } });
on("teAdd", "click", () => { teLast = null; tpEd.v.push([`Version ${tpEd.v.length + 1}`, "", ""]); drawTplV(); }); on("teSave", "click", saveTplEdit);
on("teAlt", "click", () => { if (TEMPLATES.some(t => t.id === tpEd.id)) delete tpl.edits[tpEd.id]; else tpl.custom = tpl.custom.filter(t => t.id !== tpEd.id); saveTpl(); $("tedlg").close(); renderTpl(); toast("Done."); });
on("gmOpen", "click", openGame); on("gmSave", "click", () => { const t = parseNum($("gmTarget").value); if (!t || !$("gmStart").value || !($("gmEnd").value > $("gmStart").value)) { $("gmErr").hidden = false; return; } prof.game = { metric: $("gmMetric").value, target: t, start: $("gmStart").value, end: $("gmEnd").value }; saveProf(); $("gmdlg").close(); renderScore(); });
on("gmYear", "click", () => { delete prof.game; saveProf(); $("gmdlg").close(); renderScore(); });
// Card
on("bcName", "input", () => drawCard()); on("bcWish", "input", () => drawCard());
on("bcSave", "click", async () => { try { await (await capDownloads()).save({ filename: `birthday-${$("bcName").value.trim().replace(/[^\w\u4e00-\u9fff-]+/g, "-") || "card"}.png`, data: bc.blob }); $("bcState").textContent = "Saved. Attach it in WhatsApp."; } catch (e) { $("bcState").textContent = "The card wasn't saved. You can copy it, or press and hold the picture."; } });
on("bcCopy", "click", async () => { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": bc.blob })]); $("bcState").textContent = "Copied. Paste it into the WhatsApp chat."; } catch (e) { $("bcState").textContent = "Copying pictures is blocked here. Save it, or press and hold the picture."; } });
on("bcMsg", "click", () => { $("bcdlg").close(); openMsg(bc.k, bc.id, "bday"); });
// Settings and lock
["pfName", "pfAgency", "pfPhone", "pfLinks"].forEach(i => on(i, "input", drawSig)); on("pfSig", "input", () => { sigOwn = true; drawSig(); }); on("pfSigAuto", "click", () => { sigOwn = false; drawSig(); });
on("mSig", "click", () => { openSettings(); $("pfSig").focus(); });
on("pfSave", "click", () => { prof = { ...prof, name: $("pfName").value.trim(), call: $("pfCall").value.trim(), agency: $("pfAgency").value.trim(), cea: $("pfCea").value.trim(), phone: $("pfPhone").value.trim(), links: $("pfLinks").value.trim(), sign: $("pfSign").checked, sig: sigOwn ? $("pfSig").value.trim() : "" }; saveProf(); $("pfdlg").close(); if ($("mdlg").open && !mc.edited) { $("mText").value = msgText(); drawSend(); } renderToday(); toast("Details saved."); });
on("pinSet", "click", async () => { const v = $("pinNew").value; if (!/^\d{4,8}$/.test(v)) { $("pinState").textContent = "Use 4 to 8 digits."; return; } const s = uid(); try { localStorage.setItem(LOCK, JSON.stringify({ s, h: await hashPin(v, s) })); $("pinNew").value = ""; $("pinOff").hidden = false; $("pinState").textContent = "Screen lock is on for this device."; } catch (e) { $("pinState").textContent = "This browser won't store a PIN."; } });
on("pinOff", "click", () => { localStorage.removeItem(LOCK); $("pinOff").hidden = true; $("pinState").textContent = "Screen lock is off."; });
on("lockGo", "click", unlock); on("lockPin", "keydown", e => { if (e.key === "Enter") { e.preventDefault(); unlock(); } }); on("lockdlg", "cancel", e => e.preventDefault()); on("lockdlg", "close", () => { if (document.documentElement.classList.contains("locked")) $("lockdlg").showModal(); });
// Phone bar
on("botnav", "click", e => { const b = e.target.closest("[data-go]"); if (!b) return; const g = b.dataset.go; if (g === "more") $("modlg").showModal(); else if (g === "pipe") { goTab("crm"); $("pipeline").scrollIntoView({ block: "start" }); } else goTab(g === "today" ? "crm" : g); });
on("moList", "click", e => { const b = e.target.closest("[data-go]"); if (!b) return; $("modlg").close(); if (b.dataset.go === "settings") openSettings(); else goTab(b.dataset.go); });
document.querySelectorAll("dialog [data-x]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
["mdlg", "lgdlg", "qadlg", "tmdlg", "ltdlg", "bcdlg"].forEach(i => on(i, "close", () => { applyDeferredCrm(); applyDeferredRec(); }));

fillSelect($("qaSource"), SOURCES); renderToday(); renderTeam(); renderTpl(); renderScore(); renderRBoard();
if (lockGet()) lockNow(); else document.documentElement.classList.remove("locked");

// When a new version of the page arrives while you're typing, bring back the open form and its words (never the PIN).
{
  const forms = { dlg: () => editing && editing.id, rdlg: () => rEditing && rEditing.id, tmdlg: () => tEd && tEd.id, qadlg: () => "", mdlg: () => mc && [mc.k, mc.id, mc.t, mc.v, mc.zh] };
  const reopen = { dlg: openContact, rdlg: openRecruit, tmdlg: openMate, qadlg: openQuick, mdlg: a => { openMsg(a[0], a[1], a[2]); mc.v = a[3]; mc.zh = a[4]; drawMsg(); } };
  const hot = window.claude && claude.hot;
  const start = d => { if (!d || !d.f || !reopen[d.f]) return; try { reopen[d.f](d.a); Object.entries(d.v).forEach(([i, v]) => { if ($(i)) $(i).value = v; }); if (d.f === "mdlg" && mc) { Object.keys(mc.vals).forEach(f => { if ($("mf-" + f)) { mc.vals[f] = $("mf-" + f).value; mc.own[f] = true; } }); mc.edited = true; drawSend(); } } catch (e) {} };
  if (hot && hot.snapshot) hot.snapshot(() => { const f = Object.keys(forms).find(i => $(i).open); return f ? { f, a: forms[f](), v: Object.fromEntries([...$(f).querySelectorAll("input[id]:not([type=file]):not([type=checkbox]),textarea[id],select[id]")].map(i => [i.id, i.value])) } : {}; });
  if (hot && hot.ready) hot.ready(start); else if (hot && hot.data) start(hot.data);
}
auditSnap();
window.ocReady = true;
renderCrm(); renderRec(); // redraw now that the one-click buttons exist
initSync();
