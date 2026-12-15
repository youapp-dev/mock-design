/* ===== Fiat Wallet (MYR e-money account) · 23 Nov 2026 =====
   Needed only for Receive (via Fiat Wallet), Bill payment and Mobile reload. Scan to Pay and the
   crypto wallets do not need it. Verified users with more than RM100 in successful MYRT
   activity get free automatic opening. The paid path uses MYRT first, then top-up.
   Assumptions pending Kevon (marked ⚠️ in META): opening is instant, account details are a
   DuitNow QR + account number, a failed opening refunds the fee, received MYR stays as Fiat Wallet
   balance and is used before MYRT. */
const fiatWalletAccountNumber = '8812 0045 7731';
(function(){
  const FEE = 50;
  const FREE_OPENING_THRESHOLD_CENTS = 10000;
  const ACTIVATION_TITLE = 'Activate Fiat Wallet';
  const MYRT_ACTIVITY_OPTIONS = [['none','None'], ['threshold','RM100'], ['eligible','RM100.01']];
  const SAMPLE_MYRT_ACTIVITY = {
    threshold: [{status:'Completed', cents:6000}, {status:'Completed', cents:4000},
      {status:'Refunded', cents:5000}, {status:'Failed', cents:5000}, {status:'Pending', cents:5000}],
    eligible: [{status:'Completed', cents:6000}, {status:'Completed', cents:4001}],
  };
  const ACCT = fiatWalletAccountNumber;
  const on = fiatWalletActive;
  const ewTx = () => S.ewTx || (S.ewTx = []);
  const now = () => new Date();
  /* Fiat Wallet illustration */
  const artBackdrop = `<ellipse cx="100" cy="82" rx="86" ry="56" fill="#F4EFFF"/>
    <path d="M38 132c20-6 104-6 124 0" stroke="#E9E0FB" stroke-width="6" stroke-linecap="round"/>`;
  const artAccents = `<path d="M154 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F5B82E"/>
    <path d="M30 104l1.5 3.5L35 109l-3.5 1.5L30 114l-1.5-3.5L25 109l3.5-1.5z" fill="#C05CA8"/>
    <circle cx="48" cy="28" r="3" fill="#C9B6F5"/><circle cx="170" cy="118" r="2.5" fill="#C9B6F5"/>`;
  const ART = w => `<svg class="ew-art" width="${w}" height="${Math.round(w * 0.72)}" viewBox="0 0 200 144" fill="none" aria-hidden="true">
    <defs><linearGradient id="ew-wallet-gradient" x1="40" y1="63" x2="128" y2="123" gradientUnits="userSpaceOnUse"><stop stop-color="#8B5CF0"/><stop offset="1" stop-color="#4B2A9E"/></linearGradient></defs>
    ${artBackdrop}
    ${artAccents}
    <g transform="translate(9 5) scale(.88)">
    <path d="M27 62a14 14 0 0 1 14-14h87a14 14 0 0 1 14 14v42H27Z" fill="#4B2A9E"/>
    <g transform="rotate(-13 76 56)">
      <rect x="39" y="29" width="91" height="47" rx="8" fill="#E5D7FA" stroke="#986DB5" stroke-width="2"/>
      <rect x="47" y="37" width="75" height="31" rx="5" stroke="#B79ADD" stroke-width="2"/>
      <circle cx="84" cy="52" r="8" fill="#B79ADD"/>
    </g>
    <path d="M27 67h38a9 9 0 0 1 8 5l4 6h13l4-6a9 9 0 0 1 8-5h40v40a14 14 0 0 1-14 14H41a14 14 0 0 1-14-14Z" fill="url(#ew-wallet-gradient)"/>
    <path d="M43 104h49" stroke="#C9B6F5" stroke-width="3" stroke-linecap="round"/>
    <circle cx="150" cy="99" r="31" fill="#F8C651" stroke="#fff" stroke-width="4"/>
    <circle cx="150" cy="99" r="23" stroke="#C58C20" stroke-width="2"/>
    <text x="150" y="106" text-anchor="middle" font-family="Inter,sans-serif" font-size="19" font-weight="800" fill="#5A3305">RM</text>
    </g>
  </svg>`;
  /* phone step illustration: phone, SMS bubble with the 6-digit code, verified shield (same style as ART) */
  const PHONE_ART = (w = 160) => `<svg class="ew-art ew-phart" width="${w}" height="${Math.round(w * 0.72)}" viewBox="0 0 200 144" fill="none" aria-hidden="true">
    <defs><linearGradient id="ewpg" x1="70" y1="20" x2="130" y2="132" gradientUnits="userSpaceOnUse"><stop stop-color="#8B5CF0"/><stop offset="1" stop-color="#4B2A9E"/></linearGradient></defs>
    ${artBackdrop}
    <rect x="70" y="18" width="60" height="112" rx="14" fill="url(#ewpg)"/>
    <rect x="76" y="28" width="48" height="92" rx="8" fill="#fff" fill-opacity=".14"/>
    <rect x="92" y="22" width="16" height="3" rx="1.5" fill="#fff" fill-opacity=".45"/>
    <g><rect x="40" y="46" width="86" height="34" rx="12" fill="#fff" stroke="#E9E0FB" stroke-width="2"/><path d="M58 79l-6 9 14-8" fill="#fff"/><path d="M58 79.5l-6 8.5 13-7.5" stroke="#E9E0FB" stroke-width="2" stroke-linejoin="round"/>
      ${[0,1,2,3,4,5].map(i => `<circle cx="${54 + i * 11.6}" cy="63" r="3.6" fill="${i < 4 ? '#5E35B8' : '#C9B6F5'}"/>`).join('')}</g>
    <g><path d="M146 70l18 7v11c0 11-8 19-18 23-10-4-18-12-18-23V77z" fill="#fff" stroke="#E9E0FB" stroke-width="2"/><path d="M139 90l5 5 9-10" stroke="#2FA36B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${artAccents}
  </svg>`;
  const fmtD = d => d.toLocaleString('en-MY', {dateStyle:'medium', timeStyle:'short'});

  /* ---------- styles (reuse wallet tokens; only layout for the new pieces) ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .ew-hero{display:grid; justify-items:center; gap:4px; text-align:center; padding:0 0 2px}
  .ew-hero .t-title{margin:0; max-inline-size:22ch}
  .ew-hero p{margin:0; color:var(--a-ink-2); text-wrap:pretty}
  .ew-art{display:block; margin:0 auto; max-width:100%; height:auto}
  .ew-intro{display:grid; justify-items:center; gap:6px; text-align:center}
  .ew-intro .t-title{margin:6px 0 0}
  .ew-gate-requirements h3{margin:0 0 8px; color:var(--a-ink-2); font:400 14px/20px Inter,sans-serif}
  .ew-gate-requirements .sp-box{padding:4px 12px}
  .ew-gate-requirements .kv{align-items:center; padding-block:8px}
  .ew-gate-check{padding:4px 8px; border-radius:999px; background:#F2EEF8; color:#513D71; font-size:12px}
  .ew-gate-check[data-status="Completed"]{background:#E4F5EC; color:#195D3C}
  .ew-gate-check[data-status="Pending"]{background:#FFF4D8; color:#745014}
  .ew-gate-shortfall{margin:0; text-align:center; color:var(--a-ink-2); text-wrap:pretty}
  .ew-topup-methods{display:grid; gap:8px}
  .ew-topup-methods[role="radiogroup"]{gap:16px}
  .ew-topup-methods h3{margin:0; font:600 15px/20px Inter,sans-serif}
  .ew-topup-methods .pmrow > .ico{flex:none}
  .ew-topup-methods img.pml{object-fit:contain}
  .ew-topup-info{margin:0; color:var(--a-ink-2)}
  .ew-topup-info strong{color:var(--a-ink); font-weight:700}
  .ew-confirm-content{gap:14px; padding-block:4px 16px}
  .ew-confirm-content .ew-hero{gap:6px; padding-block:4px 0}
  .ew-confirm-content .ew-hero .t-title{max-inline-size:none; font-size:24px; line-height:28px; text-wrap:balance}
  .ew-confirm-content .ew-hero p{font-size:15px; line-height:20px}
  .ew-benefits{display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); width:100%; list-style:none; margin:6px 0 0; padding:8px 4px; border-radius:12px; background:var(--a-indigo-100)}
  .ew-benefits li{display:flex; justify-content:center; align-items:center; gap:5px; color:var(--a-ink); font:500 12px/18px Inter,sans-serif}
  .ew-benefits .ico{display:grid; place-items:center; flex:none; width:16px; height:16px; color:var(--a-indigo)}
  .ew-benefits .ico svg{width:16px; height:16px}
  @media (max-width:350px){
    .ew-benefits li{gap:4px; font-size:11px}
  }
  .ew-confirm-phone{display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 12px; border:1px solid var(--a-line); border-radius:16px}
  .ew-confirm-phone small{display:block; color:var(--a-ink-2); font-size:12px}
  .ew-method-summary button{min-height:44px; padding:0 4px; border:0; background:transparent; color:var(--a-indigo); font-weight:700}
  .ew-fee-contribution b{color:#195D3C}
  .ew-method-summary .pmrow{cursor:default}
  .ew-card-error{display:grid; gap:4px; padding:12px; border:1px solid #F7C8C8; border-radius:16px; background:#FDEEEE; color:#922626}
  .ew-confirm-note{margin:0; color:var(--a-ink-2)}
  .ew-activation-actions .btn-tertiary{border:0; color:var(--a-indigo)}
  .screen.ewo{position:absolute; inset:0} .screen.ewo .kpad{position:absolute; left:0; right:0; bottom:0; z-index:4} .screen.ewo .otp-card2{top:124px}
  .ew-otp-dialog{position:absolute; inset:0; z-index:4}
  .ew-phw{display:grid; grid-template-columns:minmax(0,1fr); padding-top:8px}
  .ew-phh{text-align:center; margin:0 0 24px} .ew-phart{margin:0 auto 12px} .ew-phh .t-title{margin:0 0 6px} .ew-phh p{margin:0; text-wrap:balance}
  .ew-fl{position:relative; display:flex; align-items:center; gap:12px; width:100%; min-height:56px; padding:0 14px; border:1px solid var(--a-line); border-radius:12px; background:#fff; text-align:left; font:inherit; box-sizing:border-box}
  .ew-fll{position:absolute; left:12px; top:0; transform:translateY(-50%); padding:0 4px; background:#fff; font:500 12px/16px Inter, sans-serif; color:var(--a-ink-3)}
  .ew-ctry{margin-bottom:20px; cursor:pointer} .ew-ctry b{flex:1; font:500 16px Inter, sans-serif; color:var(--a-ink)} .ew-ctry > svg{width:18px; height:18px; color:var(--a-ink-3); flex:none}
  .ew-num{cursor:text} .ew-num:focus-within{border:1.5px solid var(--a-indigo); padding:0 13.5px} .ew-num:focus-within .ew-fll{color:var(--a-indigo)}
  .ew-num.err, .ew-num.err:focus-within{border:1.5px solid var(--a-error); padding:0 13.5px} .ew-num.err .ew-fll{color:var(--a-error)}
  .ew-dial{flex:none; padding-right:12px; border-right:1px solid var(--a-line); font:500 16px/24px Inter, sans-serif; color:var(--a-ink)}
  .ew-num input{flex:1; min-width:0; height:54px; border:0; outline:0; background:none; font:400 16px Inter, sans-serif; color:var(--a-ink); padding:0}
  .ew-num input::placeholder{color:var(--a-ink-3)}
  .ew-flh{margin:6px 2px 0; font-size:12px; line-height:16px; color:var(--a-ink-3)} .ew-flh.err{color:var(--a-error)}
  .ya-flag, .ew-flag{display:block; width:28px; height:28px; border-radius:50%; overflow:hidden; flex:none; box-shadow:0 0 0 1px rgba(9,20,26,.08)} .ya-flag svg, .ew-flag svg{display:block; width:100%; height:100%}
  .ew-ccl{display:grid; align-content:start}
  .ew-ccrow{display:flex; align-items:center; gap:14px; width:100%; min-height:56px; padding:0 16px; border:0; border-bottom:1px solid var(--a-line); background:#fff; text-align:left; font:inherit; cursor:pointer}
  .ew-ccrow b{flex:1; font:500 16px Inter, sans-serif; color:var(--a-ink)} .ew-ccrow > span:last-child{font:600 15px Inter, sans-serif; color:var(--a-indigo)}
  .ew-ccrow.on{background:var(--a-indigo-100)} .ew-ccrow.on b{font-weight:700}
  .ew-ccrow:focus-visible, .ew-ctry:focus-visible{outline:2px solid var(--a-indigo); outline-offset:-2px}
  .ew-cch{gap:4px} .ew-cch input{flex:1; min-width:0; height:40px; border:0; outline:0; background:none; font:400 16px Inter, sans-serif; color:var(--a-ink)}
  .ew-ccnone{display:grid; justify-items:center; gap:4px; padding:48px 24px; text-align:center} .ew-ccnone b{color:var(--a-ink)} .ew-ccnone span{color:var(--a-ink-3); font-size:14px}
  .ew-otp{position:relative; display:block} .ew-otp input{position:absolute; inset:0; width:100%; height:100%; opacity:0; border:0; font-size:16px; caret-color:transparent}
  .ew-otp:focus-within .otp-boxes span.cur{box-shadow:0 0 0 2px var(--a-indigo-100)}
  .ew-otph{margin:0; min-height:18px}
  .ew-okph{display:inline-flex; align-items:center; gap:4px} .ew-okph svg{width:16px; height:16px; color:#2FA36B}
  .ew-assume{font-size:12px; color:#8A6D00; background:#FFF6D6; border-radius:12px; padding:8px 10px; margin:0}
  .wr-quick-actions + .wr-quick-actions{margin-top:10px}
  .wr-qa6{display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); row-gap:16px; column-gap:8px; margin:12px 16px 0; padding:18px 8px; border:1px solid #ECE7F7; border-radius:20px; background:#fff}
  .wr-qa6-b{display:flex; flex-direction:column; align-items:center; gap:8px; min-width:0; min-height:44px; padding:0; border:0; background:none; font:inherit; color:#1a181b; cursor:pointer}
  .wr-qa6-b > span:last-child{font:500 13px/18px Inter, sans-serif; text-align:center}
  .wr-qa6-ic{display:grid; place-items:center; width:48px; height:48px; border-radius:50%; background:#F4EFFF; color:#4B2A9E; transition:transform .12s, background .12s} .wr-qa6-ic .ico, .wr-qa6-ic svg{width:22px; height:22px}
  .wr-qa6-b:active .wr-qa6-ic{transform:scale(.94); background:#E9DFF8}
  .wr-qa6-b:focus-visible{outline:none} .wr-qa6-b:focus-visible .wr-qa6-ic{outline:2px solid #5E35B8; outline-offset:2px}
  `;
  document.head.appendChild(css);

  /* ---------- YouPage quick actions ----------
     3.2.0: Top up, Rewards, Send, Receive (no Bills / Mobile reload in this version).
     Starting with 3.3.0, the grid includes Bill payment and Mobile reload. */
  const qa = (act, icon, label, extra = '') => `<button type="button" class="wr-quick-action" data-act="${act}"${extra}><span class="wr-quick-icon" aria-hidden="true">${ic(icon)}</span><span class="wr-quick-copy"><b>${label}</b></span></button>`;
  const _home = V.home;
  V.home = () => { const h = _home(); if (!kycOk() || h.indexOf('wr-quick-actions') < 0) return h;
    const t = document.createElement('template'); t.innerHTML = h;
    const row = t.content.querySelector('.wr-quick-actions');
    if (!row) return h;
    if (!fiatWalletEnabled) row.insertAdjacentHTML('afterend', `<div class="wr-quick-actions" role="group" aria-label="Send and receive">${qa('xsOpen', 'xsUp', 'Send')}${qa('xsRecv', 'xsDown', 'Receive')}</div>`);
    else {
      const b = (a, i, l) => `<button type="button" class="wr-qa6-b" data-act="${a}"><span class="wr-qa6-ic" aria-hidden="true">${ic(i)}</span><span>${l}</span></button>`;
      row.outerHTML = `<div class="wr-qa6" role="group" aria-label="Quick actions">${b('walletReferenceTopUp', 'plus', 'Top up')}${b('xsOpen', 'xsUp', 'Send')}${b('xsRecv', 'xsDown', 'Receive')}${b('qaBills', 'bill', 'Bill payment')}${b('qaReload', 'mreload', 'Mobile reload')}${b('qaRewards', 'gift', 'Rewards')}</div>`; }
    return t.innerHTML; };
  Object.assign(A, {
    qaRewards: () => { S.sheet = null; A.rewards ? A.rewards() : go('rewards'); },
    qaBills: () => { S.sheet = null; A.bills(); },
    qaReload: () => { S.sheet = null; A.mreload(); },
  });

  A.ewCryptoRecv = el => { S.wRecv = el.dataset.id; A.xsRecv(); };

  if (!fiatWalletEnabled) {
    A.bills = A.mreload = () => go('home', {replace:true});
    return;
  }

  /* ---------- My money entry ---------- */
  walletEntryRoutes.ewEntry = () => {
    S.moneyWallet = 'all';
    return 'wallets';
  };

  /* ---------- gate: Bills, Mobile reload, Fiat Wallet Receive ---------- */
  const openingActions = {
    bills: A.bills,
    mreload: A.mreload,
    ewRecv: () => go('ewRecv'),
    ewDetail: () => go('ewDetail'),
  };

  const qualifyingMyrtCents = () => {
    const history = [
      ...(SAMPLE_MYRT_ACTIVITY[scen.ewMyrtActivity] || []),
      ...(S.scanPayments || []).map(tx => ({
        status:tx.status,
        cents:tx.funding
          ? tx.funding.parts.reduce((sum, part) => sum + (part.token === 'MYRT' ? Math.round(part.units * 100) : 0), 0)
          : tx.totalCents,
      })),
      ...(S.walletTopUps || []).filter(tx => tx.key === 'MYR' && tx.wallet !== 'fiat')
        .map(tx => ({status:tx.status ?? 'Completed', cents:Math.round(tx.value * 100)})),
    ];
    return history.reduce((sum, tx) => tx.status === 'Completed' ? sum + tx.cents : sum, 0);
  };

  let openingAttempt;
  const continueAfterFreeOpening = () => {
    const next = S.ewNext || 'ewDetail';
    S.ewNext = null;
    // Replace the transient opening screen with the original navigation destination.
    S.screen = S.hist.pop() || 'home';
    openingActions[next]();
    toast('Fiat Wallet activated. No opening fee.');
  };

  const openWithoutFee = (retry = false) => {
    const attempt = {session:S};
    openingAttempt = attempt;
    go('ewOpening', {replace:retry});
    setTimeout(() => {
      if (openingAttempt !== attempt || S !== attempt.session || S.screen !== 'ewOpening') return;
      openingAttempt = null;
      if (scen.ew === 'fail') {
        scen.ew = 'off';
        saveScen();
        go('ewAutoFail', {replace:true});
        return;
      }
      scen.ew = 'on';
      saveScen();
      continueAfterFreeOpening();
    }, 600);
  };

  const gate = next => {
    if (S.screen === 'ewOpening') return;
    if (scen.ewMarket === 'unavailable') { go('ewUnavailable'); return; }
    if (on()) return openingActions[next || 'ewDetail']();
    if (S.ewPending) { go('ewPending'); return; }
    S.ewNext = next;
    if (kycOk() && qualifiesForFreeOpening() && phSaved()) return openWithoutFee();
    S.sheet = 'ewGate';
    render();
  };
  A.bills = () => gate('bills');
  A.mreload = () => gate('mreload');
  const nav = A.nav;
  A.nav = el => el.dataset.to === 'ewRecv' ? gate('ewRecv') : nav(el);

  SHEETS.ewGate = () => {
    const identityStatus = kycOk() ? 'Completed' : ({review:'Pending', rejected:'Rejected'}[scen.kyc] || 'Not started');
    const phoneStatus = phSaved() ? 'Completed' : 'Pending';
    const statusLabel = status => `<b class="ew-gate-check" data-status="${status}">${status}</b>`;
    const free = kycOk() && qualifiesForFreeOpening();
    const shortfall = free ? 0 : FEE - bal();
    const purpose = {
      bills:'Open a Fiat Wallet to pay your bill.',
      mreload:'Open a Fiat Wallet to reload a Malaysian mobile number.',
      ewRecv:'Open a Fiat Wallet to receive ringgit via DuitNow.',
    }[S.ewNext] || 'Receive ringgit via DuitNow, pay bills, and reload Malaysian mobile numbers.';
    return `<div class="grab"></div><div class="stack" style="gap:14px">
      <div class="ew-intro">${ART(144)}<h2 class="t-title">Set up your Fiat Wallet</h2><p class="t-body muted">${purpose}</p></div>
      <section class="ew-gate-requirements" aria-labelledby="ew-gate-requirements-title">
        <h3 id="ew-gate-requirements-title">What you’ll need</h3>
        <div class="kvbox sp-box"><div class="kv"><span>One-time account opening fee</span><b>${free ? 'Waived' : RM(FEE)}</b></div><div class="kv"><span>Identity verification</span>${statusLabel(identityStatus)}</div><div class="kv"><span>Phone verification</span>${statusLabel(phoneStatus)}</div></div>
      </section>
      ${shortfall > 0 ? `<p class="t-caption ew-gate-shortfall">Top up <strong>${RM(shortfall)}</strong> to cover the activation fee.</p>` : ''}
      ${scen.kyc === 'review' ? '<p class="t-caption">Opening is available once your identity is verified.</p>'
        : btn(kycOk() ? 'Continue' : 'Verify identity', 'ewStart')}${btn('Not now', 'closeSheet', {kind:'btn-tertiary'})}</div>`; };

  /* ---------- activation step 1–2: phone number + SMS OTP (verify before paying) ---------- */
  /* countries, formatting and the verified phone live in features/phone/countries.js (shared with App 3.0 Edit profile) */
  const P = window.YA_PHONE; const CC = P.list; const ccOf = P.get; const flagOf = P.flag; const digits = P.digits; const phoneOk = P.ok; const fmtPh = P.fmt; const TAKEN = P.TAKEN;
  const phSaved = () => { const v = P.load(); return v && v.disp ? v.disp : ''; };
  const qualifiesForFreeOpening = () => qualifyingMyrtCents() > FREE_OPENING_THRESHOLD_CENTS;
  V.ewPhone = () => { const f = S.ewPh || (S.ewPh = {cc:'MY', num:'', err:''}); if (!CC.some(x => x[0] === f.cc)) f.cc = 'MY'; const c = ccOf(f.cc); const ok = phoneOk(f.cc, f.num);
    return `<div class="screen bz">${statusBar()}${topBar(ACTIVATION_TITLE)}
    <div class="scroll"><div class="pad16 ew-phw">
      <div class="ew-phh">${PHONE_ART()}<h1 class="t-title">Your phone number</h1><p class="t-body muted">Confirm your country code and enter your phone number. We’ll text you a 6-digit code.</p></div>
      <button class="ew-fl ew-ctry" data-act="ewCcOpen" aria-label="Country: ${esc(c[1])}, ${c[2]}. Change"><span class="ew-fll">Country</span>${flagOf(f.cc)}<b>${esc(c[1])}</b>${ic('chev')}</button>
      <label class="ew-fl ew-num ${f.err ? 'err' : ''}" for="ewNum"><span class="ew-fll">Phone number</span><span class="ew-dial">${c[2]}</span>
        <input id="ewNum" type="tel" inputmode="tel" autocomplete="tel-national" value="${esc(f.num)}" placeholder="${f.cc === 'MY' ? '12-345 6789' : 'Phone number'}" aria-describedby="ewNumH" ${f.busy ? 'disabled' : ''}></label>
      <p class="ew-flh ${f.err ? 'err' : ''}" id="ewNumH">${f.err ? esc(f.err) : 'Use a number that can receive SMS.'}</p>
      <template data-demo-input>${TAKEN.replace(/^(\d{2})(\d{3})(\d{4})$/, '$1-$2 $3')} (Malaysia) is already linked to another Fiat Wallet.</template>
    </div></div>
    <div class="w2foot">${btn(f.busy ? 'Sending code…' : 'Send code', 'ewSend', {disabled: !ok || f.busy, loading: f.busy})}</div></div>`; };
  V.ewCountry = () => { const q = (S.ewCcQ || '').trim().toLowerCase(); const cur = (S.ewPh || {}).cc; const srch = S.ewCcSearch;
    const list = CC.filter(c => !q || (c[1] + ' ' + c[2]).toLowerCase().includes(q));
    const head = srch ? `<div class="topbar ew-cch"><button class="iconbtn" data-act="ewCcSearchX" aria-label="Close search">${ic('back')}</button><input id="ewCcQ" value="${esc(S.ewCcQ || '')}" placeholder="Search country or code" aria-label="Search country or code" autocomplete="off">${q ? `<button class="iconbtn" data-act="ewCcClear" aria-label="Clear search">${ic('close')}</button>` : ''}</div>`
      : `<div class="topbar"><button class="iconbtn" data-act="back" aria-label="Back">${ic('back')}</button><span class="t-headline" style="flex:1; text-align:center">Choose country</span><button class="iconbtn" data-act="ewCcSearch" aria-label="Search">${ic('search')}</button></div>`;
    return `<div class="screen bz">${statusBar()}${head}
    <div class="scroll"><div class="ew-ccl" role="radiogroup" aria-label="Country">${list.map(c => `<button class="ew-ccrow ${cur === c[0] ? 'on' : ''}" role="radio" aria-checked="${cur === c[0]}" data-act="ewCcPick" data-c="${c[0]}">${flagOf(c[0])}<b>${esc(c[1])}</b><span>${c[2]}</span></button>`).join('')
      || `<div class="ew-ccnone"><b>No country found</b><span>Try another name or code.</span></div>`}</div></div></div>`; };
  /* code entry: modal card over the phone-number screen, same pattern as the login OTP (dim, card, toast, keypad) */
  V.ewOtp = () => { const f = S.ewPh; const v = f.otp || ''; const err = f.otpErr; const lock = f.tries >= 5; const t = f.t ?? 30;
    const base = V.ewPhone().replace('<div class="screen bz">', '<div class="screen bz ewo">')
      .replace('<div class="topbar', '<div inert aria-hidden="true" class="topbar')
      .replace('<div class="scroll">', '<div class="scroll" inert aria-hidden="true">')
      .replace('<div class="w2foot">', '<div class="w2foot" inert aria-hidden="true">');
    const modal = `<div class="gs-dim" data-act="noop"></div>
    <div class="ew-otp-dialog" role="dialog" aria-modal="true" aria-labelledby="ewOtpTitle">
    ${f.sent ? `<div class="gs-toast" role="status">${ic('check')}<span>Code sent to your phone by SMS.</span><button data-act="ewToastX" aria-label="Close">${ic('close')}</button></div>` : ''}
    <div class="otp-card2">
      <h2 id="ewOtpTitle">Verify phone number</h2><p>We’ve sent a 6-digit code by SMS to<br><b>${esc(fmtPh(f.cc, f.num))}</b></p>
      <div class="ew-otp">
        <div class="otp-boxes ${err || lock ? 'err' : ''}" aria-hidden="true">${[0,1,2,3,4,5].map(k => `<span class="${k === v.length && !err && !lock ? 'cur' : ''}">${v[k] || ''}</span>`).join('')}</div>
        ${lock ? '' : `<input id="ewOtpIn" aria-label="6-digit verification code" inputmode="numeric" autocomplete="one-time-code" value="${esc(v)}" ${f.busy ? 'readonly' : ''}>`}
      </div>
      <div aria-live="polite">${lock ? '<small class="otp-err">Too many wrong codes. Try again in 10 minutes or change the number.</small>'
        : err ? `<small class="otp-err">That code isn’t right. ${5 - f.tries} ${5 - f.tries === 1 ? 'try' : 'tries'} left.</small>`
        : f.busy ? '<small class="otp-hint">Checking…</small>' : ''}</div>
      ${lock ? '' : t > 0 ? `<small class="otp-rs off">Resend code</small><b class="otp-t" id="ewOtpT">00:${String(t).padStart(2, '0')}</b>` : '<button class="otp-rs" data-act="ewResend">Resend code</button>'}
      <small class="otp-hint">Didn’t get it? Check the number is right and your phone has signal.</small>
      <button class="otp-cancel" data-act="ewChangeNum">Cancel</button>
      ${lock ? '' : '<template data-demo-input>SMS OTP: 123456</template>'}
    </div>
    ${keypad('ewk')}</div>`;
    return base.replace(/<\/div>\s*$/, modal + '</div>'); };
  let ewTimer = null;
  const otpLocks = new Map();
  const otpNumber = f => fmtPh(f.cc, f.num);
  const ewTick = () => { clearInterval(ewTimer); ewTimer = setInterval(() => { const f = S.ewPh; if (S.screen !== 'ewOtp' || !f) { clearInterval(ewTimer); return; }
    f.t = Math.max(0, (f.t ?? 30) - 1); const el = document.getElementById('ewOtpT'); if (f.t === 0) { clearInterval(ewTimer); render(); } else if (el) el.textContent = '00:' + String(f.t).padStart(2, '0'); }, 1000); };
  const keepFocus = (id, pos) => { const el = document.getElementById(id); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch(_){} } };
  document.addEventListener('input', e => { const id = e.target.id, f = S.ewPh;
    if (id === 'ewNum' && f) { f.num = e.target.value.replace(/[^\d\s-]/g, ''); f.err = ''; const pos = e.target.selectionStart; render(); keepFocus('ewNum', pos); }
    if (id === 'ewCcQ') { S.ewCcQ = e.target.value; const pos = e.target.selectionStart; render(); keepFocus('ewCcQ', pos); }
    if (id === 'ewOtpIn' && f && !f.busy && f.tries < 5) { f.otp = e.target.value.replace(/\D/g, '').slice(0, 6); f.otpErr = false; render(); keepFocus('ewOtpIn'); if (f.otp.length === 6) A.ewVerify(); } });

  /* ---------- activation ---------- */
  const topUpMethods = () => PM.filter(method => method.group === 'Card' || method.group === 'Stablecoins');
  const topUpMethod = key => topUpMethods().find(method => method.k === key) || topUpMethods()[0];
  const myrtNote = contribution => `<p class="t-caption ew-topup-info">${contribution
    ? `Your MYRT covers <strong>${RM(contribution)}</strong>. Top up <strong>${RM(FEE - contribution)}</strong>.`
    : `Top up <strong>${RM(FEE)}</strong> to cover the activation fee.`}</p>`;
  const feeNote = () => `<p class="t-caption ew-confirm-note">The fee appears in Transaction History. It doesn’t add to your Fiat Wallet balance.</p>`;
  const methodContent = method => {
    const tokenLogo = window.XS_TOKW?.[method.k.toUpperCase()];
    const logo = tokenLogo ? `<img class="pml" src="${esc(tokenLogo)}" alt="">` : pmIcon(method);
    return `${logo}<span><b>${method.name}</b><small>${method.sub}</small></span>`;
  };

  function activationReview(failed = false) {
    const available = Math.max(0, bal());
    const contribution = Math.min(available, FEE);
    const short = FEE - contribution;
    const method = topUpMethod(S.ewTm);
    const card = method.k === 'card';
    const busy = S.ewBusy;
    const phone = phSaved();

    return `<div class="screen bz">${statusBar()}${topBar(ACTIVATION_TITLE)}
      <div class="scroll"><div class="pad16 stack ew-confirm-content">
        <div class="ew-hero">${failed ? '' : ART(144)}
          <h1 class="t-title">Review and activate</h1>
          <p>Pay the one-time fee to open your Fiat Wallet.</p>
          ${failed ? '' : `<ul class="ew-benefits">${[['xsDown', 'Receive ringgit'], ['bill', 'Pay bills'], ['mreload', 'Mobile reload']].map(([icon, label]) => `<li>${ic(icon)}${label}</li>`).join('')}</ul>`}
        </div>
        ${phone ? `<div class="ew-confirm-phone"><div><small>Phone number</small><b class="ew-okph">${esc(phone)} ${ic('check')}</b></div></div>` : ''}
        <div class="kvbox sp-box">
          <div class="kv"><span>One-time account opening fee</span><b>${RM(FEE)}</b></div>
          ${short ? `<div class="kv ew-fee-contribution"><span>MYRT applied</span><b>${RM(contribution)}</b></div>
            <div class="kv total"><span>${card ? 'Card charge' : method.k.toUpperCase() + ' top-up amount'}</span><b>${RM(short)}</b></div>`
            : '<div class="kv"><span>Pay from</span><b>YouApp Wallet · MYRT</b></div>'}
        </div>
        ${failed ? `<div class="ew-card-error t-body" role="alert"><b>${card ? 'Card declined' : 'Top up failed'}</b>
          <span>Your MYRT hasn’t been used and your wallet isn’t active yet. Try again or pick another method.</span></div>` : ''}
        ${short ? `<section class="ew-topup-methods ew-method-summary" aria-labelledby="ew-topup-method-title">
          <h3 id="ew-topup-method-title">Top-up method</h3>
          <div class="pmlist"><div class="pmrow">${methodContent(method)}
            <button type="button" data-act="ewMethodOpen" aria-label="Change top-up method" ${busy ? 'disabled' : ''}>Change</button></div></div>
        </section>` : ''}
        ${feeNote()}
      </div></div>
      <div class="w2foot ew-activation-actions">${btn(busy ? 'Opening your Fiat Wallet…' : failed ? 'Try again' : short && card ? `Pay ${RM(short)} by card &amp; activate` : short ? `Top up ${RM(short)} &amp; activate` : `Pay ${RM(FEE)} &amp; activate`,
        failed ? 'ewRetry' : 'ewPay', {disabled:busy, loading:busy})}
        ${failed ? btn('Use another method', 'ewMethodOpen', {kind:'btn-tertiary'}) : ''}</div>
    </div>`;
  }

  V.ewConfirm = () => activationReview();
  V.ewTopUpFail = () => activationReview(true);
  V.ewTopUpMethod = () => {
    const selected = topUpMethod(S.ewDraftMethod);
    return `<div class="screen bz">${statusBar()}${topBar('Choose Top-Up Method')}
      <div class="scroll"><div class="pad16 stack ew-confirm-content">
        <div class="stack ew-topup-methods" role="radiogroup" aria-label="Top-up method">
          ${['Card', 'Stablecoins'].map(group => `<section class="ew-topup-methods">
            <h3>${group === 'Card' ? 'Debit or Credit Card' : group}</h3>
            <div class="pmlist">${topUpMethods().filter(method => method.group === group).map(method => `
              <button type="button" class="pmrow ${selected === method ? 'on' : ''}" role="radio" aria-checked="${selected === method}" data-act="ewTm" data-k="${method.k}">
                ${methodContent(method)}<i aria-hidden="true"></i>
              </button>`).join('')}</div>
          </section>`).join('')}
        </div>
        ${myrtNote(Math.max(0, Math.min(bal(), FEE)))}
        ${feeNote()}
      </div></div>
      <div class="w2foot">${btn('Use this method', 'ewMethodApply')}</div>
    </div>`;
  };

  V.ewDone = () => { const r = S.ewRef || 'YA-EW-2611';
    return `<div class="screen bz">${statusBar()}${topBar('Fiat Wallet')}
    <div class="scroll"><div class="success" style="padding-top:4px">${cele()}<h1 class="t-title">Fiat Wallet activated</h1></div>
    <div class="pad16 stack" style="padding-top:10px; gap:10px"><div class="kvbox sp-box">
      <div class="kv"><span>Account opening fee paid</span><b>${RM(FEE)}</b></div>
      <div class="kv"><span>Account number</span><b>${ACCT} <button class="iconbtn sm" data-act="copy" data-v="${ACCT.replace(/ /g,'')}" aria-label="Copy account number">${ic('copy')}</button></b></div>
      ${phSaved() ? `<div class="kv"><span>Phone number</span><b>${esc(phSaved())}</b></div>` : ''}<div class="kv"><span>Paid with</span><b>${S.ewPaidWith || 'YouWallet · MYRT'}</b></div>
      <div class="kv"><span>Reference</span><b>${r}</b></div>
      <div class="kv"><span>Date</span><b>${fmtD(S.ewAt || now())}</b></div></div></div></div>
    <div class="w2foot">${btn({bills:'Continue to Bill Payment', mreload:'Continue to Mobile Reload', ewRecv:'Show DuitNow QR'}[S.ewNext] || 'Done', 'ewResume')}</div></div>`; };

  V.ewOpening = () => `<div class="screen bz">${statusBar()}${topBar(ACTIVATION_TITLE)}
    <div class="scroll"><div role="status">${stateBlock('wallet2', 'Opening your Fiat Wallet…', 'There’s no opening fee.')}</div></div></div>`;

  V.ewAutoFail = () => `<div class="screen bz">${statusBar()}${topBar(ACTIVATION_TITLE)}
    <div class="scroll">${stateBlock('alert', 'We couldn’t open your Fiat Wallet', 'No fee was charged.', `<div class="stack" style="gap:10px; width:100%">${btn('Try again', 'ewAutoRetry')}${btn('Back', 'ewFinish', {kind:'btn-tertiary'})}</div>`)}</div></div>`;

  V.ewFail = () => `<div class="screen bz">${statusBar()}${topBar('Fiat Wallet')}<div class="scroll">${stateBlock('alert', 'We couldn’t open your Fiat Wallet', 'No opening fee was charged. You can try again.', `<div class="stack" style="gap:10px; width:100%">${btn('Try again', 'ewRetry')}${btn('Not now', 'ewFinish', {kind:'btn-tertiary'})}</div>`)}</div></div>`;
  V.ewPending = () => `<div class="screen bz">${statusBar()}${topBar('Fiat Wallet')}
    <div class="scroll"><div role="status">${stateBlock('wallet2', 'Opening is still processing', 'Your opening payment is pending. Check its status here.', btn('Check status', 'ewCheckOpening'))}</div></div></div>`;
  V.ewRefunded = () => `<div class="screen bz">${statusBar()}${topBar('Fiat Wallet')}<div class="scroll">
    ${stateBlock('alert', 'Your opening payment was reversed', 'Your Fiat Wallet is still inactive. The opening payment has been returned to the original funding sources.', btn('Try again', 'ewRetry'))}</div></div>`;
  V.ewUnavailable = () => `<div class="screen bz">${statusBar()}${topBar('Fiat Wallet')}<div class="scroll">
    ${stateBlock('wallet2', 'Fiat Wallet is unavailable', 'Fiat Wallet services are currently offered for eligible accounts in Malaysia.', btn('Back', 'back'))}</div></div>`;

  /* ---------- Fiat Wallet Receive ---------- */
  V.ewRecv = () => { if (!on()) return V.wallets();
    return `<div class="screen bz">${statusBar()}${topBar('Receive to Fiat Wallet')}
    <div class="scroll"><div class="pad16 stack" style="gap:14px; padding-top:8px; padding-bottom:20px">
      <section class="xs-qr"><div class="xs-qrb">${qrSvg(523).replace('Invite QR code', 'Demo DuitNow QR code')}</div>
        <b>${esc(XS_ME.n)}</b><small>DuitNow QR · Scan with a banking or payment app</small></section>
      <div class="xs-addr"><small>Fiat Wallet account number</small><b class="mono">${ACCT}</b>
        <button data-act="copy" data-v="${ACCT.replace(/ /g,'')}">${ic('copy')}Copy number</button></div>
    <div class="xs-acc"><span><b>Ringgit only, by DuitNow</b><small>Demo account and QR. Money received in the live app goes to your Fiat Wallet balance.</small></span></div>
    </div></div>
    <div class="w2foot">${btn(ic('share') + 'Share demo QR', 'ewShareQr', {kind:'btn-secondary'})}</div></div>`; };

  const _reload = V.mreload;
  V.mreload = () => _reload().replace('Paid from your YouWallet.', 'Paid through your Fiat Wallet.');

  /* history: the opening fee shows as −RM50 */
  const _hist = walletScanHistory;
  walletScanHistory = function(){ const list = _hist.apply(this, arguments);
    if (S.ewFeeAt) list.push({id:'ew-fee', m:S.ewFeeAt.toLocaleDateString('en-MY', {month:'short', year:'numeric'}), at:S.ewFeeAt,
      t:'Fiat Wallet opening fee', d:fmtD(S.ewFeeAt), st:'Completed', v:-FEE, ic:'wallet2', kind:'ew'});
    return list.sort((a, b) => b.at - a.at); };
  window.__walletScanHistory = walletScanHistory;
  V.ewFeeReceipt = () => transactionReceipt({
    status:'Paid', currency:'RM', amount:myrt(FEE), subtitle:'Fiat Wallet opening fee',
    payment:[
      {label:'Total paid', value:RM(FEE), total:true},
      ...(S.ewFeeFunding?.topUp > 0 ? [
        S.ewFeeFunding.wallet > 0 && ['YouApp Wallet · MYRT', RM(S.ewFeeFunding.wallet)],
        [S.ewFeeFunding.method + ' top up', RM(S.ewFeeFunding.topUp)],
      ].filter(Boolean) : [['Paid with', S.ewPaidWith?.includes(' + ') ? S.ewPaidWith : 'YouApp Wallet · MYRT']]),
    ],
    reference:S.ewRef, time:S.ewFeeAt && fmtD(S.ewFeeAt),
  });
  walletEntryRoutes.ewFeeReceipt = () => S.ewFeeAt ? 'ewFeeReceipt' : 'txHist';
  const openFeeReceipt = () => go('ewFeeReceipt');
  const openReferenceTx = A.walletReferenceTx;
  A.walletReferenceTx = el => el.dataset.id === 'ew-fee' ? openFeeReceipt() : openReferenceTx(el);
  const openHistoryTx = A.txOpen;
  A.txOpen = el => el.dataset.id === 'ew-fee' ? openFeeReceipt() : openHistoryTx(el);

  function completePaidOpening(funding) {
    if (on()) { A.ewResume(); return; }
    if (!kycOk() || !phSaved() || scen.ewMarket === 'unavailable' || bal() < funding.wallet) {
      scen.ew = 'off';
      saveScen();
      go('ewFail', {replace:true});
      return;
    }
    S.ewFeeFunding = funding;
    S.ewPaidWith = funding.topUp > 0
      ? [funding.wallet > 0 && `MYRT ${myrt(funding.wallet)}`, `${funding.method} ${RM(funding.topUp)}`].filter(Boolean).join(' + ')
      : 'YouApp Wallet · MYRT';
    S.scanTopUpCents = (S.scanTopUpCents || 0) - Math.round(funding.wallet * 100);
    S.ewAt = S.ewFeeAt = now();
    S.ewRef = 'YA-EW-' + String(Date.now()).slice(-6);
    ewTx().unshift({id:'ew-fee', t:'Account opening fee', kind:'fee', v:-FEE, at:S.ewAt});
    scen.ew = 'on';
    saveScen();
    go('ewDone', {replace:true});
  }

  Object.assign(A, {
    ewGate: el => gate(el?.dataset.n || null),
    ewAutoRetry: () => { if (S.screen === 'ewAutoFail') openWithoutFee(true); },
    ewStart: () => {
      S.sheet = null;
      if (!kycOk()) { if (scen.kyc !== 'review') A.kycStart(); return; }
      if (S.ewBusy) return;
      if (phSaved()) return go('ewConfirm');
      S.ewPh = {cc:'MY', num:'', err:'', busy:false};
      go('ewPhone');
    },
    ewMethodOpen: () => {
      if (S.ewBusy || bal() >= FEE) return;
      S.ewDraftMethod = topUpMethod(S.ewTm).k;
      go('ewTopUpMethod');
    },
    ewMethodApply: () => {
      const method = topUpMethod(S.ewDraftMethod).k;
      const changed = method !== topUpMethod(S.ewTm).k;
      S.ewTm = method;
      back();
      if (changed && S.screen === 'ewTopUpFail') {
        scen.ew = 'off';
        saveScen();
        go('ewConfirm', {replace:true});
      }
    },
    ewTm: el => {
      const scrollTop = el.closest('.scroll').scrollTop;
      const restoreFocus = document.activeElement === el;
      S.ewDraftMethod = el.dataset.k;
      render();
      document.querySelector('#phone .scroll').scrollTop = scrollTop;
      if (restoreFocus) document.querySelector('[data-act="ewTm"].on')?.focus({preventScroll:true});
    },
    ewCcOpen: () => { S.ewCcQ = ''; S.ewCcSearch = false; go('ewCountry'); },
    ewCcSearch: () => { S.ewCcSearch = true; render(); keepFocus('ewCcQ'); },
    ewCcSearchX: () => { S.ewCcSearch = false; S.ewCcQ = ''; render(); },
    ewCcClear: () => { S.ewCcQ = ''; render(); keepFocus('ewCcQ'); },
    ewCcPick: el => { const f = S.ewPh; if (f.cc !== el.dataset.c) { f.cc = el.dataset.c; f.err = ''; } S.ewCcSearch = false; S.ewCcQ = ''; back(); setTimeout(() => keepFocus('ewNum'), 50); },
    ewSend: el => { const f = S.ewPh; if ((el && el.getAttribute && el.getAttribute('aria-disabled')) || f.busy || !phoneOk(f.cc, f.num)) return;
      if (otpLocks.get(otpNumber(f)) > Date.now()) { f.err = 'Too many wrong codes. Try again in 10 minutes or use another number.'; render(); return; }
      if (f.cc === 'MY' && digits(f.num) === TAKEN) { f.err = 'This number is linked to another Fiat Wallet. Use a different number.'; render(); return; }
      f.busy = true; render(); setTimeout(() => {
        f.busy = false;
        if (S.ewPh !== f || S.screen !== 'ewPhone') return;
        f.otp = ''; f.otpErr = false; f.tries = 0; f.t = 30; f.sent = true;
        go('ewOtp'); ewTick(); keepFocus('ewOtpIn');
        setTimeout(() => { if (S.ewPh === f && f.sent && S.screen === 'ewOtp') { f.sent = false; render(); } }, 4000);
      }, 700); },
    ewk: el => { const f = S.ewPh; if (!f || f.busy || f.tries >= 5) return; if (f.otpErr) { f.otp = ''; f.otpErr = false; } if ((f.otp || '').length >= 6) return;
      f.otp = (f.otp || '') + el.dataset.k; render(); if (f.otp.length === 6) A.ewVerify(); },
    ewkDel: () => { const f = S.ewPh; if (!f || f.busy) return; f.otp = (f.otp || '').slice(0, -1); f.otpErr = false; render(); },
    ewChangeNum: () => { clearInterval(ewTimer); back(); setTimeout(() => keepFocus('ewNum'), 50); },
    ewResend: () => { const f = S.ewPh; if (f.t > 0 || f.tries >= 5 || f.busy) return;
      f.otp = ''; f.otpErr = false; f.t = 30; f.sent = true; render(); ewTick(); keepFocus('ewOtpIn'); },
    ewToastX: () => { if (S.ewPh) S.ewPh.sent = false; render(); },
    ewVerify: el => { const f = S.ewPh; if ((el && el.getAttribute && el.getAttribute('aria-disabled')) || f.busy || (f.otp || '').length < 6 || f.tries >= 5) return;
      f.busy = true; render(); setTimeout(() => { f.busy = false;
        if (S.ewPh !== f || S.screen !== 'ewOtp') return;
        if (f.otp !== '123456') {
          f.tries = (f.tries || 0) + 1;
          if (f.tries >= 5) {
            otpLocks.set(otpNumber(f), Date.now() + 10 * 60 * 1000);
            clearInterval(ewTimer);
          }
          f.otpErr = true; f.otp = ''; render(); keepFocus('ewOtpIn'); return;
        }
        clearInterval(ewTimer); P.save(f.cc, f.num); const i = S.hist.lastIndexOf('ewPhone'); if (i >= 0) S.hist = S.hist.slice(0, i);
        if (kycOk() && qualifiesForFreeOpening()) { openWithoutFee(true); return; }
        go('ewConfirm', {replace:true});
        toast('Phone number verified.'); }, 600); },
    ewPay: () => {
      if (S.ewBusy || S.ewPending || on() || !kycOk() || !phSaved() || scen.ewMarket === 'unavailable' || S.screen !== 'ewConfirm') return;
      const session = S;
      const wallet = Math.min(FEE, Math.max(0, bal()));
      const tm = topUpMethod(S.ewTm).k;
      const funding = {wallet, topUp:FEE - wallet, method:tm === 'card' ? 'Card' : tm.toUpperCase()};
      S.ewBusy = true;
      render();
      setTimeout(() => {
        session.ewBusy = false;
        if (S !== session || S.screen !== 'ewConfirm' || on() || !kycOk()) return;
        if (scen.ew === 'fail') { go(funding.topUp > 0 ? 'ewTopUpFail' : 'ewFail', {replace:true}); return; }
        if (scen.ew === 'reversed') { go('ewRefunded', {replace:true}); return; }
        if (scen.ew === 'pending') {
          S.ewPending = funding;
          go('ewPending', {replace:true});
          return;
        }
        completePaidOpening(funding);
      }, 1200);
    },
    ewCheckOpening: () => {
      const funding = S.ewPending;
      if (!funding) return;
      S.ewPending = null;
      completePaidOpening(funding);
    },
    ewRetry: () => {
      const retryTopUp = S.screen === 'ewTopUpFail';
      scen.ew = 'off';
      saveScen();
      go('ewConfirm', {replace:true});
      if (retryTopUp) A.ewPay();
    },
    ewResume: () => {
      const next = S.ewNext || 'ewDetail';
      S.ewNext = null;
      S.screen = S.hist.pop() || 'home';
      openingActions[next]();
    },
    ewShareQr: async () => {
      const svg = document.querySelector('.xs-qrb svg')?.cloneNode(true);
      if (!svg) return;
      svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const file = new File([svg.outerHTML], 'demo-duitnow-qr.svg', {type:'image/svg+xml'});
      const payload = {title:'Demo DuitNow QR', files:[file]};
      if (navigator.canShare?.(payload)) {
        try { await navigator.share(payload); return; }
        catch (error) { if (error.name === 'AbortError') return; }
      }
      const href = URL.createObjectURL(file);
      Object.assign(document.createElement('a'), {href, download:file.name}).click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    },
    ewFinish: () => { S.ewNext = null; const i = S.hist.lastIndexOf('ewConfirm'); if (i >= 0) S.hist = S.hist.slice(0, i); back(); },
  });

  /* scenario panel: Fiat Wallet › Not activated also forgets the verified phone, so the phone step can be tested again */
  const _set = window.__set; window.__set = (k, v) => {
    if (k === 'ew') {
      S.ewPending = null;
      if (v === 'off') P.clear();
    }
    if (k === 'ewBalance') S.fiatSpentCents = 0;
    return _set ? _set(k, v) : undefined;
  };
  /* panel state + META */
  const _st = window.__state;
  window.__state = () => Object.assign(_st ? _st() : {}, {fiatWalletContext:S.sheet === 'ewGate' || S.screen === 'wallets' || (S.screen === 'walletItems' && S.walletItems?.id === 'fiat') || isFiatWalletScreen(S.screen), ew: scen.ew || 'off', ewMarket:scen.ewMarket || 'eligible', bal: scen.bal || 'enough', ewBalance:scen.ewBalance || 'default', ewMyrtActivity:scen.ewMyrtActivity || 'none'});
  Object.assign(META, {
    ewPhone:{name:'Fiat Wallet · phone number', ph:1, rules:['Shown when paid activation has no saved verified number. Verify the phone before paying','Country field (flag, name) opens Choose country: full screen, A–Z, flag, name and dial code, search from the header; Malaysia by default','Phone number field shows the dial code before the number','Send code enabled once the number has the right length for that country','Number already linked to another Fiat Wallet: error under the field (demo 12-345 0000)']},
    ewCountry:{name:'Fiat Wallet · choose country', ph:1, rules:['A–Z list with flag, name and dial code; the current country is highlighted','Search icon turns the header into a search field (name or code); no match shows No country found','Tap a country to go back with it selected']},
    ewOtp:{name:'Fiat Wallet · verify phone', ph:1, rules:['Modal card over the phone-number screen, like the login OTP: Code sent toast, 6 boxes, Resend Again after 30 s, Cancel back to the number, keypad; checks automatically at 6 digits','Wrong code: error with tries left; 5 wrong codes lock for 10 minutes','Resend after 30 s; Change number goes back to step 1','Correct code: saves the shared number and opens the RM50 payment step. Later activation uses the saved number. Edit profile › Mobile Number verifies any change']},
    ewOpening:{name:'Opening Fiat Wallet', ph:1, rules:['Existing verified details are used. No opening fee, phone prompt or SMS.']},
    ewAutoFail:{name:'Fiat Wallet · opening failed', ph:1, rules:['No fee was charged. Try again resumes automatic opening.']},
    ewConfirm:{name:ACTIVATION_TITLE, ph:1, rules:['Only needed for Receive (Fiat Wallet), Bill payment and Mobile reload. Scan to Pay does not need it','One-time RM50 account opening fee, not added to balance; shows as −RM50 in history','Paid from MYRT first; if short, top up the rest by debit or credit card or stablecoins (MYRT, USDT, USDC)','Existing KYC covers it, no extra screens','⚠️ Assumption: opening is instant (pending Kevon)']},
    ewTopUpMethod:{name:'Fiat Wallet · Choose Top-Up Method', ph:1, rules:['Use this method applies the selection. Back discards changes.']},
    ewTopUpFail:{name:'Fiat Wallet · Top-up failed', ph:1, rules:['The opening fee and MYRT remain untouched. Retry or choose another method.']},
    ewDone:{name:'Fiat Wallet activated', ph:1, rules:['The fee receipt shows the RM50.00 payment and funding. Continue resumes the original action. Done from My money opens wallet details.']},
    ewFail:{name:'Fiat Wallet · opening failed', ph:1, rules:['The simulated opening failed before a charge. Retry keeps the saved phone number and funding choice.']},
    ewPending:{name:'Fiat Wallet · opening pending', ph:1, rules:['Check status resolves the existing simulated opening attempt. It does not start another charge.']},
    ewRefunded:{name:'Fiat Wallet · payment reversed', ph:1, rules:['The simulated provider confirmed reversal. Fiat Wallet stays inactive and wallet balances are unchanged.']},
    ewUnavailable:{name:'Fiat Wallet · unavailable', ph:1, rules:['This scenario simulates an ineligible market. Provider account eligibility rules require confirmation.']},
    ewDetail:{name:'Fiat Wallet', ph:1, rules:['Balance, DuitNow details, payment actions and history. Bills and reload use Fiat MYR, then MYRT, then card top-up for any shortfall.']},
    ewRecv:{name:'Receive to Fiat Wallet', ph:1, rules:['DuitNow QR and account number with Copy and Share','Crypto wallets keep their own Receive (address QR) without the Fiat Wallet']},
  });
  if (META.home && META.home.rules) META.home.rules.push('Send and Receive tiles (25 Nov) sit below Top up and Rewards, then Bill payment and Mobile reload. Bill payment and Mobile reload use the Fiat Wallet. Verified users with more than RM100 in successful MYRT activity get automatic free opening. Other users see the activation sheet.');
  if (META.wallets && META.wallets.rules) META.wallets.rules.push('Fiat Wallet is in Wallets: Activate when off, balance when on. Its active balance contributes to All and the Ringgit total. Hover or tap a balance segment to see its wallet and RM amount.');
  const walletPanel = renderPanel;
  renderPanel = function(){
    walletPanel();
    const panel = document.getElementById('panel');
    panel?.querySelector('.pgroup')?.insertAdjacentHTML('afterend', `<div class="pgroup"><h2>Fiat Wallet eligibility</h2>
      ${segCtl('Prior successful MYRT activity', 'ewMyrtActivity', MYRT_ACTIVITY_OPTIONS, 'RM100.01 qualifies for free opening. The RM100 scenario also includes refunded, failed and pending activity.')}</div>`);
  };
  try { render(); } catch(e) {}
})();
