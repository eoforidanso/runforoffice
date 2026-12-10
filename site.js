{
const S = window.SITE || {};
const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const preview = new URLSearchParams(location.search).has("preview");
const slot = text => make("div", text, "slot");

/* Today in North Barrington, whatever the visitor's own time zone */
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const asUTC = d => Date.parse(d + "T00:00:00Z");
const nice = d => new Date(asUTC(d)).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });

/* Countdown */
const left = Math.round((asUTC("2027-04-06") - asUTC(today)) / 864e5);
const big = $("#days");
if (left > 0) {
  const unit = left === 1 ? "day" : "days";
  $("#bar-count").textContent = `${left} ${unit} until Election Day, Tuesday, April 6.`;
  big.textContent = left;
  $("#days-label").textContent = `${unit} until Election Day, Tuesday, April\u00a06`;
} else {
  big.classList.add("word");
  big.textContent = left === 0 ? "Today" : "Thank you";
  $("#days-label").textContent = left === 0 ? "is Election Day. Go vote!" : "to everyone who voted on April 6";
  $("#bar-count").textContent = left === 0 ? "Today is Election Day." : "Thank you for voting.";
  if (left < 0) { $(".topbar a").hidden = true; $("#planner").hidden = true; }
}

/* Fireflies */
const spots = [[900,470,20],[985,390,15],[1065,330,18],[1150,395,14],[1440,340,17],[1500,520,22],[1545,640,18],[960,560,16],[1010,700,22],[860,690,18],[1460,690,20],[1210,420,15],[780,640,14],[1385,400,12]];
$("#flies").innerHTML = spots.map(([x, y, r], i) => `<circle class="fly" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${-i * 1.3}s;animation-duration:${4 + i % 4}s"/>`).join("");

/* Menu */
const menu = $(".menu"), nav = $("#nav");
const setMenu = open => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); } });

/* Buttons that tick a box in the volunteer form */
$$("[data-pick]").forEach(a => a.addEventListener("click", () => { $$("#vol-form [name=help]").forEach(b => { if (b.value === a.dataset.pick) b.checked = true; }); }));

/* Photos, video, quotes, events and updates from settings.js */
const photo = (box, src, alt, name) => {
  if (src) { const i = make("img"); i.src = src; i.alt = alt; box.replaceChildren(i); }
  else if (preview) box.append(slot("Photo slot: " + name));
};
photo($("#hero-scene"), S.heroPhoto, "David Lauffer in North Barrington", "heroPhoto");
document.body.classList.toggle("photo", !!S.heroPhoto);
photo($("#david-photo"), S.davidPhoto, "David Lauffer", "davidPhoto");

if (S.youtubeId) {
  const f = make("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(S.youtubeId);
  f.title = "David Lauffer on why he's running"; f.allowFullscreen = true; f.loading = "lazy";
  $("#video").append(f);
} else if (preview) $("#video").append(slot("Video slot. Add a 30–60 second phone video of David saying why he's running."));

const quotes = S.quotes || [];
if (quotes.length || preview) {
  $("#quotes").hidden = false;
  $(".quotes").append(...(quotes.length ? quotes.map(q => {
    const f = make("figure");
    f.append(make("blockquote", `“${q.quote}”`), make("figcaption", [q.name, q.neighborhood].filter(Boolean).join(", ")));
    return f;
  }) : [1, 2].map(n => slot(`Neighbor quote ${n}. A real quote, with permission, plus name and neighborhood.`))));
}

const events = (S.events || []).filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
$("#no-events").hidden = events.length > 0;
$("#event-list").append(...events.map(e => { const li = make("li"); li.append(make("b", e.title), [nice(e.date), e.time, e.place].filter(Boolean).join(", ")); return li; }));

const updates = [...(S.updates || [])].sort((a, b) => b.date.localeCompare(a.date));
if (updates.length || preview) {
  $("#trail").hidden = false;
  $("#trail ul").append(...updates.map(u => { const li = make("li"); li.append(make("b", nice(u.date)), u.text); return li; }));
  if (!updates.length) $("#trail").append(slot("Updates slot. Short, dated notes from the campaign trail."));
}

const legal = $("#legal");
if (S.paidForBy) legal.append(S.paidForBy + " ");
if (S.contactEmail) { const a = make("a", S.contactEmail); a.href = "mailto:" + S.contactEmail; legal.append(a); }
if (preview && !(S.paidForBy && S.contactEmail)) legal.append(slot("Footer slot. Add contactEmail and paidForBy in settings.js."));

/* Copy helper */
const copy = async (btn, text) => {
  const was = btn.dataset.label ||= btn.textContent;
  let ok = true;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = make("textarea"); t.value = text; document.body.append(t); t.select();
    ok = document.execCommand("copy"); t.remove();
  }
  btn.textContent = ok ? "Copied" : "Couldn’t copy";
  setTimeout(() => btn.textContent = was, 1800);
};

