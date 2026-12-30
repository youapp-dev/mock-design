// The weekly shell owns the inventory. Other release shells keep their existing share behavior.
(() => {
  const catalog = parent.YouAppDeeplinks;
  if (!catalog) return;
  const release = new URL('3.4.0/', parent.document.baseURI);
  const published = new URL('https://youapp-dev.github.io/mock-design/');
  const find = id => catalog.find(item => item.id === id);
  const isChat = () => S.screen === 'chat' || S.screen === 'bchat';
  const personal = () => gStore().convs.find(c => !c.group && c.id === 'c-cat') || gStore().convs.find(c => !c.group);
  const host = 'https://youapp.ai/';
  let request, origin, fixture, returning = false;

  function url(path) {
    const link = new URL(release);
    link.search = new URLSearchParams({feature:'deeplink', path, open:'1'});
    return link.href;
  }
  function resolve(path) {
    const sample = catalog.find(item => item.path === path);
    if (sample) return sample;
    const match = /^(user|host|merchant|service|activity|angpao|g|post)\/([\w-]+)$/.exec(path);
    if (match) {
      const [, kind, target] = match;
      const post = /^p\d+$/.test(target) ? 'post-personal' : target.startsWith('px-') ? 'post-merchant' : target.startsWith('e-') ? 'post-activity' : 'post-service';
      const id = ({angpao:'packet-lucky', g:'group', post})[kind] || kind;
      return {...find(id), path, target};
    }
    if (path.startsWith('invite?')) {
      const code = new URL(host + path).searchParams.get('ref')?.toUpperCase();
      const item = catalog.find(entry => entry.id.startsWith('ref-') && new URL(host + entry.path).searchParams.get('ref') === code);
      if (item && code) return {...item, path};
    }
    return null;
  }
  function parse(href) {
    let link;
    try { link = new URL(href); } catch { return; }
    if (link.origin === 'https://youapp.ai') {
      const path = link.pathname.slice(1) + link.search;
      return resolve(path) || (/^(g|service|activity|merchant|host|user|angpao|post|m|receipt|invite)[/?]/.test(path) ? {path} : null);
    }
    if (link.origin === 'https://youapp.me' && link.pathname === '/elsajap') return find('travel');
    const root = [new URL(parent.document.baseURI), published].find(base => link.origin === base.origin && link.pathname.startsWith(base.pathname));
    if (!root) return;
    const path = link.pathname.slice(root.pathname.length);
    const merchant = /^share\/merchant\/([\w-]+)\.html$/.exec(path);
    if (merchant) return resolve('merchant/' + (window.YouAppMerchantPreviews.items[merchant[1]]?.id || merchant[1]));
    if (!/^3\.4\.0\/(index\.html)?$/.test(path)) return;
    const query = link.searchParams;
    if (query.has('ref')) return resolve('invite' + link.search);
    if (query.has('post')) return resolve('post/' + query.get('post'));
    if (query.get('feature') === 'deeplink') return query.has('path') ? resolve(query.get('path')) : find(query.get('scenario'));
  }
  function text(message) {
    const raw = String(message || '');
    let html = '', start = 0;
    for (const match of raw.matchAll(/https?:\/\/[^\s<>"']+/gi)) {
      const value = match[0].replace(/[.,!?;)]+$/, '');
      const item = parse(value);
      const link = esc(value);
      html += esc(raw.slice(start, match.index));
      html += item ? `<button class="dl-text" data-act="dlChat" data-path="${esc(item.path)}">${link}</button>`
        : `<a class="dl-text" data-act="noop" target="_blank" rel="noopener noreferrer" href="${link}">${link}</a>`;
      start = match.index + value.length;
    }
    return html + esc(raw.slice(start));
  }
  function previewCard(item, action) {
    const id = item.id.replace(/^post-/, '');
    const art = !item.target && {service:'pb1', activity:'act3', merchant:'mx_cafe', host:'pb2', user:'act5', travel:'act6', trip:'act6'}[id];
    const title = item.target ? svcById(item.target)?.title || expById(item.target)?.title || HOSTS[item.target]?.name
      : {service:'Pickleball Fundamentals Clinic', activity:'Street Art Photo Walk in Kuala Lumpur', merchant:'Kedai Kopi Lima'}[id];
    return `<button type="button" class="dl-card" data-act="${action}">
      ${art ? `<img alt="" src="../features/feed/photos/${art}.webp">` : `<span class="dl-brand">${ic('link')} YouApp</span>`}
      <span class="dl-meta"><small>${esc(item.name)}</small><strong>${esc(title || 'Open in YouApp')}</strong>
      <span>${esc(host + item.path)}</span></span></button>`;
  }
  function source() {
    const {item, source, platform, state} = request;
    const web = source === 'other';
    const name = web ? 'Web preview' : source === 'telegram' ? 'Telegram' : 'WhatsApp';
    const icon = web ? ic('link') : YouAppShareExamples.icons[source];
    return `<div class="screen dl-source dl-${source}">${statusBar()}
      <header><span>${icon}</span><div><b>${name}</b><small>${platform === 'ios' ? 'iOS' : 'Android'} · ${web ? 'In-app browser' : 'Example conversation'}</small></div></header>
      <div class="scroll"><div class="dl-thread">
        ${web ? '' : `<p class="dl-day">Today</p><div class="dl-note">Take a look at this on YouApp.</div>`}
        ${previewCard(item, 'dlOpen')}
        ${web ? btn('Open in YouApp','dlOpen') : ''}
      </div></div>
      <footer>${request.account === 'install' ? 'YouApp is not installed' : 'YouApp · ' + ({closed:'Not running',background:'In background',foreground:'Already open'})[state]}</footer></div>`;
  }
  const gates = {
    install:['Get YouApp', 'Install YouApp to continue with this link.'],
    installed:['YouApp is installed', 'Open the app to restore your shared link.'],
    reopen:['YouApp is installed', 'Reopen the original link to continue on iOS.'],
    login:['Sign in to YouApp', 'Use the demo account to continue to the shared content.'],
    invalid:['Invalid link', 'Check the link or ask the sender for a new one.'],
    expired:['Link expired', 'Ask the sender for a new link.'],
    reset:['Invitation reset', 'Ask the group admin for the latest invitation.'],
    unavailable:['No longer available', 'This content was removed or is no longer shared.'],
    restricted:['Access restricted', 'This account doesn’t have permission to view this content.'],
    offline:['You’re offline', 'Check your connection and try again.'],
  };
  V.deeplinkSource = source;
  V.deeplinkGate = () => {
    const {gate, platform, item} = request;
    const [title, copy] = gates[gate];
    const action = {login:'Sign in with demo account', install:platform === 'ios' ? 'Install via App Store' : 'Install via Google Play',
      installed:'Open YouApp', reopen:'Reopen link', offline:'Try again'}[gate];
    return `<div class="screen dl-gate">${statusBar()}<div class="topbar"><button class="iconbtn" aria-label="Back" data-act="dlBack">${ic('back')}</button></div>
      <div class="scroll"><div><span class="dl-symbol">${ic(gate === 'offline' ? 'alert' : 'link')}</span>
      <h1>${title}</h1><p>${copy}</p><p class="dl-label">${esc(item.name)} · ${platform === 'ios' ? 'iOS' : 'Android'} simulation</p>
      ${action ? btn(action, 'dlContinue') : ''}${btn(origin ? 'Back to chat' : 'Back to link','dlBack',{kind:'btn-secondary'})}</div></div></div>`;
  };
  function gate(name) {
    request.gate = name;
    go('deeplinkGate', {replace:true});
  }
  function rememberChat() {
    origin = {screen:S.screen, conv:S.conv, txn:S.txn, gid:S.gid, hist:S.hist, ctext:S.ctext, creply:S.creply,
      top:document.getElementById('chatScroll').scrollTop};
  }
  function restore() {
    returning = false;
    if (!origin) {
      S.hist = ['discover'];
      go('deeplinkSource', {replace:true});
      return;
    }
    const {top, ...chat} = origin;
    origin = null;
    Object.assign(S, chat, {sheet:null, dialog:null, cs:null});
    render();
    document.getElementById('chatScroll').scrollTop = top;
  }
  function openMessage() {
    const group = groups().find(g => g.id === 'g-products' && !g.gone);
    if (!group) return false;
    S.conv = group.id;
    go('chat');
    const message = document.querySelector('#chatScroll [data-id="yp-invite"]');
    if (!message) return false;
    message.scrollIntoView({block:'center'});
    message.classList.add('dl-highlight');
    return true;
  }
  function arrive() {
    const {item, condition} = request;
    const packet = item.id.startsWith('packet-');
    if (Object.hasOwn(gates, condition) && !(packet && condition === 'expired')) return gate(condition);
    const info = new URL(host + item.path);
    window.__open('discover');
    if (item.id.startsWith('ref-') || item.id === 'profile-qr') {
      window.YouAppLinks.invite(info.searchParams.get('ref') || 'AC3N9', info.searchParams.get('to'), condition);
    } else {
      const wallet = packet || item.id.startsWith('moment-') || ['receipt','festive','payment','campaign'].includes(item.id);
      const open = item.id === 'message' ? openMessage : wallet ? window.YouAppDeeplinkWallet : window.YouAppDeeplinkSocial;
      if (!open(item, condition)) return gate('unavailable');
    }
    returning = true;
    if (request.source && !origin && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start = {closed:'scale(.94)', background:'translateY(14px)', foreground:'translateX(12px)'};
      const frame = parent.document.querySelector('.screenbox > iframe.on');
      frame.animate([{opacity:.65,transform:start[request.state]}, {opacity:1,transform:'none'}],
        {duration:request.state === 'closed' ? 240 : 150, easing:'ease-out'});
    }
  }
  A.dlContinue = () => {
    if (request.gate === 'install') return gate(request.platform === 'ios' ? 'reopen' : 'installed');
    if (['reopen','installed'].includes(request.gate)) return gate('login');
    if (request.gate === 'offline') request.condition = 'valid';
    arrive();
  };
  A.dlBack = restore;
  A.dlOpen = () => {
    if (isChat() && fixture) request = fixture.request;
    if (isChat()) rememberChat();
    if (request.account === 'install') return gate('install');
    if (request.account === 'signed-out') return gate('login');
    arrive();
  };
  A.dlChat = button => {
    const item = resolve(button.dataset.path);
    request = {item:item || {name:'YouApp'}, account:'signed-in', condition:item ? 'valid' : 'invalid', platform:request?.platform || 'android'};
    rememberChat();
    arrive();
  };
  function preview(item, options, open) {
    request = {...options, item};
    const chat = ['group','personal','booking'].includes(options.source);
    if (chat) {
      const booking = options.source === 'booking';
      if (booking && !D.bookings.length) seedBooking();
      const thread = booking ? D.bookings[0] : options.source === 'group' ? groups().find(g => g.id === 'g-products') : personal();
      if (!thread) return gate('unavailable');
      fixture = {thread, item, request};
      if (booking) S.txn = thread.id; else S.conv = thread.id;
      Object.assign(S, {cs:null, creply:null, ctext:'', rec:null});
      go(booking ? 'bchat' : 'chat');
      scrollChat();
    } else if (!open) go('deeplinkSource');
    if (open) A.dlOpen();
  }
  window.YouAppLinks = {
    preview, resolve, text, url,
    share(path, channel) {
      const item = resolve(path);
      if (!item) return toast('This link is unavailable.', 'err');
      const source = ['whatsapp','telegram'].includes(channel) ? channel : 'other';
      preview(item, {platform:'android', source, account:'signed-in', state:'foreground', condition:'valid'}, false);
    },
    card: c => fixture && fixture.thread.msgs === c.msgs ? `<div class="dl-incoming">${previewCard(fixture.item,'dlOpen')}</div>` : '',
    leave() {
      window.leaveDeeplinkRoom();
      returning = false;
      request = origin = fixture = null;
    },
    returned() {
      if (returning && S.screen === 'discover' && !S.sheet && !S.dialog) restore();
    },
  };
})();
