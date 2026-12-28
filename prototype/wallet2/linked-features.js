/* ===== Share this moment (Figma YouApp-3.0 · 4558:31652): Send to sheet → New Feed → My Feed → Preview / Feed detail ===== */
(function(){
  const LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAG4AAAAmCAYAAAAlUK76AAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEM0lEQVR4Xu2aj1HbMBTGpV4HCBM0TECYoOkE0AkSJkg2gA0aJoBOABskTABMQDpB0gle73M/wYsqWUqAmLu+353PsS3Lkt5fSXHOMAzDMAzDMIz/FO9eiYj0nHND5xzOYO2cW3rvHwqvGl0gImMRmcsLTzxW6vpKRL6U6jL2gIgMRWRJAZ3jOlGmFwn2By3T6AIRmVAQs1pBiMgpBQ0LNOvbN7QuMFJWNXUVsOy9CW/PyYmIHDnnkGxMvfeXvIdr3P/uvb+NysMaB865Po8F358jefHefytZKc66Xt7Du4vMO/jmKb/3ELcpKjtmAtXUJSJfnXOH3vvrlndQbwgLt977dUU5gHL33vtfmfJos/Zez+16NXR1V+oa8UsY5+ACe8qyLnh/RSvDMQ+d4v1R4XtwxaLqxXui25Bpo+ampayENvH6Gjdy5aMwAY4KOUCKYaa8TvAC9+61UEgrHZ9gbfxgaOQJBzfEsqEa9Ek0SHC5T7nvsUyodxIpSq7zYz6HwAcQWqH8LoILyiRtiqfafsXfiPFZRVKCG/K4KSlHFaxYW1tPN55CnVNo/yQtvHeTeD85qKrcUlnqvE3Y8jKojXKpwZpkyu8iuKYNfHdWIbjzVF9yglPXrUoa+OTKoIKf6hqxCwSffccy8OPThO+HD3+ON3wOH97EsRagLEMVM9r8fi+6Dm2oynwrGTBOo9+dZ8ef2x7C7fBnzSrINJMESGLQHys6D4VwSuhaefYKvUiP44CELoxLZ5QsrtHYyIqWPIeB7zPL2siaaCkXGPBERgW3h+dZmFnhOHrTTGs3tAKj/4jnJWvuhxjHsUpmoYEQ45QnWu1scSm89/DXaMSxiNxxYDeyPTYAqfXCew/h7cqiwk3ug5AoLJX3KQljzMOxXHaqQXQMxLjBK+0suKZh0K7I6mZ0jcFqHlUsGvGMTuaC+GFJA0mw1K4Fd8jzb9VuWGHb4F4r9455Zam/YW6LuWoxNJUEt1SN1IN3ScGdJLRlGdwJEhZO1C+jyS00uFWjPhhHPOvM9rgQd7dy79uULca4lgwwDs5LCvLAe48VCGjogXPujGfMaRqXqSwzu7LxhqxdHaV4FRT3jMe6IrnqNDkJ1jXCHIkBFNY1T3Q2LHEFQiYWM9pWGyu453lKxQgZbs6q8e0B53unKtVvyygf4TXoOR4+QmZZJFpOWnGbBsCS+jznaFZYtlnySkxGS0tkvcSSVzZOUAHDvqHw90lLWdHP4yW50gS8jXgC/qaoxszUSsPGNg0Hb8jBDkc/MbjJFYQUFDTqqXJL8teCxqVVB1V3KN/bpg1Yjsq9p/Yiq5assMDN+e77gC0cCm9aWvDNdAbrm7Yn1/Ge3IbrqNwxN6F1SSSIZgW84q8L1TvmRnd/FnqKkphivDHeaQe8jWi326mVguLs3zAMwzAMwzAMw3Db8gf8+z/ARdamwgAAAA50RVh0U29mdHdhcmUARmlnbWGesZZjAAAAAElFTkSuQmCC';
  const E = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const IM = k => (typeof IMG!=='undefined' && IMG[k]) || (typeof IMG!=='undefined' && IMG.avatar) || '';
  const ME = {n:'Elsa Japasal', av: (typeof FG!=='undefined' && FG.elsa) || IM('avEmma')};
  const PEOPLE = [{n:'Catherine Lee', av:'fh1'},{n:'Daniel Ed', av:'avLucas'},{n:'Lee Kwang Soo', av:'s1'},{n:'Amir Hakim', av:'fh2'},{n:'Mei Lin', av:'avEmma'}];
  const I = {
    back:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>',
    chevL:'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    more:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    search:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    x:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cam:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    pin:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    like:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 10v10H3V10zM7 10l4-7c1.7 0 2.6 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7"/></svg>',
    likeOn:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2 10h5v11H2zM8 10l4-7.5c2 0 3.2 1.4 2.7 3.3L14 9h5.2a2.3 2.3 0 0 1 2.2 2.7l-1.3 7.3A2.3 2.3 0 0 1 17.9 21H8z"/></svg>',
    cmt:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5" stroke-linecap="round"/></svg>',
    send:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 20.5l18-8.5L3 3.5l2.6 7.3L14 12l-8.4 1.2z"/></svg>',
    vb:'<svg viewBox="0 0 24 24" width="15" height="15"><path fill="#7f57e5" d="M12 1.8l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 22.2l-2.6-1.9-3.2.1-1-3L2.6 15.5l1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8 12.2l2.7 2.6L16.2 9.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    leaf:'<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="16" cy="16" r="12.5"/><path d="M11 21c0-5 2-8 7-10M13 13c-2.5.5-4 2.5-3.5 5.5M18 11c.3 3.6-1.2 6.4-5 8.6"/></svg>',
    wa:'<svg viewBox="0 0 32 32" width="26" height="26"><path fill="#fff" d="M16 4a12 12 0 0 0-10.3 18.1L4 28l6.1-1.6A12 12 0 1 0 16 4zm0 21.8a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4A9.8 9.8 0 1 1 16 25.8zm5.4-7.3c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3z"/></svg>',
    tg:'<svg viewBox="0 0 32 32" width="24" height="24"><path fill="#fff" d="M26.6 6.3L4.4 14.9c-1.5.6-1.5 1.5-.3 1.8l5.7 1.8 2.2 6.7c.3.8.5 1.1 1.1 1.1.5 0 .7-.2 1-.5l2.7-2.6 5.6 4.1c1 .6 1.8.3 2-1l3.7-17.3c.4-1.5-.6-2.2-1.5-1.7zM11.5 18.2l12-7.6c.6-.4 1.1-.2.7.2l-10 9-.4 4.3z"/></svg>',
    ig:'<svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="#fff" stroke-width="2.4"><rect x="6" y="6" width="20" height="20" rx="6"/><circle cx="16" cy="16" r="4.6"/><circle cx="21.8" cy="10.2" r="1" fill="#fff" stroke="none"/></svg>',
    xx:'<svg viewBox="0 0 32 32" width="22" height="22"><path fill="#fff" d="M18.7 14.2L27.4 4h-2.1l-7.5 8.8L11.8 4H4.8l9.1 13.2L4.8 28h2.1l8-9.3 6.4 9.3h7zm-2.8 3.3l-.9-1.3L7.6 5.6h3.2l5.9 8.4.9 1.3 7.7 11h-3.2z"/></svg>',
    link:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/></svg>'
  };
  const sb = () => (typeof statusBar==='function' ? statusBar() : '');
  const vn = (n, v=true) => `<b class="shr-nm">${E(n)}${v?`<i class="shr-vb" aria-label="Verified">${I.vb}</i>`:''}</b>`;
  let D = null, st = 'closed', root = null;
  const SH = {caption:'', att:true, posts:[], cur:null, cmt:'', tmsg:null};

  /* ---------- receipt card (the purple YouApp ticket) ---------- */
  const rows = r => r.map(([k,v,c])=>`<div class="shr-r"><span>${E(k)}</span><b class="${c||''}">${v}</b></div>`).join('');
  const card = d => `<div class="shr-card"><img class="shr-logo" src="${LOGO}" alt="YouApp">
    <div class="shr-tk"><div class="shr-hd"><img src="${IM('kycActive')}" alt=""><b>${E(d.title)}</b><strong>${d.amount}</strong><small>${E(d.sub)}</small></div>
      <h4>Transaction details</h4><div class="shr-box">${rows(d.tx)}</div>
      <h4>Payment detail</h4><div class="shr-box">${rows(d.pay)}<div class="shr-tot"><span>${E(d.total[0])}</span><b>${d.total[1]}</b></div></div>
    </div></div>`;
  const thumb = (d, act, id) => `<button class="shr-th" data-sh="${act}"${id!=null?` data-id="${id}"`:''} aria-label="Open transaction picture">${card(d)}</button>`;

  /* ---------- screens ---------- */
  const top = (title, back, right='') => `<div class="shr-top"><button data-sh="${back}" aria-label="Back">${I.back}</button><h1>${title}</h1><span>${right}</span></div>`;
  const postHtml = (p, full) => `<article class="shr-post">
      <img class="shr-av" src="${ME.av}" alt=""><div class="shr-pb">
      <div class="shr-ph">${vn(ME.n)}<small>· ${p.ago}</small></div>
      ${p.cap?`<p class="shr-cap">${E(p.cap).replace(/\n/g,'<br>')}</p>`:''}
      ${p.d?thumb(p.d,'pv',p.id):''}
      <div class="shr-acts"><button class="${p.liked?'on':''}" data-sh="like" data-id="${p.id}" aria-pressed="${!!p.liked}">${p.liked?I.likeOn:I.like}<span>${p.likes}</span></button><button data-sh="detail" data-id="${p.id}">${I.cmt}<span>${p.c.length}</span></button></div>
      </div></article>`;
  const V2 = {
    sheet: () => `<div class="shr-dim" data-sh="close"></div><div class="shr-sheet" role="dialog" aria-label="Share"><i class="shr-grab"></i>
      <div class="shr-sh"><button data-sh="toast" data-msg="Search your friends to send this to." aria-label="Search">${I.search}</button><b>Send to</b><span></span></div>
      <div class="shr-row"><button data-sh="feed"><span class="shr-yf">${I.leaf}</span><small>Share Feed</small></button>
        ${PEOPLE.map(p=>`<button data-sh="dm" data-n="${E(p.n)}"><img src="${IM(p.av)}" alt=""><small>${E(p.n.split(' ')[0])}<i class="shr-vb">${I.vb}</i></small></button>`).join('')}</div>
      <div class="shr-row apps">${[['wa','Whatsapp','#25d366'],['tg','Telegram','#2aabee'],['ig','Instagram','linear-gradient(45deg,#f9a825,#e1306c 50%,#833ab4)'],['xx','X','#000'],['link','Copy Link','#1a181b']].map(([k,n,bg])=>`<button data-sh="${k==='link'?'copy':'app'}" data-n="${n}"><span class="shr-app" style="background:${bg}">${I[k]}</span><small>${n}</small></button>`).join('')}</div>
      <i class="shr-home"></i></div>`,
    compose: () => { const can = SH.att || SH.caption.trim();
      return `<div class="shr-scr">${sb()}${top('New Feed','closeAll')}
      <div class="shr-body"><div class="shr-post"><img class="shr-av" src="${ME.av}" alt=""><div class="shr-pb">${vn(ME.n)}
        <textarea id="shrCap" rows="4" aria-label="Write a caption" placeholder="What's on your mind?">${E(SH.caption)}</textarea>
        ${SH.att?`<div class="shr-attw">${thumb(D,'noop')}<button class="shr-rm" data-sh="rm" aria-label="Remove picture">${I.x}</button></div>`:`<button class="shr-readd" data-sh="readd">+ Add transaction picture</button>`}
        <div class="shr-tools"><button data-sh="toast" data-msg="Opens your camera or photos." aria-label="Add photo">${I.cam}</button><button data-sh="toast" data-msg="Add a location to your post." aria-label="Add location">${I.pin}</button></div>
      </div></div></div>
      <div class="shr-foot"><button class="shr-btn" data-sh="${can?'post':'noop'}" ${can?'':'disabled aria-disabled="true"'}>${SH.busy?'Posting…':'Post'}</button></div></div>`; },
    feed: () => `<div class="shr-scr">${sb()}${top('My Feed','closeAll')}
      <div class="shr-body"><div class="shr-story"><img class="shr-av" src="${ME.av}" alt=""><span>${vn(ME.n)}<small>What's your story today?</small></span></div>
      ${SH.posts.map(p=>postHtml(p)).join('')}
      <article class="shr-post"><img class="shr-av" src="${ME.av}" alt=""><div class="shr-pb"><div class="shr-ph">${vn(ME.n)}<small>· 5h</small></div>
        <p class="shr-loc">${I.pin}Maple Grove Botanical Garden</p><p class="shr-cap">Spent the afternoon reading in the park instead of staying indoors. The weather couldn't have been better. 🌿</p>
        <div class="shr-acts"><button>${I.like}<span>110</span></button><button>${I.cmt}<span>204</span></button></div></div></article>
      </div></div>`,
    detail: () => { const p = SH.posts.find(x=>x.id===SH.cur) || SH.posts[0];
      return `<div class="shr-scr">${sb()}${top('Feed','toFeed',`<button data-sh="toast" data-msg="Edit or delete your post." aria-label="More">${I.more}</button>`)}
      <div class="shr-body">${postHtml(p)}
        <section class="shr-cm"><h3>Comments</h3>${p.c.length? p.c.map(c=>`<div class="shr-c"><img class="shr-av s" src="${ME.av}" alt=""><span>${vn(ME.n)}<small class="shr-ago">now</small><p>${E(c)}</p></span></div>`).join('')
          : `<div class="shr-empty"><b>No comments yet</b><small>Be the first to say something.</small></div>`}</section></div>
      <div class="shr-cin"><input id="shrCmt" placeholder="Write a comment..." aria-label="Write a comment" value="${E(SH.cmt)}"><button data-sh="cmt" aria-label="Send comment" ${SH.cmt.trim()?'':'disabled'}>${I.send}</button></div></div>`; },
    pv: () => { const p = SH.posts.find(x=>x.id===SH.cur); const d = p ? p.d : D;
      return `<div class="shr-scr shr-black">${sb()}<div class="shr-top dk"><button data-sh="${p?'toFeedOrDetail':'closeAll'}" aria-label="Back">${I.chevL}</button><h1></h1><span><button data-sh="toast" data-msg="Save or report this picture." aria-label="More">${I.more}</button></span></div>
      <div class="shr-pvb">${card(d)}</div>
      ${p?`<div class="shr-pvf"><button class="${p.liked?'on':''}" data-sh="like" data-id="${p.id}">${p.liked?I.likeOn:I.like}<span>${p.likes}</span></button><button data-sh="detail" data-id="${p.id}">${I.cmt}<span>${p.c.length}</span></button></div>`:''}</div>`; }
  };

  function paint(){
    if (!root) { const dev = document.querySelector('.device'); if (!dev) return; root = document.createElement('div'); root.id = 'shr'; dev.appendChild(root);
      root.addEventListener('click', onClick); root.addEventListener('input', e => { if (e.target.id==='shrCap') { const was = !!(SH.att||SH.caption.trim()); SH.caption = e.target.value; if (was !== !!(SH.att||SH.caption.trim())) keep('shrCap'); }
        if (e.target.id==='shrCmt') { const was = !!SH.cmt.trim(); SH.cmt = e.target.value; if (was !== !!SH.cmt.trim()) keep('shrCmt'); } });
      root.addEventListener('keydown', e => { if (e.target.id==='shrCmt' && e.key==='Enter') { e.preventDefault(); act('cmt'); } }); }
    root.className = st==='closed' ? '' : 'shr-on shr-st-'+st;
    root.innerHTML = st==='closed' ? '' : V2[st]() + (SH.tmsg?`<div class="shr-toast" role="status">${E(SH.tmsg)}</div>`:'');
  }
  function keep(id){ const el = document.getElementById(id); const pos = el ? el.selectionStart : 0; paint(); const n = document.getElementById(id); if (n) { n.focus(); try { n.setSelectionRange(pos,pos); } catch(_){} } }
  let tt; const toast2 = m => { SH.tmsg = m; paint(); clearTimeout(tt); tt = setTimeout(()=>{ SH.tmsg=null; paint(); }, 2200); };
  function onClick(e){ const el = e.target.closest('[data-sh]'); e.stopPropagation(); if (!el || el.disabled) return; e.preventDefault(); act(el.dataset.sh, el); }
  function act(a, el){ const ds = el ? el.dataset : {};
    const P = () => SH.posts.find(x=>x.id===+ds.id);
    switch(a){
      case 'close': case 'closeAll': st='closed'; SH.tmsg=null; paint(); break;
      case 'feed': SH.caption = D.caption; SH.att = true; SH.busy=false; st='compose'; paint(); break;
      case 'dm': st='closed'; paint(); notify(`Sent to ${ds.n}.`); break;
      case 'app': st='closed'; paint(); notify(`Opens ${ds.n} with your transaction picture.`); break;
      case 'copy': try { navigator.clipboard && navigator.clipboard.writeText('https://youapp.ai/m/'+(D.ref||'tx')); } catch(_){} st='closed'; paint(); notify('Link copied.'); break;
      case 'rm': SH.att=false; paint(); break;
      case 'readd': SH.att=true; paint(); break;
      case 'post': if (SH.busy) return; SH.busy=true; paint(); setTimeout(()=>{ SH.busy=false; const id = Date.now();
        SH.posts.unshift({id, cap:SH.caption.trim(), d: SH.att?D:null, likes:0, liked:false, c:[], ago:'now'}); st='feed'; paint(); toast2('Posted to your feed.'); }, 900); break;
      case 'like': { const p = P(); if (!p) return; p.liked=!p.liked; p.likes += p.liked?1:-1; paint(); break; }
      case 'detail': SH.cur = +ds.id; SH.cmt=''; SH.from='detail'; st='detail'; paint(); break;
      case 'pv': if (ds.id) { SH.cur = +ds.id; SH.pvFrom = st; st='pv'; paint(); } break;
      case 'toFeedOrDetail': st = SH.pvFrom==='detail' ? 'detail' : 'feed'; paint(); break;
      case 'toFeed': st='feed'; paint(); break;
      case 'cmt': { const p = SH.posts.find(x=>x.id===SH.cur); const v = (document.getElementById('shrCmt')||{}).value || SH.cmt; if (!p || !v.trim()) return; p.c.push(v.trim()); SH.cmt=''; paint(); break; }
      case 'toast': toast2(ds.msg); break;
    } }
  const notify = m => { if (typeof toast==='function') toast(m); };
  window.SHR = { open: d => { D = d; SH.tmsg=null; st='sheet'; paint(); }, state: () => st, close: () => { st='closed'; paint(); } };

  /* builders: strip balance, split rows into the two card sections */
  window.SHR.fromRows = (o) => { const strip = s => String(s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    const rs = (o.rows||[]).filter(([k])=>!/balance/i.test(strip(k))).map(([k,v,c])=>[strip(k).replace(/^Date$/,'Timestamp'), strip(v), c||(/cashback/i.test(strip(k))?'pos':'')]);
    const isTx = k => /reference|hash|timestamp|date|confirm|network|type/i.test(k);
    const tx = rs.filter(r=>isTx(r[0])), pay = rs.filter(r=>!isTx(r[0]));
    return {title:o.title, amount:o.amount, sub:o.sub, tx, pay: pay.length?pay:[['Amount', strip(o.amount)]], total:['Total', strip(o.amount)], ref:(rs.find(r=>/reference/i.test(r[0]))||[])[1], caption:o.caption}; };
  window.SHR.caption = kind => ({
    pay:"Paying has never been this easy! 💸 Here's my latest transaction on YouApp. Give it a try and enjoy a simpler way to pay.",
    topup:"Topped up my YouWallet in seconds ⚡ Crypto in, ringgit ready to spend anywhere on YouApp.",
    bill:"Bills sorted in a few taps, with cashback on top 💸 Paying bills on YouApp just makes sense.",
    other:"Another smooth one on YouApp ✨ Give it a try and enjoy a simpler way to pay."}[kind] || '');
})();


A.shrPay = () => { const p = S.pay; const m = MERCH[p.id]; const t = T(); const amt = +p.amt; const {fee, gas, reb, total} = spFees(amt); const cbOn = P()>=4 && m.cbRate; const cb = cbOn ? amt*m.cbRate/100*t.cb/100 : 0;
  SHR.open({title:'Paid', amount:'RM'+amt.toLocaleString('en-MY',{maximumFractionDigits:2}), sub:`to ${m.name} · DuitNow QR`, ref:'YA-2610-0941', caption:SHR.caption('pay'),
    tx:[['Reference','YA-2610-0941'],['Transaction Type','DuitNow QR'],['Timestamp','23 Oct 2026, 6:25 PM']],
    pay:[['Amount',RM(amt)],['Payment Fee',`${t.fee.toFixed(2)}% · ${fee.toFixed(2)}`],...(reb?[[elName()+' fee rebate','-'+reb.toFixed(2),'pos']]:[]),...(cbOn?[['Cashback','+'+RM(cb),'pos']]:[])], total:['Total',RM(total)]}); };
A.shrBill = () => { const b = S.bill; const B = bl(b.id); const amt = +b.amt; const cb = amt*B.cb/100;
  SHR.open({title:'Successfully paid', amount:RM(amt), sub:`to ${B.name} · ${B.kind==='phone'?'+60 ':''}${b.acct}`, ref:'YA-2610-0417', caption:SHR.caption('bill'),
    tx:[['Reference','YA-2610-0417'],['Transaction Type', B.kind==='phone'?'Mobile Reload':'Bill Payment'],['Timestamp','26 Oct 2026, 11:42 AM']],
    pay:[['Bill amount',RM(amt)],...(B.cb?[['Cashback',`+${blFmt(cb)} (${B.cb}%)`,'pos']]:[])], total:['Total',RM(amt)]}); };


/* ===== Send MYRT · on-chain transfer (YouApp ↔ YouApp + any ERC-20 address) ===== */
SVG.xsUp = extra('<path d="M7 17L17 7M9 7h8v8"/>');
SVG.xsDown = extra('<path d="M17 7L7 17M15 17H7V9"/>');
SVG.xsWallet = extra('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>');
SVG.xsExt = extra('<path d="M14 4h6v6M20 4l-8 8M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>');
const XS_ME = {n:'Elsa Japasal', h:'@elsajap', addr:'0x1dd3C1D288b093917f7831B1Fc2155f1d75058F9'};
const XS_FEE = 0.05, XS_MIN = 1;
const XS_PEOPLE = [
  {id:'cath', n:'Catherine Lee', h:'@cathl33', ph:'+60 12-418 2210', av:'fh1', v:true, addr:'0x8F3a6B21c9D04e7A5b1C2d3E4f5A6b7C8d9E0c2A', last:'Sent MYRT 25.00 · 3 days ago'},
  {id:'dan', n:'Daniel Ed', h:'@dandadan', ph:'+60 17-552 0193', av:'avLucas', v:true, addr:'0x4C9e1F7a2B3c4D5e6F7a8B9c0D1e2F3a4B5c6D7e', last:'Received MYRT 40.00 · last week'},
  {id:'lee', n:'Lee Kwang Soo', h:'@leeks_', ph:'+60 11-2093 4471', av:'s1', v:true, addr:'0x2Ab3Cd4Ef5a6B7c8D9e0F1a2B3c4D5e6F7a8B9c0'},
  {id:'amir', n:'Amir Hakim', h:'@amirh', ph:'+60 13-778 6605', av:'fh2', v:true, addr:'0x7E6d5C4b3A2f1E0d9C8b7A6f5E4d3C2b1A0f9E8d'},
  {id:'siti', n:'Siti Aisyah', h:'@sitiais', ph:'+60 19-330 8812', av:'avEmma', v:true, addr:'0x9D8c7B6a5F4e3D2c1B0a9F8e7D6c5B4a3F2e1D0c'},
  {id:'mei', n:'Mei Lin', h:'@meilin.kl', ph:'+60 16-904 1187', av:'avEmma', v:false, addr:null},
];
const XS_RECENT = ['cath','dan'];
const XS_EXT = '0x0F7Dd2a91C4b3E8f6D5a7B9c1E2f3A4b5C6d5972';
const xsShort = a => a ? a.slice(0,6)+'…'+a.slice(-4) : '';
const xsChunk = a => '0x '+a.slice(2).match(/.{1,4}/g).join(' ');
const xsIsAddr = s => /^0x[0-9a-fA-F]{40}$/.test((s||'').trim());
const xsP = id => XS_PEOPLE.find(p=>p.id===id);
const xsByAddr = a => XS_PEOPLE.find(p=>p.addr && p.addr.toLowerCase()===String(a).trim().toLowerCase());
const xsInit = () => { if (!S.xs) S.xs = {q:'', to:null, ext:null, amt:'', note:'', ack:false}; return S.xs; };
const xsTo = () => { const x = xsInit(); return x.to ? xsP(x.to) : x.ext ? {n:'External wallet', ext:true, addr:x.ext} : null; };
const xsRecipientHandle = p => recipientTypeLabelsEnabled
  ? `<span class="recipient-type-label">${esc(p.h)}</span>`
  : esc(p.h);
const xsFirst = () => { const x = xsInit(); return Boolean(x.ext || x.emptyRecipients || !XS_RECENT.includes(x.to)); };
const xsFees = a => { const r = (typeof RATE!=='undefined' && RATE[xsTokSym()]) || 1; const fee = a>0 ? Math.round(feeFor(a*r)/r*100)/100 : 0; const gas = a>0 && !xsFromExt() ? Math.round(GAS/r*100)/100 : 0; return {fee, gas, total: Math.round((a+fee+gas)*100)/100}; }; // on-chain transfer: tier payment fee + network gas (V2 keeps gas here, Scan and Pay has none)
const xsAvail = () => {
  let low = 0;
  let high = Math.floor(xsFromBal() * 100 + 1e-8);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (xsFees(mid / 100).total <= xsFromBal()) low = mid;
    else high = mid - 1;
  }
  return low / 100;
};
const xsFeeRows = (a, cls='kv') => { const t = T(); const f = xsFees(a);
  return `<div class="${cls}"><span class="sp-pf">Payment fee ${tierBadge(t)}</span><b><i class="sp-pct g">${t.fee.toFixed(2)}%</i>${xsMoney(f.fee)}</b></div><div class="${cls}"><span>Network fee</span><b>${xsFromExt() ? '≈ 0.0006 ETH' : xsMoney(f.gas)}</b></div>`; };
