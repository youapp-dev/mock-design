/* ===== Share · "Send to" bottom sheet (Figma 3.1 · organism/bottomsheet/share-activity, node 2308:1631) =====
   Used on Service details, Activity details (⋯ › Share) and the Merchant page share button.
   Other share entry points keep the old sheet for now. Icons are the Figma exports (SVG, unchanged). */
(function(){
  const {icons:ICON, targets:TARGETS} = YouAppShareExamples;
  const CONTACTS = [['Aaron Lim','ca5'],['Clarissa','ca3'],['Cherie Tan','ca2'],['Justin Ng','ca4'],['Daniel Ed','ca1'],['Lara','ca2'],['Fionna','ca4']];
  const showFeedShareExamples = prototypeVersion === '3.4.0' && uses330Baseline;
  const channelIntro = {
    whatsapp:'Thought you might like this', telegram:'Found this on YouApp',
    facebook:'A local find on YouApp', instagram:'Save this for your next local outing',
    x:'Found on YouApp', more:'Take a look on YouApp'
  };
  const ST = () => S.sh31 || (S.sh31 = {sel:[], q:'', search:false, what:'service'});
  const open31 = (what, merchantId, post) => {
    const hasVariant = S.mxShareVariant && window.YouAppMerchantPreviews.items[S.mxShareVariant]?.id === merchantId;
    const path = window.YouAppLinks && window.YouAppDeeplinkSharePath(what);
    S.sh31 = {sel:[], q:'', search:false, what, merchantId, post, path, previewKey:hasVariant ? S.mxShareVariant : merchantId};
    openSheet('share31');
  };
  const postContacts = [...new Map([
    ...CONTACTS.map(([name,avatar])=>[name,[name,avatar]]),
    ...GPEOPLE.map(person=>[person.n,[person.n,person.av,null,person.u]]),
  ]).values()];
  const shareContacts = () => {
    const what = ST().what;
    const contacts = what === 'post' ? postContacts : CONTACTS;
    return ST().path || ['place','post'].includes(what) ? contacts.filter(([name])=>!C6().blocked.some(person=>person.name === name)) : contacts;
  };
  const shareGroups = () => groups().filter(g => !g.gone && (myRole(g) !== 'member' || g.perm.send));
  const shareRecipients = () => [
    ...shareContacts(),
    ...(ST().merchantId || ST().path ? shareGroups().map(group => [group.name, null, group]) : []),
  ];
  const merchantPreview = key => {
    const catalog = window.YouAppMerchantPreviews;
    const supportedKey = Object.hasOwn(catalog.items, key) ? key : 'invalid';
    const version = prototypeRelease;
    const local = new URL(`../../share/merchant/${supportedKey}.html`, location.href);
    const external = new URL(`${supportedKey}.html`, catalog.publicBase);
    for (const link of [local, external]) link.searchParams.set('version', version);
    const copyUrl = ['localhost', '127.0.0.1'].includes(location.hostname) ? local : external;
    return {item:catalog.items[supportedKey], local, external, copyText:`${catalog.shareDescription}: ${copyUrl.href}`};
  };

  function externalShareDraft(post, channel) {
    const intro = channelIntro[channel];
    const shareUrl = new URL(`https://youapp-dev.github.io/mock-design/${prototypeRelease}/`);
    shareUrl.search = new URL(post.url).search;
    const context = [post.host, post.location].filter(Boolean).join(' · ');
    const text = [`${intro} → ${post.title}`, context, channel === 'x' ? '' : post.caption].filter(Boolean).join('\n');
    return {link:shareUrl.href, text};
  }

  function shareExample(st) {
    const {post, exampleChannel:channel} = st;
    const {text, link} = externalShareDraft(post, channel);
    return YouAppShareExamples.render({
      channel, title:post.title, text, image:post.image,
      backAction:'sh31ExampleBack', closeAction:'closeSheet2',
      linkMarkup: `<button type="button" class="sh31-example-link" data-act="serviceFeedOpenSharedPost" data-k="${esc(post.id)}" aria-label="Open this post in YouApp">${esc(link)}</button>`
    });
  }

  const css = document.createElement('style');
  css.textContent = `
  #phone .sh31{display:flex;flex-direction:column;gap:16px;padding:8px 0 max(20px,env(safe-area-inset-bottom,0px));border-radius:24px 24px 0 0}
  #phone .sh31.is-search{inset:0;max-height:none;gap:12px;padding-top:0;border-radius:0;overflow:hidden}
  #phone .sheet.sh31 .grab{width:36px;height:4px;flex:none;border-radius:999px;background:var(--a-line-strong,#b2afb6);margin:0 auto}
  .sh31-top{display:flex;align-items:center;gap:8px;flex:none;margin:0 16px}
  .sh31-q{display:flex;align-items:center;gap:8px;flex:1;min-width:0;min-height:48px;padding:0 12px;border:1px solid var(--a-line);border-radius:16px;background:var(--a-gray-100);color:var(--a-ink-2);text-align:left;font:500 14px Inter,sans-serif}
  button.sh31-q{cursor:pointer}
  .sh31-q:focus-within{border-color:var(--a-indigo);outline:2px solid var(--a-indigo-100);outline-offset:1px}
  .sh31-q input{flex:1;min-width:0;width:100%;padding:0;border:0;background:none;box-shadow:none;color:var(--a-ink);font:500 16px Inter,sans-serif;outline:0}
  .sh31-q input::-webkit-search-cancel-button{display:none}
  .sh31-q input:focus-visible{outline:none}
  .sh31-q>.ico,.sh31-ib>.ico{width:20px;height:20px;flex:none}
  .sh31-ib{display:grid;place-items:center;flex:none;width:44px;height:44px;border:0;border-radius:14px;background:var(--a-gray-100);color:var(--a-indigo);cursor:pointer}
  .sh31 button:focus-visible{outline:2px solid var(--a-indigo);outline-offset:-2px}
  .sh31-row{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 16px 4px}
  .sh31-row::-webkit-scrollbar{display:none}
  .sh31-c,.sh31-t{flex:0 0 76px;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;padding:4px 2px;border:0;border-radius:16px;background:none;color:var(--a-ink);cursor:pointer}
  .sh31-c:active,.sh31-t:active,.sh31-profile:active{background:var(--a-indigo-100)}
  .sh31-av{position:relative;width:54px;height:54px;flex:none}
  .sh31-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
  .sh31-c.on .sh31-av img{outline:2px solid var(--a-indigo);outline-offset:2px}
  .sh31-av .gav{width:100%;height:100%}
  .sh31-c.on .sh31-av .gav{outline:2px solid var(--a-indigo);outline-offset:2px}
  .sh31-ck{position:absolute;right:-2px;bottom:-2px;width:20px;height:20px;border:2px solid #fff;border-radius:50%;background:var(--a-indigo);color:#fff;display:grid;place-items:center}
  .sh31-ck .ico,.sh31-indicator .ico{width:12px;height:12px}
  .sh31-nm{display:flex;align-items:center;gap:3px;min-width:0;max-width:100%}
  .sh31-nm span,.sh31-t span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 12px/16px Inter,sans-serif}
  .sh31-nm svg{flex:none;width:12px;height:12px}
  .sh31-t>svg{width:54px;height:54px;display:block}
  .sh31-results{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 16px 16px}
  .sh31-profile{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px;border:0;border-radius:16px;background:none;color:var(--a-ink);text-align:left;cursor:pointer}
  .sh31-profile.on{background:var(--a-indigo-100)}
  .sh31-profile .sh31-av{width:44px;height:44px}
  .sh31-profile .sh31-nm{flex:1}
  .sh31-profile .sh31-nm span{font-size:14px;font-weight:650}
  .sh31-indicator{display:grid;place-items:center;width:22px;height:22px;flex:none;border:1px solid var(--a-line-strong,#b2afb6);border-radius:50%;color:transparent}
  .sh31-profile.on .sh31-indicator{border-color:var(--a-indigo);background:var(--a-indigo);color:#fff}
  .sh31-empty{display:grid;justify-items:center;gap:8px;padding:32px 16px;text-align:center;color:var(--a-ink)}
  .sh31-empty>.ico{display:grid;place-items:center;width:48px;height:48px;margin-bottom:4px;border-radius:50%;background:var(--a-indigo-100);color:var(--a-indigo)}
  .sh31-empty>.ico svg{width:22px;height:22px}
  .sh31-empty h2{margin:0;font:700 17px/1.3 Inter,sans-serif}
  .sh31-empty p{max-width:28ch;margin:0;color:var(--a-ink-2);font:500 13px/1.5 Inter,sans-serif}
  .sh31-send{padding:0 16px;flex:none}
  .sh31-send button{width:100%}
  .sh31-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  @media (max-width:360px){.sh31-top{margin-inline:12px}.sh31-row,.sh31-results,.sh31-send{padding-inline:12px}.sh31-c,.sh31-t{flex-basis:64px}}
  @media (prefers-reduced-motion:reduce){.sh31.anim{animation:none}}
  .sh31-post:not(.is-search) { gap:12px; }
  .sh31-post-top { display:grid; grid-template-columns:44px 1fr 44px; }
  .sh31-post-top h2 { margin:0; text-align:center; font-size:17px; }
  .sh31-post-top .sh31-ib { background:transparent; color:var(--a-ink); }
  .sh31-post .sh31-row[aria-label="Share options"] { border-top:1px solid var(--a-line); padding-top:12px; }
  .sh31-post .sh31-row[aria-label="Share options"] { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:4px; }
  .sh31-post .sh31-t { width:100%; padding-inline:0; }
  .sh31-post .sh31-t > svg { width:min(100%,54px); height:auto; aspect-ratio:1; }
  #phone .sh31-post.is-inline-search { height:92%; overflow:hidden; }
  .sh31-post.is-inline-search .sh31-results { flex:1 1 0; min-height:0; max-height:none; padding-bottom:4px; scrollbar-width:none; touch-action:pan-y; }
  .sh31-post.is-inline-search .sh31-results::-webkit-scrollbar { display:none; }
  .sh31-post.is-inline-search .sh31-row[aria-label="Share options"] { flex:none; }
  .sh31-post .sh31-selected { flex:none; margin:0; padding:4px 16px; scrollbar-width:none; }
  .sh31-post .sh31-selected::-webkit-scrollbar { display:none; }
  .sh31-post .sh31-results .gpk-row { min-height:58px; }
  .sh31-post .sh31-results .gpk-row .cm { margin:0; gap:2px; }
  .sh31-post.is-inline-search .sh31-empty { padding:20px 16px; }
  .sh31-clear { display:grid; place-items:center; flex:none; width:36px; height:40px; padding:0; border:0; background:transparent; color:var(--a-ink-2); }
  .sh31-clear[hidden] { display:none; }
  .sh31-clear .ico { width:18px; height:18px; }
  .sh31-preview{display:flex; align-items:center; gap:10px; margin:0 16px; padding:8px; min-height:64px; border:1px solid var(--a-line); border-radius:10px; color:var(--a-ink); text-decoration:none}
  .sh31-preview img{width:72px; height:48px; flex:none; object-fit:cover; border-radius:6px}
  .sh31-preview-copy{flex:1; min-width:0}
  .sh31-preview-copy b,.sh31-preview-copy small{display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
  .sh31-preview-copy small{color:var(--a-ink-2); font-size:12px}
  .sh31-preview:focus-visible{outline:2px solid #6a2ad8; outline-offset:2px}
  .sh31-link-field{display:grid; gap:4px; margin:8px 16px; font-size:12px; color:var(--a-ink-2)}
  `;
  document.head.appendChild(css);

  function personButton([name, avatar, group, username], expanded) {
    const key = group?.id || name;
    const on = ST().sel.includes(key);
    if (expanded && ST().post) {
      return `<button type="button" class="gpk-row${on ? ' on' : ''}" data-act="sh31Pick" data-n="${esc(key)}" aria-pressed="${on}">
        <span class="gpk-av">${img(avatar,'')}${on ? `<i aria-hidden="true">${ic('check')}</i>` : ''}</span>
        <span class="cm"><b>${esc(name)} ${vbadge()}</b>${username ? `<small>${esc(username)}</small>` : ''}</span></button>`;
    }
    return `<button type="button" class="${expanded ? 'sh31-profile' : 'sh31-c'}${on ? ' on' : ''}" data-act="sh31Pick" data-n="${esc(key)}" aria-pressed="${on}" aria-label="${esc(name)}">
      <span class="sh31-av">${group ? gAv(group) : img(avatar, '')}${on && !expanded ? `<i class="sh31-ck" aria-hidden="true">${ic('check')}</i>` : ''}</span>
      <span class="sh31-nm" aria-hidden="true"><span>${esc(expanded || group ? name : name.split(' ')[0])}</span>${group ? '' : ICON.tagVerified + ICON.tagHost}</span>
      ${expanded ? `<span class="sh31-indicator" aria-hidden="true">${ic('check')}</span>` : ''}</button>`;
  }

  function searchResults() {
    const query = ST().q.trim().toLowerCase();
    const list = query ? shareRecipients().filter(([name,,,username]) => name.toLowerCase().includes(query) || username?.toLowerCase().includes(query)) : ST().post ? shareRecipients() : [];
    if (list.length) return {status:`${list.length} ${list.length === 1 ? 'person found' : 'people found'}`, html:list.map(person => personButton(person, true)).join('')};
    const title = query ? 'No people found' : 'Find someone to share with';
    const detail = query ? 'Try a different name or check the spelling.' : 'Start typing a name to find a friend on YouApp.';
    return {status:query ? title : '', html:`<div class="sh31-empty">${ic('search')}<h2>${title}</h2><p>${detail}</p></div>`};
  }

  const sheetHTML = () => {
    const st = ST();
    if (showFeedShareExamples && st.exampleChannel) return shareExample(st);
    const expanded = st.search;
    const results = expanded ? searchResults() : null;
    const searchLabel = st.merchantId ? 'Search people and groups' : 'Search people';
    const recipients = shareRecipients();
    const post = st.post;
    const targetKeys = st.merchantId ? ['whatsapp','facebook','telegram','copy','more'] : post ? ['copy','whatsapp','facebook','telegram','instagram','x','more'] : null;
    const targets = targetKeys ? targetKeys.map(key => TARGETS.find(([id]) => id === key)) : TARGETS;
    const top = expanded
      ? `<div class="sh31-top"><button type="button" class="sh31-ib" data-act="sh31Search" aria-label="Back to share options">${ic('back')}</button><${post ? 'div' : 'label'} class="sh31-q">${ic('search')}<input type="search" data-in="sh31Q" value="${esc(st.q)}" placeholder="${post ? 'Search by name or username' : 'Search by name'}" aria-label="${searchLabel}" autocomplete="off">${post ? `<button type="button" class="sh31-clear" data-act="sh31ClearSearch" aria-label="Clear search" ${st.q ? '' : 'hidden'}>${ic('close')}</button>` : ''}</${post ? 'div' : 'label'}></div>`
      : post ? `<div class="sh31-top sh31-post-top"><button type="button" class="sh31-ib" data-act="sh31Search" aria-label="${searchLabel}">${ic('search')}</button><h2>Send to</h2></div>`
      : `<div class="sh31-top"><button type="button" class="sh31-q" data-act="sh31Search">${ic('search')}<span>${searchLabel}</span></button></div>`;
    const targetRow = `<div class="sh31-row" role="group" aria-label="Share options">${targets.map(([key,label])=>`<button type="button" class="sh31-t" data-act="sh31To" data-k="${key}">${ICON[key]}<span>${label}</span></button>`).join('')}</div>`;
    const selected = expanded && post && st.sel.length ? `<div class="gpk-chips sh31-selected" aria-label="Selected people">${st.sel.map(name=>{
      const person = recipients.find(([label])=>label === name);
      return person ? `<button type="button" class="gpk-chip" data-act="sh31Pick" data-n="${esc(name)}" aria-label="Remove ${esc(name)}">${img(person[1],'')}<span>${esc(name.split(' ')[0])}</span><i aria-hidden="true">${ic('close')}</i></button>` : '';
    }).join('')}</div>` : '';
    const body = expanded
      ? `${selected}<div class="sh31-status" role="status">${results.status}</div><div class="sh31-results" role="group" aria-label="Search results">${results.html}</div>${post ? targetRow : ''}`
      : `<div class="sh31-row" role="group" aria-label="${st.merchantId ? 'People and groups' : 'People'}">${recipients.map(person => personButton(person, false)).join('')}</div>${targetRow}`;
    const preview = st.merchantId ? merchantPreview(st.previewKey) : null;
    const previewCard = preview ? `<a class="sh31-preview" href="${esc(preview.local.href)}" target="_blank" rel="noopener" aria-label="Open link preview for ${esc(preview.item.title)}"><img src="${esc(new URL(preview.item.image, preview.local).href)}" alt=""><span class="sh31-preview-copy"><b>${esc(preview.item.title)}</b><small>${esc(preview.item.description)}</small></span>${ic('chev')}</a>` : '';
    const manualLink = preview && st.showLink ? `<label class="sh31-link-field">Copy this message<input readonly value="${esc(preview.copyText)}"></label>` : '';
    const selectedName = recipients.find(([name, , group]) => (group?.id || name) === st.sel[0])?.[0];
    const send = st.sel.length ? `<div class="sh31-send">${btn(st.sel.length > 1 ? `Send to ${st.sel.length} ${st.merchantId ? "recipients" : "people"}` : `Send to ${esc(selectedName || "1 recipient")}`, 'sh31Send')}</div>` : '';
    return `<div class="scrim ${S.sheetAnim ? 'anim' : ''}" data-act="closeSheet2"></div><div class="sheet sh31${expanded ? post ? ' is-inline-search' : ' is-search' : ''}${post ? ' sh31-post' : ''}${S.sheetAnim ? ' anim' : ''}" role="dialog" aria-modal="true" aria-label="${expanded ? searchLabel : post ? 'Send to' : 'Share'}">${expanded && !post ? statusBar() : '<div class="grab" aria-hidden="true"></div>'}${top}${body}${expanded ? '' : previewCard + manualLink}${send}</div>`;
  };

  const _ov = overlayHTML;
  overlayHTML = () => _ov() + (S.sheet === 'share31' ? sheetHTML() : '');

  /* Service details, Activity details and the Merchant page use this sheet */
  const KIND = {service:'service', experience:'activity', activity:'activity'};
  const _share = A.share;
  A.share = el => {
    const kind = el?.dataset.kind;
    const key = window.YouAppLinks && ['profile','personal-post'].includes(kind) ? kind : KIND[kind];
    if (key && !isGuest()) return open31(key);
    return _share(el);
  };
  A.shareFeedPost = post => open31('post', undefined, post);
  const _mx = A.mxShare;
  if (_mx) A.mxShare = el => { if (isGuest()) return _mx(el); open31('place', S.mer); };
  const keep = () => { S.sheetAnim = false; render(); };
  Object.assign(A, {
    sh31ExampleBack: () => {
      const st = ST();
      const channel = st.exampleChannel;
      st.exampleChannel = null;
      keep();
      document.querySelector(`.sh31 [data-act="sh31To"][data-k="${channel}"]`)?.focus({preventScroll:true});
    },
    sh31Search: () => {
      const st = ST();
      const before = st.post ? document.querySelector('.sh31')?.getBoundingClientRect().height : 0;
      st.search = !st.search;
      if (!st.search) st.q = '';
      keep();
      const sheet = document.querySelector('.sh31');
      const after = sheet?.getBoundingClientRect().height;
      if (st.post && st.search && before && after > before && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        sheet.animate([{transform:`translateY(${after-before}px)`},{transform:'translateY(0)'}],{duration:250,easing:'ease-out'});
      }
      document.querySelector(st.search ? '.sh31-q input' : '.sh31 [data-act="sh31Search"]')?.focus({preventScroll:true});
    },
    sh31ClearSearch: () => {
      const input = document.querySelector('.sh31-q input');
      if (!input) return;
      input.value = '';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus({preventScroll:true});
    },
    sh31Pick: el => {
      const st = ST();
      const name = el.dataset.n;
      const row = el.closest('.sh31-row, .sh31-results, .sh31-selected');
      const inSelection = row.matches('.sh31-selected');
      const axis = st.search && !inSelection ? 'scrollTop' : 'scrollLeft';
      const scroll = row[axis];
      st.sel = st.sel.includes(name) ? st.sel.filter(selected => selected !== name) : [...st.sel, name];
      keep();
      if (inSelection) {
        const selected = document.querySelector('.sh31-selected');
        if (selected) selected.scrollLeft = scroll;
        const next = [...(selected?.querySelectorAll('button') || [])].at(-1) || document.querySelector('.sh31-q input');
        next?.focus({preventScroll:true});
        return;
      }
      const button = [...document.querySelectorAll('.sh31-row [data-act="sh31Pick"], .sh31-results [data-act="sh31Pick"]')].find(person => person.dataset.n === name);
      if (button) {
        button.closest('.sh31-row, .sh31-results')[axis] = scroll;
        button.focus({preventScroll:true});
      }
    },
    sh31To: async el => { const k = el.dataset.k;
      const st = ST();
      if (showFeedShareExamples && st.post && Object.hasOwn(channelIntro, k)) {
        st.exampleChannel = k;
        keep();
        document.getElementById('sh31-example-title')?.focus({preventScroll:true});
        return;
      }
      if (st.merchantId) {
        const {item, external, copyText} = merchantPreview(st.previewKey);
        const offerCopy = () => {
          if (S.sheet !== 'share31' || S.sh31 !== st) return;
          st.showLink = true;
          keep();
          document.querySelector('.sh31-link-field input')?.select();
        };
        if (k === 'copy') {
          try {
            await navigator.clipboard.writeText(copyText);
            if (S.sheet === 'share31' && S.sh31 === st) { S.sheet = null; render(); }
            toast('Link copied.');
          } catch {
            offerCopy();
          }
          return;
        }
        if (scen.network === 'offline') return toast('No internet connection. Try again when connected, or copy the link.', 'err');
        if (k === 'more') {
          if (!navigator.share) return offerCopy();
          try {
            await navigator.share({title:item.title, text:item.description, url:external.href});
          } catch (error) {
            if (error.name !== 'AbortError') offerCopy();
          }
          return;
        }
        window.open(merchantShareTarget(k, item.title, external.href), '_blank', 'noopener,noreferrer');
        return;
      }
      if (k === 'copy') {
        const state = ST();
        const link = state.path ? window.YouAppLinks.url(state.path) : state.post?.url || 'https://youapp.ai/share/demo';
        try { await navigator.clipboard.writeText(link); }
        catch { toast('Could not copy the link. Try again.'); return; }
        if (S.sheet === 'share31' && ST() === state) { S.sheet = null; render(); }
        toast('Link copied.');
        return;
      }
      if (st.path) {
        if (scen.network === 'offline') return toast('No internet connection. Try again when connected, or copy the link.', 'err');
        window.YouAppLinks.share(st.path, k);
        return;
      }
      if (st.post && ['whatsapp','facebook'].includes(k)) {
        if (scen.network === 'offline') return toast('No internet connection. Try again when connected, or copy the link.', 'err');
        window.open(merchantShareTarget(k, st.post.title, st.post.url), '_blank', 'noopener,noreferrer');
        return;
      }
      if (st.post && k === 'more') {
        if (navigator.share) {
          try {
            await navigator.share({title:st.post.title,url:st.post.url});
            return;
          } catch (error) {
            if (error.name === 'AbortError') return;
          }
        }
        if (S.sheet === 'share31' && ST() === st) return A.sh31To({dataset:{k:'copy'}});
        return;
      }
      const name = (TARGETS.find(t => t[0] === k) || [])[1];
      S.sheet = null; render(); toast(k === 'more' ? 'Opens the phone’s share options.' : `Opens ${name} to share this ${ST().what}.`); },
    sh31Send: () => {
      const st = ST();
      if (!st.sel.length) return;
      if (st.what === 'place') {
        const recipients = shareRecipients();
        const selected = st.sel.map(key => recipients.find(([name, , group]) => (group?.id || name) === key)).filter(Boolean);
        if (selected.length !== st.sel.length) {
          st.sel = selected.map(([name, , group]) => group?.id || name);
          keep();
          return toast('A recipient is unavailable. Review your selection and try again.', 'err');
        }
        MX.shareInChat(st.merchantId, selected);
        return;
      }
      if (st.post || st.path) {
        if (isGuest()) return openSheet('loginGuest');
        if (scen.network === 'offline') return toast('No internet connection. Try again when connected.','err');
        const conversations = C6().convs;
        const chosen = shareRecipients().filter(([name,,group]) => st.sel.includes(group?.id || name));
        if (chosen.length !== st.sel.length) return toast('Review the recipients before sending.', 'err');
        for (const [name,avatar,group] of chosen) {
          let chat = group || conversations.find(item=>!item.group && item.name === name);
          if (!chat) {
            chat = {id:`c-feed-${nid()}`,name,av:avatar,msgs:[]};
            conversations.unshift(chat);
          }
          chat.at = 'Today';
          const content = st.path ? {t:'text', text:'https://youapp.ai/' + st.path}
            : {t:'feed-post',feedPostId:st.post.id,text:st.post.title};
          addMsg(chat.msgs,{id:nid(),me:true,...content,at:nowHM()});
        }
      }
      S.sheet = null; render(); toast(st.sel.length > 1 ? `Sent to ${st.sel.length} people.` : `Sent to ${st.sel[0]}.`);
    },
  });
  document.addEventListener('input', event => {
    if (!event.target.matches('[data-in="sh31Q"]')) return;
    ST().q = event.target.value;
    const {status, html} = searchResults();
    const results = document.querySelector('.sh31-results');
    results.innerHTML = html;
    results.scrollTop = 0;
    document.querySelector('.sh31-status').textContent = status;
    const clear = document.querySelector('.sh31-clear');
    if (clear) clear.hidden = !ST().q;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || S.sheet !== 'share31') return;
    const sheet = document.querySelector('.sh31');
    const controls = sheet?.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href]');
    if (!controls?.length) return;
    const first = controls[0];
    const last = controls[controls.length - 1];
    const active = document.activeElement;
    if (sheet.contains(active) && active !== (event.shiftKey ? first : last)) return;
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  });
  try { render(); } catch(e) {}
})();
