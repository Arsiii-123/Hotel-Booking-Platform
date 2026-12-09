
const AM = { wifi: ["📶", "Free Wi-Fi"], pool: ["🏊", "Pool"], bf: ["🍳", "Breakfast"], ac: ["❄️", "Air conditioning"], park: ["🅿️", "Free parking"], spa: ["💆", "Spa access"], gym: ["🏋️", "Gym"], view: ["🌅", "Sea view"] };
const ROOMS = [
    { id: 1, n: "Cosy Standard Room", t: "Standard", cap: 2, p: 79, r: 4.2, sz: 22, bed: "1 queen bed", am: ["wifi", "ac"], c: ["#4a7c8a", "#1d4e5f"] },
    { id: 2, n: "Garden Twin Room", t: "Standard", cap: 2, p: 92, r: 4.3, sz: 24, bed: "2 single beds", am: ["wifi", "ac", "park"], c: ["#5d9c59", "#2f6b3a"] },
    { id: 3, n: "Deluxe City View", t: "Deluxe", cap: 3, p: 135, r: 4.5, sz: 32, bed: "1 king bed + sofa", am: ["wifi", "ac", "bf", "gym"], c: ["#8a6fd0", "#4b3a9a"] },
    { id: 4, n: "Deluxe Pool Access", t: "Deluxe", cap: 3, p: 168, r: 4.6, sz: 34, bed: "1 king bed", am: ["wifi", "ac", "pool", "bf", "park"], c: ["#1f8ef1", "#14c9a8"] },
    { id: 5, n: "Family Suite", t: "Family", cap: 5, p: 210, r: 4.7, sz: 52, bed: "1 king + 2 single beds", am: ["wifi", "ac", "bf", "pool", "park"], c: ["#f5a524", "#d9622b"] },
    { id: 6, n: "Family Garden Villa", t: "Family", cap: 6, p: 285, r: 4.8, sz: 70, bed: "2 king beds + sofa bed", am: ["wifi", "ac", "pool", "bf", "park", "gym"], c: ["#e8336d", "#b0245a"] },
    { id: 7, n: "Executive Suite", t: "Suite", cap: 3, p: 240, r: 4.8, sz: 55, bed: "1 king bed + lounge", am: ["wifi", "ac", "bf", "spa", "gym", "view"], c: ["#2b2f55", "#6a4fb0"] },
    { id: 8, n: "Royal Sea View Suite", t: "Suite", cap: 4, p: 380, r: 4.9, sz: 80, bed: "1 king bed + 2 sofa beds", am: ["wifi", "ac", "bf", "spa", "pool", "view", "park"], c: ["#0b5f78", "#e8a317"] }
];
// Har room ki image: images/room1.jpg ... images/room8.jpg (apni photos in naamon se rakh dein)
ROOMS.forEach(r => r.img = "images/room" + r.id + ".jpg");
const TAX = .12, DISC = .10, BF = 12, PICK = 30;
const $ = id => document.getElementById(id);
const st = { ad: 2, ch: 0, type: "All", am: new Set() };
const iso = d => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x };
const today = new Date(); today.setHours(12, 0, 0, 0);
$("ci").min = iso(today); $("ci").value = iso(addDays(today, 7)); $("co").value = iso(addDays(today, 10));
const money = v => "$" + v.toFixed(2).replace(/\.00$/, "");
const nights = () => { const a = new Date($("ci").value), b = new Date($("co").value); return Math.round((b - a) / 864e5) };
const datesOk = () => $("ci").value && $("co").value && nights() > 0;

// Simulated availability (same dates + room always give the same answer)
function left(r) { const s = $("ci").value + r.id; let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 97; return h % 6 === 0 ? 0 : (h % 4) + 1 }

// Filters UI
$("types").innerHTML = ["All", "Standard", "Deluxe", "Family", "Suite"].map(t => `<button type="button" class="chip${t == "All" ? " on" : ""}" data-type="${t}">${t}</button>`).join("");
$("ams").innerHTML = Object.entries(AM).map(([k, v]) => `<label class="chk"><input type="checkbox" value="${k}"> ${v[0]} ${v[1]}</label>`).join("");