const xsErr = () => { const a = +(xsInit().amt||0); if (!a) return '';
  if (xsTo()?.addr.toLowerCase() === xsFromW().addr.toLowerCase()) return 'Choose an address other than the sending wallet.';
  if (a < XS_MIN) return `Minimum is ${xsTokSym()} ${XS_MIN.toFixed(2)}.`;
  if (xsFees(a).total > xsFromBal()) return `Not enough ${xsTokSym()}. With fees this needs ${xsMoney(xsFees(a).total)}.`; return ''; };
const xsAv = (p, cls='') => p.ext ? `<span class="xs-avx ${cls}">${ic('xsWallet')}</span>` : `<span class="xs-av ${cls}">${img(p.av,p.n)}</span>`;
const xsName = p => `${esc(p.n)}${p.v?`<span class="vbdg" aria-label="Verified">${ic('verify')}</span>`:''}`;
const xsAmount = v => (+v).toLocaleString('en-MY', {minimumFractionDigits:2, maximumFractionDigits:2});
const xsMoney = v => xsTokSym() + ' ' + xsAmount(v);

async function xsPasteAddress(field, inputId) {
  const draft = xsInit();
  const screen = S.screen;
  const previous = draft[field];
  try {
    const address = (await navigator.clipboard.readText()).trim();
    if (S.screen !== screen || S.xs !== draft || draft[field] !== previous) return;
    if (address) {
      if (field === 'q') xsSearch(address);
      else { draft[field] = address; render(); }
      return;
    }
  } catch (_) {}
  if (S.screen !== screen || S.xs !== draft || draft[field] !== previous) return;
  document.getElementById(inputId)?.focus();
  toast('Paste the address into the recipient field.');
}

