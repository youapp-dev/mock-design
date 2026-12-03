(() => {
  if (new URLSearchParams(location.search).get('version') !== '3.4.0') return;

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
  const activeWallet = () => preview ? preview.active : kycOk() && !!wMain();
  const app = () => window.parent.document.getElementById('a30')?.contentWindow;

  function open() {
    if (!record()) return;
    stage = pending ? 'processing' : record().transfer ? 'claimed' : 'ready';
    S.sheet = 'moonClaim';
    render();
    document.getElementById('moon-claim-title')?.focus();
  }
  const close = () => {
    S.sheet = null;
    render();
    document.querySelector('[data-act="moonOpen"]')?.focus();
  };
  function transfer(wallet) {
    return {id:'moon-referral-reward', title:'Moon referral reward', wallet,
      token:'MYRT', units:reward, at:Date.now(), seen:true};
  }
  const secondary = (label, action = 'moonClose') => btn(label, action, {kind:'btn-tertiary'});
  const views = {
    ready: [`Claim ${amount}`, 'Your one-time reward for joining with Moon’s referral code.', 'Accept & Sign', 'moonSign', 'Not Now'],
    inactive: [`Claim ${amount}`, 'Activate your wallet first. Your Moon reward will be here when you return.', 'Activate Wallet', 'moonActivate', 'Not Now'],
    signing: ['Sign to Claim', `Confirm the signature to receive ${amount} in your main wallet.`, 'Sign', 'moonSubmit', 'Cancel'],
    processing: ['Processing Claim', `We’re transferring ${amount} from the Moon reward pool.`, '', '', 'Done'],
    success: [`${amount} Received`, 'Your Moon referral reward is in your wallet.', 'View Transaction', 'moonReceipt', 'Done'],
    claimed: ['Already Claimed', `You’ve already received your ${amount} Moon referral reward.`, 'View Transaction', 'moonReceipt', 'Done'],
    failed: ['Couldn’t Complete Your Claim', 'Your reward is still available. Try again to receive it.', 'Try Again', 'moonRetry', 'Done'],
    empty: ['Reward Temporarily Unavailable', 'The Moon reward pool has insufficient funds right now. You can try again later.', 'Try Again', 'moonRetry', 'Done'],
  };
  SHEETS.moonClaim = () => {
    const view = stage === 'ready' && !activeWallet() ? 'inactive' : stage;
    const [title, copy, label, action, dismiss] = views[view];
    return `<div class="grab" aria-hidden="true"></div><div class="stack" style="gap:12px" data-moon-state="${view}">
      <h2 id="moon-claim-title" class="t-title" tabindex="-1" style="margin:0">${title}</h2>
      <p class="t-body muted" style="margin:0" role="status">${copy}</p>
      ${label ? btn(label, action) : btn('Processing…', 'noop', {disabled:true, loading:true})}
      ${secondary(dismiss)}
    </div>`;
  };

  Object.assign(A, {
    moonOpen: open,
    moonClose: close,
    moonSign() { if (activeWallet() && !record()?.transfer) { stage = 'signing'; render(); } },
    moonRetry: open,
    moonActivate() {
      S.sheet = null;
      if (preview) { preview.active = true; open(); return; }
      activationAccount = account();
      A.kycStart();
    },
    moonSubmit() {
      if (stage !== 'signing' || !activeWallet() || !record() || record().transfer || pending) return;
      const wallet = wMain().id;
      const owner = account();
      const scenario = preview;
      const request = {};
      pending = request;
      stage = 'processing';
      render();
      setTimeout(() => {
        if (pending !== request) return;
        pending = null;
        if (owner !== account() || scenario !== preview || !record()) return;
        if (record().transfer) stage = 'claimed';
        else if (scenario?.outcome) {
          stage = scenario.outcome;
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

  const home = V.home;
  V.home = () => {
    const claim = record();
    if (!claim) return home();
    if (!preview && activationAccount && activationAccount === account() && activeWallet()) {
      activationAccount = '';
      stage = 'ready';
      S.sheet = 'moonClaim';
    }
    const text = claim.transfer ? 'Moon Reward Claimed' : `Claim ${amount}`;
    return home().replace(/(<div class="scroll"[^>]*>)/, `$1<div class="pad16" style="padding-top:12px;padding-bottom:12px">
      ${btn(text, 'moonOpen', {kind:'btn-secondary'})}</div>`);
  };

  window.__moonReferral = {
    match,
    referrer: id => id === moon.id ? moon : null,
    offer: o => selected(o) ? `<div class="ob-card"><b>${amount} Moon referral reward</b><p>Activate your wallet to claim the reward after signing up.</p></div>` : '',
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
      open();
      return true;
    },
    linked: () => record() ? {n:'@moonexe', c:record().code || 'MOON'} : null,
    transfers: () => record()?.transfer ? [record().transfer] : [],
    resumeAfterActivation() {
      if (!activationAccount || activationAccount !== account() || !record()) return false;
      window.parent.__bridge('a30', 'home', {kyc:'approved', wallet:'active'});
      return true;
    },
    featuresActive: () => S.screen === 'obRef' || S.sheet === 'moonClaim' || (S.screen === 'home' && !!preview?.record),
    startPreview() {
      preview = {record:null, active:false};
      pending = null;
      S.ob = null;
      S.su = {email:'', code:'', err:'', from:''};
      window.__open('obRef', {});
    },
    scenario(name) {
      pending = null;
      preview = {record:null, active:name !== 'inactive'};
      if (['moon', 'moonexe', 'invalid'].includes(name)) {
        S.ob = null;
        window.__open('obRef', {});
        const input = document.getElementById('obRef');
        input.value = name === 'invalid' ? 'INVALIDCODE' : name;
        input.dispatchEvent(new Event('input', {bubbles:true}));
        return;
      }
      save({referrer:moon.id});
      window.__open('home', {});
      open();
      if (name === 'cancelled') stage = 'signing';
      if (name === 'processing') stage = 'processing';
      if (name === 'failed' || name === 'empty') {
        preview.outcome = name;
        stage = 'signing';
      }
      if (name === 'success' || name === 'claimed') {
        save({referrer:moon.id, transfer:transfer(wMain().id)});
        stage = name;
      }
      render();
    },
    clearPreview() { if (preview) { preview = null; pending = null; } },
    reset() {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('youapp-moon-claim-3.4.0:')) localStorage.removeItem(key);
      }
      sessionStorage.removeItem(accountStorage);
    },
  };
})();
