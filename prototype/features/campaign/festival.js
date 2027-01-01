const Z={...Campaign350.defaults('cny'),view:'guide',preview:!window.frameElement?.campaignOptions,...window.frameElement?.campaignOptions};
// Both presentations use Douglas's original screen markup and calculations.
const original = Campaign350.design === 'douglas';
const integrated = original && !Z.preview;
const signal = name => window.frameElement?.dispatchEvent(new CustomEvent(name));
let persist=!!Z.member;
function saveProgress(s) {
 if (!persist || Z.preview) return;
 Campaign350.update(data=>{
   const user=data.members[Z.id];
   if (!user) return;
   for(const key of ['kyc','pays','fr','rcp','bal','m','opt','who'])user[key]=s[key];
   data.records[Z.id][0].kyc=s.kyc?'Verified':'Pending';
 });
}

{
  let person2 = function() {
    const o = S.who == "low" || S.who == "top";
    Object.assign(S, { kyc: S.who != "new", opt: o && S.m != "soon" ? cam().pio ? -5 : -1 : null, pays: [], rcp: {}, bal: 3240.5, fr: [], sheet: null, ticked: false, amt: 100, pick: 0, last: null, q: "", back: [], pop: true });
  }, calc2 = function() {
    const c = cam(), n = today();
    const {raw,used} = Campaign350.ledger(S,c,n);
    const held = (p) => paused() ? p.d > snap() || p.rc == 2 : S.m == "chk" && p.rc == 2;
    const fz = paused(), part = (a, b) => fz ? Math.round(a + (b - a) * 0.85) : b, ten = raw.reduce((t, p) => {
      if (p.x == 10 && p.n) {
        const q = t[p.s] = t[p.s] || { a: 0, k: 0 };
        q.a += p.n / 10;
        q.k++;
      }
      return t;
    }, {}), own = raw.reduce((a, p) => a + (held(p) ? 0 : p.n), 0), later = raw.reduce((a, p) => a + (held(p) ? p.n : 0), 0), fr = [...FR[S.who], ...S.fr].map((f) => {
      const pre = f[3];
      let v = part(f[2][1], f[2][ti()]);
      if (S.m == "d1" || S.m == "mid") v = f[2][ti()];
      if (notYet()) v = 0;
      const st = pre && !c.pio ? "old" : pre && !S.fdec ? "old" : f[1] == "kyc" ? "kyc" : f[1] == "opt" && S.fopt ? "opt" : "ok";
      return { n: f[0], st, v: st == "ok" ? v : 0 };
    });
    const fs = fr.reduce((a, f) => a + f.v, 0), score = S.opt == null ? 0 : Math.max(0, own + fs), To = fz ? part(c.T[1], c.T[2]) : c.T[ti()], r = S.min / c.prize;
    const win = Math.floor(c.prize * score / (To + score) * 100 + 1e-6) / 100, need = To * r / (1 - r);
    const k = To * 0.0295, all = Array.from({ length: 600 }, (_, i) => ({ n: c.names[i] || "", s: Math.round(k * (i + 1) ** -0.55) }));
    const tot = To + score, on = all.filter((o) => o.s / tot * c.prize >= S.min), rank = 1 + all.filter((o) => o.s >= score).length;
    return { raw, used, ten, later, own, fr, fs, score, win, need, all, tot, ok: win >= S.min, rank, count: on.length + (win >= S.min ? 1 : 0) };
  }, promo2 = function(x, h) {
    const c = cam(), st = S.opt != null;
    let l, b;
    if (S.m == "res") [l, b] = st ? x.ok ? ["You won " + rm(x.win), "See your prize"] : ["The results are in", "See the results"] : ["The results are in", "See the results"];
    else if (S.m == "chk") [l, b] = ["We’re checking the prizes. Winners on " + dt(c.res), "See the estimates"];
    else if (st && S.m == "frz") [l, b] = ["72 hours rush. Your spending still counts", "See your campaign"];
    else if (!st) [l, b] = [`Share ${T(c.prize)}`, soon() ? "Opt-in opens soon" : "Opt in now"];
    else if (notYet()) [l, b] = [`You’re in. It starts on ${dt(0)}`, "See your campaign"];
    else [l, b] = [`${rm(x.win)} now`, x.ok ? "See the leaderboard" : "See how to reach " + rm(S.min, 0)];
    return `<button class="promo" data-a="open">${art()}<div><span>${c.name} · ${sh(0)} to ${sh(c.end)}</span><strong>${l}</strong><em>${b}</em></div></button>`;
  }, ramb = () => S.c == "cny" && over() ? `<button class="promo" style="background:linear-gradient(125deg,#17956f,#063f38)" data-a="next"><svg class="scn" viewBox="0 0 390 262" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ART.ram}</svg><div><span>Ramadan · 4 Mar to 2 Apr</span><strong>Share up to RM100,000</strong><em>Opt in now</em></div></button>` : "", popup2 = function() {
    const close = `<button class="x" data-a="unpop" aria-label="Close">${ic("no")}</button>`;
    const date = (iso, year) => new Date(iso+'T00:00:00Z').toLocaleDateString('en-GB',
      {day:'numeric',month:'long',year:year?'numeric':undefined,timeZone:'UTC'});
    const card = offer => {
      const type = offer?.type || S.c;
      const name = offer ? Campaign350.esc(offer.title) : cam().name;
      const start = offer ? date(offer.start) : dt(0);
      const end = offer ? date(offer.end,true) : dt(cam().end,1);
      const joined = offer?.joined ?? Z.joined;
      const cta = joined ? 'See your campaign' : offer?.cta || 'See how it works';
      const e = !joined && C[type].pio ? PAY[S.who].filter(p => p[0] < 0).reduce((a,p) => a+p[2],0) : 0;
      return `<div${offer ? ` class="cp-card ${type}" data-title="${name}"` : ''}>
        ${art(262,type).replace('class="scn"', 'class="scn a"')}${offer ? '' : close}
        <div class="t"><span class="kk">${name}</span><h2>${Campaign350.esc(offer?.popup || 'Spend your way to win up to')}</h2>
        <div class="big num">${rm(Number(offer?.prize || cam().prize), 0)}</div><span class="dp">${start} to ${end}</span>
        ${e && (notYet() || S.m == "d1") ? `<p class="due"><b>Your ${r0(e)} of spending since 1 December counts too</b>, if you opt in by 11:59 pm on ${start}. After that, it’s lost.</p>` : ""}
        <button class="btn" data-a="popin" data-id="${Campaign350.esc(offer?.id)}">${Campaign350.esc(cta)}</button></div></div>`;
    };
    const content = Z.offers ? `<campaign-slider><div class="cp-track">${Z.offers.map(card).join('')}</div>${close}</campaign-slider>` : card();
    return `<div class="pop" role="dialog" aria-modal="true" aria-label="${Z.offers ? 'Campaigns' : cam().name+' campaign'}">${content}</div>`;
  }, preview2 = function(a) {
    S.pays.push([today(), S.pick, a]);
    const r = calc2().raw, p = r[r.length - 1];
    S.pays.pop();
    return p;
  }, big = (s, a) => s >= 0 && a > 1e3 && !over() ? `<div class="rule" style="text-align:left"><b>Keep your receipt.</b> This payment is above RM1,000. After you pay, upload the shop’s receipt or a photo of it. The receipt must clearly show what you bought, item by item, and the amount. Without it, this spending doesn’t qualify.</div>` : "", b10 = ` <span class="x10" style="display:inline-block;padding:1px 6px;font-size:11px;line-height:16px;vertical-align:1px">10x</span>`, upb = (p) => p.rc ? `<button class="link" style="padding:6px 0;margin:2px 0 -6px;text-align:left" data-a="rview" data-i="${p.id}">View receipt</button>` : `<button class="btn alt" style="margin-top:10px" data-a="rcpt" data-i="${p.id}">Upload receipt</button>`, rcpt = function(x, all) {
    const L = x.raw.filter((p) => p.why == "Waiting for receipt").reverse();
    return L.length ? `${all ? "" : `<h2>Reminder: Spending &gt;RM1,000?</h2><p class="mut">Remember to upload your receipt to qualify that spend. <button class="link" style="display:inline;min-height:0;padding:0;margin:0;font:inherit;font-weight:600" data-a="rsmp">View Sample Receipt</button></p>`}<h3 style="margin-top:14px">Upload receipts for</h3>${L.map((p) => `<div class="card"><div class="r2" style="gap:4px"><b style="min-width:0">${(p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))}${p.x == 10 ? b10 : ""}</b><b class="num" style="flex:none">${p.a % 1 ? rm(p.a) : r0(p.a)}</b></div><p class="mut">Paid on ${dt(p.d)}. <b>Waiting for receipt.</b> ${p.bad ? `We couldn’t read each item on this receipt. Upload a clearer one by ${dt(cam().end + 3)}.` : `Upload it by ${dt(cam().end + 3)} to add ${r0(p.c * p.x)} to your total.${cap(p)}`}</p>${upb(p)}</div>`).join("")}` : "";
  }, cap = (p) => p.c && p.c < p.a ? ` Only ${r0(p.c)} of this payment counts, because of the RM10,000 limit per brand.` : "", pv2 = function(a) {
    const p = preview2(a);
    if (p.why == "Waiting for receipt") return `<div class="res"><b>Adds ${r0(p.c * p.x)} to your total once you upload the receipt</b><br>${p.x == 10 ? "10x shop." : "1x shop."}${cap(p)}</div>`;
    return p.n ? `<div class="res"><b>Adds ${r0(p.n)} to your total</b><br>${p.x == 10 ? "10x shop." : p.d < 0 ? "Early spending counts 1x." : "1x shop."}${cap(p)}</div>` : a > 0 ? `<div class="res n"><b>${p.why == "Not opted in" && cam().pio && today() <= 0 ? "This doesn’t count yet." : "This won’t count towards the campaign."}</b><br>${why(p)}</div>` : "";
  }, slist2 = function(x) {
    const q = S.q.toLowerCase(), c = cam(), km = (d) => d < 1e3 ? d + " m" : (d / 1e3).toFixed(1) + " km";
    const all = [...c.shops.map((n, i) => {
      var _a2;
      const on = notYet() ? !from(i) : today() >= from(i), u = x.used[i] || 0;
      return { n, k: c.kind[i], d: dist[i], on, late: i > 4, t: !on ? "" : notYet() ? "10x from " + sh(0) : S.opt != null && u ? `${r0(x.used[i] || 0)} of your RM10,000 limit used` : "" };
    }), ...free.map((n, i) => ({ n, k: fkind[i], d: fdist[i], on: false, t: S.opt != null && x.used[i + 10] ? `${r0(x.used[i + 10])} of your RM10,000 limit used` : "" }))];
    return all.filter((o) => (o.n + o.k).toLowerCase().includes(q) && (S.near != "10" || o.on) && (!o.late || S.more || q || S.near == "10")).sort((a, b) => a.d - b.d).map((o) => `<div class="row"><span class="ic">${ic("shop")}</span><div><b>${o.n}</b><small>${km(o.d)} · ${o.k}</small>${o.t ? `<small>${o.t}</small>` : ""}</div><span class="${o.on ? "x10" : "x1"}">${o.on ? "10x" : "1x"}</span></div>`).join("") || '<p class="mut" style="margin-top:12px">No shop found.</p>';
  }, mask = (n) => (n = Array.from(n || "YouApp user"), n.slice(0, n.length > 5 ? 5 : 2).join("") + "*****"), list2 = function(x) {
    const c = cam(), me = S.opt != null && x.ok && { n: "Durian88", s: x.score, me: 1 }, a = x.all.filter((o) => o.s / x.tot * c.prize >= S.min).map((o) => ({ ...o }));
    if (me) a.push(me);
    a.sort((p, q) => q.s - p.s);
    const row = (o, i) => {
      const w = Math.floor(c.prize * o.s / x.tot * 100) / 100;
      return `<li class="${o.me ? "me" : ""}"><span class="pos">${i + 1}</span><span class="av">${(o.n || "?")[0]}</span><span><b>${mask(o.n)}</b>${o.me ? " (you)" : ""}<small>Total ${r0(o.s)}</small></span><span class="num" style="text-align:right"><b>${rm(w)}</b><small>${(o.s / x.tot * 100).toFixed(2)}%</small></span></li>`;
    };
    const top = (o, i) => {
      const w = Math.floor(c.prize * o.s / x.tot * 100) / 100;
      return `<li class="${i ? "w2" : "w1"}${i == 2 ? " w3" : ""}${o.me ? " me" : ""}"><span class="av" aria-hidden="true">${(o.n || "?")[0]}</span><span class="no">${["1st", "2nd", "3rd"][i]}</span><b>${mask(o.n)}${o.me ? " (you)" : ""}</b><strong class="num">${rm(w)}</strong><small class="num">Total ${r0(o.s)}${i ? "<br>" : " · "}${(o.s / x.tot * 100).toFixed(2)}% of the prize</small></li>`;
    };
    if (!a.length) return '<p class="mut" style="margin-top:12px">No one is on the list yet.</p>';
    let h = a.slice(3, 10).map((o, i) => row(o, i + 3)).join("");
    const k = a.findIndex((o) => o.me);
    if (k > 9) h += `<li class="gap">You’re ${k + 1}${ord(k + 1)} of ${a.length}</li>` + row(a[k], k);
    return `<div class="podium"><svg viewBox="0 0 390 330" aria-hidden="true">${STAGE[S.c] || STAGE.cny}</svg><ol>${a.slice(0, 3).map(top).join("")}</ol></div>${h ? `<ol class="lb" start="4">${h}</ol>` : ""}`;
  }, slip = function(p) {
    const c = cam(), k = (p.s < 10 ? c.kind[p.s] : fkind[p.s - 10]) || "", f = (n) => rm(n).slice(2);
    const N = /jewel/i.test(k) ? ["Pearl earrings", "Silver bracelet", "Silver necklace"] : /cloth|boutique/i.test(k) ? ["Shirt", "Scarf", "Jacket"] : /book/i.test(k) ? ["Novel", "Notebook", "Atlas set"] : null;
    const R = (n) => Math.round(n * 100) / 100, sub = N ? p.a : R(p.a / 1.16), sc = N ? 0 : R(sub * 0.1), tax = N ? 0 : R(p.a - sub - sc), W = N || (c.pio ? ["Steamed fish", "Prawn dumplings", "Set dinner"] : ["Buffet dinner, adult", "Buffet dinner, child", "Dessert platter"]), u = Math.floor(sub * 0.1), v = Math.floor(sub * 0.06);
    const L = p.id == null ? c.pio ? [["Prawn dumplings", 10, 18], ["Steamed buns", 10, 16], ["Roast duck", 4, 88], ["Egg tarts, box", 6, 14], ["Steamed fish", 4, 56]] : [["Buffet dinner, adult", 10, 84], ["Buffet dinner, child", 3, 40], ["Rose syrup, jug", 4, 10]] : [[W[0], 4, u], [W[1], 5, v], [W[2], 1, R(sub - 4 * u - 5 * v)]], tot = p.a, F = (l, n) => `<tr class="fx"><td colspan="3">${l}</td><td>${f(n)}</td></tr>`;
    return `<div class="slip" role="img" aria-label="Sample receipt from ${(p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))} with ${L.length} items, ${N ? "" : "service charge, tax "}and a total of ${rm(tot)}"><span class="smp">Sample</span><p class="sn">${(p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))}</p><p class="sd">${dt(p.d, 1)}, 7:42 pm<br>Receipt no. 000${123 + (p.id || 0)}</p><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>RM</th></tr></thead><tbody>${L.map(([n, q, a]) => `<tr><td>${n}</td><td>${q}</td><td>${f(a)}</td><td>${f(q * a)}</td></tr>`).join("")}</tbody><tfoot>${N ? "" : F("Subtotal", sub) + F("Service charge 10%", sc) + F("Service tax 6%", tax)}<tr><td colspan="2">Total</td><td colspan="2">${rm(tot)}</td></tr></tfoot></table><p class="sd">Paid by DuitNow QR</p></div>`;
  }, sheet2 = function() {
    if (S.sheet == "rsmp") return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Sample receipt"><div><h2>Sample receipt</h2><p style="margin:0 0 14px"><b>The receipt must clearly show what you bought, item by item, and the amount.</b> A payment slip with only the total isn’t enough.</p>${slip({ a: 1160, s: 0, d: 2 })}<button class="btn" style="margin-top:16px" data-a="close">Done</button></div></div>`;
    if (S.sheet == "rview") {
      const p = calc2().raw[S.up];
      return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Your receipt"><div><h2>Your receipt</h2><p class="mut" style="margin-bottom:14px">${p.a % 1 ? rm(p.a) : r0(p.a)} payment to ${(p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))} on ${dt(p.d)}. We check it with the shop.</p>${slip(p)}<button class="btn" style="margin-top:16px" data-a="close">Done</button></div></div>`;
    }
    if (S.sheet == "rcpt") {
      const p = calc2().raw[S.up];
      return `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
        <div class="receipt-upload">
          <header class="bar">
            <button data-a="close" aria-label="Back">${ic("arrow")}</button>
            <h2 id="receipt-title">Upload receipt</h2>
          </header>
          <div class="receipt-content">
            <p class="mut">For your ${p.a % 1 ? rm(p.a) : r0(p.a)} payment to ${p.merchant ? Campaign350.esc(p.merchant) : shop(p.s)} on ${dt(p.d)}.</p>
            <p><b>The receipt must clearly show what you bought, item by item, and the amount.</b> A payment slip with only the total isn’t enough.</p>
            ${slip(p)}
          </div>
          <footer class="receipt-actions">
            <button class="btn" data-a="rcok">${ic("cam")}Take a photo</button>
            <button class="btn alt" data-a="rcok"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 10h18"/></svg>Choose a file</button>
          </footer>
        </div>
      </div>`;
    }
    if (S.sheet === "shopsPrompt") return `<div class="sheet shops-prompt" role="dialog" aria-modal="true" aria-labelledby="shops-title" aria-describedby="shops-message">
      <div>
        <img class="shops-illustration" src="../../wallet2/assets/business/e-shop.png" alt="" width="163" height="72">
        <h2 id="shops-title">Want to see nearby shops?</h2>
        <p id="shops-message" class="mut">You’ll need to join this campaign first. It’s free.</p>
        <button class="btn c" data-a="optin">Join campaign</button>
        <button class="btn alt" data-a="close">Not now</button>
      </div>
    </div>`;
    if (S.sheet == "opt") return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Opt in"><div><h2>Opt in to ${cam().name}</h2><p class="mut">${cam().pio && today() <= 0 ? "Congrats! You are early to opt in, your spending qualifier counts from 1 December 2026." : `Your spending counts from ${notYet() ? dt(0) : "today, " + dt(today())}.`}</p>
<div class="tbox terms" id="tbox" tabindex="0" role="region" aria-label="Campaign terms"><h3 class="tt">Campaign terms</h3>${termsText()}</div><p class="thint" id="thint" role="status">${S.read ? "You’ve finished reading the Campaign Terms." : "Scroll to the end of the terms to opt in."}</p><label class="tick${S.read ? "" : " off"}" id="tlab"><input type="checkbox" id="tick" ${S.read ? "" : "disabled"} ${S.ticked ? "checked" : ""}><span>I agree to the campaign terms. The first 5 characters of my name and my total can show on the leaderboard.</span></label><button class="btn c" data-a="join" ${S.ticked ? "" : "disabled"}>Opt in</button><button class="btn alt" data-a="close">Not now</button></div></div>`;
    if (S.sheet == "name") return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Your name"><div><h2>How your name shows</h2><p class="mut">The leaderboard never shows a full name. It shows the first 5 characters and then *****, with your total and winnings. It never shows your phone number or payments.</p><p class="mut">You’ll show as <b>${mask("Durian88")}</b>. Names of 5 characters or fewer show 2 characters.</p><button class="btn" style="margin-top:14px" data-a="close">Done</button></div></div>`;
    return "";
  }, draw2 = function(keep) {
    const x = calc2();
    let s = S.scr;
    if (s == "leaderboard" && S.m == "res") s = "results";
    if (s == "leaderboard" && S.opt == null && !over()) s = "campaign";
    if (["spending", "friends"].includes(s) && S.opt == null && s == "spending") s = over() ? "campaign" : "campaign";
    const o = document.querySelector(".scr .body"), y = o ? o.scrollTop : 0, tb = $("tbox"), ty = tb ? tb.scrollTop : 0;
    $("phone").className = "phone" + (S.c == "ram" ? " r" : "");
    // Discover and You are owned by the host. The campaign contributes only the modal.
    const placement = original && Z.preview && !Z.board && ['discover','home'].includes(s);
    const content = placement
      ? `<div class="host-preview ${s}">${promo2(x)}</div>` + (S.pop && s==='discover' ? popup2() : '')
      : integrated && s === 'discover' ? popup2() : V[s](x);
    $("scr").innerHTML = content + sheet2() + (toast ? `<div class="toast" role="status">${ic("check")}<span>${toast}</span></div>` : "");
    if (keep && $("tbox")) $("tbox").scrollTop = ty;
    if (keep) {
      const b = document.querySelector(".scr .body");
      if (b) b.scrollTop = y;
    }
    const popup = !Z.preview && s === 'discover' && S.pop;
    if (document.documentElement.classList.contains('overlay') !== popup) {
      document.documentElement.classList.toggle('overlay', popup);
      signal('campaign-screen');
    }
    decorate(s);
    if (integrated) {
      const nav = qs('.nav');
      nav?.remove();
      const root = document.documentElement;
      root.classList.toggle('with-nav', !!nav && !S.sheet);
      signal('campaign-screen');
    }
    saveProgress(S);
    if(keep&&qs(".body"))qs(".body").scrollTop=y;
  }, go2 = function(s, b) {
    if (integrated && ['kyc','scan'].includes(s)) return signal('campaign-'+s);
    if (!Z.preview && ['home','discover'].includes(s)) return signal('campaign-close');
    if (!b && S.scr != s) S.back.push(S.scr);
    S.scr = s;
    S.more = 0;
    S.sheet = null;
    toast = "";
    draw2();
  }, say2 = function(t) {
    toast = t;
    clearTimeout(tt);
    draw2(1);
    tt = setTimeout(() => {
      toast = "";
      draw2(1);
    }, 2600);
  };
  const $ = (i) => document.getElementById(i), D = 864e5;
  const rm = (n, d = 2) => "RM" + (+n).toLocaleString("en-MY", { minimumFractionDigits: d, maximumFractionDigits: d });
  const r0 = (n) => rm(n, Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2);
  const P = { pin: '<path d="M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11z"/><circle cx="12" cy="10" r="2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L20 20"/>', more: '<path d="M5 12v.1M12 12v.1M19 12v.1" stroke-width="3"/>', chat: '<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-4l-3 3-3-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 9h8M8 12.500h5"/>', cam: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', star: '<path d="M12 4l2.400 5 5.600.7-4 3.900 1 5.400-5-2.700L7 19l1-5.400-4-3.900 5.600-.7z"/>', arrow: '<path d="M20 12H4M10 6l-6 6 6 6"/>', scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.6-4 3-6 7-6s6.400 2 7 6M16 4.500a3.500 3.500 0 0 1 0 7M18 14.500c2.400.8 3.700 2.600 4 5.500"/>', shop: '<path d="M4 10v10h16V10M3 5h18l1 4a3 3 0 0 1-5 1 3.500 3.500 0 0 1-5 0 3.500 3.500 0 0 1-5 0 3 3 0 0 1-5-1zM10 20v-6h4v6"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', no: '<path d="M6 6l12 12M18 6L6 18"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.500v.1"/>', trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8 20h8"/>', id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.500 1.500-2 3-2s2.500.5 3 2M15 10h3M15 14h3"/>' };
  P.terms = '<path d="M6 3h8l5 5v13H5V3zM14 3v5h5M9 12h6M9 16h4"/>';
  P.next = '<path d="m9 6 6 6-6 6"/>';
  P.external = '<path d="M6 18 18 6M7 6h11v11"/>';
  if (original && Z.preview && !Z.board) P.arrow='<path d="M19 12H5M11 18l-6-6 6-6"/>';
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const C = {
    cny: { name: "Chinese New Year", prize: 88888, start: "2027-02-05", end: 24, open: -8, mid: 11, chk: 27, res: 38, pio: 1, T: [12e5, 8e6, 14e6], shops: ["Golden Lantern Dim Sum", "Nine Dragons Hotpot", "Red Bowl Noodle House", "Mandarin Peel Cafe", "Jade Cup Bar", "Double Joy Kitchen", "Plum Blossom Tea House", "Lucky Koi Steamboat", "Red Silk Boutique", "Sesame Moon Desserts"], kind: ["Restaurant · 6 outlets", "Restaurant · 3 outlets", "Restaurant · 4 outlets", "Cafe · 2 outlets", "Bar · 1 outlet", "Restaurant · 2 outlets", "Tea house · 1 outlet", "Restaurant · 4 outlets", "Clothes shop · 1 outlet", "Dessert shop · 3 outlets"], what: "Chinese restaurants, cafes and bars", names: ["Ang Pow Hunter", "Kopi Kosong", "LimauLady", "Tiger Balm", "MeiMei88", "Prosperity Lou", "Uncle Seng", "HotpotHero", "Bao Bao", "Nasi Lemak Boy"] },
    ram: { name: "Ramadan", prize: 1e5, start: "2027-03-04", end: 29, open: -8, mid: 14, chk: 32, res: 43, pio: 0, T: [6e5, 85e5, 15e6], shops: ["Selera Senja Buffet", "Kampung Table", "Bunga Raya Restaurant", "Kurma Dessert House", "Pandan Corner Cafe", "Rumah Rempah", "Teratai Buffet Hall", "Serai Grill", "Songket Boutique", "Kopi Laman Cafe"], kind: ["Buffet · 2 outlets", "Buffet · 1 outlet", "Restaurant · 5 outlets", "Dessert shop · 3 outlets", "Cafe · 2 outlets", "Restaurant · 3 outlets", "Buffet · 1 outlet", "Restaurant · 2 outlets", "Clothes shop · 2 outlets", "Cafe · 4 outlets"], what: "Buffets, restaurants, cafes and dessert shops", names: ["Kuih Lapis", "Bazaar Boss", "SatayQueen", "Teh Ais Kaw", "Kak Yong", "RoseSyrup", "Lemang Legend", "Cendol Kid", "Pak Su", "MeiMei88"] }
  };
  const free = ["Kopitiam Lee", "Warung Pak Din", "Roti Corner Bakery", "Sunny Day Juice Bar", "Restoran Daun Hijau", "Harmoni Jewellery", "Ombak Seafood", "Seri Fashion House", "Little Oven Pizza", "Ilham Books"];
  const fkind = ["Coffee shop", "Restaurant", "Bakery", "Juice bar", "Restaurant", "Jewellery shop", "Restaurant", "Clothes shop", "Restaurant", "Bookshop"];
  const dist = [350, 1200, 600, 240, 1900, 2100, 2400, 2600, 3100, 3500], fdist = [120, 280, 750, 430, 900, 520, 1100, 1300, 1500, 1700];
  const PAY = Campaign350.payments;
  const FR = {
    low: [["Mei", "ok", [0, 640, 980]], ["Kak Lina", "ok", [180, 420, 610], 1], ["Ben", "opt", [0, 350, 520]], ["Jun", "kyc", [0, 0, 0]]],
    top: [["HotpotHana", "ok", [120, 1480, 2400], 1], ["Raj", "ok", [60, 900, 1500]], ["Wei Ling", "ok", [0, 620, 1050]], ["Ben", "opt", [0, 350, 520]], ["Farah", "kyc", [0, 0, 0]]],
    early: [],
    new: []
  };
  const LIM = 1e4;
  const init = { loc: "on", more: 0, gc: { p: 2e3, s: 500, f: 3e3, t: 2e7 }, c: "cny", near: "all", m: "pre", who: "early", min: 188, rb: "ok", lim: "no", fopt: true, fdec: true, scr: "discover", back: [], pop: true };
  let S, toast = "", tt;
  const cam = () => C[S.c];
  const day = (o) => new Date(Date.parse(cam().start + "T00:00:00Z") + o * D);
  const dt = (o, y) => day(o).toLocaleDateString("en-GB", { day: "numeric", month: "long", ...y ? { year: "numeric" } : {}, timeZone: "UTC" });
  const sh = (o) => day(o).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const notYet = () => S.m == "pre" || S.m == "soon", soon = () => S.m == "soon";
  const today = () => ({ soon: cam().open - 7, pre: cam().open, d1: 0, mid: cam().mid, frz: cam().end - 1, chk: cam().chk, res: cam().res })[S.m];
  const ti = () => ({ soon: 0, pre: 0, d1: 0, mid: 1, frz: 2, chk: 2, res: 2 })[S.m];
  const paused = () => S.m == "frz", stop = () => cam().end - 2, snap = () => cam().end - 3, lastShop = () => cam().end - 7;
  const over = () => S.m == "chk" || S.m == "res", live = () => S.m == "d1" || S.m == "mid" || S.m == "frz";
  const T = (x) => `up to ${rm(x, 0)}`;
  S = { ...init };
  person2();
  const from = Campaign350.multiplierStart;
  const shop = (i) => i < 0 ? "Personal QR" : i < 10 ? cam().shops[i] : i===20 ? "Mydin Mart" : free[i - 10];
  const ART = { cny: `<circle cx="195" cy="134" r="122" fill="#ffd3e4" opacity=".5"/><circle cx="195" cy="134" r="92" fill="#ffc6dc"/><g fill="#fff"><path  transform="translate(26 70) scale(0.38)" d="M28 80a28 28 0 0 1 0-56A46 46 0 0 1 82 14a48 48 0 0 1 80 24a21 21 0 0 1 0 42Z"/><path  transform="translate(292 78) scale(0.36)" d="M28 80a28 28 0 0 1 0-56A46 46 0 0 1 82 14a48 48 0 0 1 80 24a21 21 0 0 1 0 42Z"/></g><use href="#palm" x="322" y="100" width="104" height="135"/><use href="#houses" x="-34" y="131" width="176" height="101"/><use href="#houses" x="248" y="131" width="176" height="101"/><path d="M0 230Q195 214 390 230V262H0Z" fill="#d9caf8"/><path d="M-6 6Q66 30 140 2M250 2Q324 30 396 6" fill="none" stroke="#E2A21B" stroke-width="1.6"/><g transform="translate(0 12)"><g class="lsw"><use href="#lant" x="11.0" y="-4" width="34" height="66"/></g></g><g transform="translate(0 17)"><g class="lsw b"><use href="#lant" x="50.0" y="-4" width="44" height="85"/></g></g><g transform="translate(0 8)"><g class="lsw"><use href="#lant" x="103.0" y="-4" width="26" height="50"/></g></g><g transform="translate(0 9)"><g class="lsw b"><use href="#lant" x="263.0" y="-4" width="26" height="50"/></g></g><g transform="translate(0 17)"><g class="lsw"><use href="#lant" x="298.0" y="-4" width="44" height="85"/></g></g><g transform="translate(0 10)"><g class="lsw b"><use href="#lant" x="348.0" y="-4" width="32" height="62"/></g></g><use href="#stC" x="-14" y="148" width="136" height="105"/><use href="#ph" x="133" y="30" width="124" height="218"/><use href="#pE" x="104" y="159" width="47" height="96"/><use href="#pB" x="253" y="161" width="46" height="94"/><use href="#pA" x="295" y="160" width="45" height="92"/><use href="#pF" x="335" y="163" width="45" height="92"/><g class="bob"><use href="#coin" x="112" y="112" width="24" height="25"/></g><g class="bob b"><use href="#coin" x="258" y="78" width="28" height="29"/></g><g class="bob"><use href="#coin" x="246" y="150" width="17" height="18"/></g><path transform="translate(150 30)" d="M0 -7Q1.1 -1.1 7 0Q1.1 1.1 0 7Q-1.1 1.1 -7 0Q-1.1 -1.1 0 -7" fill="#C05CA8"/><path transform="translate(248 40)" d="M0 -9Q1.3 -1.3 9 0Q1.3 1.3 0 9Q-1.3 1.3 -9 0Q-1.3 -1.3 0 -9" fill="#7B4AD6"/><path transform="translate(120 74)" d="M0 -6Q0.9 -0.9 6 0Q0.9 0.9 0 6Q-0.9 0.9 -6 0Q-0.9 -0.9 0 -6" fill="#F5B82E"/><path transform="translate(276 112)" d="M0 -6Q0.9 -0.9 6 0Q0.9 0.9 0 6Q-0.9 0.9 -6 0Q-0.9 -0.9 0 -6" fill="#7B4AD6"/>`, ram: `<circle cx="195" cy="134" r="122" fill="#ffd3e4" opacity=".5"/><circle cx="195" cy="134" r="92" fill="#ffc6dc"/><g fill="#fff"><path  transform="translate(26 70) scale(0.38)" d="M28 80a28 28 0 0 1 0-56A46 46 0 0 1 82 14a48 48 0 0 1 80 24a21 21 0 0 1 0 42Z"/><path  transform="translate(292 78) scale(0.36)" d="M28 80a28 28 0 0 1 0-56A46 46 0 0 1 82 14a48 48 0 0 1 80 24a21 21 0 0 1 0 42Z"/></g><path d="M262 14a24 24 0 1 0 15 41 28 28 0 1 1-15-41Z" fill="#F5B82E"/><use href="#palm" x="-30" y="100" width="104" height="135"/><use href="#houses" x="-34" y="131" width="176" height="101"/><use href="#houses" x="248" y="131" width="176" height="101"/><path d="M0 230Q195 214 390 230V262H0Z" fill="#d9caf8"/><path d="M-6 6Q66 30 140 2M250 2Q324 30 396 6" fill="none" stroke="#E2A21B" stroke-width="1.6"/><g transform="translate(0 12)"><g class="lsw"><use href="#fan" x="12.0" y="-4" width="32" height="64"/></g></g><g transform="translate(0 17)"><g class="lsw b"><use href="#fan" x="51.0" y="-4" width="42" height="84"/></g></g><g transform="translate(0 8)"><g class="lsw"><use href="#fan" x="104.0" y="-4" width="24" height="48"/></g></g><g transform="translate(0 12)"><g class="lsw b"><use href="#ket" x="286.0" y="-4" width="28" height="58"/></g></g><g transform="translate(0 14)"><g class="lsw"><use href="#fan" x="314.0" y="-4" width="40" height="80"/></g></g><g transform="translate(0 8)"><g class="lsw b"><use href="#fan" x="359.0" y="-4" width="26" height="52"/></g></g><use href="#stR" x="268" y="148" width="136" height="105"/><use href="#ph" x="133" y="30" width="124" height="218"/><use href="#pC" x="238" y="159" width="47" height="96"/><use href="#pD" x="91" y="161" width="46" height="94"/><use href="#pA" x="49" y="160" width="45" height="92"/><use href="#pG" x="9" y="163" width="45" height="92"/><g class="bob"><use href="#coin" x="112" y="112" width="24" height="25"/></g><g class="bob b"><use href="#coin" x="258" y="92" width="26" height="27"/></g><g class="bob"><use href="#coin" x="246" y="152" width="17" height="18"/></g><path transform="translate(150 30)" d="M0 -7Q1.1 -1.1 7 0Q1.1 1.1 0 7Q-1.1 1.1 -7 0Q-1.1 -1.1 0 -7" fill="#C05CA8"/><path transform="translate(248 40)" d="M0 -9Q1.3 -1.3 9 0Q1.3 1.3 0 9Q-1.3 1.3 -9 0Q-1.3 -1.3 0 -9" fill="#7B4AD6"/><path transform="translate(120 74)" d="M0 -6Q0.9 -0.9 6 0Q0.9 0.9 0 6Q-0.9 0.9 -6 0Q-0.9 -0.9 0 -6" fill="#F5B82E"/><path transform="translate(276 112)" d="M0 -6Q0.9 -0.9 6 0Q0.9 0.9 0 6Q-0.9 0.9 -6 0Q-0.9 -0.9 0 -6" fill="#7B4AD6"/>` };
  const art = (h = 262, type = S.c) => `<svg class="scn" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ART[type]}</svg>`;
  const bar = (t, b = 1, r = "") => `<div class="bar">${b ? `<button data-a="back" aria-label="Back">${ic("arrow")}</button>` : "<span></span>"}<span>${t}</span>${r || "<span></span>"}</div>`;
  const navf = (d) => `<nav class="nav" aria-label="App"><button data-go="discover" ${d ? 'style="color:#3c1b94;font-weight:600"' : ""}>${ic("compass")}Discover</button><button class="mid" data-go="scan"><span>${ic("scan")}</span>Scan</button><button data-a="locals">${ic("chat")}Locals</button></nav>`, nav = navf(0);
  const tabs = (t) => `<div class="tabs" role="tablist">${[["leaderboard", "Leaderboard"], ["spending", "My spending"], ["friends", "Friends"], ["shops", "Shops"]].map(([k, l]) => `<button role="tab" aria-selected="${t == k}" data-tab="${k}">${l}</button>`).join("")}</div>`;
  const guideFooter = () => {
    const notice = "This is a short guide. The full terms apply if anything here differs.";
    const contact = "Contact us to attract spenders with 10x!";
    const contactAttrs = 'href="https://youapp.ai/en-us/contact" target="_blank" rel="noopener"';
    if (!original) return `<p>${notice}</p>
      <button class="link" data-go="terms">Read the full terms</button>
      <p>Own a shop? <a ${contactAttrs}>${contact}</a></p>`;

    return `<button class="guide-action" data-go="terms">
      ${ic("terms")}
      <span><strong>Read the full terms</strong>${notice}</span>
      ${ic("next")}
    </button>
    <a class="guide-action" ${contactAttrs}>
      ${ic("shop")}
      <span><strong>Own a shop?</strong>${contact}</span>
      ${ic("external")}
    </a>`;
  };
  const guide = (x) => {
    const g = Math.max(0, x.need - x.score) + 0.01;
    return Math.ceil(g / 10);
  };
  const other = () => S.c == "cny" ? "Ramadan" : "Chinese New Year";
  const num = (v) => Math.max(0, parseFloat(String(v).replace(/[^\d.]/g, "")) || 0);
  const gcalc = () => {
    const c = cam(), o = S.gc, p = num(o.p) * 10, s = num(o.s), f = num(o.f), me = p + s + f, T2 = Math.max(o.t, me);
    return { p, s, f, me, w: Math.floor(c.prize * me / T2 * 100 + 1e-6) / 100, need: Math.ceil(S.min / c.prize * T2) };
  };
  const gout = (q) => {
    const ok = q.w >= S.min;
    return `Your share would be worth<strong class="num">${rm(q.w)}</strong><div class="mb"><i style="width:${Math.min(100, q.w / S.min * 100)}%"></i></div><div class="es"><span>RM0</span><span>${rm(S.min, 0)}</span></div><p>${ok ? `That is ${rm(S.min, 0)} or more, so you would get a prize.` : `That is below ${rm(S.min, 0)}, so you would not get a prize. You would need a total of about ${rm(q.need, 0)}.`}</p><small>Your total: ${rm(q.p, 0)} from 10x shops + ${rm(q.s, 0)} from 1x shops + ${rm(q.f, 0)} from friends = ${rm(q.me, 0)}. This is an example, not a promise.</small>`;
  };
  const termsText = () => Z.termsHTML;
  const V = {
    discover(x) {
      const c = cam();
      return `<div class="top"><button data-go="home" aria-label="Your page"><span class="me-av">D</span></button><div class="lg"><svg><use href="#lotus"/></svg><svg class="wm" role="img" aria-label="YouApp"><use href="#wordmark"/></svg></div><div><button data-a="na" aria-label="Search">${ic("search")}</button><button data-a="na" aria-label="More">${ic("more")}</button></div></div>
<div class="body disc"><div class="cats">${[["star", "Everything"], ["pin", "Nearby"], ["id", "Visa & Permit Services"], ["cam", "Photography Experiences"], ["compass", "Local Culture And History"], ["users", "Things Locals Do"]].map(([i, t]) => `<span><i>${ic(i)}</i>${t}</span>`).join("")}</div>
${ramb()}${promo2(x, 118)}
<h1>This week in the city</h1><p class="mut">Meet the people who live here and explore the services and experiences they offer.</p>
<div class="post"><div class="hd"><span class="me-av">L</span><div><b>Sample local</b><small>Kuala Lumpur</small></div><b style="color:#3c1b94">Follow</b></div><img src="cover.jpeg" alt="Placeholder drawing of a Kuala Lumpur street"></div></div>` + navf(1) + (S.pop && S.opt == null && !over() && !soon() ? popup2() : "");
    },
    home(x) {
      return bar("You") + `<div class="body"><div class="wallet"><span>Wallet balance</span><strong class="num">MYRT ${S.bal.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
 ${S.kyc ? "" : `<div class="card"><h3>Verify to activate your wallet</h3><p class="mut">It takes about 2 minutes. You need it to pay and to win.</p><button class="btn" style="margin-top:12px" data-go="kyc">Verify me</button></div>`}
 ${ramb()}${promo2(x, 130)}
 <button class="card" style="width:100%;background:#fff;text-align:left" data-go="friends"><h3>Invite friends</h3><p class="mut">They add to your campaign total. Your usual referral reward stays the same.</p></button></div>` + nav;
    },
    campaign(x) {
      const c = cam(), e = PAY[S.who].filter((p) => p[0] < 0 && c.pio).reduce((a, p) => a + p[2], 0), cl = over(), in_ = S.opt != null;
      const f = (t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`, q = gcalc();
      return bar(c.name) + `<div class="body gd"><div class="sky"><h1>Pay with YouApp, share a festival prize</h1><p>Pay any shop by DuitNow scan and build up your total. The bigger your total, the bigger your share.</p>${art()}</div>
 <div class="fst"><svg viewBox="0 0 130 120" aria-hidden="true">${S.c == "cny" ? `<use href="#pE" x="30" y="18" width="50" height="102"/><use href="#pB" x="80" y="20" width="49" height="100"/>` : `<use href="#pC" x="30" y="18" width="50" height="102"/><use href="#pD" x="80" y="20" width="49" height="100"/>`}</svg><h2>${c.name}</h2><small>Up to</small><b class="num">${rm(c.prize, 0)}</b><span class="dp">${dt(0)} to ${dt(c.end, 1)}</span></div>
 ${cl ? `<div class="rule"><b>This campaign has ended.</b> You can’t opt in any more.</div>` : ""}
 <section class="nt key"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="46" fill="#ffd96e"/><use href="#coin" x="15" y="35" width="38" height="39"/><use href="#coin" x="41" y="35" width="38" height="39"/><use href="#coin" x="28" y="9" width="38" height="39"/></svg><div><h2>The smallest prize we pay is ${rm(S.min, 0)}</h2><p>If your share is worth less than ${rm(S.min)} at the end, you don’t get a prize, and it isn’t passed on to anyone else.</p></div></section>
 ${e && !in_ && !cl ? `<section class="nt early"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="46" fill="#ffb9c4"/><rect x="19" y="22" width="54" height="52" rx="10" fill="#fff"/><path d="M19 38V32a10 10 0 0 1 10-10H63a10 10 0 0 1 10 10v6Z" fill="#d8263b"/><path d="M32 16v12M60 16v12" stroke="#2A1466" stroke-width="6" stroke-linecap="round"/><text x="46" y="66" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="25" fill="#2A1466">5</text></svg><div>${notYet() ? `<h2>You already have ${r0(e)}</h2><p>That’s your shop spending since 1 December. Opt in by 11:59 pm on ${dt(0)} to keep it. After that it’s lost, and only your spending from the day you opt in counts.</p>` : S.m == "d1" ? `<h2>Today is the last day to keep your ${r0(e)}</h2><p>That’s your shop spending since 1 December. Opt in by 11:59 pm to keep it. After that, it’s lost.</p>` : `<h2>Your spending from today will count</h2><p>Your spending since 1 December no longer counts, because opt-in for it closed on ${dt(0)}.</p>`}</div></section>` : ""}
 ${S.who == "new" ? `<section class="nt mei"><svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="46" fill="#cdbbfa"/><use href="#pB" x="10" y="16" width="38" height="77"/><use href="#pA" x="44" y="16" width="38" height="77"/></svg><div><h2>You joined with Mei’s code</h2><p>When you spend RM1, Mei’s total grows by RM1 too, from the day you’ve both opted in. Mei sees your nickname and the amount you add, not your payments.</p></div></section>` : ""}
 <h2 class="hh">How to take part</h2><ol class="stp">
 <li><svg viewBox="-42 0 344 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-60 136Q130 110 320 136V160H-60Z" style="fill:#d9caf8"/><use href="#pF" x="56" y="47" width="52" height="106"/><g transform="translate(168 82) rotate(6)"><rect x="-30" y="-54" width="60" height="108" rx="13" fill="#1E1050"/><rect x="-25" y="-49" width="50" height="98" rx="9" fill="#fff"/><rect x="-17" y="-38" width="34" height="8" rx="4" fill="#CDBBFA"/><rect x="-18" y="-16" width="36" height="20" rx="10" fill="#2FBF94"/><circle cx="8" cy="-6" r="8" fill="#fff"/><rect x="-17" y="20" width="34" height="14" rx="7" fill="#7B3FE4"/></g><path transform="translate(210 34)" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10" fill="#F5B82E"/><path transform="translate(44 40)" d="M0 -9Q1.3 -1.3 9 0Q1.3 1.3 0 9Q-1.3 1.3 -9 0Q-1.3 -1.3 0 -9" fill="#C05CA8"/></svg><div><h3>1. Opt in</h3><p>Join the campaign and agree to the terms. Your spending counts from that day.</p></div></li>
 <li><svg viewBox="-42 0 344 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-60 136Q130 110 320 136V160H-60Z" style="fill:#d9caf8"/><g transform="translate(130 80)"><rect x="-72" y="-44" width="144" height="88" rx="14" fill="#fff"/><path d="M-72-26v-4a14 14 0 0 1 14-14H58a14 14 0 0 1 14 14v4Z" fill="#5E35B8"/><circle cx="-38" cy="0" r="15" fill="#F2D3BD"/><path d="M-53 0a15 15 0 0 1 30 0Q-38-16-53 0Z" fill="#2A1466"/><path d="M-60 34q0-16 16-16h12q16 0 16 16Z" fill="#C05CA8"/><path d="M4-6h50M4 9h36M4 24h44" stroke="#CDBBFA" stroke-width="7" stroke-linecap="round"/><circle cx="70" cy="42" r="20" fill="#2FBF94"/><path d="M61 42l7 7 12-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g><path transform="translate(30 46)" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10" fill="#C05CA8"/></svg><div><h3>2. Verify your identity</h3><p>Pass the identity check (KYC) in the app, before or after you opt in. Payments count only once you’ve done both.</p></div></li>
 <li><svg viewBox="-42 0 344 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-60 136Q130 110 320 136V160H-60Z" style="fill:#d9caf8"/><use href="#stR" x="93" y="40" width="150" height="115"/><use href="#pA" x="31" y="48" width="54" height="110"/><use href="#coin" x="84" y="25" width="24" height="25"/><path transform="translate(30 36)" d="M0 -9Q1.3 -1.3 9 0Q1.3 1.3 0 9Q-1.3 1.3 -9 0Q-1.3 -1.3 0 -9" fill="#F5B82E"/></svg><div><h3>3. Scan and pay at shops</h3><p>Pay any shop’s DuitNow QR with YouApp, from restaurants to jewellery shops. Every payment counts, however small.</p></div></li>
 <li><svg viewBox="-42 0 344 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-60 136Q130 110 320 136V160H-60Z" style="fill:#d9caf8"/><use href="#pB" x="50" y="47" width="52" height="106"/><use href="#pG" x="158" y="47" width="52" height="106"/><circle cx="130" cy="66" r="20" fill="#7B3FE4"/><path d="M130 57v18M121 66h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path transform="translate(130 26)" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10" fill="#F5B82E"/><path transform="translate(228 42)" d="M0 -9Q1.3 -1.3 9 0Q1.3 1.3 0 9Q-1.3 1.3 -9 0Q-1.3 -1.3 0 -9" fill="#C05CA8"/></svg><div><h3>4. Invite friends, if you like</h3><p>When a new friend joins with your code${S.fopt ? ", verifies and opts in" : " and verifies"}, their spending adds to your total too, at 1x, from the day you’ve both opted in.</p></div></li></ol>
 <div class="lv"><h2 class="hh">What RM1 adds to your total</h2><div class="wc"><div class="rx"><span>You spend RM1 at a <b>10x shop</b></span><em>RM10</em><i><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg></i></div><div class="rx"><span>You spend RM1 at a <b>1x shop</b></span><em>RM1</em><i><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg></i></div><div class="rx"><span>A friend you invited spends RM1 at <b>any of these shops</b></span><em>RM1</em><i><svg viewBox="-26 -26 52 54" aria-hidden="true"><use href="#coin" x="-26" y="-26" width="52" height="54"/></svg></i></div></div>
 <div class="lm"><p><b>Limits apply</b></p><p>Up to RM10,000 of your total spending at each brand counts in each campaign, whenever you spend it, at 10x and 1x shops. All of a brand’s outlets share that limit. At a 10x brand, it can add up to RM100,000 to your total.</p><p>A payment above RM1,000 counts only once you upload the receipt or a photo of it on My spending, by ${dt(c.end + 3)}. An outlet counts 10x from when it shows the 10x mark in the app. Earlier payments there count 1x.</p><p>A friend’s spending adds to your total at 1x, even at a 10x shop, with the same limit of RM10,000 per brand. The 10x is only for the person who pays. Your friend keeps their own total, and friends of your friends don’t add to yours.</p><p><b>Example:</b> you and 8 friends each spend RM100 at a 10x shop and RM350 at a 1x shop. You add RM1,350 and your friends add RM3,600, so your total is RM4,950.</p></div>
 <button class="btn alt" style="margin-top:14px" data-go="shops">Find shops near you</button></div>
 <h2 class="hh">See what your total could win</h2><div class="cc"><div class="fi">
 <label for="gp">Your spending at 10x shops (RM), up to RM10,000 per brand<input id="gp" type="text" inputmode="decimal" value="${S.gc.p}"></label>
 <label for="gs">Your spending at 1x shops (RM), up to RM10,000 per brand<input id="gs" type="text" inputmode="decimal" value="${S.gc.s}"></label>
 <label for="gf">What your friends spend, all together (RM)<input id="gf" type="text" inputmode="decimal" value="${S.gc.f}"></label>
 <fieldset><legend>Everyone’s totals added together</legend><small>Nobody knows this until the campaign ends, so try all three.</small><div class="sg">${[[5e6, "RM5m"], [2e7, "RM20m"], [4e7, "RM40m"]].map(([v, l]) => `<button data-a="gt" data-v="${v}" aria-label="${l.replace("m", " million")}" aria-pressed="${S.gc.t == v}">${l}</button>`).join("")}</div></fieldset></div>
 <div class="ot" aria-live="polite" id="gout">${gout(q)}</div><svg viewBox="0 0 400 128" aria-hidden="true"><use href="#pE" x="71" y="29" width="50" height="102"/><use href="#pB" x="134" y="35" width="48" height="98"/><use href="#pC" x="215" y="29" width="50" height="102"/><use href="#pD" x="278" y="35" width="48" height="98"/><use href="#coin" x="185" y="25" width="30" height="31"/><use href="#coin" x="188" y="85" width="24" height="25"/><path transform="translate(40 40)" d="M0 -9Q1.3 -1.3 9 0Q1.3 1.3 0 9Q-1.3 1.3 -9 0Q-1.3 -1.3 0 -9" fill="#FFE08A"/><path transform="translate(360 34)" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10" fill="#FFE08A"/></svg></div>
 <div class="lv"><h2 class="hh">What counts and what doesn’t</h2><div class="yn"><h3>Counts</h3><ul><li>DuitNow scan payments to any shop with a merchant QR, for things you really buy</li><li>Small payments too. Above RM1,000, a payment counts only once you upload the shop’s receipt or a photo of it on My spending</li><li>Spending by new friends who joined YouApp with your code during the campaign${c.pio ? " or since 1 December 2026" : ""}, then verified and opted in. It counts 1x for you, from the day you’ve both opted in</li>${c.pio ? `<li>Your shop spending since 1 December 2026, if you opt in by 11:59 pm on 5 February 2027. It doesn’t matter when you joined YouApp. It counts 1x, even at a 10x shop. If you opt in later, it’s lost. Spending before 1 December never counts.</li>` : ""}</ul></div>
 <div class="yn n"><h3>Doesn’t count</h3><ul><li>Payments to a personal QR code, even if a shop uses it</li><li>Payments to a QR code we can’t confirm, and cash withdrawals</li><li>Money you send to another YouApp account, to yourself, or to and from a friend you invited</li><li>Refunded payments, or payments where you get the money back. They come off your total, and off the total of the person who invited you</li><li>Gift cards, vouchers, prepaid credit, gold bars and coins, and unfinished deposits</li><li>Paying a business you own, manage or work for. It gets your whole account banned from this and all future YouApp campaigns</li></ul></div></div>
 <h2 class="hh">Questions people ask</h2><div class="fq">${[["Do I have to invite friends?", "No. You can win with your own spending. Friends make your total bigger."], ["Which shops count?", "Any shop that takes payment with a merchant DuitNow QR, including restaurants, supermarkets, jewellery and luxury shops. A person’s own QR doesn’t count. For 10x, look for the red 10x mark on the Shops page. An outlet’s payments count 10x only from when it has the mark."], ["Is there a spending limit?", "Yes. Up to RM10,000 of your total spending at each brand counts in each campaign, whenever you spend it. All of a brand’s outlets share that limit. You can spend at as many brands as you like. The Shops page shows how much of each limit you’ve used."], ["Where do I see how I’m doing?", `The Leaderboard page shows your own winnings so far, and the top 10 people whose share is worth ${rm(S.min, 0)} or more.`], ["Why did my winnings go down?", "Everyone shares one prize. When other people spend, your part gets smaller unless you spend too. The amount is a guide until we finish our checks."], ["What is the 72 hours rush?", `The leaderboard and winnings stop updating for the last 3 days. These 3 days are called the 72 hours rush, from ${dt(stop())} to ${dt(c.end)}. Your spending still counts, so your final prize can be higher or lower than the last amount you saw.`], ["What happens after the campaign ends?", `The leaderboard updates one last time, then freezes. We check each prize amount, that people qualify, and QR payments. The amounts are estimates and may change after our checks. We announce the winners on ${dt(c.res)}.`], ["When and how are prizes paid?", `We aim to pay on ${dt(c.res, 1)}. Prizes go to your YouApp wallet in MYRT, the digital ringgit used in the app. RM1 of MYRT is worth RM1.`], ["Does it cost anything to join?", "No. YouApp’s normal payment fee still applies when you pay."], ["Can I join both campaigns?", "Yes. Opt in to each one. Your total starts again from zero for Ramadan."], ["I joined YouApp through a shop. Can I win?", "Yes, with your own total. Your spending doesn’t add to anyone else’s."], ["Is shop cashback part of the prize?", "No. Some shops give their own cashback when you pay by scan. You keep it as well as any prize."], ["What happens if someone cheats?", "Anyone who breaks a rule, or pays a business they own, manage or work for to raise a total, is disqualified. The ban covers their whole account, for this campaign and all future YouApp campaigns. Their spending is removed from the total of the person who invited them. Everyone else stays in. Use one account only."], ["Do I need to keep receipts?", `Yes, for payments above RM1,000. Upload the shop’s receipt or a photo of it on My spending, by ${dt(c.end + 3)}. The receipt must clearly show what you bought, item by item, and the amount. We check it with the shop. Without it, that spending doesn’t qualify.`], ["What if a payment is refunded?", "The refund goes back to you. If a payment is refunded after it was counted, it is taken off your total and off the total of the person who invited you. Winnings can go down."], ["Who can win?", "Anyone who opts in and passes the identity check, including YouApp staff and campaign helpers. Shops can’t win."], ["Who decides?", "YouApp checks payments before paying, and can withhold a prize for dishonest conduct or suspected fraud. YouApp’s decision is final."]].map(f).join("")}</div>
 <div class="en"><svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 170Q360 120 720 160T1440 150V260H0Z" style="fill:#d9caf8"/><use href="#houses" x="100" y="38" width="240" height="138"/><use href="#houses" x="1100" y="32" width="240" height="138"/><use href="#pA" x="521" y="65" width="78" height="159"/><use href="#pF" x="602" y="73" width="76" height="155"/><use href="#pE" x="761" y="69" width="78" height="159"/><use href="#pD" x="842" y="69" width="76" height="155"/><use href="#coin" x="700" y="78" width="40" height="42"/><g transform="translate(400 204) scale(0.55)"><path d="M0 0Q4-110 26-205" stroke="#8E6FC6" stroke-width="16" fill="none" stroke-linecap="round"/><path transform="translate(26 -207) rotate(-75)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/><path transform="translate(26 -207) rotate(-20)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/><path transform="translate(26 -207) rotate(35)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#2E9E66"/><path transform="translate(26 -207) rotate(200)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/><path transform="translate(26 -207) rotate(150)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#2E9E66"/><path transform="translate(26 -207) rotate(-140)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/></g><g transform="translate(1010 204) scale(0.55)"><path d="M0 0Q4-110 26-205" stroke="#8E6FC6" stroke-width="16" fill="none" stroke-linecap="round"/><path transform="translate(26 -207) rotate(-75)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/><path transform="translate(26 -207) rotate(-20)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/><path transform="translate(26 -207) rotate(35)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#2E9E66"/><path transform="translate(26 -207) rotate(200)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/><path transform="translate(26 -207) rotate(150)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#2E9E66"/><path transform="translate(26 -207) rotate(-140)" d="M0 0Q55-48 125 8Q60-14 0 0Z" fill="#3FBA7C"/></g><path d="M0 226Q360 196 760 222T1440 212V262H0Z" fill="#3a1b8c"/></svg>
 <div>${guideFooter()}</div></div></div>
 <div class="foot">${cl ? `<button class="btn c" data-go="${S.m == "res" ? "results" : "leaderboard"}">${S.m == "res" ? "See the results" : "See the leaderboard"}</button>` : in_ ? `<button class="btn c" data-go="leaderboard">You’re in. See your winnings</button>` : soon() ? `<button class="btn c" disabled>Opt-in opens soon</button><p>${c.pio ? "Opt in by 11:59 pm on 5 February to count your spending since 1 December." : "We’ll send you a message when it opens."}</p>` : `<button class="btn c" data-a="optin">Opt in</button><p>Free to join. Opt in once for each campaign.</p>`}</div>`;
    },
    terms() {
      return bar("Terms") + `<div class="body terms">${termsText()}</div>`;
    },
    kyc() {
      return bar("Verify to continue") + `<div class="body ctr"><div class="done" style="background:#ede4ff;color:#5e35b8">${ic("id")}</div><h2>Verify to activate your wallet</h2><p class="mut">Scan your ID and take a quick selfie. It takes about 2 minutes.</p>${S.opt != null ? `<div class="res" style="text-align:left"><b>You’ve opted in.</b> Verify now so your payments can count.</div>` : ""}</div><div class="foot"><button class="btn" data-a="kyc">Verify me</button><p>The mock skips the ID and selfie steps.</p></div>`;
    },
    leaderboard(x) {
      const c = cam();
      if (S.opt == null && live()) return V.campaign(x);
      if (notYet()) return bar(c.name) + tabs("leaderboard") + `<div class="body"><div class="win"><p>You’re in</p><div class="big">${-c.open} days to go</div><p>The leaderboard opens on ${dt(0)}.</p>${c.pio && x.own ? `<p class="line"><b>${r0(x.own)}</b> of your spending since 1 December already counts.</p>` : ""}</div>${S.kyc ? "" : `<div class="rule"><b>One more step.</b> Verify your identity so your payments count.<button class="btn" style="margin-top:10px" data-go="kyc">Verify me</button></div>`}<h2>While you wait</h2><button class="btn ${S.kyc ? "c" : "alt"}" data-go="shops">Find 10x shops</button><button class="btn alt" data-go="friends">Invite friends</button></div>` + nav;
      const g = guide(x), pc = Math.min(100, x.win / S.min * 100), done = S.m == "chk", fz = paused();
      return bar(c.name) + tabs("leaderboard") + `<div class="body">${S.opt == null ? "" : rcpt(x)}
 ${done ? `<div class="rule"><b>We’re checking the prizes</b><br>The campaign has ended. Before we announce the winners, we’re:<ul style="margin:6px 0 10px;padding-left:20px"><li>checking each prize amount</li><li>verifying that people qualify</li><li>checking QR payments</li></ul>The leaderboard is frozen as of the end of ${dt(c.end)}. All amounts are estimates. They may change if we find discrepancies or payments that don’t qualify.<br><br><b>We announce the winners on ${dt(c.res, 1)}.</b></div>` : fz ? `<div class="rule"><b>72 hours rush.</b> The leaderboard and winnings don’t update in the last 3 days. Your spending still counts until midnight on ${dt(c.end)}. They update one last time when the campaign ends. We announce the winners on ${dt(c.res)}, after our checks.</div>` : ""}
 ${S.opt == null ? "" : fz && S.opt > snap() ? `<div class="win"><p>You’re in</p><div class="big" style="font-size:30px">Your spending counts</div><p>You joined during the 72 hours rush, so your estimated winnings first show when the campaign ends.</p></div>` : `<div class="win"><div class="r2"><span>${done ? "Your estimated winnings" : fz ? "Your winnings on " + dt(snap()) : "Your current winnings"}</span><span class="b num">${(x.score / x.tot * 100).toFixed(3)}%</span></div><div class="big num">${rm(x.win)}</div>
 <div class="meter" role="img" aria-label="${pc.toFixed(0)}% of the way to ${rm(S.min, 0)}"><i style="width:${pc}%"></i></div>
 <p><b>${done ? x.ok ? `Your estimate is above ${rm(S.min, 0)}.` : `Your estimate is ${rm(S.min - x.win)} below ${rm(S.min, 0)}.` : fz ? x.ok ? `You were above ${rm(S.min, 0)} when the 72 hours rush started.` : `You were ${rm(S.min - x.win)} below ${rm(S.min, 0)} when the 72 hours rush started.` : x.ok ? `You’re above ${rm(S.min, 0)}, so you’re on the leaderboard.` : `${rm(S.min - x.win)} more to reach ${rm(S.min, 0)}.`}</b> ${x.ok || fz || done ? "" : `At today’s totals, that is about ${r0(g)} more at 10x shops.`}</p>
 <p class="line">${fz || done ? `This isn’t your final prize. It can go up or down.` : `This changes as others spend. It isn’t your final prize.`}</p></div>`}
 ${S.opt == null ? "" : `${S.kyc ? "" : `<div class="rule"><b>Your payments don’t count yet.</b> Verify your identity first.<button class="btn" style="margin-top:10px" data-go="kyc">Verify me</button></div>`}
 <div class="card"><div class="r2"><h3>Your total${done ? " at the end of " + dt(c.end) : fz ? " on " + dt(snap()) : ""}</h3><b class="num">${r0(x.score)}</b></div><div class="r2 mut"><span>Your spending</span><span class="num">${r0(x.own)}</span></div><div class="r2 mut"><span>Added by friends</span><span class="num">${r0(x.fs)}</span></div>${x.later ? `<div class="r2 ok"><span>${done ? "Receipts added since then" : "Your spending since then"}</span><b class="num">+${r0(x.later)}</b></div>` : ""}</div>`}
 <h2>Top 10</h2><p class="mut">People with ${rm(S.min, 0)} or more. ${done ? `Estimates, as of the end of ${dt(c.end)}. Not final.` : fz ? `As it stood on ${dt(snap())}. Not final.` : "Updated 2 minutes ago. Not final."}</p>${list2(x)}<button class="btn alt" style="margin-top:16px" data-go="campaign">How the campaign works</button></div>` + nav;
    },
    spending(x) {
      return bar(cam().name) + tabs("spending") + `<div class="body"><h2>Reminder: Spending &gt;RM1,000?</h2><p class="mut">Remember to upload your receipt to qualify that spend. <button class="link" style="display:inline;min-height:0;padding:0;margin:0;font:inherit;font-weight:600" data-a="rsmp">View Sample Receipt</button></p>
 ${rcpt(x, 1)}<h2>Your spending</h2>${x.raw.filter((p) => p.n || p.ref || p.why == "Limit reached").sort((a, b) => b.d - a.d || b.id - a.id).map((p) => `<div class="card"><div class="r2" style="gap:4px"><b style="min-width:0">${(p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))}${p.n && p.x == 10 ? b10 : ""}</b>${p.ref ? `<b class="num" style="flex:none">Refunded</b>` : `<b class="ok num" style="flex:none">+${r0(p.n)}</b>`}</div>${p.ref ? `<p class="mut">Your ${r0(p.a)} payment on ${dt(p.d)} was refunded, so it no longer counts.</p>` : `<div class="r2 mut"><span class="num">${p.a % 1 ? rm(p.a) : r0(p.a)} spent</span><span>${dt(p.d)}</span></div>${p.why == "Limit reached" ? `<p class="mut">You’ve reached the RM10,000 limit at this brand.</p>` : cap(p) ? `<p class="mut">${cap(p).trim()}</p>` : ""}${p.rc ? upb(p) : ""}`}</div>`).join("") || '<div class="card"><h3>Nothing counted yet</h3><p class="mut">Pay any shop by scan and it shows here.</p></div>'}
 ${S.m == "chk" && x.later ? `<p class="mut" style="margin-top:14px">You added ${r0(x.later)} by uploading receipts since the campaign ended. It counts in the final results.</p>` : paused() && x.later ? `<p class="mut" style="margin-top:14px">Includes ${r0(x.later)} added since ${dt(snap())}. It first shows in your winnings when the campaign ends.</p>` : ""}
 <button class="btn" style="margin-top:18px" data-go="shops">Find shops near you</button></div>` + nav;
    },
    friends(x) {
      const f = x.fr, lab = { ok: "Adding to your total", opt: "Needs to opt in", kyc: "Needs to verify identity", old: "Joined before the campaign" };
      return bar(cam().name) + tabs("friends") + `<div class="body"><h2>Invite friends, grow your total</h2><p class="mut">When a friend you invite spends RM1 at any shop, your total grows by RM1. At a 10x shop, the 10x is only for them. They keep their own total. Only friends you invite yourself count.</p>
 <div class="code"><div><small class="mut">Your code</small><br><strong>${RF_ME.code}</strong></div><button data-a="copy">Copy</button></div>${over() ? "" : `<button class="btn" data-a="share">Share invite link</button>`}
 <div class="rule"><b>Friends must opt in too.</b> Their spending adds to your total only after they join YouApp with your code, verify their identity and opt in to this campaign. It counts from the day you’ve both opted in. Someone who has had a YouApp account before doesn’t count.${!cam().pio && notYet() ? `<br><br>For ${cam().name}, friends count only if they join YouApp from ${dt(0, 1)}.` : ""}</div>
 <h2>Your friends</h2>${S.m == "chk" ? `<p class="mut">Amounts at the end of ${dt(cam().end)}. They may change after our checks.</p>` : paused() ? `<p class="mut">Amounts as they stood on ${dt(snap())}.</p>` : ""}${f.length ? f.map((q, i) => `<div class="row"><span class="ic">${ic("user")}</span><div><b>${q.n}</b><small>${lab[q.st]}</small></div><div>${q.st == "ok" ? `<b class="ok num">+${r0(q.v)}</b>` : q.st == "old" || over() ? "" : ""}</div></div>`).join("") : '<p class="mut">No friends yet. You can still win on your own spending.</p>'}</div>` + nav;
    },
    shops(x) {
      const c = cam();
      if (S.loc == "off") return bar(c.name) + tabs("shops") + `<div class="body ctr"><div class="done" style="background:#ede4ff;color:#5e35b8">${ic("pin")}</div><h2>Turn on location to see shops</h2><p class="mut">YouApp uses your location to show shops near you. Without it, we can’t show the list.</p><button class="btn" style="margin-top:18px" data-a="loc">Turn on location</button></div>` + nav;
      return bar(c.name) + tabs("shops") + `<div class="body"><h2>Shops near you</h2><p class="mut">Pay any of them by scan. Any shop with a merchant QR counts, even if it isn’t listed. RM1 adds <b>RM10</b> to your total at 10x shops and <b>RM1</b> at 1x shops. Limits apply.</p>
 <div class="opts" style="margin-top:14px">${[["all", "All nearby"], ["10", "10x only"]].map(([k, l]) => `<button data-a="near" data-v="${k}" aria-pressed="${S.near == k}" style="background:${S.near == k ? "var(--c1)" : "#f1eaff"};color:${S.near == k ? "#fff" : "#4b2a9e"}">${l}</button>`).join("")}</div>
 <label for="q" class="mut" style="display:block;margin-top:12px">Find a shop</label><input id="q" value="${S.q.replace(/[&<>"]/g, "")}" style="width:100%;min-height:46px;border:1.5px solid #cdbdf7;border-radius:12px;padding:0 14px;font:16px Inter,sans-serif;color:#1e1050;background:#fff" autocomplete="off"><div id="slist">${slist2(x)}</div>
 <div class="res">${today() > lastShop() ? "<b>The 10x list is final.</b> No more 10x shops will be added." : `More 10x shops can join until ${dt(lastShop())}, so check back. Own a shop? <a href="https://youapp.ai/en-us/contact" target="_blank" rel="noopener" style="display:inline-block;padding:4px 0;color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px">Contact us to attract spenders with 10x</a>!`}</div><p class="mut" style="margin-top:14px">Payments to a personal QR code don’t count, even if a shop uses one.</p></div>` + nav;
    },
    scan() {
      if (!S.kyc) return V.kyc();
      const o = [[0, "10x shop"], [10, "1x shop"], [15, "1x shop, jewellery"], [-1, "Person or shop using a personal QR"]];
      return bar("Scan and pay") + `<div class="body"><div class="qr"><svg viewBox="0 0 24 24" class="i" style="width:120px;height:120px;stroke-width:1.2">${P.scan}</svg></div><h2>Pick a sample code to scan</h2>${o.map(([s, l]) => `<button class="row" data-a="pick" data-s="${s}"><span class="ic">${ic(s == -1 ? "user" : "shop")}</span><span><b>${s == -1 ? "Lim (personal QR)" : shop(s)}</b><small>${l}</small></span>${s < 0 ? "<span></span>" : `<span class="${s == 0 ? "x10" : "x1"}">${s == 0 ? "10x" : "1x"}</span>`}</button>`).join("")}</div>` + nav;
    },
    pay(x) {
      const s = S.pick, a = +S.amt || 0, t = preview2(a), fee = Math.max(1.5, a * 0.02), bad = a <= 0 || a > 2500 || a + fee + 1 > S.bal;
      return bar("Scan and pay") + `<div class="body"><div class="row"><span class="ic">${ic(s == -1 ? "user" : "shop")}</span><div><b>${s == -1 ? "Lim" : shop(s)}</b><small>${s == -1 ? "Personal DuitNow QR" : "DuitNow merchant"}</small></div>${s >= 0 && s < 10 && t.x == 10 ? '<span class="x10">10x</span>' : s >= 0 ? '<span class="x1">1x</span>' : "<span></span>"}</div>
 <div class="amt"><label for="amt" class="mut">You pay (RM)</label><br><input id="amt" inputmode="decimal" value="${S.amt}" autocomplete="off"></div><div class="chips">${[50, 100, 500, 1500].map((v) => `<button data-a="amt" data-v="${v}">${v.toLocaleString("en-MY")}</button>`).join("")}</div>
 <div id="pv">${pv2(a)}${big(s, a)}</div></div><div class="foot"><button class="btn" id="paybtn" data-a="pay" ${bad ? "disabled" : ""}>Pay now</button><p id="payp">${payp(a)}</p></div>`;
    },
    paid(x) {
      const p = x.raw[S.last.id] || S.last, before = S.was;
      return bar("Scan and pay") + `<div class="body ctr"><div class="done">${ic("check")}</div><p class="mut">Paid</p><div style="font-size:38px;font-weight:800;letter-spacing:-.02em">${r0(p.a)}</div><p class="mut">to ${p.s == -1 ? "Lim" : (p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))}${p.x == 10 ? b10 : ""}</p>
 <div class="res ${p.n ? "" : "n"}" style="text-align:left">${p.why == "Waiting for receipt" ? `<b>Waiting for receipt</b><br>Upload it by ${dt(cam().end + 3)} to add ${r0(p.c * p.x)} to your ${cam().name} total.${cap(p)}` : p.n ? `<b>+${r0(p.n)} to your ${cam().name} total</b><br>${p.x == 10 ? `${r0(Math.min(p.a, p.n / 10))} counted 10x.` : "Counted 1x."}${cap(p)}${S.m == "frz" && S.opt != null ? ` It will show in your winnings when the campaign ends.` : live() ? ` Your winnings are now ${rm(x.win)}, from ${rm(before)}.` : ""}${p.why ? " " + p.why + "." : ""}` : `<b>${p.why == "Not opted in" && cam().pio && today() <= 0 ? "This payment isn’t counted yet." : "This payment isn’t counted."}</b><br>${why(p)}`}</div>
 ${p.rc && p.n ? `<div class="rule" style="text-align:left"><b>Receipt uploaded.</b> We check it with the shop.<br>${upb(p)}</div>` : p.why == "Waiting for receipt" ? `<div class="rule" style="text-align:left"><b>Upload your receipt.</b> This payment is above RM1,000. Add the shop’s receipt or a photo of it now, or later on My spending. Without it, this spending doesn’t qualify.${upb(p)}</div>` : big(p.s, p.a)}
 ${S.opt == null && !over() && p.s >= 0 ? `<button class="btn c" style="margin-top:14px" data-go="campaign">${soon() ? "See the campaign" : "Opt in to join"}</button>` : ""}</div><div class="foot"><button class="btn" data-go="${S.opt == null ? "discover" : "leaderboard"}">${S.opt == null ? "Done" : "See my winnings"}</button><button class="btn alt" data-go="scan">Pay again</button></div>`;
    },
    results(x) {
      const c = cam(), o = S.opt != null;
      return bar(c.name) + `<div class="body">${o ? `<div class="hero" style="margin-bottom:4px">${art()}<div>${x.ok ? `<h1>You won</h1><div class="big num">${rm(x.win)}</div><p>Paid in MYRT to your wallet on ${dt(c.res)}. You came ${x.rank}${ord(x.rank)} of ${x.count} winners.</p>` : `<h1>No prize this time</h1><p>Your final share was <b class="num">${rm(x.win)}</b>. Prizes start at ${rm(S.min)}, so it isn’t paid.</p>`}</div></div>
 <div class="card"><div class="r2"><h3>Your final total</h3><b class="num">${r0(x.score)}</b></div><div class="r2 mut"><span>Everyone’s totals together</span><span class="num">${r0(Math.round(x.tot))}</span></div><div class="r2 mut"><span>Your share of ${rm(c.prize, 0)}</span><span class="num">${(x.score / x.tot * 100).toFixed(3)}%</span></div></div>` : `<div class="rule">You didn’t opt in to this campaign, so you have no result.</div>`}
 ${S.c == "cny" ? `<button class="btn c" style="margin-top:14px" data-a="next">Join the Ramadan campaign</button>` : ""}
 <h2>Final top 10</h2>${list2(x)}
 <p class="mut" style="margin:24px 0 8px;text-align:center">Question about your result?</p>
 <button class="btn alt" data-a="support">Contact support</button></div>`;
    }
  };
  const ord = (n) => n % 100 > 10 && n % 100 < 14 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
  const why = (p) => ({ "Not opted in": over() ? "The campaign has ended." : cam().pio && today() <= 0 ? `It will count if you opt in by 11:59 pm on ${dt(0)}.${soon() ? " Opt-in opens soon." : ""}` : `Opt in to the ${cam().name} campaign and your spending counts from that day.`, "Personal QR": "It went to a personal QR code. Only business QR codes count.", "Campaign has ended": "The campaign has ended.", "Limit reached": `You’ve reached the RM10,000 limit at ${(p.merchant ? Campaign350.esc(p.merchant) : shop(p.s))} for this campaign.`, "Before the campaign": `The campaign starts on ${dt(0)}.` })[p.why] || p.why;
  const payp = (a) => {
    const f = Math.max(1.5, a * 0.02);
    return a > 2500 ? "The Free plan allows up to RM2,500 a time." : a + f + 1 > S.bal ? "Your balance is too low." : `Payment fee ${rm(f)} (2%, minimum RM1.50). Gas fee RM1.00.`;
  };
  const STAGE = { cny: `<defs><linearGradient id="stF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".85" stop-color="#000"/></linearGradient><mask id="stM"><rect y="190" width="390" height="130" fill="url(#stF)"/></mask></defs><g opacity=".34" mask="url(#stM)"><use href="#houses" x="-20" y="196" width="215" height="124"/><use href="#houses" x="195" y="196" width="215" height="124"/></g><g stroke="#ffe08a" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M119.6 62.0L134.0 62.0"/><path d="M118.3 66.8L130.8 74.0"/><path d="M114.8 70.3L122.0 82.8"/><path d="M110.0 71.6L110.0 86.0"/><path d="M105.2 70.3L98.0 82.8"/><path d="M101.7 66.8L89.2 74.0"/><path d="M100.4 62.0L86.0 62.0"/><path d="M101.7 57.2L89.2 50.0"/><path d="M105.2 53.7L98.0 41.2"/><path d="M110.0 52.4L110.0 38.0"/><path d="M114.8 53.7L122.0 41.2"/><path d="M118.3 57.2L130.8 50.0"/></g><g stroke="#ffc2cc" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M292.0 52.0L304.0 52.0"/><path d="M290.9 56.0L301.3 62.0"/><path d="M288.0 58.9L294.0 69.3"/><path d="M284.0 60.0L284.0 72.0"/><path d="M280.0 58.9L274.0 69.3"/><path d="M277.1 56.0L266.7 62.0"/><path d="M276.0 52.0L264.0 52.0"/><path d="M277.1 48.0L266.7 42.0"/><path d="M280.0 45.1L274.0 34.7"/><path d="M284.0 44.0L284.0 32.0"/><path d="M288.0 45.1L294.0 34.7"/><path d="M290.9 48.0L301.3 42.0"/></g><g transform="translate(0 2)"><rect class="fall" style="animation-delay:-1.2s;animation-duration:5.1s" x="307" y="6" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 6)"><rect class="fall" style="animation-delay:-3.9s;animation-duration:6.4s" x="37" y="19" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 14)"><rect class="fall" style="animation-delay:-5.0s;animation-duration:5.3s" x="55" y="43" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 8)"><rect class="fall" style="animation-delay:-2.4s;animation-duration:7.7s" x="262" y="25" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 1)"><rect class="fall" style="animation-delay:-5.9s;animation-duration:5.2s" x="274" y="5" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 5)"><rect class="fall" style="animation-delay:-1.4s;animation-duration:5.3s" x="19" y="16" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 9)"><rect class="fall" style="animation-delay:-0.4s;animation-duration:7.8s" x="80" y="29" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 15)"><rect class="fall" style="animation-delay:-5.2s;animation-duration:6.4s" x="95" y="45" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 13)"><rect class="fall" style="animation-delay:-5.3s;animation-duration:5.4s" x="331" y="41" width="7" height="11" rx="2" fill="#ffd25a"/></g><g transform="translate(0 11)"><rect class="fall" style="animation-delay:-2.1s;animation-duration:6.9s" x="348" y="33" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 4)"><rect class="fall" style="animation-delay:-0.9s;animation-duration:6.6s" x="70" y="15" width="7" height="11" rx="2" fill="#ffd25a"/></g><g transform="translate(0 5)"><rect class="fall" style="animation-delay:-1.5s;animation-duration:5.0s" x="109" y="17" width="7" height="11" rx="2" fill="#ff9fb0"/></g><g transform="translate(0 6)"><rect class="fall" style="animation-delay:-1.5s;animation-duration:5.9s" x="34" y="21" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 1)"><rect class="fall" style="animation-delay:-1.0s;animation-duration:7.0s" x="344" y="6" width="7" height="11" rx="2" fill="#ffd25a"/></g><g transform="translate(0 4)"><rect class="fall" style="animation-delay:-0.7s;animation-duration:7.4s" x="31" y="15" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 9)"><rect class="fall" style="animation-delay:-2.6s;animation-duration:5.7s" x="49" y="27" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 6)"><rect class="fall" style="animation-delay:-0.5s;animation-duration:5.2s" x="317" y="20" width="7" height="11" rx="2" fill="#ffd25a"/></g><g transform="translate(0 12)"><rect class="fall" style="animation-delay:-3.1s;animation-duration:6.1s" x="10" y="36" width="7" height="11" rx="2" fill="#fff"/></g><g class="lsw"><use href="#lant" x="11.0" y="-6" width="58" height="112"/></g><g class="lsw b"><use href="#lant" x="321.0" y="-6" width="58" height="112"/></g><g class="lsw b"><use href="#lant" x="77.0" y="-6" width="30" height="58"/></g><g class="lsw"><use href="#lant" x="285.0" y="-6" width="30" height="58"/></g><g class="bob"><use href="#lion" x="26" y="84" width="96" height="103"/></g><g class="bob b"><use href="#lion" x="268" y="84" width="96" height="103"/></g><use href="#crown" x="158" y="30" width="74" height="50"/>`, ram: `<defs><linearGradient id="stF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".85" stop-color="#000"/></linearGradient><mask id="stM"><rect y="190" width="390" height="130" fill="url(#stF)"/></mask></defs><g opacity=".34" mask="url(#stM)"><use href="#houses" x="-20" y="196" width="215" height="124"/><use href="#houses" x="195" y="196" width="215" height="124"/></g><g transform="translate(0 3)"><rect class="fall" style="animation-delay:-0.1s;animation-duration:5.4s" x="96" y="9" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 11)"><rect class="fall" style="animation-delay:-1.8s;animation-duration:6.0s" x="90" y="36" width="7" height="11" rx="2" fill="#b7f0d4"/></g><g transform="translate(0 3)"><rect class="fall" style="animation-delay:-0.4s;animation-duration:6.9s" x="342" y="10" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 7)"><rect class="fall" style="animation-delay:-0.7s;animation-duration:5.6s" x="303" y="21" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 12)"><rect class="fall" style="animation-delay:-0.9s;animation-duration:5.4s" x="363" y="38" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 8)"><rect class="fall" style="animation-delay:-4.4s;animation-duration:7.1s" x="276" y="24" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 7)"><rect class="fall" style="animation-delay:-1.4s;animation-duration:5.6s" x="310" y="22" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 11)"><rect class="fall" style="animation-delay:-0.0s;animation-duration:6.8s" x="20" y="35" width="7" height="11" rx="2" fill="#ffd25a"/></g><g transform="translate(0 8)"><rect class="fall" style="animation-delay:-0.6s;animation-duration:7.9s" x="306" y="25" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 8)"><rect class="fall" style="animation-delay:-2.3s;animation-duration:6.6s" x="289" y="25" width="7" height="11" rx="2" fill="#ffe9a8"/></g><g transform="translate(0 14)"><rect class="fall" style="animation-delay:-0.5s;animation-duration:6.0s" x="297" y="44" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 1)"><rect class="fall" style="animation-delay:-3.3s;animation-duration:7.9s" x="340" y="4" width="7" height="11" rx="2" fill="#b7f0d4"/></g><g transform="translate(0 8)"><rect class="fall" style="animation-delay:-1.8s;animation-duration:7.5s" x="380" y="25" width="7" height="11" rx="2" fill="#b7f0d4"/></g><g transform="translate(0 10)"><rect class="fall" style="animation-delay:-5.1s;animation-duration:5.6s" x="374" y="31" width="7" height="11" rx="2" fill="#b7f0d4"/></g><g transform="translate(0 3)"><rect class="fall" style="animation-delay:-1.7s;animation-duration:6.8s" x="382" y="10" width="7" height="11" rx="2" fill="#b7f0d4"/></g><g transform="translate(0 10)"><rect class="fall" style="animation-delay:-2.6s;animation-duration:6.5s" x="346" y="33" width="7" height="11" rx="2" fill="#ffd25a"/></g><g transform="translate(0 7)"><rect class="fall" style="animation-delay:-4.4s;animation-duration:5.8s" x="40" y="24" width="7" height="11" rx="2" fill="#fff"/></g><g transform="translate(0 4)"><rect class="fall" style="animation-delay:-1.6s;animation-duration:7.5s" x="274" y="14" width="7" height="11" rx="2" fill="#b7f0d4"/></g><g class="lsw"><use href="#fan" x="20.0" y="-6" width="48" height="96"/></g><g class="lsw b"><use href="#fan" x="322.0" y="-6" width="48" height="96"/></g><g class="lsw b"><use href="#ket" x="77.0" y="-6" width="34" height="71"/></g><g class="lsw"><use href="#ket" x="281.0" y="-6" width="34" height="71"/></g><path transform="translate(122 60)" d="M0 -10Q1.5 -1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5 -10 0Q-1.5 -1.5 0 -10" fill="#ffe9a8"/><path transform="translate(272 70)" d="M0 -8Q1.2 -1.2 8 0Q1.2 1.2 0 8Q-1.2 1.2 -8 0Q-1.2 -1.2 0 -8" fill="#ffe9a8"/><g class="bob"><use href="#pC" x="40" y="82" width="60" height="122"/></g><g class="bob b"><use href="#pD" x="290" y="82" width="60" height="122"/></g><use href="#crown" x="158" y="30" width="74" height="50"/>` };
  const A = {
    back() {
      go2(S.back.pop() || "discover", 1);
    },
    open() {
      go2(S.m == "res" ? "results" : S.opt != null || S.m == "chk" ? "leaderboard" : "campaign");
    },
    optin() {
      S.joinForShops = S.sheet === "shopsPrompt";
      S.sheet = "opt";
      S.ticked = false;
      S.read = false;
      draw2(1);
      if (S.joinForShops) qs("#tbox")?.focus({preventScroll:true});
    },
    close() {
      const restoreShops = S.sheet === "shopsPrompt" || S.joinForShops;
      S.joinForShops = false;
      S.sheet = null;
      draw2(1);
      if (restoreShops) qs('.gd [data-go=shops]')?.focus({preventScroll:true});
    },
    name() {
      S.sheet = "name";
      draw2(1);
    },
    join() {
      if (!S.read || !S.ticked || S.opt != null || Z.registration==='closed' || soon()) return;
      S.opt = today();
      notifyConsent();
      S.sheet = null;
      if (integrated) S.back = ['discover'];
      const destination = S.joinForShops ? "shops" : "leaderboard";
      S.joinForShops = false;
      go2(S.kyc ? destination : "kyc", integrated);
      say2("You’re in the " + cam().name + " campaign");
    },
    kyc() {
      S.kyc = true;
      go2(S.opt != null ? "leaderboard" : "discover");
      say2("Identity verified. Your wallet is active");
    },
    async copy() {
      try {
        await navigator.clipboard.writeText(RF_ME.code);
        say2("Code copied");
      } catch {
        say2(`Your code is ${RF_ME.code}`);
      }
    },
    share() {
      if (S.fr.length) return say2("Invite link shared");
      S.fr.push(["Aiman", "opt", [0, 0, 0], !cam().pio && notYet()]);
      say2("Sample: Aiman joined with your link");
    },
    loc() {
      S.loc = "on";
      draw2(1);
    },
    rcpt(b) {
      S.up = +b.dataset.i;
      S.sheet = "rcpt";
      draw2(1);
    },
    rsmp() {
      S.sheet = "rsmp";
      draw2(1);
    },
    rview(b) {
      S.up = +b.dataset.i;
      S.sheet = "rview";
      draw2(1);
    },
    rcok() {
      S.rcp[S.up] = calc2().raw[S.up].bad ? "re" : 1;
      S.sheet = null;
      draw2(1);
      say2("Sample receipt uploaded");
    },
    support() {
      say2("This opens YouApp support");
    },
    pick(b) {
      S.pick = +b.dataset.s;
      S.amt = 100;
      go2("pay");
    },
    amt(b) {
      S.amt = b.dataset.v;
      draw2(1);
    },
    pay() {
      const a = Math.round((+S.amt || 0) * 100) / 100;
      S.was = calc2().win;
      S.pays.push([today(), S.pick, a]);
      S.bal -= a + Math.max(1.5, a * 0.02) + 1;
      const r = calc2().raw;
      S.last = r[r.length - 1];
      go2("paid");
    },
    gt(b) {
      S.gc.t = +b.dataset.v;
      draw2(1);
    },
    near(b) {
      S.near = b.dataset.v;
      draw2(1);
    },
    unpop() {
      if(!Z.preview)return signal('campaign-close');
      S.pop = false;
      draw2(1);
    },
    popin(button) {
      const id = button.dataset.id || Z.id;
      if (Z.offers || Z.joined || Z.selectOnOpen) return window.frameElement.dispatchEvent(new CustomEvent('campaign-open', {detail:id}));
      S.pop = false;
      go2("campaign");
    },
    locals() {
      say2("Locals isn’t part of this mock");
    },
    na() {
      say2("Not part of this mock");
    },
    next() {
      if(!Z.preview)return signal('campaign-next');
      S.c = "ram";
      S.m = "mid";
      S.who = "early";
      person2();
      go2("campaign");
    }
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (original && d.go === "shops" && b.closest(".gd") && S.opt == null && !over() && !soon() && Z.registration !== "closed") {
      S.sheet = "shopsPrompt";
      draw2(1);
      qs(".shops-prompt [data-a=optin]")?.focus({preventScroll:true});
      return;
    }
    if (d.go) go2(d.go);
    else if (d.tab) go2(d.tab, integrated);
    else if (d.a) A[d.a](b);
  });
  document.addEventListener("scroll", (e) => {
    const b = e.target;
    if (S.scr != "shops" || S.more || S.q || S.near == "10" || !b.classList || !b.classList.contains("body") || !$("slist")) return;
    if ($("slist").getBoundingClientRect().bottom < b.getBoundingClientRect().bottom + 40) {
      S.more = 1;
      $("slist").innerHTML = slist2(calc2());
    }
  }, true);
  document.addEventListener("scroll", (e) => {
    const b = e.target;
    if (b.id != "tbox" || S.read || b.scrollTop + b.clientHeight < b.scrollHeight - 2) return;
    S.read = true;
    $("tick").disabled = false;
    $("tlab").classList.remove("off");
    $("thint").textContent = "You’ve finished reading the Campaign Terms.";
  }, true);
  document.addEventListener("change", (e) => {
    if (e.target.id == "tick") {
      S.ticked = e.target.checked;
      document.querySelector("[data-a=join]").disabled = !S.ticked;
    }
    
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id == "amt") {
      S.amt = t.value.replace(/[^\d.]/g, "");
      const a = +S.amt || 0;
      $("pv").innerHTML = pv2(a) + big(S.pick, a);
      $("payp").textContent = payp(a);
      $("paybtn").disabled = a <= 0 || a > 2500 || a + Math.max(1.5, a * 0.02) + 1 > S.bal;
    }
    if (t.id == "gp" || t.id == "gs" || t.id == "gf") {
      S.gc[t.id[1]] = t.value.replace(/[^\d.]/g, "");
      $("gout").innerHTML = gout(gcalc());
    }
    if (t.id == "q") {
      S.q = t.value;
      $("slist").innerHTML = slist2(calc2());
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key == "Escape") {
      if (S.sheet) A.close();
      else if (S.pop) A.unpop();
    }
  });
  const example = Z.card || Z.view;
  const state = ({
    dayJoined:'leaderboard', privacy:'leaderboard', friendlist:'friends', partner:'shops',
    ordinary:'pay', personal:'pay', large:'pay', paid:'pay', sample:'spending',
    uploaded:'upload', checks:'spending', rank:'results', unclear:'spending',
    cap:'spending', low:'leaderboard', soon:'guide', answer:'faq'
  })[example] || Z.view;
  function notifyConsent(){
    if (Z.preview || Z.fixture) return;
    const entry = Z.source;
    Campaign350.register(Z.id,Z,S,entry);
    persist=true;
  }
  const qs=s=>document.querySelector(s);