/* 1 · Send to */
function xsRecipientRow(person, recent = false) {
  const detail = person.addr ? `${esc(person.h)}${recent ? '' : ` · ${xsShort(person.addr)}`}` : 'Wallet not activated';
  return `<button type="button" class="xs-recipient-row" data-act="xsPick" data-id="${person.id}"${person.addr ? '' : ' disabled'}>
    ${xsAv({...person, n:''})}<span class="xs-recipient-copy"><b>${xsName(person)}</b><small>${detail}</small></span>${person.addr && !recent ? ic('chev') : ''}
  </button>`;
}

function xsRecipientResults(draft) {
  const query = draft.q.trim().toLowerCase();
  const state = (icon, title, detail, error = false) => ({status:`${title}. ${detail}`, html:`<div class="xs-recipient-state${error ? ' is-error' : ''}">${ic(icon)}<h2>${title}</h2><p>${detail}</p></div>`});
  if (draft.searching) return {status:'Searching for recipients', html:`<h2>Search results</h2><div class="xs-recipient-skeleton" aria-hidden="true">${'<div><i></i><span><i></i><i></i></span></div>'.repeat(3)}</div>`};
  if (!query && draft.emptyRecipients) return state('person', 'No recipients yet', 'Enter a wallet address or scan a QR code to send.');
  if (!query) return {status:'', html:`<section><h2>Recent recipients</h2><div class="xs-recipient-recent">${XS_RECENT.map(id => xsRecipientRow(xsP(id), true)).join('')}</div></section>
    <section><h2>YouApp friends</h2><div class="xs-recipient-list">${XS_PEOPLE.map(person => xsRecipientRow(person)).join('')}</div></section>`};
  if (query.startsWith('0x')) {
    if (!xsIsAddr(query)) return state('alert', 'Incomplete Ethereum address', 'Enter 0x followed by 40 hexadecimal characters.', true);
    if (query === xsFromW().addr.toLowerCase()) return state('alert', 'This is your wallet address', 'Enter the recipient’s Ethereum address.', true);
    const person = xsByAddr(query);
    return {status:person ? '1 YouApp recipient found' : 'External wallet address ready', html:person
      ? `<h2>YouApp recipient</h2><div class="xs-recipient-list">${xsRecipientRow(person)}</div>`
      : `<h2>External wallet</h2><div class="xs-recipient-list"><button type="button" class="xs-recipient-row" data-act="xsPickAddr">${xsAv({ext:true})}<span class="xs-recipient-copy"><b>Use this address</b><small class="mono">${xsShort(draft.q.trim())} · Ethereum</small></span>${ic('chev')}</button></div>`};
  }
  const phone = query.replace(/[\s()-]/g, '');
  const matches = XS_PEOPLE.filter(person => person.n.toLowerCase().includes(query) || person.h.toLowerCase().includes(query)
    || (phone && person.ph.replace(/[\s()-]/g, '').includes(phone)));
  if (!matches.length) return state('search', 'No recipients found', 'Try a different name, @handle or phone number. You can also paste a wallet address.');
  return {status:`${matches.length} ${matches.length === 1 ? 'recipient' : 'recipients'} found`, html:`<h2>Search results</h2><div class="xs-recipient-list">${matches.map(person => xsRecipientRow(person)).join('')}</div>`};
}

