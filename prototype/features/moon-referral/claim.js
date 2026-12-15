(() => {
  if (new URLSearchParams(location.search).get('scenario') !== 'feature-trip') return;

  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('cards.css?v=red-packet', document.currentScript.src);
  document.head.append(styles);

  const avatar = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#a589d8"/><stop offset="1" stop-color="#38168e"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/><path fill="white" d="M42 16a17 17 0 1 0 4 28 16 16 0 0 1-4-28Z"/></svg>')}`;
  IMG.moonMerchant = avatar;
  const merchant = {id:'moonexe', name:'Moon', username:'moonexe', city:'Merchant', avatar:'moonMerchant',
    verified:false, active:true, kyc:true, codes:['MOON', 'MOONEXE']};
  const cents = 888;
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
  let delivery = null;
  let leavingForPacket = false;
  let activationAccount = '';
  let inviteMessage = '';
  const persistent = () => JSON.parse(localStorage.getItem(ledgerKey) || 'null') || seeded(8880);
  const read = () => preview ? preview.ledger : persistent();
  const actor = () => preview ? demoUser : account();
  const current = () => actor() ? read().users[actor()] : null;
  const walletState = () => preview ? preview.wallet : app()?.__state?.().wallet || (kycOk() ? 'active' : 'off');
  const activeWallet = () => walletState() === 'active' && !!wMain();
  const match = query => merchant.codes.includes(String(query).trim().toUpperCase()) ? merchant : null;
  const invite = () => preview ? preview.invite : sessionStorage.getItem(inviteKey);
  const notice = () => preview ? preview.notice : inviteMessage;
  function clearInvite() {
    if (preview) { preview.invite = null; preview.notice = ''; }
    else { sessionStorage.removeItem(inviteKey); inviteMessage = ''; }
  }
  const moonCode = o => match(o.refLink ? o.refCode : o.refQuery);

  function totals(ledger, merchantId) {
    const funded = ledger.merchants[merchantId].funding.reduce((sum, entry) => sum + entry.cents, 0);
    const packets = Object.values(ledger.users).map(user => user.packet).filter(packet => packet?.merchantId === merchantId);
    const reserved = packets.filter(packet => !packet.txHash).length * cents;
    const distributed = packets.filter(packet => packet.txHash).length * cents;
    return {funded, reserved, distributed, available:funded - reserved - distributed};
  }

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

  function deliver() {
    const user = current();
    if (!user || user.packet || !activeWallet() || totals(read(), user.campaign).available < cents || delivery) return;
    const userId = actor();
    delivery = update(ledger => {
      const row = ledger.users[userId];
      if (userId !== actor() || !activeWallet() || row?.packet || totals(ledger, row.campaign).available < cents) return false;
      row.packet = newPacket(row.campaign);
      return true;
    }).then(delivered => {
      if (!delivered || actor() !== userId) return;
      if (S.screen === 'home') render();
      if (window.frameElement?.classList.contains('on')) toast('moonexe sent you a welcome red packet.');
      else app()?.__notifyMoonPacket?.();
    }).finally(() => { delivery = null; });
  }

  function packet() {
    const entry = current()?.packet;
    if (!entry) return null;
    return {
      token:entry.token, creator:entry.merchantId, type:'equal', theme:'youapp', count:1, per:cents,
      total:cents, fee:0, msg:'Welcome to YouApp!', createdAt:entry.issuedAt, expiresAt:null,
      historical:true, status:entry.txHash ? 'FULLY_CLAIMED' : 'ACTIVE',
      slots:[{amt:cents, by:entry.txHash ? 'me' : null, at:entry.txHash ? new Date(entry.openedAt).toLocaleTimeString('en-MY') : null,
        ord:entry.openedAt || 0}], sentTo:[], welcomeReward:true, txHash:entry.txHash,
      openedAt:entry.openedAt, wallet:entry.wallet,
    };
  }

  function crossToApp(route) {
    leavingForPacket = true;
    window.parent.__bridge('w2', route);
    leavingForPacket = false;
  }

  function rewardCard(title, copy, action = '', variant = '') {
    return `<section class="moon-reward-card ${variant}">
      <div class="moon-reward-copy"><img class="moon-reward-mark" src="${thumb}" alt="">
        <div><h2>${title}</h2><p>${copy}</p></div>
      </div>${action}
    </section>`;
  }

  Object.assign(A, {
    moonActivate() {
      if (preview) { preview.wallet = 'active'; render(); return; }
      if (activeWallet()) { render(); return; }
      activationAccount = account();
      A.kycStart();
    },
    moonOpen() { if (activeWallet() && packet()) crossToApp('moonPacket'); },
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
    if (match(S.rfCode || '')) S.rfErr = 'Moon referral codes can only be used during sign-up.';
    else if (preview?.settingsEntry && S.screen === 'refCode') S.rfErr = 'Enter MOON or MOONEXE to preview this campaign.';
    else { linkReferrer(); return; }
    render();
  };

  const api = window.__moonReferral = {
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
          if (preview) preview.notice = message;
          else inviteMessage = message;
        }
        return;
      }
      if (referrerEligible(referrer)) {
        if (preview) preview.invite = code;
        else sessionStorage.setItem(inviteKey, code);
      } else if (preview) preview.notice = 'This referral link could not be applied. Enter a code or skip this step.';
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
      ? rewardCard(`Get ${amount}`, 'moonexe sends you a welcome red packet once your wallet is active.', '', 'moon-reward-onboarding') : '',
    homeCard() {
      const user = current();
      if (!user || user.packet?.txHash) return '';
      if (activeWallet() && activationAccount === account()) activationAccount = '';
      if (walletState() === 'reconnect') return rewardCard('Red packet from moonexe',
        'Reconnect your wallet to receive your 8.88 MYRT welcome gift.', btn('Reconnect Wallet', 'moonActivate'));
      if (!activeWallet()) return rewardCard('Red packet from moonexe',
        '8.88 MYRT welcome gift. Activate your wallet to receive it.', btn('Activate Wallet', 'moonActivate'));
      if (!user.packet && totals(read(), user.campaign).available < cents) return rewardCard('Red packet unavailable',
        'The welcome gift has run out. You are still linked to your referrer.');
      if (!user.packet) {
        deliver();
        return rewardCard('Red packet from moonexe', 'Preparing your 8.88 MYRT welcome gift.');
      }
      return rewardCard('moonexe sent you a red packet', 'Your 8.88 MYRT welcome gift is waiting for you.',
        btn('Open Red Packet', 'moonOpen'));
    },
    youPageState: () => current() ? walletState() : null,
    identify() {
      const email = S.moonSocialAccount || (S.su?.email || '').trim().toLowerCase();
      if (!preview && email) { sessionStorage.setItem(accountKey, email); importLegacy(email); }
    },
    complete(o, referrer) {
      const code = o.refLink ? o.refCode : o.refQuery;
      clearInvite();
      this.identify();
      activationAccount = '';
      if (preview && referrer !== merchant) {
        this.clearPreview();
        window.__open('home', {});
        return true;
      }
      if (referrer !== merchant || !match(code) || !actor()) return false;
      const id = actor();
      o.refSt = 'ok';
      if (!preview && !current()) {
        scen.kyc = 'none';
        saveScen();
        app()?.__set('kyc', 'none');
        app()?.__set('wallet', 'off');
      }
      update(ledger => {
        if (ledger.users[id]) return false;
        ledger.users[id] = {campaign:merchant.id, group:merchant.id, code:code.trim().toUpperCase(), packet:null};
        return true;
      }).then(() => { if (actor() === id) window.__open('home', {}); });
      return true;
    },
    linked() {
      const user = current();
      return user ? {n:'@' + user.group, c:user.code, avatar:user.group === merchant.id ? merchant.avatar : 'avatar'} : null;
    },
    settingsRecord() {
      const entry = current()?.packet;
      if (!entry?.txHash) return '';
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
        Object.assign(entry, {openedAt:Date.now(), txHash:demoHash(), wallet});
        return true;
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
      const wallet = name === 'reconnect' ? 'reconnect' : onboarding || name === 'inactive' ? 'off' : 'active';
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
        toast('Welcome back. Referral rewards are for new signups.');
        return;
      }
      if (name !== 'settings-code') {
        const user = preview.ledger.users[demoUser] = {campaign:merchant.id, group:merchant.id, code:'MOONEXE'};
        if (wallet === 'active' && name !== 'pool-empty') user.packet = newPacket(merchant.id);
        if (['success', 'received', 'receipt', 'settings-linked', 'link-already-claimed'].includes(name)) {
          Object.assign(user.packet, {openedAt:Date.now(), txHash:demoHash(), wallet:wMain()?.id || 'ya'});
        }
      }
      if (['settings-code','settings-linked','link-already-claimed'].includes(name)) {
        preview.settingsEntry = name === 'settings-code';
        S.rfCode = preview.settingsEntry ? 'MOON' : '';
        S.rfErr = '';
        window.__open('settings', {});
        go('refCode');
        return;
      }
      window.__open('home', {});
      if (name === 'packet' || name === 'success') crossToApp('moonPacket');
      if (name === 'received') A.moonPacketHistory();
      if (name === 'receipt') {
        S.txId = `ap-c-${packet().token}`;
        go('apReceipt');
      }
    },
    clearPreview() {
      if (!preview || leavingForPacket) return;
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
    if (!preview && event.key === 'ya-proto-scen') deliver();
  });
})();