function buildExperience(s){
 const root=qs('#phone'),body=qs('.body'),gd=qs('.gd');
 root.dataset.screen=s;
 const find=(n,k)=>n?.querySelector(k),each=(n,k)=>Array.from(n?.querySelectorAll(k)||[]);
 const el=(tag,cls,html='')=>{const a=document.createElement(tag);a.className=cls;a.innerHTML=html;return a};
 const block=(cls,...items)=>{const a=el('div',cls);a.append(...items.filter(Boolean));return a};
 const badge=(name)=>el('span','insignia',ic(name)),art=()=>root.themedPiece(),num=i=>String(i+1).padStart(2,'0');
 const wrap=(n,cls)=>{const a=block(cls);n.before(a);a.append(n);return a};
 function progressText(value){return value+'%'}
 if(gd){
   const intro=wrap(find(gd,'.sky'),'overview');const notes=each(gd,'.nt');intro.append(...notes);
   for(const [i,card] of notes.entries()){
     const ico=find(card,'svg'),h=find(card,'h2');ico?.remove();
     const cash=h.textContent.match(/RM[0-9,.]+/);
     if(cash){const a=el('strong','amount');a.textContent=cash[0];h.textContent=h.textContent.replace(cash[0],'');h.append(a)}

     card.prepend(el('small','folio',i?'II':'I'));

   }
   const steps=find(gd,'.stp'),how=steps.previousElementSibling.previousElementSibling;
   const artSet=el('details','book','<summary>Festival illustrations</summary>');
   artSet.append(find(gd,'.originalScene'));
   for(const [i,t] of each(steps,'li').entries()){
     const title=find(t,'h3'),pic=find(t,'svg');if(pic)artSet.append(pic);
     const icon=['check','id','scan','users'][i];

     {const f=el('span','roman',['I','II','III','IV'][i]);f.setAttribute('aria-hidden','true');t.prepend(f);t.append(badge(icon))}

   }
   const people=find(gd,'.littlePeople'),end=find(gd,'.en'),endArt=find(end,'svg');if(endArt)artSet.append(endArt);if(people)artSet.append(people);
   const calc=qs('.cc'),cw=wrap(calc,'simulator'),ask=qs('.fq'),chapters=[intro,how,qs('.lv'),cw.previousElementSibling,each(gd,'.lv')[1],ask.previousElementSibling,end];
   chapters.forEach((n,i)=>{if(n)n.dataset.anchor=i+1});
   end.prepend(art());end.append(artSet);
   const rows=each(gd,'.rx');
   for(const [i,r] of rows.entries()){
     const coins=find(r,'i');coins?.remove();

     r.insertBefore(el('span','conversion','→'),find(r,'em'));
   }
   const amount=qs('#gout'),inputs=each(calc,'label input'),scorePic=find(calc,':scope>svg');if(scorePic)artSet.append(scorePic);

     const head=block('printline',badge('trophy'));head.append(document.createTextNode(Z.title));calc.prepend(head);
     for(const field of inputs){const holder=wrap(field,'entryField');holder.prepend(el('span','','RM'))}

   const yes=qs('.yn'),no=qs('.yn.n'),ledger=wrap(yes,'ruleset');ledger.append(no);
   for(const li of each(ledger,'li')){li.prepend(el('span','ruleMark',li.closest('.n')?'−':'+'))}

   for(const [i,item] of each(ask,'details').entries()){
     const h=find(item,'summary');
     h.prepend(el('span','qnum',num(i)));

   }

   {const a=find(gd,'.sky');a.after(find(gd,'.fst'))}

   
 }

 const pane=qs('.reader'),box=qs('#tbox');
 if(pane){
  const progress=qs('.readProgress'),hint=qs('#thint'),tick=qs('#tick'),heading=find(pane,'h2'),check=qs('#tlab'),buttons=qs('.consentBtns');
  const status=el('div','readState');status.append(el('span',''),el('span','percent'));
  const secs=each(box,'h3:not(.tt)');
  const row=block('readstrip',status,progress);

    pane.prepend(block('seal',badge('check'),el('span','','YouApp')));
    box.before(row);
    const auth=block('signature',check);buttons.before(auth);

  const update=()=>{
   const k=secs.filter(h=>h.getBoundingClientRect().top<=box.getBoundingClientRect().top+54).length;
   const val=+progress.getAttribute('aria-valuenow')||0;
   status.firstChild.textContent=secs.length?'Section '+(val===100?secs.length:Math.max(1,k))+' / '+secs.length:val===100?'✓':'';
   status.lastChild.textContent=progressText(val);
   pane.classList.toggle('finished',!!S.read);pane.classList.toggle('signed',tick.checked);
  };
  box.addEventListener('scroll',update,{passive:true});tick.addEventListener('change',update);
  new MutationObserver(update).observe(progress,{attributes:true,attributeFilter:['aria-valuenow']});
  requestAnimationFrame(update);
 }
 const win=qs('.win'),artwork=find(win,'.piece');
 if(win&&notYet()){
    win.classList.add('waiting');
    const big=find(win,'.big'),label=find(win,'p'),when=big.nextElementSibling,detail=find(win,'.line');
    const groups=each(body,':scope > button.btn');

      const mini=block('calendar',el('span','',day(0).toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'})),el('strong','',String(day(0).getUTCDate()).padStart(2,'0')));
      const title=block('issued',badge('check'),label);const date=block('dateRow',mini,block('dateCopy',big,when));win.replaceChildren(title,artwork,date);if(detail)win.append(detail);
      for(const g of groups)g.classList.add('invLink')

 }
 if(win&&!notYet()){
   win.classList.add('liveScore');
   win.append(artwork);
 }
 const podium=qs('.podium');
 if(podium){
   find(podium,'svg')?.remove();podium.classList.add('leaders');
   for(const n of each(podium,'li')){const title=find(n,'b');title.after(find(n,'small'))}
 }
 if(body&&['spending','shops','friends','kyc','results','scan','pay','paid'].includes(s)){
   const title=find(body,'h2');
   if(s==='spending'){
     const note=block('remind',badge('cam'));const desc=title.nextElementSibling;title.before(note);note.append(block('noteText',title,desc));
     for(const [i,c]of each(body,':scope>.card').entries())c.prepend(el('span','folio',num(i)));
   }
   if(s==='friends'||s==='shops'){
     const intro=block('sectionIntro');title.before(intro);const desc=title.nextElementSibling;
     intro.append(title,desc);
     if(s==='friends'){const code=find(body,'.code');if(code)code.prepend(art())}
   }
   if(s==='kyc'||s==='paid'||s==='scan'){const n=find(body,'.done,.qr');if(n)n.classList.add('emboss')}
   if(s==='results'){const cover=find(body,'.hero');if(cover){find(cover,'svg')?.replaceWith(art());cover.classList.add('certificate')}}
 }
 const sheet=qs('.sheet>div:not(.reader)');if(sheet){sheet.classList.add('docPanel');sheet.prepend(badge('check'));}
}
function direction(){
 const base=qs('#phone');
 base.dataset.art='jade';
 const art=()=>Campaign350.artwork(S.c);
 const piece=()=>{const f=document.createElement('div');f.className='piece';f.innerHTML=art();return f};
 base.themedPiece=piece;const popup=qs('.pop .t');
 if(popup){
  const prev=qs('.pop>.x')||qs('.pop .x');prev.parentElement.querySelector('.scn')?.remove();
  const prize=popup.querySelector('.big'),dd=popup.querySelector('.dp'),kk=popup.querySelector('.kk');
  const top=document.createElement('div');top.className='prizeTop';popup.prepend(top);
  const lead=popup.querySelector('h2');
  top.append(kk,piece(),lead,prize,dd);

 }
 const sky=qs('.gd .sky'),fst=qs('.gd .fst');
 if(sky&&fst){
   const original=sky.querySelector('svg.scn');original.classList.add('originalScene');
   const how=qs('.gd .stp');if(how)how.before(original);
   const old=fst.querySelector('svg');old?.classList.add('littlePeople');if(old)qs('.gd .en')?.append(old);
   const head=document.createElement('div');head.className='newHero';sky.before(head);
   const campaign=fst.querySelector('h2'),amount=fst.querySelector('b'),mini=fst.querySelector('small'),date=fst.querySelector('.dp');
   const group=document.createElement('div');group.className='priceInfo';group.append(mini,amount);
   {head.append(campaign,piece(),group,date);head.after(sky)}

   fst.append(head);sky.before(fst);
 }
 for (const el of document.querySelectorAll('.promo[data-a=open]'))el.querySelector('.scn')?.replaceWith(piece());
 const win=qs('.win');if(win){const a=piece();win.prepend(a)}
}

  function enhance(){
    const box=qs('#tbox');if(!box)return;
    const pane=box.parentElement,rail=document.createElement('div'),actions=document.createElement('div');
    pane.classList.add('reader');
    rail.className='readProgress';rail.setAttribute('role','progressbar');rail.setAttribute('aria-label','Campaign terms reading progress');rail.innerHTML='<i></i>';box.after(rail);
    const update=()=>{const max=box.scrollHeight-box.clientHeight,percent=S.read||max<=2||box.scrollTop>=max-2?100:Math.floor(100*box.scrollTop/max);rail.firstChild.style.width=percent+'%';rail.setAttribute('aria-valuenow',percent);rail.classList.toggle('complete',percent===100)};
    box.addEventListener('scroll',update,{passive:true});
    actions.className='consentBtns';pane.append(actions);actions.append(pane.querySelector('[data-a=join]'),pane.querySelector('[data-a=close]'));
    requestAnimationFrame(()=>{if(S.read)box.scrollTop=box.scrollHeight;update()});
  }

  function decorate(s){
    let handle=(q,v)=>{const e=qs(q);if(e&&v)e.textContent=v};
    if(S.c===Z.type){
      if (!Z.offers) {handle('.pop h2',Z.popup); if (!Z.joined) handle('.pop .btn',Z.cta)}
      handle('.sky h1',Z.hero);handle('.sky p',Z.desc);
      if(Z.banner && S.opt==null)handle('.promo[data-a=open] strong',Z.banner);
      if(Z.agree)handle('#tlab span',Z.agree);
      if(Z.disabled && s==='discover'){qs('.pop')?.remove();S.pop=false}
      if(Z.noDiscover&&s==='discover')qs('.promo[data-a=open]')?.remove();
      if(Z.noWallet&&s==='home')qs('.promo[data-a=open]')?.remove()
    }
    if(Z.registration==='closed' && S.opt==null){
      const button=qs('[data-a=optin]');
      if(button){
        button.disabled=true;
        button.textContent='Opt-in closed';
        button.nextElementSibling.textContent='Registration for this campaign has ended.';
      }
    }
    const wrap=qs('.sheet')||qs('.pop');
    if(wrap)for(let b of qs('#scr').children){if(b!==wrap&&!b.classList.contains('toast'))b.inert=true}
    if(S.sheet==='opt'){
      const region=qs('#tbox');
      if(region&&S.read)region.scrollTop=region.scrollHeight;
      if(region&&region.clientHeight>0&&region.scrollHeight<=region.clientHeight+2&&!S.read&&Z.termsHTML!==null&&region.textContent.length<220){S.read=true;qs('#tick').disabled=false;qs('#tlab').classList.remove('off');qs('#thint').textContent='You’ve finished reading the Campaign Terms.'}
    }
    if(state==='retry'&&S.sheet==='opt'&&Z.issue){
      qs('#phone').classList.add('fail');
      let message=document.createElement('div');message.className='errMsg';message.setAttribute('role','alert');message.textContent='We couldn’t confirm your opt-in. Check your connection and try again.';
      qs('[data-a=join]').before(message);qs('[data-a=join]').textContent='Try again';Z.issue=false
    }
    if(S.sheet==='opt'&&S.read&&qs('#tbox'))qs('#tbox').scrollTop=qs('#tbox').scrollHeight;
    if(s==='discover'&&S.opt!=null)qs('.pop')?.remove();
    if (original) qs('#phone').dataset.screen=s;
    else {direction();enhance();buildExperience(s)}
    const termsBox=qs('#tbox');if(termsBox&&!S.read)requestAnimationFrame(()=>{if(termsBox.isConnected&&termsBox.clientHeight>0&&termsBox.scrollHeight<=termsBox.clientHeight+1){S.read=true;qs('#tick').disabled=false;qs('#tlab').classList.remove('off');qs('#thint').textContent='You’ve finished reading the Campaign Terms.'}});
  }
  const newUser = ['new','newopt','newGuide'].includes(state);
  S={...init,c:Z.type,who:newUser || state==='kyc'?'new':'early',m:state==='ended'?'chk':'pre'};
  if(Z.title)C[S.c].name=Campaign350.esc(Z.title);
  const c0=C[S.c];if(Z.start&&Z.end){c0.start=Z.start;c0.end=Math.round((Date.parse(Z.end)-Date.parse(Z.start))/D);c0.res=c0.end+14;c0.chk=c0.end+3}
  if(Z.prize)c0.prize=+Z.prize;
  if(Z.min)S.min=+Z.min;
  const sample={leaderboard:'mid',spending:'mid',friends:'mid',shops:'mid',upload:'mid',checking:'chk',results:'res',noprize:'res',rush:'frz',location:'mid',scan:'mid',pay:'mid'};
  if(sample[state]){S.m=sample[state];S.who=state==='noprize'?'low':'top';if(state==='location')S.loc='off'}
  person2();S.pop=state==='popup'||state==='new';
  S.scr=({popup:'discover',new:'discover',discover:'discover',wallet:'home',accepted:'leaderboard',registered:'discover',kyc:'kyc',terms:'terms'})[state]||'campaign';
  if(S.scr!=='discover')S.back=['discover'];
  if(['accepted','registered','kyc'].includes(state))S.opt=today();
  if(['opt','read','tick','retry','newopt'].includes(state)){S.sheet='opt';S.read=!['opt','newopt'].includes(state);S.ticked=['tick','retry'].includes(state)}
  if(sample[state]){S.scr=({location:'shops',upload:'spending',checking:'leaderboard',rush:'leaderboard',noprize:'results'})[state]||state;S.back=['discover'];if(state==='upload'){S.pays.push([today(),1,1160]);S.up=calc2().raw.at(-1).id;S.sheet='rcpt'}}
  if(Z.member)Object.assign(S,Z.member,{scr:Z.openSpending?'spending':'leaderboard',pop:false,sheet:null,back:['discover']});
  if(Z.phase) S.m=Z.phase;
  c0.mid = Campaign350.schedule(Z).mid;
  if(!Z.member && Z.registration==='soon') S.m='soon';
  // Only the scenario entry point seeds these states. Preview interactions then run normally.
  if (example==='soon') S.m='soon';
  if (example==='dayJoined') S.m='d1';
  if (example==='low') {S.who='low';person2();S.pop=false;S.back=['discover']}
  if (example==='unclear') S.rb='bad';
  if (example==='cap') S.lim='near';
  if (example==='privacy') S.sheet='name';
  if (example==='partner') S.near='10';
  if (example==='ordinary') S.pick=10;
  if (example==='personal') S.pick=-1;
  if (example==='large') S.amt=1160;
  if (example==='paid') {
    S.was=calc2().win; S.pays.push([today(),0,100]);
    S.last=calc2().raw.at(-1); S.scr='paid';
  }
  if (example==='sample') S.sheet='rsmp';
  if (example==='uploaded') {S.rcp[S.up]=1;S.sheet='rview'}
  if (example==='checks') S.m='chk';
  if (Z.member && ['wallet','discover'].includes(state)) S.scr=state==='wallet'?'home':'discover';
  if (integrated) {
    // Reconcile returning members with the host even if they joined before verification.
    if (!Z.fixture && !newUser) S.kyc = !Z.unverified;
    window.addEventListener('campaign-identity', event => {
      if (S.kyc === event.detail) return;
      S.kyc = event.detail;
      draw2(1);
    });
  }
  Z.issue=true;
  draw2();
  function position(){
    const area=qs('.gd');const heads={participate:'How to take part',multiplier:'What RM1 adds',calc:'See what your total',eligible:'What counts',faq:'Questions people ask'};
    if(area&&heads[state]){
      const node=[...area.querySelectorAll('h2')].find(n=>n.textContent.startsWith(heads[state]));
      if(node)area.scrollTop+=node.getBoundingClientRect().top-area.getBoundingClientRect().top-14
    }
    if(area && example==='answer') {
      const faq=area.querySelector('.fq details');
      if(faq){faq.open=true; area.scrollTop+=faq.getBoundingClientRect().top-area.getBoundingClientRect().top-12}
    }
    if(['rank','friendlist'].includes(example)){
      const b=qs('.body');
      const h=[...b.querySelectorAll('h2')].find(n=>n.textContent.startsWith(example==='rank'?'Final top':'Your friends'));
      if(h)b.scrollTop+=h.getBoundingClientRect().top-b.getBoundingClientRect().top-12;
    }
    if(area&&state==='footer')area.scrollTop=area.scrollHeight;
    if(area&&state==='prize')area.scrollTop+=qs('.nt').getBoundingClientRect().top-area.getBoundingClientRect().top-20;
    if(S.read&&qs('#tbox'))qs('#tbox').scrollTop=qs('#tbox').scrollHeight;
  }
  window.addEventListener("load",()=>document.fonts.ready.then(()=>{position();requestAnimationFrame(position)}));
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="http"]');if(link){e.preventDefault();say2('External link unavailable in preview');return}
    if(original)return;
    const b=e.target.closest('[data-a=join]');if(!b||!S.ticked||!S.read||b.disabled)return;
    e.stopImmediatePropagation();b.disabled=true;b.textContent='Joining…';qs('#tick').disabled=true;qs('[data-a=close]').disabled=true;setTimeout(()=>{if(S.sheet==='opt'&&S.ticked&&S.read)A.join()},470)
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!S.sheet&&!qs('.pop'))!Z.preview && signal('campaign-close')},true);

}