let xsSearchTimer;
function xsSearch(value) {
  const draft = xsInit();
  clearTimeout(xsSearchTimer);
  draft.q = value;
  draft.searching = Boolean(value.trim());
  const refresh = () => {
    const input = document.getElementById('xsQ');
    if (S.screen !== 'xsTo' || S.xs !== draft || !input) return;
    if (input.value !== draft.q) input.value = draft.q;
    document.querySelector('.xs-recipient-clear').hidden = !draft.q;
    const {html, status} = xsRecipientResults(draft);
    const results = document.getElementById('xsRecipientResults');
    results.setAttribute('aria-busy', String(draft.searching));
    if (window.YouAppMotion) window.YouAppMotion.replaceResults(results, html);
    else results.innerHTML = html;
    const announcement = document.getElementById('xsRecipientStatus');
    if (announcement.textContent !== status) announcement.textContent = status;
  };
  refresh();
  if (draft.searching) xsSearchTimer = setTimeout(() => { draft.searching = false; refresh(); }, 280);
}

V.xsTo = () => {
  const draft = xsInit();
  const {html, status} = xsRecipientResults(draft);
  return `<div class="screen bz xs-recipient-screen">${statusBar()}${topBar('Send')}
    <div class="scroll"><div class="xs-recipient-content">
      <section class="xs-recipient-entry" aria-labelledby="xsRecipientTitle">
        <h1 id="xsRecipientTitle"><label for="xsQ">Who are you sending to?</label></h1>
        <div class="xs-recipient-field">${ic('search')}<input id="xsQ" type="search" data-in="xsQ" value="${esc(draft.q)}" placeholder="Crypto wallet address" autocomplete="off" spellcheck="false">
          <button type="button" class="xs-recipient-clear" data-act="xsClear" aria-label="Clear search"${draft.q ? '' : ' hidden'}>${ic('close')}</button></div>
        <div class="xs-recipient-tools">
          <button type="button" data-act="xsScan">${ic('scan')}Scan QR</button>
          <button type="button" data-act="xsPaste">${ic('copy')}Paste address</button>
        </div>
      </section>
      <div id="xsRecipientStatus" class="xs-recipient-status" role="status">${status}</div>
      <div id="xsRecipientResults" class="xs-recipient-results" aria-busy="${Boolean(draft.searching)}">${html}</div>
    </div></div></div>`;
};

