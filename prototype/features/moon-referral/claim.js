(() => {
  if (new URLSearchParams(location.search).get('version') !== '3.4.0') return;

  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = new URL('cards.css', document.currentScript.src);
  document.head.append(styles);

  const moon = {id:'moonexe', name:'Moon', username:'moonexe', city:'', avatar:'avatar',
    verified:false, active:true, kyc:true, codes:['MOON', 'MOONEXE']};
  const reward = 8.88;
  const amount = `${reward.toFixed(2)} MYRT`;
  const accountStorage = 'youapp-moon-account-3.4.0';
  const claimStorage = email => `youapp-moon-claim-3.4.0:${email}`;
  const account = () => sessionStorage.getItem(accountStorage) || '';
  const signInAccount = () => S.moonSocialAccount || (S.su?.email || '').trim().toLowerCase();
  let preview = null;
  let stage = 'ready';
  let activationAccount = '';
  let pending = null;

  function record() {
    if (preview) return preview.record;
    return account() ? JSON.parse(localStorage.getItem(claimStorage(account())) || 'null') : null;
  }
  function save(value) {
    if (preview) preview.record = value;
    else localStorage.setItem(claimStorage(account()), JSON.stringify(value));
  }
  const match = query => moon.codes.includes(String(query).trim().toUpperCase()) ? moon : null;
  const selected = o => o.ref === moon.id && o.refSt === 'selected' && !o.refLink && match(o.refQuery);
  const app = () => window.parent.document.getElementById('a30')?.contentWindow;
  const walletState = () => preview ? preview.wallet : app()?.__state?.().wallet || (kycOk() ? 'active' : 'off');
  const activeWallet = () => walletState() === 'active' && !!wMain();

  function rewardCard(title, copy, action = '', variant = '') {
    return `<section class="moon-reward-card ${variant}">
      <div class="moon-reward-copy"><span class="moon-reward-mark" aria-hidden="true">M</span>
        <div><h2>${title}</h2><p>${copy}</p></div>
      </div>${action}
    </section>`;
  }

  function showModal(state) {
    stage = state;
    S.sheet = 'moonClaim';
    render();
    document.getElementById('moon-claim-title')?.focus();
  }
  const close = () => {
    S.sheet = null;
    render();
    document.querySelector('.moon-reward-card button')?.focus();
  };
  function transfer(wallet) {
    return {id:'moon-referral-reward', title:'Moon referral reward', wallet,
      token:'MYRT', units:reward, at:Date.now(), seen:true};
  }
  MODALS.add('moonClaim');
  const views = {
    processing: ['Claiming Your Reward', 'We’re transferring your reward from the Moon reward pool.'],
    success: ['You received a reward', 'Moon welcome bonus', 'View Transaction', 'moonReceipt'],
    claimed: ['Already Claimed', 'Moon welcome bonus', 'View Transaction', 'moonReceipt'],
    failed: ['Couldn’t Complete Your Claim', 'Your reward is still available. Try again to receive it.', 'Try Again', 'moonOpen'],
    empty: ['Reward Temporarily Unavailable', 'The Moon reward pool has insufficient funds right now. Try again later.', 'Try Again', 'moonOpen'],
  };
  SHEETS.moonClaim = () => {
    const [title, copy, label, action] = views[stage];
    const received = stage === 'success' || stage === 'claimed';
    const badge = received ? ic('check') : stage === 'processing' ? '<span class="spin"></span>' : ic('xcircle');
    return `<div class="moon-claim" data-moon-state="${stage}">
      <div class="moon-claim-art" aria-hidden="true"><span class="moon-claim-mark"></span><span class="moon-claim-badge">${badge}</span></div>
      <div class="moon-claim-body" role="status">
        <h2 id="moon-claim-title" class="t-title" tabindex="-1">${title}</h2>
        ${received ? `<div class="moon-claim-amount">+${reward.toFixed(2)} <b>MYRT</b></div>` : ''}
        <p class="t-body muted">${copy}</p>
      </div>
      <div class="moon-claim-actions">
        ${label ? btn(label, action) : ''}
        ${btn(received ? 'Not Now' : 'Close', 'moonClose', {kind:'btn-tertiary'})}
      </div>
    </div>`;
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && S.sheet === 'moonClaim') close();
  });

  Object.assign(A, {
    moonClose: close,
    moonActivate() {
      S.sheet = null;
      if (preview) { preview.wallet = 'active'; render(); return; }
      if (activeWallet()) { render(); return; }
      activationAccount = account();
      A.kycStart();
    },
    moonOpen() {
      const claim = record();
      if (!activeWallet() || !claim) return;
      if (claim.transfer) { showModal('claimed'); return; }
      if (pending) { showModal('processing'); return; }
      const wallet = wMain().id;
      const owner = account();
      const scenario = preview;
      const request = {};
      if (scenario) scenario.poolEmpty = false;
      pending = request;
      showModal('processing');
      setTimeout(() => {
        if (pending !== request) return;
        pending = null;
        if (owner !== account() || scenario !== preview || !record()) return;
        if (record().transfer) stage = 'claimed';
        else if (scenario?.outcome) {
          stage = scenario.outcome;
          scenario.poolEmpty = stage === 'empty';
          scenario.outcome = '';
        } else {
          save({...record(), transfer:transfer(wallet)});
          stage = 'success';
        }
        render();
      }, 900);
    },
    moonReceipt() {
      const tx = record()?.transfer;
      if (tx) window.__receivePreview.view([tx.id], false, false);
    },
  });

  const socialLogin = A.socLogin;
  A.socLogin = el => {
    S.moonSocialAccount = `demo-social:${el.dataset.k}`;
    socialLogin(el);
  };
  const signup = A.signup;
  A.signup = el => { S.moonSocialAccount = ''; signup(el); };
  const otpKey = A.otk;
  A.otk = el => {
    if (S.screen === 'otp' && S.otp === '11111' && el.dataset.k === '1') window.__moonReferral.identify();
    otpKey(el);
  };
  const linkReferrer = A.rfLink;
  A.rfLink = () => {
    if (match(S.rfCode || '')) {
      S.rfErr = 'Moon referral codes can only be used during sign-up.';
    } else if (preview?.settingsEntry && S.screen === 'refCode') {
      S.rfErr = 'Enter MOON or MOONEXE to preview this campaign.';
    } else {
      linkReferrer();
      return;
    }
    render();
  };

  window.__moonReferral = {
    match,
    referrer: id => id === moon.id ? moon : null,
    offer: o => selected(o) ? rewardCard(`Get ${amount}`,
      'A welcome gift for joining with Moon. You can claim it once your wallet is active.', '', 'moon-reward-onboarding') : '',
    homeCard() {
      const claim = record();
      if (!claim || claim.transfer) return '';
      if (activeWallet() && activationAccount === account()) activationAccount = '';
      if (preview?.poolEmpty) return rewardCard('Gift not available',
        'The welcome gift from Moon has run out. You are still linked to @moonexe.');
      if (walletState() === 'reconnect') return rewardCard(`Claim ${amount}`,
        'Reconnect your wallet to claim your welcome gift from Moon.', btn('Reconnect Wallet', 'moonActivate'));
      if (!activeWallet()) return rewardCard(`Claim ${amount}`,
        'Welcome gift from Moon. Activate your wallet to claim it.', btn('Activate Wallet', 'moonActivate'));
      return rewardCard(`${amount} is ready`, 'Welcome gift from Moon. Add it to your wallet now.',
        btn('Claim Now', 'moonOpen'));
    },
    youPageState() { return record() ? walletState() : null; },
    identify() { if (!preview && signInAccount()) sessionStorage.setItem(accountStorage, signInAccount()); },
    complete(o, referrer) {
      this.identify();
      activationAccount = '';
      if (preview && referrer !== moon) {
        this.clearPreview();
        window.__open('home', {});
        return true;
      }
      if (referrer !== moon || o.refLink || !match(o.refQuery) || (!preview && !account())) return false;
      if (!record()) save({referrer:moon.id, code:o.refQuery.trim().toUpperCase()});
      o.refSt = 'ok';
      if (!preview) {
        scen.kyc = 'none';
        saveScen();
        app()?.__set('kyc', 'none');
        app()?.__set('wallet', 'off');
      }
      window.__open('home', {});
      return true;
    },
    linked: () => record() ? {n:'@moonexe', c:record().code || 'MOON'} : null,
    transfers: () => record()?.transfer ? [record().transfer] : [],
    resumeAfterActivation() {
      if (!activationAccount || activationAccount !== account() || !record()) return false;
      activationAccount = '';
      window.parent.__bridge('a30', 'home', {kyc:'approved', wallet:'active'});
      return true;
    },
    isSettingsEntryPreview: () => !!preview?.settingsEntry,
    featuresActive: () => S.screen === 'obRef' || S.sheet === 'moonClaim' ||
      (['home', 'settings', 'refCode', 'walletReceiveDetail'].includes(S.screen) && !!(preview || record())),
    startPreview() {
      preview = {record:null, wallet:'off'};
      pending = null;
      S.ob = null;
      S.su = {email:'', code:'', err:'', from:''};
      window.__open('obRef', {});
    },
    scenario(name) {
      this.clearPreview();
      const onboarding = ['moon', 'moonexe', 'invalid'].includes(name);
      const wallet = name === 'reconnect' ? 'reconnect' : onboarding || name === 'inactive' ? 'off' : 'active';
      preview = {record:null, wallet};
      if (onboarding) {
        S.ob = null;
        window.__open('obRef', {});
        const input = document.getElementById('obRef');
        input.value = name === 'invalid' ? 'INVALIDCODE' : name;
        input.dispatchEvent(new Event('input', {bubbles:true}));
        return;
      }
      if (name === 'settings-code' || name === 'settings-linked') {
        preview.settingsEntry = name === 'settings-code';
        if (!preview.settingsEntry) save({referrer:moon.id, code:'MOONEXE'});
        S.rfCode = preview.settingsEntry ? 'MOON' : '';
        S.rfErr = '';
        window.__open('settings', {});
        go('refCode');
        return;
      }
      save({referrer:moon.id});
      if (['success', 'claimed', 'receipt'].includes(name)) {
        save({referrer:moon.id, transfer:transfer(wMain().id)});
      }
      preview.poolEmpty = name === 'pool-empty';
      window.__open('home', {});
      if (['inactive', 'reconnect', 'ready', 'pool-empty'].includes(name)) return;
      if (name === 'receipt') { A.moonReceipt(); return; }
      if (name === 'failed' || name === 'empty') {
        preview.outcome = name;
        A.moonOpen();
        return;
      }
      showModal(name);
    },
    clearPreview() {
      if (!preview) return;
      if (preview.settingsEntry) { S.rfCode = ''; S.rfErr = ''; }
      preview = null;
      pending = null;
    },
    reset() {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('youapp-moon-claim-3.4.0:')) localStorage.removeItem(key);
      }
      sessionStorage.removeItem(accountStorage);
    },
  };
})();
