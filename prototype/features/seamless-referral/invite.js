(() => {
  // The standard 3.4.0 and 3.5.0 shells opt in through their feature control.
  if (new URLSearchParams(location.search).get('version') !== '3.4.0' || !parent.document.getElementById('openSeamless')) return;
  const app = () => parent.document.getElementById('a30').contentWindow.__inviteDestination;
  const moon = window.__moonReferral;
  const vip = window.__vipReferral;
  const storageKey = 'ya-invitation-340';
  const sessionKey = 'ya-invitation-signed-in-340';
  const logo = '../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg';
  const scenarios = {
    inviteOwners: {AC3N9:'Personal QR', KOPI5:'Merchant QR', LUCAS:'Host · service', WALK:'Host · activity', SCAR88:'Elite · shops', JU4N7:'Connected user', MOONEXE:'MoonExe'},
    inviteJourney: {scan:'Scan · installed', android:'Android · install', ios:'iOS · install', applied:'Referral applied', 'no-vip':'No VIP promo', welcome:'Welcome preview', resume:'Resume signup'},
    inviteAccounts: {returning:'No referrer · verified', unverified:'No referrer · KYC pending', linked:'Different referrer', same:'Same referrer'},
    inviteRecovery: {lost:'Lost after install', invalid:'Invalid link', self:'Own code', repeat:'Scan twice', conflict:'Two different QRs', manual:'Manual code first', unavailable:'Unavailable destination', best:'Top service fallback', offline:'Offline · retry', denied:'Paste unavailable'},
  };
  // The sender and the new account are distinct people in this two-sided demo.
  const profiles = {
    AC3N9:{id:'elsaa', name:RF_ME.name, username:'elsaa', avatar:RF_ME.av, destinations:['home','px-kopi','px-dimsum','s-photo','e-art','e-pet','elsa']},
    KOPI5:{id:'kopi', name:'Kedai Kopi Lima', username:'kedaikopilima', city:'Merchant', image:'mx_cafe', destinations:['px-kopi']},
    LUCAS:{id:'lucas', name:'Lucas Martin', username:'lucasm', image:'avLucas', destinations:['s-pb1','s-pb2','lucas']},
    WALK:{id:'ismaul', name:'Ismaul Hadi', username:'ismaulhadi', image:'s3', destinations:['e-batu','ismaul']},
    SCAR88:{id:'scarlette', destinations:['px-kopi','px-dimsum','scarlette']},
    JU4N7:{id:'juan', destinations:['px-dimsum','juan']},
    MOONEXE:{id:'moonexe', destinations:['moonexe']},
  };
  for (const [code, item] of Object.entries(profiles)) {
    if (!item.name) continue;
    const user = {...item, avatar:item.image ? 'invite-' + item.id : item.avatar, city:item.city || 'Kuala Lumpur',
      active:true, verified:true, kyc:true, codes:[code]};
    REFERRAL_USERS.push(user);
    if (code !== RF_ME.code) RF_CODES[code] = user.name;
  }
  const canonical = raw => moon.match(raw) ? 'MOONEXE' : String(raw || '').trim().replace(/^@/, '').toUpperCase();
  function resolve(raw, requested) {
    const code = canonical(raw);
    if (!Object.hasOwn(profiles, code)) return null;
    const item = profiles[code];
    const user = referrerById(item.id);
    if (item.image) IMG[user.avatar] = app()?.avatar(item.image) || IMG.avatar;
    const to = item.destinations.includes(requested) ? requested : item.destinations[0];
    if (['scarlette','juan'].includes(to)) app().registerProfile({id:user.id,name:user.name,photo:IMG[user.avatar]});
    return {code, to, owner:{id:user.id, name:code === 'MOONEXE' ? 'MoonExe' : user.name,
      photo:IMG[user.avatar] || IMG.avatar}, place:app().describe(to)};
  }
  let sender = RF_ME.code;
  const chosen = {};
  let senderDestinations = ['home'];
  function personalDestinations() {
    if (shActive()) return scen.merch === 'none' ? ['elsa'] : ['px-kopi','px-dimsum','elsa'];
    if (parent.document.getElementById('a30').contentWindow.__state().host === 'yes') return ['s-photo','e-art','e-pet','elsa'];
    return ['home'];
  }
  const personalInvite = () => resolve(RF_ME.code, personalDestinations()[0]);
  const selection = () => resolve(sender, chosen[sender]);
  let active = null;
  let destinationOpen = false;
  let install = null;
  let lastQr;
  function link(code, to) {
    const url = new URL(parent.location.pathname, parent.location.origin);
    url.searchParams.set('ref', code);
    if (to && to !== 'home') url.searchParams.set('to', to);
    return url.href;
  }
  function poster(invite) {
    const url = link(invite.code, invite.to);
    if (lastQr?.url === url) return lastQr;
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const size = qr.getModuleCount();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (size + 8) * 24;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#20124f';
    for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
      if (qr.isDark(y,x)) ctx.fillRect((x+4)*24,(y+4)*24,24,24);
    }
    return lastQr = {url, canvas, src:canvas.toDataURL()};
  }
  const mark = () => `<img class="si-mark" src="${logo}" alt="YouApp">`;
  const qrImage = invite => `<img class="si-code" src="${poster(invite).src}" alt="Scan to join through ${esc(invite.owner.name)}">`;
  const copyButton = code => `<button class="si-copy" data-act="inviteCopy" data-code="${code}" aria-label="Copy referral code ${code}">${code} ${ic('copy')}</button>`;
  const actions = `<div class="si-actions"><button data-act="inviteShareQr">${ic('qr')} Share QR</button><button data-act="inviteShareLink">${ic('share')} Share link</button></div>`;
  const defaultInvite = V.invite;
  V.invite = () => {
    const html = defaultInvite();
    if (!app()) return html;
    const page = document.createElement('template');
    page.innerHTML = html;
    const card = page.content.querySelector('.rfq2, .rf-qr');
    if (!card) return html;
    const invite = personalInvite();
    // Keep the selected unified card and connect its controls to the generated invitation.
    if (card.closest('.wr-invite-card')) {
      const qrButton = document.createElement('button');
      qrButton.type = 'button';
      qrButton.className = 'qrw2 si-unified-qr';
      qrButton.dataset.act = 'walletReferenceReferralQr';
      qrButton.setAttribute('aria-label', 'View referral QR');
      qrButton.innerHTML = `${qrImage(invite)}<span>View QR</span>`;
      card.querySelector('.qrw2').replaceWith(qrButton);
      const copy = card.querySelector('.cpb');
      Object.assign(copy.dataset, {act:'inviteCopy', code:invite.code});
      card.querySelector('.rbt .g').dataset.act = 'inviteShareQr';
      card.querySelector('.rbt .w').dataset.act = 'inviteShareLink';
      return page.innerHTML;
    }
    card.className = 'si-mini';
    card.innerHTML = `<button class="si-enlarge" data-act="walletReferenceReferralQr">${qrImage(invite)}<span>View referral QR ${ic('chev')}</span></button>
      ${copyButton(invite.code)}${actions}`;
    return page.innerHTML;
  };
  function selectQr(code) {
    sender = code || RF_ME.code;
    senderDestinations = code ? (code === RF_ME.code ? ['home'] : profiles[code].destinations) : personalDestinations();
    if (!senderDestinations.includes(chosen[sender]) || !code || code === RF_ME.code) chosen[sender] = senderDestinations[0];
  }
  walletEntryRoutes.invitationQr = () => {
    selectQr();
    return 'invitationQr';
  };
  function showQr(code) {
    selectQr(code);
    if (S.screen === 'invitationQr') render();
    else go('invitationQr');
  }
  V.invitationQr = () => {
    const invite = selection();
    const {owner, code, place} = invite;
    const business = (place.kind === 'merchant' && owner.name === place.title) || place.kind === 'campaign';
    const editable = senderDestinations.length > 1;
    return `<div class="screen si-qr">${statusBar()}${topBar('Referral QR')}
      <div class="scroll"><div class="si-wrap"><div class="si-ticket">
        <img class="si-avatar" src="${owner.photo}" alt="">
        <h1>${esc(owner.name)}</h1><p>Scan to join ${business ? 'us' : 'me'} on YouApp</p>
        ${qrImage(invite)}${copyButton(code)}
        <div class="si-perk">${ic('crown')}<span>Get <b>1 free month of VIP</b> when you verify your identity.</span></div>
      </div>
      ${place.kind === 'home' && !editable ? '' : `<button class="si-choice" data-act="${editable?'inviteChoose':'noop'}" ${editable?'':'disabled'}>
        <img src="${place.photo}" alt=""><span><small>After signup</small><b>${place.kind==='home'?'YouApp Home':esc(place.title)}</b></span>${editable?ic('chev'):''}</button>`}
      </div></div>
      <div class="si-qr-footer">
        <button class="si-share-primary" data-act="inviteShareBoth">${ic('share')} Share QR &amp; link</button>
        <button class="si-share-secondary" data-act="inviteSave">${ic('download')} Save image</button>
      </div></div>`;
  };
  SHEETS.invitationDestinations = () => `<div class="grab"></div><div class="si-options"><h2>After signup</h2>
    <p>Choose where this invite opens. You’ll still get the referral.</p>
    ${senderDestinations.map(id => {
      const item = app().describe(id);
      const label = item.kind==='home' ? 'YouApp Home' : item.kind==='profile' ? 'My profile' : item.title;
      return `<button class="si-choice" data-act="invitePick" data-id="${id}" aria-pressed="${id===selection().to}">
        <img src="${item.photo}" alt=""><span><b>${esc(label)}</b></span>${id===selection().to ? ic('check'):''}</button>`;
    }).join('')}</div>`;
  const sharing = () => S.screen === 'invitationQr' ? selection() : personalInvite();
  async function copy(value, message) {
    try { await navigator.clipboard.writeText(value); toast(message); }
    catch { window.prompt('Copy this invitation', value); }
  }
  async function shareInvite(mode) {
    const {canvas, src, url} = poster(sharing());
    const title = 'Join me on YouApp';
    if (mode !== 'link' && navigator.canShare) {
      try {
        const blob = await new Promise(done => canvas.toBlob(done));
        if (blob) {
          const files = [new File([blob], 'youapp-invite.png', {type:'image/png'})];
          const payload = mode === 'both' ? {files, title, url} : {files, title};
          if (navigator.canShare(payload)) return await navigator.share(payload);
        }
      } catch (error) { if (error.name === 'AbortError') return; }
    }
    if (mode === 'qr') return download(src);
    try { if (navigator.share) return await navigator.share({url, title}); }
    catch (error) { if (error.name === 'AbortError') return; }
    return copy(url, 'Invite link copied');
  }
  function download(src) {
    const a = document.createElement('a');
    a.download = 'YouApp-' + sharing().code + '.png';
    a.href = src;
    a.click();
  }
  Object.assign(A, {
    inviteChoose: () => { S.sheet='invitationDestinations'; render(); },
    invitePick: el => { chosen[sender]=el.dataset.id; S.sheet=null; render(); },
    inviteCopy: el => copy(el.dataset.code, 'Referral code copied'),
    inviteSave: () => download(poster(sharing()).src),
    inviteShareQr: () => shareInvite('qr'),
    inviteShareLink: () => shareInvite('link'),
    inviteShareBoth: () => shareInvite('both'),
  });

  function forget() {
    active = null;
    moon.clearInvite();
    if (!vip.isPreview()) sessionStorage.removeItem(storageKey);
  }
  function receive(raw, to, preview = false) {
    const pending = moon.invite();
    const stored = sessionStorage.getItem(storageKey);
    const code = canonical(raw);
    const invite = resolve(pending || code, pending ? stored : to);
    if (invite) {
      sender = invite.code;
      chosen[sender] = invite.to;
    }
    if (!preview && sessionStorage.getItem(sessionKey)) {
      forget();
      if (invite) signedIn(invite);
      else parent.__bridge('w2', 'discover');
      return;
    }
    S.su.email = '';
    moon.captureInvite(code);
    if (invite && moon.invite()) {
      active = {...invite, preview};
      if (!preview) sessionStorage.setItem(storageKey, invite.to);
    } else active = {preview};
    render();
  }
  function hero(invite) {
    const brands = invite.code === 'MOONEXE' ? `
      <div class="si-brands">
        <img src="../features/moon-referral/youapp-white.png" alt="YouApp">
        ×
        <img src="../features/moon-referral/moonexe-white.png" alt="MoonExe">
      </div>` : '';
    return `<div class="si-cover ${invite.place.kind}"><img src="${invite.place.photo}" alt="">${brands}</div>`;
  }
  const signup = V.signup;
  V.signup = () => {
    if (!active?.owner) return signup();
    const {owner} = active;
    const bad = S.su.err === 'email';
    return `<div class="screen si-signup">${statusBar()}<div class="scroll">
      <div class="si-heading">${mark()}</div>
      ${hero(active)}
      <div class="si-form">
        <img class="si-avatar" src="${owner.photo}" alt="">
        <h1>Join YouApp</h1>
        <p class="si-by">Invited by <strong>${esc(owner.name)}</strong></p>
        ${vip.hasPromo() ? `<div class="si-benefit">${ic('crown')}<span>Get <b>1 month of VIP free</b> after you verify your identity.</span></div>` : ''}
        <label for="suEmail">Email address</label>
        <input id="suEmail" class="gs-in ${bad?'err':''}" type="email" inputmode="email" autocomplete="email" value="${esc(S.su.email)}" data-in="email" placeholder="name@example.com">
        ${bad?`<small class="gs-help err">Enter a valid email address.</small>`:''}
        ${btn('Continue with email','signup')}
        <div class="gs-or"><span>or</span></div>
        <button class="gs-soc" data-act="socLogin" data-k="Google">${ic('google')}Continue with Google</button>
        <button class="gs-soc" data-act="socLogin" data-k="Apple">${ic('apple')}Continue with Apple</button>
        <p class="gs-terms">By continuing, you confirm you’re 18 or older and agree to YouApp’s Terms of Service and Privacy Policy.</p>
      </div></div></div>`;
  };
  const review = V.obRef;
  V.obRef = () => {
    if (!active) return review();
    const o = obInit();
    if (o.refLink && !referrerEligible(referrerById(o.ref))) {
      forget();
      Object.assign(o, {refLink:false,ref:'',refSt:'idle',refCode:''});
      active = {error:'You can’t use your own referral. Enter a different code or skip this step.',preview:vip.isDemo()};
    }
    if (!o.refLink || !active.owner) {
      const html = review();
      return active.error ? html.replace('<div class="pad16 ob-ref-content">', `<div class="pad16 ob-ref-content"><p class="si-message" role="status">${esc(active.error)}</p>`) : html;
    }
    const {owner, code} = active;
    return `<div class="screen ob si-review">${statusBar()}${obTop(3,false)}
      <div class="scroll"><div class="pad16">
        <h1 class="ob-h">Your invitation</h1>
        <p class="ob-p">We’ve filled in your referral code for you.</p>
        ${moon.inviteHint(o)}
        <section class="si-confirm">${hero(active)}
          <div><img src="${owner.photo}" alt=""><span><b>${esc(owner.name)}</b><small>${code}</small></span>${ic('check')}</div>
        </section>
        ${vip.offer()}
        <p class="si-note">${ic('lock')}<span>Once you join, you can’t change your referrer.</span></p>
      </div></div>${obFoot('obRefGo',false,'Join YouApp')}</div>`;
  };

  V.invitationInstall = () => {
    const {invite, platform, stage} = install;
    const ios = platform === 'ios';
    const action = stage === 'offline' ? 'Try again' : stage === 'landing' ? (ios ? 'Copy code & install' : 'Get it on Google Play')
      : stage === 'store' ? 'Open YouApp' : stage === 'denied' ? 'Enter a code' : 'Paste referral code';
    const description = {
      landing:'Get one free month of VIP when you join and verify your identity.',
      store:ios ? 'Your code is copied. Open YouApp and paste it to continue.' : 'Your invitation will be restored when you open YouApp.',
      paste:'Paste the code you copied to continue with your invitation.',
      denied:'We couldn’t paste your invitation. You can enter a code or skip it during signup.',
      offline:'Check your connection and try opening the invitation again.',
    };
    return `<div class="screen si-install">${statusBar()}<div class="scroll"><div class="si-wrap">
      ${mark()}${hero(invite)}
      <h1>${stage==='landing'?esc(invite.owner.name)+' invited you to YouApp':stage==='store'?'YouApp is installed':stage==='offline'?'You’re offline':'Have a referral code?'}</h1>
      <p>${description[stage]}</p>
      ${stage==='landing'?copyButton(invite.code):''}
      ${btn(action,'inviteNext')}
      ${stage==='landing'?'<button class="si-alt" data-act="inviteInstalled">Already installed? Open YouApp</button>':''}
      ${stage==='paste'?'<button class="si-alt" data-act="inviteManual">Continue without pasting</button>':''}
    </div></div></div>`;
  };
  function start(invite) {
    window.__open('signup', {});
    S.su.email = '';
    receive(invite.code, invite.to, true);
  }
  function recovery(error) {
    active = {preview:true, error};
    S.ob = null;
    S.su = {email:'', code:'', err:'', from:''};
    window.__open('obRef', {});
  }
  A.inviteInstalled = () => start(install.invite);
  A.inviteManual = () => { active={preview:true}; window.__open('signup', {}); };
  A.inviteNext = () => {
    if (install.stage === 'offline') return start(install.invite);
    if (install.stage === 'denied') return A.inviteManual();
    if (install.stage === 'landing') install.stage='store';
    else if (install.stage === 'store' && install.platform === 'ios') install.stage='paste';
    else return start(install.invite);
    render();
  };
  function land(invite, joined, name, options = {}) {
    destinationOpen = true;
    let place = invite.place.kind === 'campaign' ? app().describe('home') : invite.place;
    if (!joined && invite.code === RF_ME.code && place.kind === 'home') place = app().describe('elsa');
    parent.__bridge('w2','inviteDestination',{owner:invite.owner,place,joined,preview:invite.preview,name,...options});
  }
  function signedIn(invite) {
    const by = rfRefBy();
    if (by) {
      const same = canonical(by.c) === invite.code || referrerByCode(by.c)?.id === invite.owner.id;
      const referrer = moon.match(by.c) ? 'MoonExe' : by.n;
      return land(invite, false, '', same ? {} : {notice:{referrer}});
    }
    if (invite.code === RF_ME.code && !invite.preview && moon.vipContext().id === fresh().su.email) {
      S.rfCode = '';
      S.rfErr = 'You can’t use your own code. Enter another referral code.';
      window.__open('refCode', {});
      return;
    }
    S.scannedInvitation = invite;
    S.rfCode = invite.code;
    S.rfErr = '';
    window.__open('refCode', {});
  }
  function settingsOwner(code) {
    const invite = S.scannedInvitation;
    return invite && invite.code === canonical(code) ? referrerById(invite.owner.id) : null;
  }
  const linkFromSettings = A.rfLink;
  A.rfLink = () => {
    const invite = S.scannedInvitation;
    if (!invite || S.screen !== 'refCode') return linkFromSettings();
    if (rfRefBy()) return signedIn(invite);
    const owner = settingsOwner(S.rfCode);
    if (!owner || invite.code === 'MOONEXE') {
      if (owner || RF_CODES[canonical(S.rfCode)] || moon.match(S.rfCode)) delete S.scannedInvitation;
      return linkFromSettings();
    }
    // A shared demo QR represents someone else's account on the receiving phone.
    if (!vip.linked(owner,invite.code)) {
      S.rfErr = 'This code can’t be linked. Try another invitation.';
      return render();
    }
    Object.assign(scen,{ref:'linked',refName:owner.name,refCode:invite.code});
    Object.assign(S,{rfLinked:owner.name,rfLinkedCode:invite.code,rfCode:'',rfErr:''});
    delete S.scannedInvitation;
    saveScen();
    land(invite,false,'',{confirmed:true});
  };
  const backAction = A.back;
  A.back = el => {
    if (S.screen !== 'refCode' || !S.scannedInvitation) return backAction(el);
    const invite = S.scannedInvitation;
    delete S.scannedInvitation;
    S.rfCode = S.rfErr = '';
    land(invite,false);
  };
  function returning() {
    if (!vip.isPreview()) sessionStorage.setItem(sessionKey,'yes');
    if (!active) return false;
    const source = active;
    forget();
    if (!source.owner) return false;
    signedIn(source);
    return true;
  }
  function complete(o, owner) {
    if (!vip.isPreview()) sessionStorage.setItem(sessionKey,'yes');
    if (!active) return false;
    const source = active;
    const code = owner?.codes[0];
    const selected = owner && owner.id === source.owner?.id ? source : resolve(code);
    forget();
    if (!selected) return false;
    if (!source.preview) {
      moon.identify();
      if (vip.attribution() || moon.linked()) {
        signedIn(selected);
        return true;
      }
    }
    if (selected.code === 'MOONEXE') return false;
    Object.assign(scen, {kyc:'none', ref:owner.id, refName:owner.name, refUsername:'@'+owner.username, refCode:code});
    S.rfLinked=owner.name;
    S.rfLinkedCode=code;
    o.refSt='ok';
    vip.signup(owner,code);
    saveScen();
    land({...selected, preview:source.preview}, true, o.name, {showVip:vip.hasPromo()});
    return true;
  }

  function scenario(key) {
    if (key==='resume' && active?.owner) {
      render();
      toast('Your invitation is still here.');
      return;
    }
    active = null;
    vip.clear();
    moon.clearPreview();
    destinationOpen = false;
    if (Object.hasOwn(profiles, key)) {
      window.__open('invite', {});
      showQr(key);
      return;
    }
    const invite = {...selection(), preview:true};
    vip.scenario(['returning','linked','same'].includes(key) ? 'invitation-verified' : 'invitation', {noPromo:key==='no-vip'});
    if (['ios','android','offline','denied'].includes(key)) {
      install = {invite, platform:['ios','denied'].includes(key)?'ios':'android',
        stage:['offline','denied'].includes(key)?key:'landing'};
      window.__open('invitationInstall', {});
      return;
    }
    if (key==='lost') return recovery('Your invitation didn’t carry over. Enter a referral code or skip this step.');
    if (key==='invalid') return recovery('This referral link is invalid. Try another code or skip this step.');
    if (key==='self') return recovery('You can’t use your own code. Enter a different code or skip this step.');
    if (key==='linked') vip.linked(referrerById('maul'), 'MAULYOUAPP', true, {silent:true});
    if (key==='same') vip.linked(referrerById(invite.owner.id), invite.code, true, {silent:true});
    if (Object.hasOwn(scenarios.inviteAccounts,key)) return signedIn(invite);
    if (key==='manual') {
      S.ob = null;
      Object.assign(obInit(), {ref:'scarlette',refQuery:'SCAR88',refSt:'selected'});
      moon.captureInvite(invite.code === 'SCAR88' ? 'LUCAS' : invite.code);
      active = {preview:true};
      window.__open('obRef', {});
      return;
    }
    if (key==='unavailable') {
      const fallback = profiles[sender].destinations.includes(invite.owner.id) ? invite.owner.id : 'home';
      invite.place = fallback === 'home' ? app().describe('home') : resolve(sender, fallback).place;
    }
    if (key==='best') {
      sender = 'LUCAS';
      Object.assign(invite, resolve(sender,'s-pb1'));
    }
    if (['unavailable','best','welcome'].includes(key) && invite.code !== 'MOONEXE') return land(invite,true);
    start(invite);
    if (key==='scan') return;
    if (key==='repeat') moon.captureInvite(invite.code);
    if (key==='conflict') moon.captureInvite(invite.code==='LUCAS'?'KOPI5':'LUCAS');
    if (['welcome','unavailable'].includes(key)) {
      obInit();
      A.obRefGo();
      return;
    }
    window.__open(key==='resume'?'obName':'obRef', {});
  }
  window.__invites = {
    scenarios, showQr, scenario, receive, complete, returning, settingsOwner, owner:() => sender,
    previewLink(code, to, variant) {
      const invite = resolve(code, to);
      if (!invite) return scenario('invalid');
      sender = invite.code;
      chosen[sender] = invite.to;
      if (sender === 'MOONEXE' && variant === 'same') {
        vip.clear();
        return moon.scenario('chat');
      }
      scenario(['same','linked','unverified'].includes(variant) ? variant : 'returning');
    },
    personalLink:() => { const invite = personalInvite(); return link(invite.code, invite.to); },
    personalQr:() => poster(personalInvite()).src,
    visible(renderer, screen) {
      if (renderer==='a30') return destinationOpen && ['discover','svc','exp','profile','mer'].includes(screen);
      return ['invitationQr','invite','invitationInstall'].includes(screen) || (screen==='refCode' && !!S.scannedInvitation) ||
        (['signup','otp','obName','obDob','obGender','obRef'].includes(screen) && !!active) ||
        (['home','refCode'].includes(screen) && sender==='MOONEXE' && vip.isPreview());
    },
    leave() {
      destinationOpen=false;
      if (S.scannedInvitation) {
        delete S.scannedInvitation;
        S.rfCode = S.rfErr = '';
      }
      if (active?.preview) forget();
      else active = null;
      install = null;
    },
    reset() {
      forget();
      sessionStorage.removeItem(sessionKey);
      sessionStorage.removeItem(storageKey);
    },
  };
})();