walletEntryRoutes.sendEmpty = () => {
  S.xs = null;
  xsInit().emptyRecipients = true;
  return 'xsTo';
};

/* 2 · Amount */
V.xsAmt = () => { const x = xsInit(); const p = xsTo(); const a = x.amt||''; const err = xsErr(); const ok = +a>0 && !err;
  const amount = a || '0.00';
  const sendLabel = `Send ${xsMoney(+a || 0)}`;
  const checkRecipient = x.src === 'scan' ? 'QR scanned. Check the recipient before sending.' : xsFirst() ? 'First transfer. Check the recipient before sending.' : '';
  return `<div class="screen wallet-reference xs-amtscr">${statusBar()}${topBar('Send')}
    <div class="scroll"><div class="xs-transfer-content">
      <button type="button" class="xs-transfer-recipient" data-act="xsChange">${xsAv(p)}<b>${p.ext?'External wallet':xsName(p)}</b><small>${p.ext?'Ethereum':xsRecipientHandle(p)} · ${xsShort(p.addr)}</small><span>Change recipient</span></button>
      ${checkRecipient ? `<p class="xs-transfer-check">${checkRecipient}</p>` : ''}
      <div class="bigamt xs-transfer-amount${amount.length > 5 ? ' is-long' : ''}${err ? ' is-invalid' : ''}" aria-label="Amount to send: ${amount} ${xsTokSym()}"><span>${xsTokSym()}</span><strong>${amount}</strong><i aria-hidden="true"></i></div>
      <section class="sum xs-transfer-summary" aria-label="Transfer summary">
        ${mwSendRows()}
        <div class="xs-transfer-available"><span>Available <b>${xsMoney(xsFromBal())}</b></span><button type="button" data-act="xsMax">Max</button></div>
        <div><span>Recipient gets</span><b>${xsMoney(+a || 0)}</b></div>
        ${xsFeeRows(+a || 0, 'xs-transfer-fee')}
        <div class="tot"><span>${xsFromExt() ? 'Token total' : 'Total debited'}</span><b>${xsMoney(xsFees(+a || 0).total)}</b></div>
      </section>
      ${err ? `<p class="xs-transfer-error" role="alert">${err}</p>` : ''}
      <details class="xs-transfer-note"${x.note ? ' open' : ''}><summary>Note (optional)</summary>
        <label class="xs-notein">${ic('edit')}<input id="xsNote" data-in="xsNote" maxlength="60" value="${esc(x.note)}" placeholder="Add a note" aria-label="Note" aria-describedby="xsNoteHelp"></label>
        <span class="xs-transfer-note-help" id="xsNoteHelp">Notes stay in YouApp and aren’t stored on-chain.</span>
      </details>
    </div></div>
    <div class="xs-transfer-footer"><button type="button" class="paybtn" data-act="xsSend"${ok ? '' : ' disabled'}>${sendLabel}</button></div>
    ${keypad('xk')}
  </div>`;
};

/* 3 · External address check and network fee recovery */
SHEETS.xsSendCheck = () => {
  const draft = xsInit();
  const recipient = xsTo();
  const sender = xsFromW();
  const amount = Number(draft.amt);
  const needsGas = sender.ext && scen.eth === 'low';
  const submit = sender.ext ? `Confirm in ${esc(sender.app)}` : `Send ${xsMoney(amount)}`;
  return `<div class="grab"></div><div class="stack wallet-reference xs-confirm-review">
    <header class="xs-review-heading">
      <h2 id="xs-review-title">${recipient.ext ? 'Check recipient address' : 'Network fee'}</h2>
      <button type="button" class="xs-review-icon" data-act="closeSheet" aria-label="Close transfer check">${ic('close')}</button>
    </header>
    ${recipient.ext ? `<div class="xs-review-address">
      <div><span>Recipient address</span><code>${esc(recipient.addr)}</code></div>
      <button type="button" class="xs-review-icon" data-act="xsCopy" data-v="${esc(recipient.addr)}" aria-label="Copy address">${ic('copy')}</button>
    </div>` : ''}
    ${needsGas ? `<div class="xs-note warn" role="alert">${ic('alert')}<span>Add ETH to ${esc(sender.app)} to cover the estimated network fee.</span></div>
      ${wHasYa() ? btn('Use YouApp Wallet', 'mwUseYa', {kind:'btn-secondary'}) : ''}` : ''}
    ${recipient.ext ? `<button type="button" class="xs-ack ${draft.ack ? 'on' : ''}" data-act="xsAck" role="checkbox" aria-checked="${draft.ack}"><i>${ic('check')}</i><span>I checked that this address accepts ${xsTokSym()} on Ethereum. Transfers can’t be reversed.</span></button>` : ''}
    ${needsGas ? '' : `<button type="button" class="paybtn" data-act="xsSend"${recipient.ext && !draft.ack ? ' disabled' : ''}>${submit}</button>`}
  </div>`;
};

/* 4 · PIN */
V.xsPin = () => { const n = (S.xsPin||'').length;
  return `<div class="screen">${statusBar()}${topBar('Confirm Transfer')}
  <div class="scroll"><div class="pad16 stack" style="align-items:center; text-align:center; gap:10px; padding-top:20px">
    <b class="t-headline">Enter Your PIN</b><p class="t-body muted" style="margin:0">To send ${xsMoney(+xsInit().amt)} to ${esc(xsTo().ext?xsShort(xsTo().addr):xsTo().n)}</p>
    <div class="pin-dots ${S.xsPinErr?'err':''}">${[0,1,2,3,4,5].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>
    ${S.xsPinErr?'<small class="sp-err">Wrong PIN. 4 tries left.</small>':''}
    <template data-demo-input>Use 123456 to continue. Enter 000000 to test a wrong PIN.</template></div></div>
  ${keypad('xp')}</div>`; };