function render() {
    const g = st.ad + st.ch, mx = +$("pr").value; $("pv").textContent = mx;
    let l = ROOMS.filter(r => r.cap >= g && r.p <= mx && (st.type == "All" || r.t == st.type) && [...st.am].every(a => r.am.includes(a)));
    const s = $("sort").value;
    if (s == "lo") l.sort((a, b) => a.p - b.p); if (s == "hi") l.sort((a, b) => b.p - a.p); if (s == "rt") l.sort((a, b) => b.r - a.r);
    $("count").textContent = l.length + (l.length == 1 ? " room" : " rooms") + " for " + g + (g == 1 ? " guest" : " guests");
    const n = datesOk() ? nights() : 0;
    $("list").innerHTML = l.length ? l.map(r => {
        const k = n ? left(r) : null;
        const stat = k === null ? "" : k == 0 ? '<span class="stat no">Sold out for these dates</span>' : k <= 2 ? `<span class="stat low">Only ${k} left</span>` : '<span class="stat ok">Available</span>';
        return `<article class="room"><div class="pic" style="background:linear-gradient(135deg,${r.c[0]},${r.c[1]})"><img src="${r.img}" alt="${r.n}" loading="lazy" onerror="this.remove()"><em>★ ${r.r}</em></div>
    <div class="info"><h3>${r.n}</h3><div class="meta">${r.t} · up to ${r.cap} guests · ${r.sz} m² · ${r.bed}</div>
    <div class="badges">${r.am.map(a => `<span class="badge">${AM[a][0]} ${AM[a][1]}</span>`).join("")}</div></div>
    <div class="buy"><div><div class="price">${money(r.p)} <small>/ night</small></div>${n ? `<div class="tot">${money(r.p * n)} for ${n} night${n > 1 ? "s" : ""}</div>` : ""}${stat}</div>
    <button class="btn" data-book="${r.id}" ${k === 0 ? "disabled" : ""}>${k === 0 ? "Unavailable" : "Book now"}</button></div></article>`
    }).join("")
        : '<div class="empty">No rooms match. Try fewer guests, a higher price or fewer amenities.</div>';
}

// Events
document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k) { const k = b.dataset.k, v = st[k] + +b.dataset.d, min = k == "ad" ? 1 : 0; if (v >= min && v + (k == "ad" ? st.ch : st.ad) <= 8) { st[k] = v; $(k).textContent = v; render() } }
    if (b.dataset.type) { st.type = b.dataset.type; document.querySelectorAll("[data-type]").forEach(x => x.classList.toggle("on", x == b)); render() }
    if (b.dataset.book) openBook(+b.dataset.book);
});
$("ams").onchange = e => { e.target.checked ? st.am.add(e.target.value) : st.am.delete(e.target.value); render() };
$("pr").oninput = render; $("sort").onchange = render;
$("reset").onclick = () => { st.type = "All"; st.am.clear(); $("pr").value = 400; document.querySelectorAll("#ams input").forEach(x => x.checked = false); document.querySelectorAll("[data-type]").forEach(x => x.classList.toggle("on", x.dataset.type == "All")); render() };
$("ci").onchange = () => { if ($("co").value <= $("ci").value) $("co").value = iso(addDays(new Date($("ci").value), 1)); validate(); render() };
$("co").onchange = () => { validate(); render() };
function validate() { const m = !$("ci").value || !$("co").value ? "Please choose both check-in and check-out dates." : nights() <= 0 ? "Check-out must be after check-in." : ""; $("err").textContent = m; return !m }
$("sf").onsubmit = e => { e.preventDefault(); if (validate()) { render(); $("res").scrollIntoView({ behavior: "smooth" }) } };

