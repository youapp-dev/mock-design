(() => {
  if (new URLSearchParams(location.search).get('version') !== '3.4.0') return;

  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('cards.css?v=moon-chat', document.currentScript.src);
  const campaignAssets = new URL('.', document.currentScript.src);
  document.head.append(styles);

  const avatar = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#a589d8"/><stop offset="1" stop-color="#38168e"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/><path fill="white" d="M42 16a17 17 0 1 0 4 28 16 16 0 0 1-4-28Z"/></svg>')}`;
  IMG.moonMerchant = avatar;
  const merchant = {id:'moonexe', name:'Moon', username:'moonexe', city:'Merchant', avatar:'moonMerchant',
    verified:false, active:true, kyc:true, codes:['MOON', 'MOONEXE']};
  const {reward:cents, week, hasHi, expired, totals, reserve, settle} = window.MoonCampaignRules;
  const amount = '8.88 MYRT';
  const ledgerKey = 'youapp-merchant-referral-3.4.0';
  const accountKey = 'youapp-moon-account-3.4.0';
  const inviteKey = 'youapp-referral-invite-3.4.0';
  const account = () => sessionStorage.getItem(accountKey) || '';
  const app = () => window.parent.document.getElementById('a30')?.contentWindow;
  const thumb = '../features/red-packet/art/youapp-packet.svg';
  const seeded = funds => ({
    merchants:{moonexe:{name:'Moon', kyb:'confirmed', funding:[{id:'MOON-DEMO-FUNDING', cents:funds, at:Date.now()}]}},
    users:{}, changes:[],
  });
  const demoUser = 'moon-preview';
  let preview = null;
  let crossingToApp = false;
  let activationAccount = '';
  let inviteMessage = '';
  const persistent = () => JSON.parse(localStorage.getItem(ledgerKey) || 'null') || seeded(8880);
  const read = () => preview ? preview.ledger : persistent();
  const actor = () => preview ? demoUser : account();
  const current = () => actor() ? read().users[actor()] : null;
  const walletState = () => preview ? preview.wallet : app()?.__state?.().wallet || (kycOk() ? 'active' : 'off');
  const activeWallet = () => walletState() === 'active' && !!wMain();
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

  const welcome = 'Welcome to MoonExe! 👋';
  const messages = {
    welcome: [welcome, 'Reply “Hi” to get your 8.88 MYRT welcome red packet. Open it within 7 days of creating your YouApp account.'],
    reserved: ['Your red packet is ready!', 'Tap below to claim 8.88 MYRT.'],
    empty: ['Sorry, all red packets have been claimed.', 'Thanks for joining us! Stay tuned for our next event.'],
    ended: ['This event has ended.', 'Thanks for joining us! Stay tuned for our next event.'],
    expired: ['Your welcome offer has expired.', 'The 7-day claim period has ended. Stay tuned for our next event.'],
  };
  function createReferral(ledger, id, code, signup) {
    if (ledger.users[id]) return false;
    const now = Date.now();
    const createdAt = ledger.created?.[id] ?? (signup ? now : null);
    ledger.users[id] = {campaign:merchant.id, group:merchant.id, code:code.trim().replace(/^@/, '').toUpperCase(),
      createdAt, linkedAt:now, welcomePending:signup, replies:[], packet:null,
      outcome:!createdAt || now >= createdAt + week ? 'expired' : null};
    return true;
  }

  function recordReply(ledger, user, text, now = Date.now()) {
    user.replies ??= [];
    const reply = {text, at:now};
    user.replies.push(reply);
    if (!hasHi(text) || user.packet) return;
    const result = reserve(ledger, user, now);
    if (result && result !== user.outcome) reply.result = result;
    user.outcome = result;
  }

  function conversation() {
    const user = current();
    if (!user) return null;
    const list = [];
    const add = (kind, at) => {
      const [title, detail] = messages[kind];
      list.push({t:'text', text:title + ' ' + detail, title, detail, at});
    };
    const gift = user.packet;
    const linked = user.linkedAt ?? gift?.issuedAt ?? user.createdAt;
    const linkedLate = !gift && (!user.createdAt || linked >= user.createdAt + week);
    add(linkedLate ? 'expired' : 'welcome', linked);
    for (const reply of user.replies || []) {
      list.push({t:'text', text:reply.text, at:reply.at, me:true});
      if (reply.result) add(reply.result, reply.at);
      if (reply.result === 'reserved') list.push({t:'angpao', tok:gift.token, text:'Welcome red packet', at:gift.issuedAt});
    }
    if (gift && !list.some(row => row.t === 'angpao')) {
      list.push({t:'angpao', tok:gift.token, text:'Welcome red packet', at:gift.issuedAt});
    }
    return {key:actor() + '/' + linked, list, deadline:gift?.txHash ? null : gift?.expiresAt ?? (user.createdAt + week)};
  }

  function chatNotice() {
    const user = current();
    if (!user || user.packet?.txHash) return '';
    const headline = expired(user.packet) || (!user.packet && Date.now() >= user.createdAt + week)
      ? 'expired' : user.outcome || (user.packet ? 'reserved' : 'welcome');
    const text = headline === 'welcome' ? 'Reply “Hi” in chat for your 8.88 MYRT welcome red packet.' : messages[headline][0];
    return `<button type="button" class="moon-chat-notice" data-act="moonChat" aria-live="polite">
      <img src="${avatar}" alt="" width="40" height="40">
      <span><strong>MoonExe</strong><span>${text}</span></span><b>Open chat</b></button>`;
  }

  function showChatAlert() {
    const notice = document.querySelector('#phone .moon-chat-notice');
    if (!notice) return;
    notice.classList.add('is-push');
    notice.setAttribute('aria-label', 'New message from MoonExe. Open chat');
    setTimeout(() => {
      notice.classList.remove('is-push');
      notice.removeAttribute('aria-label');
    }, 4500);
  }

  function packet() {
    const entry = current()?.packet;
    if (!entry) return null;
    return {
      token:entry.token, creator:entry.merchantId, type:'equal', theme:'youapp', count:1, per:cents,
      total:cents, fee:0, msg:'Welcome to YouApp!', createdAt:entry.issuedAt, expiresAt:entry.expiresAt ?? null,
      historical:true, status:entry.txHash ? 'FULLY_CLAIMED' : expired(entry) ? 'EXPIRED' : 'ACTIVE',
      slots:[{amt:cents, by:entry.txHash ? 'me' : null, at:entry.txHash ? new Date(entry.openedAt).toLocaleTimeString('en-MY') : null,
        ord:entry.openedAt || 0}], sentTo:[], welcomeReward:true, txHash:entry.txHash,
      openedAt:entry.openedAt, wallet:entry.wallet,
    };
  }

  function crossToApp(route) {
    crossingToApp = true;
    window.parent.__bridge('w2', route);
    crossingToApp = false;
  }

  function rewardCard(title, copy, action = '', variant = '') {
    return `<section class="moon-reward-card ${variant}">
      <div class="moon-reward-copy"><img class="moon-reward-mark" src="${thumb}" alt="">
        <div><h2>${title}</h2><p>${copy}</p></div>
      </div>${action}
    </section>`;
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
    moonActivate() {
      if (preview) { api.activatePreview(); render(); return; }
      if (activeWallet()) { render(); return; }
      activationAccount = account();
      A.kycStart();
    },
    moonChat() { if (current()) crossToApp('moonChat'); },
    moonPacketHistory() { crossToApp('moonPacketHistory'); },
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
        preview = {ledger:seeded(8880), wallet:kycOk() ? 'active' : 'off'};
        preview.ledger.created = {[demoUser]:Date.now() - 2 * 86400000};
      }
      if (!actor()) sessionStorage.setItem(accountKey, 'demo-settings');
      const id = actor();
      const code = S.rfCode;
      update(ledger => {
        // The built-in Settings persona has no signup history. Give it a fixed
        // demo age, while actual signups always keep their recorded creation time.
        if (id === 'demo-settings') {
          ledger.created ??= {};
          ledger.created[id] ??= Date.now() - 2 * 86400000;
        }
        return createReferral(ledger, id, code, false);
      }).then(() => {
        if (id !== actor()) return;
        if (preview) preview.settingsEntry = false;
        window.__vipReferral?.linked(merchant, code);
        S.rfErr = '';
        render();
        app()?.__syncMoonChat?.();
        showChatAlert();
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
      const copy = notice() || (o.refLink && moonCode(o) ? 'Moon was applied from your referral link.' : '');
      return copy ? `<p class="ob-p" role="status" style="margin:0">${esc(copy)}</p>` : '';
    },
    offer: o => o.ref === merchant.id && ['selected','locked'].includes(o.refSt) && moonCode(o)
      ? rewardCard(`Get ${amount}`, 'After you sign up, reply “Hi” in your MoonExe chat to get a welcome red packet.', '', 'moon-reward-onboarding') : '',
    homeCard:chatNotice,
    conversation,
    reply(text) {
      const id = actor();
      return update(ledger => {
        const user = ledger.users[id];
        if (!user || actor() !== id || !text.trim()) return false;
        recordReply(ledger, user, text.trim());
        return true;
      });
    },
    walletState,
    activatePreview() {
      if (!preview) return false;
      preview.wallet = 'active';
      window.__vipReferral?.identityApproved();
      return true;
    },
    youPageState: () => current() ? walletState() : null,
    identify() {
      const email = S.moonSocialAccount || (S.su?.email || '').trim().toLowerCase();
      if (!preview && email) { sessionStorage.setItem(accountKey, email); importLegacy(email); }
    },
    complete(o, referrer) {
      if (window.__vipReferral?.isDemo()) {
        if (referrer !== merchant) return false;
        preview = {ledger:seeded(8880), wallet:'off'};
      }
      const code = o.refLink ? o.refCode : o.refQuery;
      clearInvite();
      this.identify();
      activationAccount = '';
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
    settingsRecord() {
      if (!preview && window.__vipReferral?.isDemo()) return '';
      const entry = current()?.packet;
      if (!entry?.txHash) return chatNotice();
      const date = new Date(entry.openedAt).toLocaleDateString('en-MY', {day:'numeric', month:'short', year:'numeric'});
      return rewardCard('Welcome red packet opened', `${amount} · ${date}`);
    },
    packet,
    avatar,
    viewPacket: () => crossToApp('moonPacket'),
    activeWallet,
    async openPacket(token) {
      const id = actor();
      const wallet = wMain()?.id;
      return update(ledger => {
        const entry = ledger.users[id]?.packet;
        if (id !== actor() || !wallet || !activeWallet() || entry?.token !== token || entry.txHash) return false;
        return settle(entry, wallet, demoHash());
      });
    },
    transfers() {
      const entry = current()?.packet;
      return entry?.txHash ? [{wallet:entry.wallet, token:'MYRT', units:cents / 100}] : [];
    },
    resumeAfterActivation() {
      if (!activationAccount || activationAccount !== account() || !current()) return false;
      activationAccount = '';
      window.parent.__bridge('a30', 'home', {kyc:'approved', wallet:'active'});
      return true;
    },
    isSettingsEntryPreview: () => !!preview?.settingsEntry,
    featuresActive: () => S.screen === 'obRef' || (['signup','otp','obName','obDob','obGender'].includes(S.screen) && !!(invite() || notice())) ||
      (['home', 'settings', 'refCode', 'apReceipt'].includes(S.screen) && !!(preview || current())),
    startPreview() {
      this.clearPreview();
      preview = {ledger:seeded(8880), wallet:'off'};
      S.ob = null;
      S.su = {email:'', code:'', err:'', from:''};
      window.__open('obRef', {});
    },
    scenario(name) {
      this.clearPreview();
      const linkScenarios = ['link-valid','link-install','link-conflict','link-repeat','code-first','link-lost','link-invalid'];
      const onboarding = ['moon', 'moonexe', 'invalid', ...linkScenarios].includes(name);
      const vipNotice = name === 'moon-pending' || name === 'moon-approved';
      const wallet = name === 'reconnect' ? 'reconnect' : onboarding || name === 'inactive' || name === 'moon-pending' ? 'off' : 'active';
      preview = {ledger:seeded(name === 'pool-empty' ? 0 : 8880), wallet};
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
      if (name === 'settings-code') {
        preview.ledger.created = {[demoUser]:Date.now() - 2 * 86400000};
      } else {
        const ledger = preview.ledger;
        ledger.created = {[demoUser]:Date.now()};
        createReferral(ledger, demoUser, 'MOONEXE', false);
        window.__vipReferral?.linked(merchant, 'MOONEXE', undefined, {silent:true});
        const user = ledger.users[demoUser];
        if (name === 'ended') ledger.merchants.moonexe.active = false;
        if (name === 'expired') user.createdAt = user.linkedAt = Date.now() - week - 1000;
        if (name === 'last-day') user.createdAt = Date.now() - 6 * 86400000;
        if (!vipNotice && !['chat','last-day'].includes(name)) recordReply(ledger, user, 'Hi 👋', user.createdAt);
        if (['success', 'received', 'receipt', 'settings-linked', 'link-already-claimed'].includes(name)) {
          settle(user.packet, wMain()?.id || 'ya', demoHash());
        }
      }
      if (vipNotice || ['settings-code','settings-linked','link-already-claimed'].includes(name)) {
        preview.settingsEntry = name === 'settings-code';
        S.rfCode = preview.settingsEntry ? 'MOON' : '';
        S.rfErr = '';
        window.__open('settings', {});
        go('refCode');
        return;
      }
      window.__open('home', {});
      if (['chat','last-day','expired','pool-empty','ended','ready','inactive','reconnect'].includes(name)) crossToApp('moonChat');
      if (name === 'packet' || name === 'success') crossToApp('moonPacket');
      if (name === 'received') A.moonPacketHistory();
      if (name === 'receipt') {
        S.txId = `ap-c-${packet().token}`;
        go('apReceipt');
      }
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