/* 5 · On-chain progress */
const XS_HASH = '0x9c4e2b7f1a8d3c6e5b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0eb71a';
V.xsProc = () => { const x = xsInit(); const p = xsTo(); const r = x.run || {st:0, conf:0}; const slow = scen.xsRes==='slow' && r.st===2 && r.conf>=3;
  const steps = [['Signed','Approved with your PIN'],['Submitted to Ethereum', r.st>=1?`Tx ${xsShort(XS_HASH)}`:'Broadcasting…'],['Confirming', r.st>=2?`${r.conf} of 12 confirmations`:'Waiting for a block'],['Sent', r.st>=3?`${esc(p.ext?xsShort(p.addr):p.n)} has it`:'Lands in their wallet']];
  return `<div class="screen bz">${statusBar()}${topBar('Send')}
  <div class="scroll"><div class="pad16 stack" style="gap:14px; padding-top:8px">
    <div class="xs-ph">${xsAv(p,'lg')}<b>${xsMoney(+x.amt)}</b><small>to ${p.ext?xsShort(p.addr):esc(p.n)}</small></div>
    <ol class="xs-steps">${steps.map(([a,b],i)=>`<li class="${i<r.st?'done':i===r.st?'xs-cur':''}"><i>${i<r.st?ic('check'):''}</i><span><b>${a}</b><small>${b}</small>${i===2&&r.st===2?`<em class="xs-bar"><s style="width:${r.conf/12*100}%"></s></em>`:''}</span></li>`).join('')}</ol>
    ${slow?`<div class="xs-note warn">${ic('clock')}<span>The network is busy, so this is taking longer than usual. Your MYRT is safe. You can leave and we’ll let you know when it lands.</span></div>`:''}
    ${r.st>=1?`<button class="xs-hash" data-act="xsScanTx">${ic('xsExt')}View on Etherscan</button>`:''}
  </div></div>
  <div class="w2foot">${btn('Back to Wallet','xsLeave',{kind:'btn-secondary'})}<p class="t-caption subtle" style="margin:0; text-align:center">You can leave this screen. We’ll notify you when it lands.</p></div></div>`; };
function xsProceed(replace = false) {
  const draft = xsInit();
  draft.fail = false;
  draft.bgDone = false;
  go('xsProc', {replace});
  xsRun();
}
const xsRun = () => { const x = xsInit(); x.run = {st:0, conf:0, t:Date.now()}; clearInterval(S.xsT);
  const res = scen.xsRes || 'ok'; let tick = 0;
  S.xsT = setInterval(() => { const r = x.run; tick++;
    if (r.st===0 && tick>=2) r.st = 1;
    else if (r.st===1 && tick>=4) { if (res==='fail') { clearInterval(S.xsT); x.fail = true; xsFinish(); return; } r.st = 2; r.conf = 1; }
    else if (r.st===2) { if (res==='slow' && r.conf===3 && tick<20) {} else r.conf = Math.min(12, r.conf+1); if (r.conf>=12) r.st = 3; }
    else if (r.st===3) { clearInterval(S.xsT); xsFinish(); return; }
    if (S.screen==='xsProc') render(); }, 380); };
const xsFinish = () => { const x = xsInit(); const p = xsTo();
  if (!x.fail) {
    const wallet = xsFromW();
    const token = xsTokSym();
    const amount = +x.amt;
    const rate = RATE[token] || 1;
    const {fee, gas, total} = xsFees(amount);
    recordWalletReceipt('send', {
      wallet:wallet.id, status:'Sent', icon:'xsUp', subtitle:`Sent to ${p.ext ? xsShort(p.addr) : p.n}`,
      amount:amount * rate, currency:token,
      payment:[['Sent', `${myrt(amount)} ${token}`], ['Payment fee', `${myrt(fee)} ${token}`],
        ['Network fee', `${myrt(gas)} ${token}`], {label:'Total', value:`${myrt(total)} ${token}`, total:true}],
      details:[['To', p.addr], ['Network', 'Ethereum'], x.note && ['Note', x.note]],
    });
  }
  if (S.screen==='xsProc') { go(x.fail?'xsFail':'xsDone', {replace:true}); return; }
  if (x.fail) toast(`Transfer didn’t go through. ${xsMoney(+x.amt)} is back in your wallet.`, 'err');
  else toast(`${xsMoney(+x.amt)} sent to ${p.ext?xsShort(p.addr):p.n}.`); x.bgDone = true; };

/* 6 · Result */
V.xsDone = () => { const x = xsInit(); const p = xsTo(); const a = +x.amt;
  return `<div class="screen bz">${statusBar()}${topBar('Send')}
  <div class="scroll"><div class="success" style="padding-top:4px">${cele()}<b class="bl-ok">Sent</b><b class="sp-big">${xsMoney(a)}</b><span class="t-body subtle">to ${p.ext?'external wallet '+xsShort(p.addr):esc(p.n)+' · '+xsRecipientHandle(p)}</span></div>
  <div class="pad16 stack" style="padding-top:10px; gap:10px"><div class="kvbox sp-box">
    <div class="kv"><span>To</span><b class="mono">${xsShort(p.addr)}</b></div>
    ${xsFeeRows(a)}
    <div class="kv"><span>Total</span><b>${xsMoney(xsFees(a).total)}</b></div>
    <div class="kv"><span>Tx hash</span><b><button class="xs-lnk" data-act="xsScanTx">${xsShort(XS_HASH)}${ic('xsExt')}</button></b></div>
    <div class="kv"><span>Network</span><b>Ethereum · ERC-20</b></div>
    <div class="kv"><span>Reference</span><b>YA-2710-2206</b></div>
    <div class="kv"><span>Date</span><b>27 Oct 2026, 11:04 pm</b></div>
    ${x.note?`<div class="kv"><span>Note</span><b>${esc(x.note)}</b></div>`:''}</div>
    ${p.ext?'':`<p class="t-caption subtle" style="margin:0; text-align:center">${esc(p.n.split(' ')[0])} gets a notification that the MYRT has landed.</p>`}
  </div></div>
  <div class="w2foot">${btn('Done','xsDoneGo')}</div></div>`; };
V.xsFail = () => { const x = xsInit(); const p = xsTo();
  return `<div class="screen bz">${statusBar()}${topBar('Send')}
  <div class="scroll"><div class="success"><span class="big err">${ic('xcircle')}</span><b class="t-headline">Transfer didn’t go through</b>
    <span class="t-body muted">The Ethereum network rejected it. ${xsMoney(+x.amt)} is back in your wallet. The payment fee is refunded too. The gas fee of ${xsMoney(GAS)} was used by the network and can’t be refunded.</span></div>
    <div class="pad16"><div class="kvbox sp-box"><div class="kv"><span>To</span><b>${p.ext?xsShort(p.addr):esc(p.n)}</b></div><div class="kv"><span>Tx hash</span><b><button class="xs-lnk" data-act="xsScanTx">${xsShort(XS_HASH)}${ic('xsExt')}</button></b></div><div class="kv"><span>Status</span><b style="color:#b3261e">Failed</b></div></div></div></div>
  <div class="w2foot">${btn('Try Again','xsRetry')}${btn('Back to Wallet','xsDoneGo',{kind:'btn-tertiary'})}</div></div>`; };

/* Receive */
V.xsRecv = () => `<div class="screen bz">${statusBar()}${topBar('My QR')}
  <div class="scroll"><div class="pad16 stack" style="gap:14px; padding-top:8px; padding-bottom:20px">
    <section class="xs-qr"><div class="xs-qrb">${qrSvg(311)}<span class="xs-qrav">${img('avatar','Elsa')}</span></div>
      <b>${XS_ME.n}<span class="vbdg" aria-label="Verified">${ic('verify')}</span></b><small>${XS_ME.h} · Scan to send me stablecoins</small></section>
    <div class="xs-addr"><small>Your wallet address · Ethereum</small><b class="mono">${xsChunk(XS_ME.addr)}</b>
      <button data-act="xsCopy" data-v="${XS_ME.addr}">${ic('copy')}Copy Address</button></div>
    <div class="xs-acc"><span class="xs-tk">${['MYRT','XSGD','USDT','USDC'].map(k=>`<img src="${XS_TOK[k]}" alt="${k}">`).join('')}</span><span><b>Accepts MYRT, XSGD, USDT and USDC</b><small>Ethereum (ERC-20) only. XSGD, USDT and USDC convert to MYRT on arrival. YouApp fee 0%.</small></span></div>
  </div></div>
  <div class="w2foot xs-2b">${btn(ic('share')+'Share QR','toast',{kind:'btn-secondary', data:'data-msg="Opens the share sheet with your QR and address."'})}${btn(ic('xsUp')+'Send MYRT','xsOpen')}</div></div>`;
