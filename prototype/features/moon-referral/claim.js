(() => {
  if (new URLSearchParams(location.search).get('version') !== '3.4.0') return;

  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('cards.css?v=moon-chat-only', document.currentScript.src);
  const campaignAssets = new URL('.', document.currentScript.src);
  document.head.append(styles);

  const avatar = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#a589d8"/><stop offset="1" stop-color="#38168e"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/><path fill="white" d="M42 16a17 17 0 1 0 4 28 16 16 0 0 1-4-28Z"/></svg>')}`;
  IMG.moonMerchant = avatar;
  const merchant = {id:'moonexe', name:'MoonExe', username:'moonexe', city:'Merchant', avatar:'moonMerchant',
    verified:false, active:true, kyc:true, codes:['MOON', 'MOONEXE']};
  const {totals, recordReply, historicalAmount} = window.MoonCampaignRules;
  const ledgerKey = 'youapp-merchant-referral-3.4.0';
  const accountKey = 'youapp-moon-account-3.4.0';
  const inviteKey = 'youapp-referral-invite-3.4.0';
  const account = () => sessionStorage.getItem(accountKey) || '';
  const app = () => window.parent.document.getElementById('a30')?.contentWindow;
  const seeded = () => ({
    merchants:{moonexe:{name:'Moon', kyb:'confirmed', funding:[{id:'MOON-DEMO-FUNDING', cents:8880, at:Date.now()}]}},
    users:{}, changes:[],
  });
  const demoUser = 'moon-preview';
  let preview = null;
  let crossingToApp = false;
  let inviteMessage = '';
  const persistent = () => JSON.parse(localStorage.getItem(ledgerKey) || 'null') || seeded();
  const read = () => preview ? preview.ledger : persistent();
  const actor = () => preview ? demoUser : account();
  const current = () => actor() ? read().users[actor()] : null;
  const walletState = () => preview?.wallet || app()?.__state?.().wallet || (kycOk() ? 'active' : 'off');
  const match = query => merchant.codes.includes(String(query).trim().replace(/^@/, '').toUpperCase()) ? merchant : null;
  // Scenario selections live with the temporary wallet, separate from a real URL opened in this tab.
  const draft = () => preview || (window.__vipReferral?.isDemo() ? (S.invitationDraft ??= {}) : null);
  const invite = () => draft() ? draft().invite : sessionStorage.getItem(inviteKey);
  const notice = () => draft() ? draft().notice : inviteMessage;
  function clearInvite() {
    if (draft()) { draft().invite = null; draft().notice = ''; }
    else { sessionStorage.removeItem(inviteKey); inviteMessage = ''; }
  }
  const moonCode = o => match(o.refLink ? o.refCode : o.refQuery);

  function update(operation, fixture = preview) {
    const run = () => {
      if (fixture && fixture !== preview) return false;
      const ledger = fixture ? fixture.ledger : persistent();
      if (!operation(ledger)) return false;
      if (fixture) fixture.ledger = ledger;
      else localStorage.setItem(ledgerKey, JSON.stringify(ledger));
      return true;
    };
    return fixture || !navigator.locks ? Promise.resolve(run()) : navigator.locks.request(ledgerKey, run);
  }

  // Read previously settled receipts without issuing any new packets.
  const demoHash = () => '0x' + Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
  const newPacket = merchantId => ({merchantId, token:'moon-' + crypto.randomUUID(), issuedAt:Date.now()});
  function importLegacy(id) {
    if (!id || preview || persistent().users[id]) return;
    const legacy = JSON.parse(localStorage.getItem(`youapp-moon-claim-3.4.0:${id}`) || 'null');
    if (!legacy) return;
    update(ledger => {
      if (ledger.users[id]) return false;
      const entry = legacy.transfer ? {...newPacket(merchant.id), issuedAt:legacy.transfer.at,
        openedAt:legacy.transfer.at, wallet:legacy.transfer.wallet, txHash:demoHash()} : null;
      ledger.users[id] = {campaign:merchant.id, group:merchant.id, code:legacy.code || 'MOON', packet:entry};
      return true;
    }, null).then(changed => { if (changed && account() === id && S.screen === 'home') render(); });
  }

  const confirmation = 'Your referral is confirmed.';
  const greeting = 'Welcome to MoonExe! 👋';
  const invitation = 'Thanks for joining us on YouApp. Where in Malaysia would you love to go?';
  function createReferral(ledger, id, code, signup) {
    if (ledger.users[id]) return false;
    const now = Date.now();
    const createdAt = ledger.created?.[id] ?? (signup ? now : null);
    ledger.users[id] = {campaign:merchant.id, group:merchant.id, code:code.trim().replace(/^@/, '').toUpperCase(),
      createdAt, linkedAt:now, welcomePending:signup, replies:[]};
    return true;
  }

  function conversation() {
    const user = current();
    if (!user) return null;
    const linked = user.linkedAt ?? user.packet?.issuedAt ?? user.createdAt;
    const list = [{t:'text', title:greeting, detail:invitation, text:greeting + ' ' + invitation, at:linked}];
    for (const reply of user.replies || []) {
      list.push({t:'text', text:reply.text, at:reply.at, me:true});
    }
    if (preview?.delivery) {
      const gift = preview.delivery;
      list.push({t:'angpao', tok:gift.token, text:'Red Packet from MoonExe', at:gift.issuedAt});
      list.sort((a, b) => a.at - b.at);
    }
    return {key:'chat/' + actor() + '/' + (preview?.delivery?.token || linked), list};
  }

  function chatNotice() {
    const user = current();
    if (!user) return '';
    const text = user.replies?.length ? confirmation : confirmation + ' Say hi!';
    return `<button type="button" class="moon-chat-notice" data-act="moonChat" aria-live="polite">
      <img src="${avatar}" alt="" width="40" height="40">
      <span><strong>MoonExe</strong><span>${text}</span></span><b>Open chat</b></button>`;
  }

  function showChatAlert() {
    const notice = document.querySelector('#phone .moon-chat-notice');
    if (!notice) return;
    notice.classList.add('is-push');
    setTimeout(() => {
      notice.classList.remove('is-push');
    }, 4500);
  }

  function packet() {
    // Only the selected recipient preview can expose an unopened packet.
    const entry = preview?.delivery || current()?.packet;
    if (!entry || (!entry.txHash && entry !== preview?.delivery)) return null;
    const cents = historicalAmount(entry);
    const claimed = Boolean(entry.txHash);
    return {
      token:entry.token, creator:entry.merchantId, type:'equal', theme:'youapp', count:1, per:cents,
      total:cents, fee:0, msg:entry.msg || '', createdAt:entry.issuedAt, expiresAt:null,
      historical:true, status:claimed ? 'FULLY_CLAIMED' : 'ACTIVE',
      slots:[{amt:cents, by:claimed ? 'me' : null, at:claimed ? new Date(entry.openedAt).toLocaleTimeString('en-MY') : null, ord:entry.openedAt}],
      sentTo:[], welcomeReward:true, txHash:entry.txHash, openedAt:entry.openedAt, wallet:entry.wallet,
    };
  }

  function keepReferralPreview(action) {
    crossingToApp = true;
    try {
      action();
    } finally {
      crossingToApp = false;
    }
  }

  function crossToApp(route) {
    keepReferralPreview(() => window.parent.__bridge('w2', route));
  }

  function showWelcome() {
    const id = actor();
    if (S.screen !== 'home' || S.sheet || !current()?.welcomePending) return;
    update(ledger => {
      const user = ledger.users[id];
      if (actor() !== id || S.screen !== 'home' || S.sheet || !user?.welcomePending) return false;
      delete user.welcomePending;
      return true;
    }).then(shown => {
      if (!shown || actor() !== id || S.screen !== 'home') return;
      const dialog = document.createElement('dialog');
      dialog.className = 'moon-welcome';
      dialog.setAttribute('aria-labelledby','moon-welcome-title');
      dialog.setAttribute('aria-describedby','moon-welcome-copy');
      dialog.innerHTML = `<div class="moon-welcome-hero">
          <img class="moon-welcome-art" src="${campaignAssets}moonexe-malaysia.webp" alt="">
          <div class="moon-welcome-brands" aria-hidden="true">
            <img src="${campaignAssets}youapp-white.png" alt="" width="570" height="144">
            <span>×</span>
            <img src="${campaignAssets}moonexe-white.png" alt="" width="468" height="225">
          </div>
        </div>
        <div class="moon-welcome-content">
          <h1 id="moon-welcome-title">Explore Malaysia<br>with MoonExe.</h1>
          <p id="moon-welcome-copy">You’re in! MoonExe invited you to YouApp. Where to first?</p>
          <form method="dialog"><button type="submit" autofocus>Start Explore</button></form>
        </div>`;
      document.body.append(dialog);
      dialog.addEventListener('close', () => {
        dialog.remove();
        if (actor() === id && S.screen === 'home') showChatAlert();
      }, {once:true});
      dialog.showModal();
    });
  }

  Object.assign(A, {
    moonChat() { if (current()) crossToApp('moonChat'); },
    moonActivate() {
      // A signup preview can start over an already verified demo account.
      if (preview?.wallet === 'off') {
        if (scen.kyc === 'passed') scen.kyc = 'none';
        preview.verified ??= false;
        preview.wallet = null;
      }
      keepReferralPreview(() => A.kycStart());
    },
  });

  const socialLogin = A.socLogin;
  A.socLogin = el => { S.moonSocialAccount = `demo-social:${el.dataset.k}`; socialLogin(el); };
  const signup = A.signup;
  A.signup = el => { S.moonSocialAccount = ''; signup(el); };
  const otpKey = A.otk;
  A.otk = el => {
    if (S.screen === 'otp' && S.otp === '11111' && el.dataset.k === '1') {
      clearInvite();
      api.identify();
    }
    otpKey(el);
  };
  const linkReferrer = A.rfLink;
  A.rfLink = () => {
    if (match(S.rfCode || '')) {
      if (window.__vipReferral?.isDemo() && !preview) {
        preview = {ledger:seeded(), wallet:kycOk() ? 'active' : 'off'};
      }
      if (!actor()) sessionStorage.setItem(accountKey, 'demo-settings');
      const id = actor();
      const code = S.rfCode;
      update(ledger => createReferral(ledger, id, code, false)).then(created => {
        if (id !== actor()) return;
        if (preview) preview.settingsEntry = false;
        if (created) window.__vipReferral?.linked(merchant, code);
        S.rfErr = '';
        render();
        app()?.__syncMoonChat?.();
        if (created) showChatAlert();
      });
      return;
    }
    else if (preview?.settingsEntry && S.screen === 'refCode') S.rfErr = 'Enter MOON or MOONEXE to preview this campaign.';
    else { linkReferrer(); return; }
    render();
  };

  const api = window.__moonReferral = {
    invite, clearInvite,
    vipContext: () => ({id:actor(), preview}),
    match,
    referrer: id => id === merchant.id ? merchant : null,
    captureInvite(value) {
      const code = String(value).trim().toUpperCase();
      const referrer = match(code) || referrerByCode(code);
      const saved = invite();
      const firstReferrer = saved ? (match(saved) || referrerByCode(saved))?.id : S.ob?.ref;
      if (firstReferrer) {
        if (firstReferrer !== referrer?.id) {
          const message = 'Your first referral selection is kept.';
          if (draft()) draft().notice = message;
          else inviteMessage = message;
        }
        return;
      }
      if (referrerEligible(referrer)) {
        if (draft()) draft().invite = code;
        else sessionStorage.setItem(inviteKey, code);
      } else if (draft()) draft().notice = 'This referral link could not be applied. Enter a code or skip this step.';
      else inviteMessage = 'This referral link could not be applied. Enter a code or skip this step.';
    },
    applyInvite(o) {
      const code = invite();
      if (!code || o.ref || o.refSt !== 'idle') return;
      const owner = match(code) || referrerByCode(code);
      if (!referrerEligible(owner)) return;
      Object.assign(o, {ref:owner.id, refCode:code, refSt:'locked', refLink:true});
    },
    inviteHint(o) {
      const copy = notice() || (o.refLink && moonCode(o) ? 'Your referral link is from MoonExe.' : '');
      return copy ? `<p class="ob-p" role="status" style="margin:0">${esc(copy)}</p>` : '';
    },
    homeCard:chatNotice,
    conversation,
    reply(text) {
      const id = actor();
      return update(ledger => {
        const user = ledger.users[id];
        if (!user || actor() !== id) return false;
        return recordReply(user, text);
      });
    },
    youPageState: () => current() ? walletState() : null,
    identify() {
      const email = S.moonSocialAccount || (S.su?.email || '').trim().toLowerCase();
      if (!preview && email) { sessionStorage.setItem(accountKey, email); importLegacy(email); }
    },
    complete(o, referrer) {
      if (window.__vipReferral?.isDemo()) {
        if (referrer !== merchant) return false;
        preview = {ledger:seeded(), wallet:'off'};
      }
      const code = o.refLink ? o.refCode : o.refQuery;
      clearInvite();
      this.identify();
      if (preview && referrer !== merchant) {
        this.clearPreview();
        window.__open('home', {});
        return true;
      }
      if (referrer !== merchant || !match(code) || !actor()) {
        const id = actor();
        if (id && !preview && !referrer) update(ledger => {
          ledger.created ??= {};
          ledger.created[id] ??= Date.now();
          return true;
        });
        return false;
      }
      const id = actor();
      o.refSt = 'ok';
      if (!preview && !current()) {
        scen.kyc = 'none';
        saveScen();
        app()?.__set('kyc', 'none');
        app()?.__set('wallet', 'off');
      }
      update(ledger => createReferral(ledger, id, code, true)).then(created => {
        if (actor() !== id) return;
        if (created) window.__vipReferral?.signup(merchant, code);
        app()?.__syncMoonChat?.();
        window.__open('home', {});
      });
      return true;
    },
    showWelcome,
    linked() {
      if (!preview && window.__vipReferral?.isDemo()) return null;
      const user = current();
      return user ? {n:'@' + user.group, c:user.code, avatar:user.group === merchant.id ? merchant.avatar : 'avatar'} : null;
    },
    settingsRecord:chatNotice,
    packet,
    openPreviewPacket(token) {
      const gift = preview?.delivery;
      if (!gift || gift.token !== token || gift.txHash) return false;
      const wallet = wMain()?.id;
      if (!wallet) return false;
      Object.assign(gift, {wallet, openedAt:Date.now(), txHash:demoHash()});
      current().packet = gift;
      return true;
    },
    avatar,
    viewPacket: () => crossToApp('moonPacket'),
    transfers() {
      const entry = current()?.packet;
      return entry?.txHash ? [{wallet:entry.wallet, token:'MYRT', units:historicalAmount(entry) / 100}] : [];
    },
    isSettingsEntryPreview: () => !!preview?.settingsEntry,
    featuresActive: () => S.screen === 'obRef' || (['signup','otp','obName','obDob','obGender'].includes(S.screen) && !!(invite() || notice())) ||
      (['home', 'settings', 'refCode', 'apReceipt'].includes(S.screen) && !!(preview || current())),
    startPreview() {
      this.clearPreview();
      preview = {ledger:seeded(), wallet:'off'};
      S.ob = null;
      S.su = {email:'', code:'', err:'', from:''};
      window.__open('obRef', {});
    },
    scenario(name) {
      this.clearPreview();
      const linkScenarios = ['link-valid','link-install','link-conflict','link-repeat','code-first','link-lost','link-invalid'];
      const onboarding = ['moon', 'moonexe', 'invalid', ...linkScenarios].includes(name);
      const vipNotice = name === 'moon-pending' || name === 'moon-approved';
      const wallet = onboarding || name === 'moon-pending' ? 'off' : 'active';
      preview = {ledger:seeded(), wallet};
      if (onboarding) {
        S.ob = null;
        S.su = {email:'', code:'', err:'', from:''};
        if (linkScenarios.includes(name)) {
          if (name === 'link-lost') preview.notice = 'The invite could not be restored after installation. Enter a referral code or skip this step.';
          else if (name === 'link-invalid') this.captureInvite('INVALID-LINK');
          else if (name === 'code-first') {
            Object.assign(obInit(), {ref:'scarlette', refQuery:'SCAR88', refSt:'selected'});
            this.captureInvite('MOONEXE');
          } else {
            this.captureInvite('MOONEXE');
            if (name === 'link-conflict') this.captureInvite('SCAR88');
            if (name === 'link-repeat') this.captureInvite('MOON');
            if (name === 'link-install') preview.notice = 'Your Moon referral was restored after the simulated installation.';
          }
          window.__open('obRef', {});
          return;
        }
        window.__open('obRef', {});
        const input = document.getElementById('obRef');
        input.value = name === 'invalid' ? 'INVALIDCODE' : name;
        input.dispatchEvent(new Event('input', {bubbles:true}));
        return;
      }
      if (name === 'link-returning') {
        window.__open('home', {});
        toast('Welcome back. Your referral has not changed.');
        return;
      }
      if (name !== 'settings-code') {
        const ledger = preview.ledger;
        createReferral(ledger, demoUser, 'MOONEXE', false);
        window.__vipReferral?.linked(merchant, 'MOONEXE', undefined, {silent:true});
        if (name === 'replied' || name === 'packet') recordReply(ledger.users[demoUser], 'I would love to visit Penang!');
        if (name === 'packet') {
          // Simulate a separate admin delivery to an eligible member in this preview only.
          preview.delivery = {...newPacket(merchant.id), deduction:500, msg:'MoonExe - Red Packet'};
        }
      }
      if (vipNotice || ['settings-code','settings-linked','link-already-linked'].includes(name)) {
        preview.settingsEntry = name === 'settings-code';
        S.rfCode = preview.settingsEntry ? 'MOON' : '';
        S.rfErr = '';
        window.__open('settings', {});
        go('refCode');
        return;
      }
      window.__open('home', {});
      if (name === 'notice') showChatAlert();
      else crossToApp('moonChat');
    },
    clearPreview() {
      if (!preview || crossingToApp) return;
      document.querySelector('.moon-welcome')?.close();
      if (preview.settingsEntry) { S.rfCode = ''; S.rfErr = ''; }
      preview = null;
    },
    admin(merchantId = merchant.id) {
      const ledger = persistent();
      const merchantIds = Object.keys(ledger.merchants);
      if (!merchantIds.includes(merchantId)) merchantId = merchant.id;
      const entry = ledger.merchants[merchantId];
      return {merchantIds, merchant:entry, pool:totals(ledger, merchantId), funding:entry.funding,
        users:Object.fromEntries(Object.entries(ledger.users).filter(([, user]) => user.campaign === merchantId)),
        changes:ledger.changes.filter(change => ledger.users[change.id]?.campaign === merchantId)};
    },
    provision({id, name, email, confirmed}) {
      if (!confirmed || !/^[a-z0-9_-]{1,32}$/.test(id) || !name || !email) return Promise.resolve(false);
      return update(ledger => {
        if (Object.hasOwn(ledger.merchants, id)) return false;
        ledger.merchants[id] = {name, email, kyb:'confirmed', funding:[], createdAt:Date.now()};
        return true;
      }, null);
    },
    deposit(value, merchantId = merchant.id) {
      const units = Math.round(Number(value) * 100);
      if (!Number.isSafeInteger(units) || units < 1) return Promise.resolve(false);
      return update(ledger => {
        if (!Object.hasOwn(ledger.merchants, merchantId) || !Number.isSafeInteger(totals(ledger, merchantId).funded + units)) return false;
        ledger.merchants[merchantId].funding.push({cents:units, at:Date.now(), id:crypto.randomUUID()});
        return true;
      }, null).then(changed => {
        if (changed && !preview && S.screen === 'home') render();
        return changed;
      });
    },
    reassign(id, group) {
      if (!/^[a-z0-9_-]{1,32}$/.test(group)) return Promise.resolve(false);
      return update(ledger => {
        const user = ledger.users[id];
        if (!user || user.group === group) return false;
        ledger.changes.push({id, from:user.group, to:group, at:Date.now()});
        user.group = group;
        return true;
      }, null);
    },
    reset() {
      clearInvite();
      localStorage.removeItem(ledgerKey);
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('youapp-moon-claim-3.4.0:')) localStorage.removeItem(key);
      }
      sessionStorage.removeItem(accountKey);
    },
  };
  importLegacy(account());
  window.addEventListener('storage', event => {
    if (!preview && event.key === ledgerKey) {
      app()?.__syncMoonChat?.();
      if (S.screen === 'home' || S.screen === 'refCode') render();
    }
  });
})();