/* Plan to vote */
const planner = $("#planner"), out = $("#plan-out");
const how = () => planner.elements.how.value;
let plan = null;
planner.addEventListener("change", e => {
  if (e.target.name === "how") $("#when").hidden = how() !== "day";
  out.hidden = true;
});
planner.addEventListener("submit", e => {
  e.preventDefault();
  const pal = $("#with").value.trim(), w = pal ? ` with ${pal}` : "", when = planner.elements.when.value;
  plan = {
    day: { say: `I’ll vote on Tuesday, April 6, ${when}${w}.`, next: "Polls are usually open 6 a.m. to 7 p.m. Check your polling place with the Lake County Clerk before you go.",
      title: "Vote in North Barrington", start: { "before work": "20270406T063000", "at midday": "20270406T120000", "after work": "20270406T173000" }[when] },
    early: { say: `I’ll vote early, in person${w}.`, next: "The Lake County Clerk posts early voting sites, dates and hours. Your calendar reminder is for Monday, March 22.",
      title: "Vote early: check sites and hours with the Lake County Clerk", start: "20270322T090000" },
    mail: { say: pal ? `I’ll vote by mail, and remind ${pal} to vote too.` : "I’ll vote by mail.", next: "Ask the Lake County Clerk for your ballot, and send it back early. Your calendar reminder is for Monday, March 1.",
      title: "Request my mail ballot from the Lake County Clerk", start: "20270301T090000" }
  }[how()];
  $(".say", out).textContent = plan.say;
  $(".next", out).textContent = plan.next;
  out.hidden = false;
  out.scrollIntoView({ block: "nearest" });
});
$("#plan-copy").addEventListener("click", e => copy(e.currentTarget, plan.say));
$("#ics").addEventListener("click", () => {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const esc = s => s.replace(/[\\,;]/g, "\\$&");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//votelauffer.com//Plan to vote//EN", "BEGIN:VEVENT", `UID:plan-${stamp}@votelauffer.com`, `DTSTAMP:${stamp}`, `DTSTART:${plan.start}`, "DURATION:PT45M", `SUMMARY:${esc(plan.title)}`, `DESCRIPTION:${esc(plan.say)}`, "URL:https://www.lakecountyil.gov/343/Voting-Options", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Plan to vote", "TRIGGER:-PT12H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  const a = make("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "my-plan-to-vote.ics"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

/* Tell a neighbor */
const words = $("#words");
const links = () => {
  const t = encodeURIComponent(words.value);
  $("#s-text").href = "sms:?&body=" + t;
  $("#s-mail").href = "mailto:?subject=" + encodeURIComponent("David Lauffer for Village President") + "&body=" + t;
};
words.addEventListener("input", links); links();
if (S.siteUrl) $("#s-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(S.siteUrl);
$("#s-copy").addEventListener("click", e => copy(e.currentTarget, words.value));

/* Sign-up forms */
$$("form[data-kind]").forEach(form => {
  const msg = $(".msg", form), btn = $("button", form);
  const say = (text, bad) => { msg.textContent = text; msg.classList.toggle("bad", !!bad); };
  form.addEventListener("input", e => e.target.removeAttribute("aria-invalid"));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = $$("input[required]", form).filter(i => { const no = !i.value.trim() || !i.checkValidity(); no ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); return no; });
    if (bad.length) { bad[0].focus(); return say(bad[0].type === "email" ? "Please enter a full email address." : "Please add your name.", true); }
    const data = new FormData(form);
    if (data.get("website")) return;
    const body = { form: form.dataset.kind };
    for (const k of new Set(data.keys())) if (k !== "website") body[k] = data.getAll(k).join(", ");
    if (/yard sign|my door/.test(body.help || "") && !body.address.trim()) {
      const a = form.elements.address; a.setAttribute("aria-invalid", "true"); a.focus();
      return say("Please add your street address so I know where to come.", true);
    }
    if (!S.formEndpoint) return say("Sign-ups aren’t switched on yet, so nothing was sent. Please check back soon.", true);
    btn.disabled = true; say("Sending…");
    try {
      const r = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); say("Thank you! You’re on the list.");
    } catch { say("That didn’t go through. Please try again in a minute.", true); }
    btn.disabled = false;
  });
});

/* The wallpaper: the yard sign fades and the scene settles as you scroll */
const root = document.documentElement;
const settle = () => root.style.setProperty("--away", Math.min(1, scrollY / (innerHeight * .55)).toFixed(3));
addEventListener("scroll", settle, { passive: true }); settle();
}