V.myQr = V.xsRecv;
const XS_TOK = {XSGD:'data:image/webp;base64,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', MYRT:'../../design-system/assets/Logos/myrt-icon.svg', USDT:'data:image/webp;base64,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', USDC:'data:image/png;base64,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'}; window.XS_TOKW = XS_TOK;
/* Scan → route by QR type */
SHEETS.scanSim = () => `<div class="grab"></div><div class="stack" style="gap:10px"><div><h2 class="t-title" style="margin:0">What did the camera see?</h2><template data-demo-input>Select a sample QR to test Pay or Send.</template></div>
  <div class="xs-list">${[...(window.__campaign?.scanOptions() || []),['duit','DuitNow QR','Kopitiam Lee · enter amount','scan'],['duitFixed','DuitNow QR (Fixed Amount)','Mydin Mart · RM45.90','scan'],...(crossBorderScanEnabled && S.screen === 'scan' ? [['sgd','PayNow QR · Singapore','Sandbox CFC Hawker · SGD 50.00','scan'],['sgdOpen','PayNow QR · Enter amount','Sandbox CFC Hawker · enter SGD amount','scan']] : []),['duitPersonal','Personal DuitNow QR','Ali Rahman · enter amount','person'],...(recipientTypeLabelsEnabled?[['local','Local payment QR',"Touch 'n Go · enter amount",'scan']]:[]),['ya','YouApp wallet QR','Catherine Lee · goes to Send MYRT','xsWallet'],['addr','Ethereum address QR','External wallet · goes to Send MYRT','xsExt'],['bad','Unsupported QR','A website link']].filter(([key]) => S.screen !== 'xsTo' || (!key.startsWith('duit') && key!=='local')).map(([k,a,b,i])=>`<button class="xs-row" data-act="scanAs" data-k="${k}"><span class="xs-avx">${ic(i||'alert')}</span><span class="xs-rt"><b>${a}</b><small>${b}</small></span>${ic('chev')}</button>`).join('')}</div></div>`;

Object.assign(A, {
  xsOpen: el => {
    if (!kycOk()) { toast('Verify your identity to send from your wallet.','err'); return; }
    S.xs = null;
    const draft = xsInit();
    const wallet = el?.dataset?.fromWallet;
    if (wallet && wIds().includes(wallet)) draft.from = wallet;
    go('xsTo');
  },
  xsRecv: () => { if (!kycOk()) { toast('Verify your identity to receive MYRT.','err'); return; } go('xsRecv'); },
  xsClear: () => { xsSearch(''); document.getElementById('xsQ')?.focus(); },
  xsPaste: () => xsPasteAddress('q', 'xsQ'),
  xsScan: () => { S.sheet='scanSim'; render(); },
  xsPick: el => { const p = xsP(el.dataset.id); if (!p.addr) { toast(`${p.n} hasn’t activated a YouApp wallet yet. Ask them to verify first.`,'err'); return; }
    const x = xsInit(); x.to = p.id; x.ext = null; x.src = null; x.amt=''; x.ack=false; go('xsAmt'); },
  xsPickAddr: () => { const x = xsInit(); const address = x.q.trim();
    if (!xsIsAddr(address) || address.toLowerCase() === xsFromW().addr.toLowerCase()) return;
    x.ext = address; x.to = null; x.src=null; x.amt=''; x.ack=false; go('xsAmt'); },
  xsChange: () => { const x = xsInit(); if (S.hist[S.hist.length-1]==='xsTo') A.back(); else { S.screen='xsTo'; render(); } },
  xk: el => { const x = xsInit(); const k = el.dataset.k; let v = x.amt||''; const [w,d] = v.split('.');
    if (k==='.') { if (!v.includes('.')) v = (v||'0')+'.'; } else if (d!==undefined && d.length>=2) return; else if (!v.includes('.') && w.length>=7) return; else v = (v==='0'?'':v)+k;
    x.amt = v; render(); },
  xkDel: () => { const x = xsInit(); x.amt = (x.amt||'').slice(0,-1); render(); },
  xsMax: () => { xsInit().amt = xsAvail().toFixed(2); render(); },
  xsSend: () => {
    const draft = xsInit();
    const recipient = xsTo();
    if (S.screen !== 'xsAmt' || !recipient || !(Number(draft.amt) > 0) || xsErr()) return;
    const needsGas = xsFromExt() && scen.eth === 'low';
    const checking = S.sheet === 'xsSendCheck';
    if (needsGas || (recipient.ext && (!checking || !draft.ack))) {
      if (!checking) draft.ack = false;
      S.sheet = 'xsSendCheck';
      render();
      return;
    }
    S.sheet = null;
    if (xsFromExt()) { mwStart('send', xsFromW().app, 'Send', 'send'); return; }
    const totalRm = xsFees(Number(draft.amt)).total * (RATE[xsTokSym()] || 1);
    if (!walletRequiresPin(totalRm)) { xsProceed(); return; }
    S.xsPin = '';
    S.xsPinErr = false;
    go('xsPin');
  },
  xsAck: () => {
    if (S.sheet !== 'xsSendCheck' || !xsTo()?.ext) return;
    const x = xsInit();
    x.ack = !x.ack;
    render();
    document.querySelector('.xs-confirm-review [data-act="xsAck"]')?.focus();
  },
  xp: el => { if ((S.xsPin||'').length>=6) return; S.xsPin = (S.xsPin||'')+el.dataset.k; S.xsPinErr=false;
    if (S.xsPin.length===6) { if (S.xsPin==='000000') { S.xsPinErr=true; S.xsPin=''; render(); return; } xsProceed(true); return; } render(); },
  xpDel: () => { S.xsPin = (S.xsPin||'').slice(0,-1); render(); },
  xsLeave: () => { S.hist = S.hist.filter(s=>!/^xs/.test(s)); S.screen = 'home'; S.sheet=null; render(); toast('Sending in the background. We’ll let you know when it lands.'); },
  xsDoneGo: () => { S.hist = S.hist.filter(s=>!/^xs/.test(s)); S.screen = 'home'; render(); },
  xsRetry: () => { const x = xsInit(); x.fail=false; S.xsPin=''; go('xsAmt',{replace:true}); },
  xsScanTx: () => toast('Opens the transaction on Etherscan.'),
  xsCopy: async el => {
    try {
      await navigator.clipboard.writeText(el.dataset.v);
      toast('Address copied.');
    } catch {
      toast('Couldn’t copy the wallet address. Try again.', 'err');
    }
  },
  xsShare: () => { const x = xsInit(); const p = xsTo(); const a = +x.amt; if (!window.SHR) return;
    SHR.open({title:'Sent', amount:xsMoney(a), sub: p.ext?'to an external wallet · Ethereum':`to ${p.n} · YouApp transfer`, ref:'YA-2710-2206', caption:"Sent MYRT to a friend in seconds, right on-chain ⚡ Try YouApp for the easiest way to move ringgit.",
      tx:[['Reference','YA-2710-2206'],['Tx Hash',xsShort(XS_HASH),'lnk'],['Transaction Type','MYRT transfer'],['Timestamp','27 Oct 2026, 11:04 PM']],
      pay:[['Amount',xsMoney(a)],['Payment fee',`${T().fee.toFixed(2)}% · ${xsFees(a).fee.toFixed(2)}`],['Gas fee',GAS.toFixed(2)]], total:['Total',xsMoney(xsFees(a).total)]}); },
  scanAs: el => { const k = el.dataset.k; S.sheet=null;
    const merchants = {duit:'kopi', duitFixed:'mydin', duitPersonal:'ali'};
    if (crossBorderScanEnabled && S.screen === 'scan') Object.assign(merchants, {sgd:'singapore', sgdOpen:'singaporeOpen'});
    if (recipientTypeLabelsEnabled) merchants.local = 'tng';
    if (k.startsWith('festival-') && MERCH[k]) merchants[k]=k;
    if (merchants[k]) { A.scanQr({dataset:{id:merchants[k]}}); return; }
    if (k==='bad') { render(); toast('This QR isn’t a supported payment or wallet QR.','err'); return; }
    if (S.screen !== 'xsTo') S.xs = null;
    const x = xsInit();
    Object.assign(x, {src:'scan', to:k === 'ya' ? 'cath' : null, ext:k === 'ya' ? null : XS_EXT, amt:'', ack:false});
    go('xsAmt'); },
});
/* camera tap on Scan now asks what the QR is (demo), so payment QR → Pay and YouApp/0x → Send */
{ const _sc = V.scan; V.scan = () => { let s = _sc().replace('data-act="scanQr" data-id="kopi"', 'data-act="sheet" data-s="scanSim"');
  if (scen.kyc==='passed') s = s.replace(/(<div class="sp-acts">[\s\S]*?data-s="gallery"[\s\S]*?<\/button><\/div>)/, `$1<button class="sp-addr" data-act="xsAddr">Enter wallet address${ic('chev')}</button>`);
  return s; }; }