// Price calculation
function calc(r, o) {
    const n = nights(), g = st.ad + st.ch, base = r.p * n, disc = n >= 3 ? base * DISC : 0;
    const bf = o.bf ? BF * g * n : 0, pk = o.pk ? PICK : 0, sub = base - disc + bf + pk, tax = sub * TAX;
    return { n, g, base, disc, bf, pk, tax, total: sub + tax };
}
const rows = (r, c) => `<div class="row"><span>${money(r.p)} × ${c.n} night${c.n > 1 ? "s" : ""}</span><span>${money(c.base)}</span></div>
${c.disc ? `<div class="row" style="color:var(--acc)"><span>Long stay discount (10%)</span><span>−${money(c.disc)}</span></div>` : ""}
${c.bf ? `<div class="row"><span>Breakfast (${c.g} guests)</span><span>${money(c.bf)}</span></div>` : ""}
${c.pk ? `<div class="row"><span>Airport pickup</span><span>${money(c.pk)}</span></div>` : ""}
<div class="row"><span>Taxes and fees (12%)</span><span>${money(c.tax)}</span></div>
<div class="row t"><span>Total</span><span>${money(c.total)}</span></div>`;

// Booking modal
function openBook(id) {
    if (!validate() || !datesOk()) { $("err").textContent = "Choose valid dates first."; return }
    const r = ROOMS.find(x => x.id == id), d = $("dlg"), B = $("dbody");
    B.innerHTML = '<h2 id="dt">Checking availability…</h2><div class="spin" role="status"></div>';
    d.showModal();
    setTimeout(() => {
        const k = left(r);
        if (!k) { B.innerHTML = `<h2 id="dt">Sorry, sold out</h2><p>${r.n} is not available for these dates. Try different dates or another room.</p><div class="acts"><button class="btn" onclick="dlg.close()">Close</button></div>`; return }
        B.innerHTML = `<h2 id="dt">✅ ${r.n} is available</h2>
    <p style="color:var(--mute)">${$("ci").value} to ${$("co").value} · ${st.ad} adult${st.ad > 1 ? "s" : ""}${st.ch ? `, ${st.ch} child${st.ch > 1 ? "ren" : ""}` : ""} · ${k <= 2 ? `only ${k} left` : "rooms open"}</p>
    <form id="bf" novalidate>
      <div class="g2"><div><label for="nm">Full name</label><input id="nm" required autocomplete="name"></div><div><label for="em">Email</label><input id="em" type="email" required autocomplete="email"></div></div>
      <div class="g2"><div><label for="ph">Phone</label><input id="ph" type="tel" required autocomplete="tel"></div><div><label for="ar">Arrival time</label><select id="ar"><option>Before 2 PM</option><option>2 PM to 6 PM</option><option>After 6 PM</option></select></div></div>
      <label class="chk"><input type="checkbox" id="obf"> Add breakfast (${money(BF)} per guest per night)</label>
      <label class="chk"><input type="checkbox" id="opk"> Airport pickup (${money(PICK)})</label>
      <label for="rq" style="margin-top:8px">Special requests (optional)</label><textarea id="rq" rows="2"></textarea>
      <div id="pb" style="margin-top:12px"></div><div id="fe" role="alert" style="color:var(--bad);font-size:.88rem;min-height:1.2em"></div>
      <div class="acts"><button type="button" class="btn alt" onclick="dlg.close()">Cancel</button><button class="btn" type="submit">Confirm booking</button></div>
    </form>`;
        const upd = () => { $("pb").innerHTML = rows(r, calc(r, { bf: $("obf").checked, pk: $("opk").checked })) };
        $("obf").onchange = upd; $("opk").onchange = upd; upd();
        $("bf").onsubmit = e => {
            e.preventDefault();
            if (!$("nm").value.trim() || !/^\S+@\S+\.\S+$/.test($("em").value) || $("ph").value.replace(/\D/g, "").length < 7) { $("fe").textContent = "Enter your name, a valid email and a phone number."; return }
            const c = calc(r, { bf: $("obf").checked, pk: $("opk").checked }), ref = "STY-" + Math.random().toString(36).slice(2, 8).toUpperCase();
            B.innerHTML = `<h2 id="dt">🎉 Booking confirmed</h2><p>Thank you, ${$("nm").value.trim().replace(/</g, "&lt;")}. A confirmation is on its way to ${$("em").value.replace(/</g, "&lt;")}.</p><div class="ref">${ref}</div>
      <p style="color:var(--mute);margin-bottom:8px">${r.n} · ${$("ci").value} to ${$("co").value}</p>${rows(r, c)}<div class="acts"><button class="btn" onclick="dlg.close()">Done</button></div>`;
        };
    }, 1000);
}
validate(); render();