V.xsAddr = () => { const x = xsInit(); const v = (x.addr||'').trim(); const ok = xsIsAddr(v); const own = ok && v.toLowerCase() === xsFromW().addr.toLowerCase(); const hit = ok ? xsByAddr(v) : null;
  const err = !v ? '' : own ? 'This is your own wallet address.' : !/^0x/i.test(v) ? 'Ethereum addresses start with 0x.' : !ok ? `Check the address. It should be 42 characters (you have ${v.length}).` : '';
  return `<div class="screen bz">${statusBar()}${topBar('Send')}
  <div class="scroll"><div class="pad16 stack" style="gap:12px; padding-top:4px">
    <div><h2 class="t-title" style="margin:0">Enter wallet address</h2><p class="t-caption subtle" style="margin:4px 0 0">Send MYRT to any Ethereum (ERC-20) wallet, including a YouApp user’s.</p></div>
    <div class="field ${err?'err':''}"><div class="xs-ain"><template data-demo-input>Sample external wallet address: ${XS_EXT}</template><textarea id="xsA" data-in="xsA" rows="2" placeholder="0x…" autocomplete="off" spellcheck="false" aria-label="Wallet address">${esc(x.addr||'')}</textarea><button data-act="${v?'xsAClear':'xsAPaste'}">${v?'Clear':'Paste'}</button></div>
      ${err?`<span class="helper">${err}</span>`:ok?'':'<span class="helper neutral">Ethereum mainnet · ERC-20 only. Starts with 0x, 42 characters.</span>'}</div>
    ${hit?`<div class="xs-list"><div class="xs-row">${xsAv(hit)}<span class="xs-rt"><b>${xsName(hit)}</b><small>${hit.h} · YouApp user</small></span></div></div><p class="xs-tip">${ic('check')}This address belongs to ${esc(hit.n)} on YouApp.</p>`
      : ok && !own ? `<div class="xs-list"><div class="xs-row">${xsAv({ext:true})}<span class="xs-rt"><b>External wallet</b><small class="mono">${xsShort(v)} · Ethereum</small></span></div></div><div class="xs-note warn">${ic('info')}<span>Make sure this wallet accepts MYRT on Ethereum. Transfers can’t be reversed.</span></div>` : ''}
  </div></div>
  <div class="w2foot">${btn('Continue', ok&&!own?'xsAGo':'noop', {disabled:!ok||own})}</div></div>`; };
Object.assign(A, {
  xsAddr: () => { S.xs = null; xsInit().addr=''; go('xsAddr'); },
  xsAPaste: () => xsPasteAddress('addr', 'xsA'),
  xsAClear: () => { xsInit().addr = ''; render(); },
  xsAGo: () => { const x = xsInit(); const v = x.addr.trim(); if (!xsIsAddr(v) || v.toLowerCase() === xsFromW().addr.toLowerCase()) return; const hit = xsByAddr(v); x.to = hit ? hit.id : null; x.ext = hit ? null : v; x.src = null; x.amt=''; x.ack=false; go('xsAmt'); },
});
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.in==='xsA') { xsInit().addr = e.target.value.replace(/\s/g,''); reRender(e); } });
META.xsAddr = {name:'Send MYRT · Enter wallet address', ph:1, rules:['From “Enter wallet address” under My QR on Scan.','Paste or type; checks 0x prefix and 42 characters; blocks your own address.','A YouApp user’s address resolves to that user; others show External wallet with a warning.']};
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.in; if (k==='xsQ') { xsSearch(e.target.value); } else if (k==='xsNote') { xsInit().note = e.target.value.slice(0,60); } });
Object.assign(META, {
  xsTo:{name:'Send MYRT · Send to', ph:1, rules:['Opens from Send on the Wallet Balance card.','Search by name, @handle, phone, or paste a 0x address. Scan QR opens the camera.','Recent first, then YouApp friends. Each row shows @handle and the short wallet address.','A pasted address that belongs to a YouApp user resolves to that user. Your own address is blocked.','Friends without an activated wallet are listed but can’t be picked.']},
  xsAmt:{name:'Send MYRT · Amount', ph:1, rules:['Recipient card with short address and Change.','First-time recipient warning. External addresses always count as first time.','Keypad amount in MYRT, Fees as Scan and Pay: tier payment fee (e.g. Free 2.00%, RM1.50 minimum) plus gas. Max = balance minus fees. Min MYRT 1.00.','No tier limit on transfers for now.','Optional note, kept in YouApp only (not on-chain).']},
  xsPin:{name:'Send MYRT · PIN', ph:1, rules:['YouApp Wallet transfers with a total debit equivalent to RM100 or more require PIN. Connected wallets use provider approval.']},
  xsProc:{name:'Send MYRT · On-chain progress', ph:1, rules:['Signed → Submitted (tx hash) → Confirming n of 12 → Sent.','User can leave; a notification arrives when it lands.','Scenario: Transfer result = Network busy holds at 3 of 12 with a busy notice; Failed ends after submit.']},
  xsDone:{name:'Send MYRT · Sent', ph:1, rules:['Amount, recipient, payment fee, gas fee, total, tx hash (Etherscan), network, reference, date, note. No balance shown.','No Share this moment on this screen: Done and View details only.','Receiver gets a push: “Elsa sent you MYRT 50.00”.']},
  xsFail:{name:'Send MYRT · Failed', ph:1, rules:['MYRT and the payment fee return to the wallet. Gas is used by the network and not refunded, and the screen says so.']},
  xsRecv:{name:'Receive MYRT', ph:1, rules:['QR with avatar, name, @handle. Full address in groups of 4 with Copy.','YouApp users scan it in Scan → it opens Send MYRT, not Pay.','Warning: from other wallets, only MYRT on Ethereum (ERC-20).']},
});


/* ===== V2 spec notes ===== */
try {
  META.superhost.rules = ['V2 (fee docs, 26 Oct 2026): no referral or volume minimum to apply. Users contact Support; management approves within 48 hours.','First 90 days after approval: RM100k volume, or Elite ends and the user goes back to their earlier tier.','Yearly: RM300k within 365 days of the last level change. Each level change starts a new 365 days.','Phase 2: Elite 1 / 2 / 3 at RM500k / RM2m / RM15m rolling 90-day volume (checked daily), kept with RM5m / RM25m / RM150m a year. A miss drops exactly one level.','Elite bonus by level: 0.10 / 0.10 / 0.20 / 0.30%. Own fee rebate: 0 / 0.10 / 0.20 / 0.30%.','Scheme pools: cashback pool (20% of every merchant cashback, Elite and up) and transaction pool (0.20% of every payment, Elite 1-3, Phase 2). Both locked, display only.','Volume = settled payments by the Elite, their referrals and their referrals’ referrals. Own-account transfers, sponsored and reversed payments don’t count.', ...(META.superhost.rules||[]).filter(r=>!/60 days|30 verified/.test(r))];
  META.superhost.open = ['Docs name the levels Superhost / Ultrahost 1-3; the app uses Elite / Elite 1-3.','Phase 2 small payments: the thinnest case keeps 0.50% minus RM0.14, so payments under about RM28 lose money. SVIP and Elite have no minimum fee.','Docs price SVIP at RM1,200; this build uses RM1,888 / RM8,888.', ...((META.superhost.open)||[])];
  if (META.shApply) META.shApply.rules = ['V2: no requirements to apply. Contact Support; management reviews within 48 hours.','Shows how Elite works: first 90 days RM100k, then RM300k a year; Elite 1-3 in Phase 2.'];
  if (META.shTab) META.shTab.rules = ['Merchants you closed with their float health. Below 20% both you and the merchant are notified.','V2: two scheme pools, both locked: cashback pool (20%) and transaction pool (0.20% of payments, Elite 1-3, Phase 2).'];
} catch(e) {}
try { render(); } catch(e) {}
