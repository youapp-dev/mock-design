/* Interactive wallet screens based on the 19 Nov design. */
(() => {
  const original = {...V};
  const release = new URLSearchParams(location.search).get('version');
  const featureTrip = new URLSearchParams(location.search).get('scenario') === 'feature-trip';
  const unifiedInviteEnabled = release === '3.4.0' && !featureTrip && (new URLSearchParams(location.search).get('release') || release) === '3.4.0';
  const uses330Baseline = release === '3.3.0' || (release === '3.4.0' && !featureTrip);
  const convertEnabled = ['3.3.0', '3.4.0', '3.5.0'].includes(release);
  const walletHistoryEnabled = ['3.3.0', '3.4.0', '3.5.0'].includes(release);
  const templates = new Map();
  const $ = (root, selector) => root.querySelector(selector);
  const $$ = (root, selector) => [...root.querySelectorAll(selector)];
  const format = n => n.toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const amount = n => S.balHide ? '••••' : format(n);
  const ringgit = n => S.balHide ? '••••' : RM(n);
  const inviteLink = () => window.__invites?.personalLink() || `https://youapp.ai/elsaa/${RF_ME.code}`;

  function reference(name) {
    if (!templates.has(name)) {
      const template = document.createElement('template');
      template.innerHTML = walletReferenceFrames[name];
      templates.set(name, template.content.firstElementChild);
    }
    return templates.get(name).cloneNode(true);
  }

  function screen(frame, footer = '') {
    return `<div class="screen wallet-reference">${walletReferenceSymbols}<div class="scroll"${frame.classList.contains('wr-wallet-items') ? ' tabindex="0"' : ''}>${frame.outerHTML}</div>${footer}</div>`;
  }

  function bind(el, act, data = {}, label = '') {
    if (!el) return;
    Object.assign(el.dataset, {act}, data);
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    if (label) el.setAttribute('aria-label', label);
  }

  const click = (root, selector, act, data, label) => bind($(root, selector), act, data, label);
  const nav = (root, selector, to, label) => click(root, selector, 'nav', {to}, label);
  const set = (root, selector, text) => { const el = $(root, selector); if (el) el.textContent = text; };
  const setHTML = (root, selector, html) => { const el = $(root, selector); if (el) el.innerHTML = html; };
  const backButton = frame => click(frame, '.top .tb:first-child', 'back', {}, 'Back');
  const naturalButton = (title, act, icon) => `<button type="button" data-act="${act}">${ic(icon)}${title}</button>`;
  const note = (message, className = 'wr-note') => `<p class="${className}">${message}</p>`;

  document.addEventListener('keydown', event => {
    const button = event.target.closest('.wallet-reference [role="button"]');
    if (button && ['Enter', ' '].includes(event.key) && !event.repeat) {
      event.preventDefault();
      button.click();
    }
  });

  const providers = [
    ['mm', 'MetaMask', 'MM', '#f6851b'], ['okx', 'OKX Wallet', 'OKX', '#121212'],
    ['imtoken', 'imToken', 'iT', '#11a8c9'], ['tp', 'TP Wallet', 'TP', '#2980fe'],
    ['wc', 'Other wallets', '+', '#5e35b8'],
  ];
  for (const [id, name, ini] of providers.slice(1)) {
    W_ALL[id] = {id, name, ini, ext:true, app:id === 'wc' ? 'WalletConnect' : name, hidden:0,
      addr:`0x00000000000000000000000000000000000000${(20 + providers.findIndex(p => p[0] === id)).toString(16)}`,
      tok:id === 'okx' ? {USDC:500} : {}};
  }

  const currencyData = {
    USD:['US dollar', 'US$', '#3c3b6e'], SGD:['Singapore dollar', 'S$', '#ef3340'],
    MYR:['Ringgit', 'RM', '#f5b82e'], EUR:['Euro', '€', '#637be5'],
    JPY:['Japanese yen', '¥', '#b00334'], GBP:['British pound', '£', '#692f96'],
  };
  const currencyFor = token => ({MYRT:'MYR', XSGD:'SGD', GYEN:'JPY', GBPT:'GBP', JPYC:'JPY', TGBP:'GBP',
    EURC:'EUR', EURS:'EUR', EURe:'EUR', EURA:'EUR'})[token] || (RATE[token] === RATE.USDC ? 'USD' : token);
  const currencyInfo = key => currencyData[key] || [TOKN[key] || key, `${key} `, '#957ad1'];
  const fiatWallet = {id:'fiat', name:'Fiat Wallet'};

  function currencies(wallets) {
    const groups = {};
    for (const wallet of wallets) {
      const holdings = wallet === fiatWallet ? [['MYR', fiatWalletBalance()]] : wToks(wallet);
      for (const [token, value] of holdings) {
        if (!value) continue;
        const key = currencyFor(token);
        const group = groups[key] ||= {key, units:0, rm:0, holdings:[]};
        group.units += value;
        group.rm += token === 'MYR' ? value : value * RATE[token];
        group.holdings.push({wallet, token, value});
      }
    }
    return Object.values(groups).sort((a, b) => b.rm - a.rm);
  }

  const referenceCurrency = reference('all');
  const flags = Object.fromEntries(['USD', 'SGD', 'MYR'].map((key, i) =>
    [key, $($$(referenceCurrency, '.cr')[i], 'svg').outerHTML]));
  const topUpFlags = $$(reference('topup'), '.cc svg');
  flags.JPY = topUpFlags[3].outerHTML;
  flags.GBP = topUpFlags[4].outerHTML;
  flags.EUR = '<svg width="38" height="38" viewBox="0 0 40 40" class="flag"><defs><clipPath id="flEUR"><circle cx="20" cy="20" r="20"></circle></clipPath></defs><g clip-path="url(#flEUR)"><rect width="40" height="40" fill="#003399"></rect><polygon points="20.00,6.80 20.53,8.27 22.09,8.32 20.86,9.28 21.29,10.78 20.00,9.90 18.71,10.78 19.14,9.28 17.91,8.32 19.47,8.27" fill="#FFCC00"/><polygon points="25.50,8.27 26.03,9.75 27.59,9.79 26.36,10.75 26.79,12.25 25.50,11.37 24.21,12.25 24.64,10.75 23.41,9.79 24.97,9.75" fill="#FFCC00"/><polygon points="29.53,12.30 30.06,13.77 31.62,13.82 30.38,14.78 30.82,16.28 29.53,15.40 28.23,16.28 28.67,14.78 27.43,13.82 29.00,13.77" fill="#FFCC00"/><polygon points="31.00,17.80 31.53,19.27 33.09,19.32 31.86,20.28 32.29,21.78 31.00,20.90 29.71,21.78 30.14,20.28 28.91,19.32 30.47,19.27" fill="#FFCC00"/><polygon points="29.53,23.30 30.06,24.77 31.62,24.82 30.38,25.78 30.82,27.28 29.53,26.40 28.23,27.28 28.67,25.78 27.43,24.82 29.00,24.77" fill="#FFCC00"/><polygon points="25.50,27.33 26.03,28.80 27.59,28.85 26.36,29.80 26.79,31.31 25.50,30.43 24.21,31.31 24.64,29.80 23.41,28.85 24.97,28.80" fill="#FFCC00"/><polygon points="20.00,28.80 20.53,30.27 22.09,30.32 20.86,31.28 21.29,32.78 20.00,31.90 18.71,32.78 19.14,31.28 17.91,30.32 19.47,30.27" fill="#FFCC00"/><polygon points="14.50,27.33 15.03,28.80 16.59,28.85 15.36,29.80 15.79,31.31 14.50,30.43 13.21,31.31 13.64,29.80 12.41,28.85 13.97,28.80" fill="#FFCC00"/><polygon points="10.47,23.30 11.00,24.77 12.57,24.82 11.33,25.78 11.77,27.28 10.47,26.40 9.18,27.28 9.62,25.78 8.38,24.82 9.94,24.77" fill="#FFCC00"/><polygon points="9.00,17.80 9.53,19.27 11.09,19.32 9.86,20.28 10.29,21.78 9.00,20.90 7.71,21.78 8.14,20.28 6.91,19.32 8.47,19.27" fill="#FFCC00"/><polygon points="10.47,12.30 11.00,13.77 12.57,13.82 11.33,14.78 11.77,16.28 10.47,15.40 9.18,16.28 9.62,14.78 8.38,13.82 9.94,13.77" fill="#FFCC00"/><polygon points="14.50,8.27 15.03,9.75 16.59,9.79 15.36,10.75 15.79,12.25 14.50,11.37 13.21,12.25 13.64,10.75 12.41,9.79 13.97,9.75" fill="#FFCC00"/></g></svg>';
  const flag = key => flags[key] || `<span class="wr-currency-icon">${esc(key)}</span>`;
  const walletLogo = $(reference('all'), '.wc:nth-child(2) .wt').innerHTML;
  const walletLogoFiles = {mm:'metamask', okx:'okx', imtoken:'imtoken', tp:'token-pocket', wc:'wallet-connect'};

  function walletBadge(wallet, size = 24) {
    if (wallet === fiatWallet) return `<span class="wt wr-fiat-badge" style="width:${size}px;height:${size}px" aria-hidden="true">${ic('wallet2')}</span>`;
    const logo = walletLogoFiles[wallet.id];
    if (logo) return `<span class="wt wr-provider-logo" style="width:${size}px;height:${size}px"><img src="reference/wallet-icons/${logo}.svg" alt=""></span>`;
    const provider = providers.find(([id]) => id === wallet.id);
    const isYouApp = wallet.id === 'ya';
    const art = isYouApp ? walletLogo : esc(provider?.[2] || wallet.ini);
    const color = isYouApp ? 'linear-gradient(135deg,#9a6bbf,#3d1c96)' : provider?.[3] || '#5e35b8';
    return `<span class="wt" style="width:${size}px;height:${size}px;background:${color};font-size:${Math.round(size * .34)}px">${art}</span>`;
  }

  const allBalance = () => wList().reduce((total, wallet) => total + wRM(wallet), 0);
  function moneyWallets(includeFiat = fiatWalletEnabled && fiatWalletActive()) {
    const wallets = wList().sort((a, b) => Number(a.ext) - Number(b.ext));
    if (includeFiat) wallets.splice(wallets.findIndex(wallet => wallet.id === 'ya') + 1, 0, fiatWallet);
    return wallets;
  }
  const moneyWalletBalance = wallet => wallet === fiatWallet ? fiatWalletBalance() : wRM(wallet);
  const moneyWalletColors = {ya:'var(--deep)', mm:'#ce6712', fiat:'#087d71', cb:'#1652f0',
    okx:'#262329', imtoken:'#00758b', tp:'#2980fe', wc:'#7052b4'};
  const moneyWalletName = wallet => wallet.id === 'ya' ? 'YouApp Wallet' : wallet.name;
  const dateOf = tx => tx.paidAt.toLocaleString('en-MY', {dateStyle:'medium', timeStyle:'short'});
  const archive = () => TXS.map(tx => ({id:tx.id, merchant:tx.t, status:tx.st, date:tx.d, value:tx.v, wallet:'ya', kind:tx.kind, icon:tx.ic}));
  const receiveStorageKey = `youapp-receive-${release}`;
  const storedReceives = () => walletHistoryEnabled ? JSON.parse(localStorage.getItem(receiveStorageKey) || '[]') : [];
  const received = storedReceives;
  const receiveAmount = tx => `+${tx.units} ${tx.token}`;
  const receiveName = tx => tx.wallet === 'fiat' ? fiatWallet.name
    : tx.wallet === 'wc' ? W_ALL.wc.app : moneyWalletName(W_ALL[tx.wallet]);
  if (walletHistoryEnabled) {
    const save = rows => localStorage.setItem(receiveStorageKey, JSON.stringify(rows));
    window.__receivePreview = {
      open() {
        if (window.__myMoneyPreview) window.__myMoneyPreview.open();
        else A.walletMoneyOpen();
      },
      add(transfers) {
        const rows = new Map(storedReceives().map(tx => [tx.id, tx]));
        for (const tx of transfers) if (!rows.has(tx.id)) rows.set(tx.id, tx);
        save([...rows.values()]);
        const ids = [...new Set([...wIds(), ...transfers.map(tx => tx.wallet).filter(id => W_ALL[id])])];
        if (ids.length !== wIds().length) { scen.wl = ids.join(','); saveScen(); }
        if (['home', 'wallets', 'walletCurrency', 'wDetail', 'walletItems', 'scanHistory', 'txHist'].includes(S.screen) && !S.sheet) render();
      },
      unseen: () => received()
        .filter(tx => !tx.seen && !(S.screen === 'walletReceiveDetail' && S.receiveId === tx.id))
        .map(tx => ({...tx, rm:tx.wallet === 'fiat' ? tx.units : tx.units * RATE[tx.token]})),
      seen(ids) { save(storedReceives().map(tx => ids.includes(tx.id) ? {...tx, seen:true} : tx)); },
      assets: wallet => [...received(), ...(window.__moonReferral?.transfers() || [])].filter(tx => tx.wallet === wallet),
      history: () => received().map(tx => {
        const at = new Date(tx.at);
        return {...tx, at, m:at.toLocaleDateString('en-MY', {month:'short', year:'numeric'}),
          t:tx.title || (tx.wallet === 'fiat' ? 'Fiat deposit received' : 'Crypto received'), d:receiptDate(at), st:'Completed',
          v:tx.wallet === 'fiat' ? tx.units : tx.units * RATE[tx.token],
          currency:tx.token, kind:'receive', ic:'xsDown'};
      }),
      view(ids, error, returnToApp) {
        S.receiveId = ids[0];
        S.receiveDetailError = error;
        S.receiveReturnToApp = returnToApp;
        S.receiveEntry = ids.length > 1 ? 'scanHistory' : 'walletReceiveDetail';
        if (ids.length > 1) A.walletScanHistory();
        else go(S.receiveEntry);
      },
    };
  }
  // Demo outcomes stay separate from credited top ups until the result is known.
  let pendingTopUp, checkTimer;
  const transactions = () => [
    ...walletScanHistory().map(tx => {
      const funding = S.scanPayments?.find(payment => payment.id === tx.id)?.funding;
      return {id:tx.id, merchant:tx.t, status:tx.label || tx.st, date:tx.d, value:tx.v,
        wallet:funding?.wallet || tx.wallet || 'ya', currency:funding?.key || tx.currency, kind:tx.kind, icon:tx.ic, at:tx.at, units:tx.units, token:tx.token};
    }),
    ...archive(),
  ];

  function transactionRow(template, tx, showStatus = false, showSource = true) {
    const row = template.cloneNode(true);
    set(row, ':scope > div:not(.rt) b', tx.merchant);
    const wallet = tx.wallet === 'fiat' ? fiatWallet : W_ALL[tx.wallet];
    const source = tx.kind === 'pay' && tx.wallet === 'ya' ? currencyInfo(tx.currency || 'MYR')[0]
      : wallet && tx.kind === 'receive' ? receiveName(tx) : wallet ? moneyWalletName(wallet) : 'Ringgit';
    const date = tx.date.replace(/\s+(AM|PM)$/i, '\u00a0$1');
    set(row, ':scope > div:not(.rt) small', showSource ? `${date} · ${source}` : date);
    set(row, '.rt b', S.balHide ? '••••' : tx.units && tx.kind === 'receive' ? receiveAmount(tx)
      : (tx.value < 0 ? '−' : '+') + RM(Math.abs(tx.value)));
    const value = $(row, '.rt b');
    value.classList.add('wr-debit');
    value.classList.toggle('pos', tx.value > 0 && !S.balHide);
    if (tx.icon && tx.icon !== 'store') {
      const icon = $(row, '.sq');
      icon.classList.add('l', 'wr-transaction-icon');
      icon.innerHTML = ic(tx.icon);
    }
    const status = tx.status === 'Completed' && tx.kind === 'pay' ? 'Paid' : tx.status;
    const statusLine = $(row, '.rt small');
    if (showStatus && statusLine && status !== 'Paid') {
      statusLine.classList.remove('ok');
      statusLine.textContent = status;
    }
    if (!showStatus && tx.status !== 'Completed') {
      const detail = document.createElement('small');
      detail.textContent = tx.status;
      $(row, '.rt').append(detail);
    }
    if (pendingTopUp && tx.id === pendingTopUp.id && !S.balHide) value.textContent = moneyIn(tx.currency, pendingTopUp.units);
    if (tx.id) bind(row, 'walletReferenceTx', {id:tx.id}, `${tx.merchant}, ${status}`);
    return row;
  }

  function upcomingBookingSection(bookings) {
    const cards = bookings.slice(0, 3).map(booking => {
      const kind = booking.kind === 'service' ? 'Service' : 'Activity';
      const date = new Date(booking.when);
      const dateLabel = Number.isNaN(date.valueOf())
        ? booking.when
        : date.toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'});
      const timeLabel = booking.time?.match(/(?:^|·\s*)(\d{1,2}(?::\d{2})?\s*[AP]M)/i)?.[1];
      const schedule = [dateLabel, timeLabel].filter(Boolean).join(' · ');
      const amountLabel = S.balHide ? '••••' : booking.unit || ringgit(booking.total);
      const guests = booking.kind === 'experience' && booking.guests
        ? `<span class="wr-upcoming-guests">${esc(booking.guests)} ${booking.guests === 1 ? 'guest' : 'guests'}</span>`
        : '';
      const status = booking.status === 'accepted'
        ? `<span class="wr-upcoming-status wr-upcoming-confirmed">Confirmed</span>`
        : `<span class="wr-upcoming-status wr-upcoming-pending">Awaiting host</span>`;
      return `<article class="wr-upcoming-card">
        <img src="${esc(booking.image)}" alt="">
        <div class="wr-upcoming-details">
          <div class="wr-upcoming-meta">
            <span class="wr-upcoming-kind">${kind}</span>
            <span class="wr-upcoming-schedule">${esc(schedule)}</span>
          </div>
          <b class="wr-upcoming-title">${esc(booking.title)}</b>
          <span class="wr-upcoming-place">${esc(booking.place)}</span>
          <div class="wr-upcoming-footer"><b class="wr-upcoming-price">${esc(amountLabel)}</b>${guests || status}</div>
        </div>
      </article>`;
    }).join('');
    return `<section class="wr-upcoming-bookings" aria-labelledby="wr-upcoming-title">
      <div class="wr-upcoming-heading">
        <h2 id="wr-upcoming-title">Upcoming</h2>
        <button type="button" class="wr-upcoming-see-all" data-act="walletUpcomingPlans" data-k="all" aria-label="See all upcoming plans">See All</button>
      </div>
      <div class="wr-upcoming-list">${cards}</div>
    </section>`;
  }

  function receiveScreen(title, content) {
    const frame = reference('connect');
    const bar = $(frame, '.top');
    frame.replaceChildren($(frame, '.sb'), bar);
    frame.dataset.reference = 'receive-transaction';
    set(bar, '.ttl', title);
    click(bar, '.tb:first-child', 'receiveBack', {}, 'Back');
    frame.insertAdjacentHTML('beforeend', `<div class="wr-receive-transaction">${content}</div>`);
    return screen(frame);
  }

  V.walletReceiveDetail = () => {
    const tx = received().find(row => row.id === S.receiveId);
    if (S.receiveDetailError || !tx) return receiveScreen('Transaction Details', `
      <h2>Couldn’t Load Transaction</h2><p>Try loading the transaction again.</p>
      <button class="paybtn" type="button" data-act="retryReceiveDetail">Try Again</button>`);
    return transactionReceipt({
      status:'Confirmed',
      currency:tx.token,
      amount:`+${tx.units.toLocaleString('en-MY', {maximumFractionDigits:20})}`,
      subtitle:tx.title || (tx.wallet === 'fiat' ? 'Fiat deposit received' : 'Crypto received'),
      compact:true,
      back:'receiveBack',
      payment:[
        ['Amount received', receiveAmount(tx)],
        ['Receiving wallet', receiveName(tx)],
      ],
      reference:tx.id,
      time:receiptDate(new Date(tx.at)),
      details:tx.title ? [['Source', 'Moon reward pool']] : [['Network', tx.wallet === 'fiat' ? 'DuitNow' : 'Ethereum']],
    });
  };
  const accountHistory = V.scanHistory;
  V.scanHistory = () => {
    const history = accountHistory();
    return S.receiveReturnToApp && S.receiveEntry === 'scanHistory'
      ? history.replace('data-act="back" aria-label="Back"', 'data-act="receiveBack" aria-label="Back"') : history;
  };
  A.retryReceiveDetail = () => { S.receiveDetailError = false; render(); };
  A.openReceiveDetail = el => {
    S.receiveId = el.dataset.id;
    S.receiveDetailError = false;
    window.__receivePreview.seen([S.receiveId]);
    go('walletReceiveDetail');
  };
  A.receiveBack = () => {
    const returnToApp = S.receiveReturnToApp && S.screen === S.receiveEntry;
    if (returnToApp) S.receiveReturnToApp = false;
    back();
    if (returnToApp) window.parent.__bridge?.('w2', '__back');
  };

  function referralState() {
    const friends = scen.refs === 'none' ? [] : RF_F;
    const history = friends.length ? rfVis() : [];
    const verified = friends.filter(friend => friend.v).length;
    const paying = friends.filter(friend => history.some(entry => entry.n === friend.n)).length;
    return {friends, history, verified, paying, earned:friends.length ? rfL1() : 0};
  }

  function statusTier(frame, selector = '.tier') {
    const badge = $(frame, selector);
    if (!badge) return;
    const crown = $(badge, 'svg')?.outerHTML || ic('crown');
    badge.innerHTML = `${crown} ${T().name}`;
    bind(badge, 'tierInfo', {}, `${T().name} plan benefits`);
  }

  function referralUpsell(row) {
    if (!row) return;
    if (T().key === 'svip') { row.remove(); return; }
    set(row, 'div b', T().key === 'free' ? `Earn ${TIERS.svip.ref / T().ref}x on referrals` : 'Earn more on referrals');
    set(row, 'div small', `SVIP: ${TIERS.svip.ref}% instead of ${T().ref}%`);
    click(row, 'a', 'walletReferencePlan', {key:'svip'});
  }

  function renderProfile(card, profile) {
    $(card, 'img').src = FG.elsa;
    const name = document.createElement('span');
    name.className = 'wr-profile-name';
    name.textContent = profile.name;
    $(card, 'b').firstChild.replaceWith(name);
    const verified = window.__vipReferral?.verified() ?? kycOk();
    if (!verified) $(card, 'b svg')?.remove();
    set(card, 'small', `${profile.handle} · ${verified ? 'ID\u00a0verified' : 'Verify your ID'}`);
  }

  function renderHomeActions(frame) {
    const row = $(frame, '.acts');
    const [topUpIcon, rewardsIcon] = $$(row, 'i').map(icon => icon.innerHTML);
    const rewardsBalance = ringgit(rfBal());
    const rewardsLabel = S.balHide ? 'Rewards balance hidden' : `Rewards balance ${rewardsBalance}`;
    row.className = 'wr-quick-actions';
    row.innerHTML = `
      <button type="button" class="wr-quick-action" data-act="walletReferenceTopUp">
        <span class="wr-quick-icon" aria-hidden="true">${topUpIcon}</span>
        <span class="wr-quick-copy"><b>Top up</b></span>
      </button>
      <button type="button" class="wr-quick-action" data-act="rewards" aria-label="${esc(rewardsLabel)}">
        <span class="wr-quick-icon" aria-hidden="true">${rewardsIcon}</span>
        <span class="wr-quick-copy"><b>Rewards</b><small class="wr-quick-value">${esc(rewardsBalance)}</small></span>
      </button>`;
  }

  const hasExpiredVip = () => T().key === 'free' && scen.vipEnd === 'expired';

  function vipNotice() {
    const expired = hasExpiredVip();
    const state = expired ? 'expired' : vipSoon() ? 'soon' : null;
    if (!state || S.sheet || S.dismissedVipReminder === state) return '';
    return `<aside class="wr-vip-notice" aria-label="VIP membership reminder">
      <button type="button" class="wr-vip-notice-main" data-act="walletVipPlans" data-reminder="${state}">
        <span class="wr-vip-notice-icon" aria-hidden="true">${ic(expired ? 'crown' : 'clock')}</span>
        <span class="wr-vip-notice-copy">
          <strong>${expired ? 'Your VIP has expired' : 'VIP ends in 3 days'}</strong>
          <span>Renew VIP</span>
        </span>
      </button>
      <button type="button" class="wr-vip-dismiss" aria-label="Dismiss VIP reminder" data-act="walletVipDismiss" data-reminder="${state}">${expired ? 'Dismiss' : ic('close')}</button>
    </aside>`;
  }

  V.home = () => {
    const moonWallet = window.__moonReferral?.youPageState();
    if (moonWallet ? moonWallet !== 'active' : !kycOk()) return original.home();
    const frame = reference('youlong');
    backButton(frame);
    nav(frame, '.top .r', 'settings', 'Settings');
    if (prototypeRelease === '3.5.0') {
      const accountMenu = $(frame, '.top .r');
      accountMenu.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
      accountMenu.setAttribute('aria-label', 'Account settings');
    }
    click(frame, '.tabs div:nth-child(2)', 'hostTab');
    const balance = $(frame, '.bal');
    const mainWallet = wMain();
    set(balance, '.lbl0', mainWallet?.id === 'ya' || !mainWallet ? 'YouWallet Balance' : `${moneyWalletName(mainWallet)} Balance`);
    statusTier(balance);
    set(balance, '.amt b', amount(mainWallet ? wRM(mainWallet) : 0));
    const eye = $(balance, '.amt > svg');
    const toggle = document.createElement('span');
    eye.before(toggle);
    toggle.append(eye);
    if (S.balHide) toggle.innerHTML = ic('eyeoff');
    bind(toggle, 'balEye', {}, S.balHide ? 'Show balances' : 'Hide balances');
    const money = currencies(mainWallet ? [mainWallet] : []);
    setHTML(balance, '.st', money.slice(0, 3).map(group => `<i>${flag(group.key)}</i>`).join(''));
    set(balance, '.stl', `${money.length} ${money.length === 1 ? 'currency' : 'currencies'}`);
    click(balance, '.wr-currency-stack', 'walletMoneyOpen', {}, 'See all currencies');
    const carousel = document.createElement('div');
    carousel.className = 'wr-balance-carousel';
    carousel.setAttribute('role', 'group');
    carousel.setAttribute('aria-label', 'Wallet balances');
    balance.before(carousel);
    carousel.append(balance);
    nav(frame, '.scanbtn', 'scan');
    renderHomeActions(frame);
    if (window.__campaign) $(frame, '.wr-quick-actions').insertAdjacentHTML('afterend', window.__campaign.banner());
    const refs = referralState();
    const referral = $(frame, '.invc');
    referral.classList.add('wr-home-referral');
    const moonCard = window.__moonReferral?.homeCard();
    if (moonCard) referral.insertAdjacentHTML('beforebegin', `<div class="pad16">${moonCard}</div>`);
    const vip = window.__vipReferral?.invite();
    set(frame, '.ih b', vip?.headline || `Invite friends, earn ${T().ref}%`);
    set(frame, '.ih small', vip ? `${T().key === 'svip' ? 'Give friends 1 free month' : '1 free month each'} · Earn ${T().ref}% when they pay` : 'Earn when friends pay. They pay nothing extra.');
    nav(frame, '.ih', 'invite');
    $$(frame, '.ist b').forEach((el, index) => { el.textContent = [refs.friends.length, refs.verified, ringgit(refs.earned)][index]; });
    set(frame, '.ist > div:last-child small', 'Referral earnings');
    const tip = $(frame, '.itip');
    const waiting = refs.verified - refs.paying;
    if (waiting) {
      tip.lastChild.textContent = ` ${waiting} verified ${waiting === 1 ? 'friend hasn’t' : 'friends haven’t'} paid yet. Show them how.`;
      nav(frame, '.itip', 'invite');
    } else if (refs.paying) {
      tip.lastChild.textContent = ` ${refs.paying} ${refs.paying === 1 ? 'friend earns' : 'friends earn'} you rewards. View friends.`;
      nav(frame, '.itip', 'invite');
    } else tip.remove();
    $(frame, '.invc .b2').lastChild.textContent = ' Referral QR';
    $(frame, '.invc .b1 svg').setAttribute('stroke', 'currentColor');
    click(frame, '.invc .b2', 'walletReferenceReferralQr');
    click(frame, '.invc .b1', 'walletReferenceShare', {value:inviteLink(), title:'Invite friends to YouApp'});
    referralUpsell($(frame, '.adrow'));
    click(frame, '.sec a', 'walletScanHistory');
    const tx = transactions().find(row => row.kind === 'pay');
    $(frame, '.tx').replaceWith(transactionRow($(frame, '.tx'), tx, true));
    const upcomingBookings = uses330Baseline || release === '3.5.0'
      ? window.parent.YouAppPrototypeWallet?.upcomingBookings?.() || []
      : [];
    if (upcomingBookings.length) {
      $(frame, '.tx').insertAdjacentHTML('afterend', upcomingBookingSection(upcomingBookings));
    }
    const profile = walletProfile();
    renderProfile($(frame, '.prof'), profile);
    click(frame, '.prof a', 'editProfile');
    if (profile.interests) setHTML(frame, '.pas', profile.interests.map(interest => `<span>${esc(interest)}</span>`).join(''));
    if (!$(frame, '.pas').children.length) $(frame, '.pas').remove();
    return screen(frame, vipNotice());
  };

  function chips(frame, container, wallets, selected, action, allTotal) {
    const includeAll = allTotal !== null;
    setHTML(frame, container, `${includeAll ? `<div class="wc all"><span><b>All</b>${ringgit(allTotal)}</span></div>` : ''}${wallets.map(wallet =>
      `<div class="wc">${walletBadge(wallet)}<span><b>${esc(moneyWalletName(wallet))}</b>${ringgit(wRM(wallet))}</span></div>`).join('')}`);
    const ids = [...(includeAll ? ['all'] : []), ...wallets.map(wallet => wallet.id)];
    $$(frame, `${container} .wc`).forEach((el, index) => {
      const id = ids[index];
      el.classList.toggle('on', id === selected);
      el.setAttribute('aria-pressed', id === selected);
      bind(el, action, {id});
    });
  }

  function currencyRow(group) {
    const [name, symbol] = currencyInfo(group.key);
    return `<div class="cr">${flag(group.key)}<div><b>${esc(name)}</b></div><div class="rt"><b>${S.balHide ? '••••' : symbol + format(group.units)}</b><small>${group.key === 'MYR' || S.balHide ? '' : '≈ ' + RM(group.rm)}</small></div>${ic('chev')}</div>`;
  }

  function renderMoneyBreakdown(bar, wallets) {
    const funded = wallets.map(wallet => ({wallet, balance:moneyWalletBalance(wallet)})).filter(({balance}) => balance > 0);
    bar.hidden = S.balHide || !funded.length;
    if (bar.hidden) {
      bar.replaceChildren();
      return;
    }
    bar.removeAttribute('aria-hidden');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Balance by wallet');
    bar.innerHTML = funded.map(({wallet, balance}) => {
      const label = `${moneyWalletName(wallet)} · ${ringgit(balance)}`;
      return `<button class="wr-balance-part" type="button" data-act="walletBalancePart" data-wallet="${esc(wallet.id)}"
        aria-label="${esc(label)}" aria-pressed="false" style="--share:${balance};--wallet-color:${moneyWalletColors[wallet.id] || '#957ad1'}">
        <span aria-hidden="true">${esc(label)}</span></button>`;
    }).join('');
  }

  function clearMoneyBreakdown() {
    document.querySelector('.wr-balance-part[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
  }

  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.wr-balance-part')) clearMoneyBreakdown();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') clearMoneyBreakdown();
  });

  const moneyAvailability = {
    loading:['Loading balances', 'We’re getting your wallet balances and recent activity.', 'clock'],
    offline:['You’re offline', 'Make sure Wi-Fi or mobile data is on before reconnecting.', 'wifi', 'Retry Connection', 'btn-secondary'],
    error:['Couldn’t load My money', 'Reload to see your balances and recent activity.', 'alert', 'Reload My Money', 'btn-primary'],
    incomplete:['Some balances are unavailable', 'Refresh to see a complete total across your wallets.', 'wallet', 'Refresh Balances', 'btn-secondary'],
  };

  V.wallets = () => {
    const availability = redesignMoneyAvailability && moneyAvailability[myMoneyPreview?.id];
    if (availability) {
      const state = myMoneyPreview.id;
      const [title, message, icon, action, buttonKind] = availability;
      const loading = state === 'loading';
      return `<div class="screen wallet-reference wr-money-availability" data-availability-state="${state}">${statusBar()}${topBar('My money')}<div class="scroll">
        <section class="wr-money-availability-content">
          <div class="wr-money-availability-art" data-availability="${state}" aria-hidden="true">
            <img src="assets/redesign-tapir-${state}.png" width="384" height="384" alt="">
            <span class="wr-money-availability-icon">${ic(icon)}</span>
          </div>
          <div class="wr-money-availability-copy" role="${loading ? 'status' : 'alert'}">
            <h1 class="t-title">${title}</h1><p class="t-body">${message}</p>
          </div>
          ${loading ? '<span class="wr-money-availability-progress" aria-hidden="true"></span>' :
            btn(`${ic(state === 'offline' ? 'wifi' : 'refresh')}${action}`, 'myMoneyRetry', {kind:buttonKind})}
        </section>
      </div></div>`;
    }
    const wallets = wList();
    const single = wallets.length === 1 && wHasYa() && !fiatWalletEnabled;
    const selected = fiatWalletEnabled ? null : wallets.find(wallet => wallet.id === S.moneyWallet);
    const allWallets = moneyWallets();
    const allTotal = allWallets.reduce((sum, wallet) => sum + moneyWalletBalance(wallet), 0);
    const active = selected ? [selected] : allWallets;
    const groups = currencies(active);
    const total = selected ? wRM(selected) : allTotal;
    const frame = reference('all');
    frame.classList.add('wr-money');
    backButton(frame);
    click(frame, '.hbtn', 'walletScanHistory', {}, 'Transactions');
    if (selected) set(frame, '.tot2 small', `${moneyWalletName(selected)} balance`);
    setHTML(frame, '.tot2 > div:first-of-type', `<span>RM</span>${amount(total)}`);
    const bar = $(frame, '.bar');
    renderMoneyBreakdown(bar, active);
    const rail = $(frame, '.wx');
    rail.setAttribute('role', 'group');
    rail.setAttribute('aria-label', 'Wallets');
    if (fiatWalletEnabled) {
      const fiatActive = fiatWalletActive();
      const fiatStatus = fiatActive ? ringgit(fiatWalletBalance()) + ' · MYR' : 'Activate';
      const fiatChip = `<button type="button" class="wc wr-fiat-chip${fiatActive ? '' : ' is-inactive'}" data-act="ewGate">
        ${walletBadge(fiatWallet)}<span><b>${fiatWallet.name}</b><span class="wr-fiat-status">${fiatStatus}</span></span></button>`;
      setHTML(frame, '.wcs', `<div class="wc all on" aria-current="true"><span><b>All</b>${ringgit(allTotal)}</span></div>${fiatActive ? fiatChip : ''}
        ${moneyWallets(!fiatActive).map(wallet => wallet === fiatWallet
          ? fiatChip
          : `<button type="button" class="wc" data-act="wOpen" data-id="${esc(wallet.id)}">
            ${walletBadge(wallet)}<span><b>${esc(moneyWalletName(wallet))}</b>${ringgit(wRM(wallet))}</span></button>`).join('')}`);
    } else {
      chips(frame, '.wcs', wallets, selected?.id || (single ? wallets[0].id : 'all'), 'walletMoneyFilter', single ? null : allTotal);
    }
    $(frame, '.wsec a')?.remove();
    $(frame, '.conn')?.remove();
    $(rail, '.wcs').insertAdjacentHTML('beforeend',
      `<button type="button" class="wc" data-act="nav" data-to="walletBooking">${ic('cal')}<span><b>Booking Balance</b>${S.balHide ? '••••' : ringgit(bookingBalance())}</span></button>
      <button type="button" class="wc wr-connect-wallet" data-act="nav" data-to="walletConnect">${ic('plus')}<b>Connect other wallet</b></button>`);
    const list = $(frame, '.lst');
    list.innerHTML = `<div class="grp">${single ? 'In YouApp Wallet' : 'Currencies'} · ${groups.length}</div>${groups.map(currencyRow).join('') || note('No balance in this wallet yet.', 'wr-empty')}`;
    $$(list, '.cr').forEach((el, index) => bind(el, 'walletCurrencyOpen', {key:groups[index].key}));
    click(frame, '.sec a', 'walletScanHistory');
    const sample = $(frame, '.tx');
    const recent = myMoneyPreview?.id === 'no-recent' ? [] :
      transactions().filter(tx => active.some(wallet => wallet.id === tx.wallet)).slice(0, 4);
    $(frame, '.adrow')?.remove();
    if (recent.length) {
      sample.before(...recent.map(tx => transactionRow(sample, tx)));
    } else {
      sample.before(Object.assign(document.createElement('p'), {className:'wr-empty', textContent:'No transactions in this wallet yet.'}));
    }
    for (const row of $$(frame, '.tx:not([data-act])')) row.remove();
    set(frame, '.disc span', 'Your money stays in your own wallets. Totals in RM are estimates.');
    const topUpButton = $(frame, '.fix .b1');
    if (selected?.ext) topUpButton.lastChild.textContent = ' Top up YouApp Wallet';
    if (myMoneyEnabled && !wHasYa()) {
      topUpButton.outerHTML = '<button type="button" class="b1" data-act="wCreateYa">Create YouApp Wallet</button>';
    } else {
      bind(topUpButton, 'walletReferenceTopUp');
    }
    return screen(frame);
  };

  function walletDetailFrame(name, title) {
    const frame = reference('all');
    frame.className = 'wr-frame';
    frame.dataset.reference = name;
    frame.replaceChildren($(frame, '.sb'), $(frame, '.top'));
    $(frame, '.hbtn').remove();
    backButton(frame);
    set(frame, '.ttl', title);
    return frame;
  }

  function assetHoldingRow(token, value, name, nameFirst = false) {
    const logo = window.XS_TOKW?.[token];
    const tokenName = TOKN[token] || name || token;
    const estimate = !S.balHide && value > 0 && Number.isFinite(RATE[token]) ? `<small>≈ ${ringgit(value * RATE[token])}</small>` : '';
    const quantity = value.toLocaleString('en-MY', {minimumFractionDigits:2, maximumFractionDigits:value < 1 ? 6 : 2});
    const balance = token === 'MYR' ? RM(value) : `${quantity} ${esc(token)}`;
    return `<li><div class="wr-asset-row" data-token="${esc(token)}">
      <span class="wr-asset-icon" aria-hidden="true">${token === 'MYR' ? flag('MYR') : logo ? `<img src="${logo}" alt="">` : esc(token)}</span>
      <span class="wr-asset-name"><b>${esc(nameFirst ? tokenName : token)}</b>${tokenName !== token ? `<small>${esc(nameFirst ? token : tokenName)}</small>` : ''}</span>
      <span class="wr-asset-value"><b>${S.balHide ? '••••' : balance}</b>${estimate}</span>
    </div></li>`;
  }

  V.walletCurrency = () => {
    const selected = fiatWalletEnabled ? null : wList().find(wallet => wallet.id === S.moneyWallet);
    const key = S.moneyCurrency;
    const title = key ? currencyInfo(key)[0] : 'Currency';
    const group = currencies(selected ? [selected] : moneyWallets()).find(entry => entry.key === key);
    const frame = walletDetailFrame('currency', title);
    frame.classList.add('wr-currency-detail');
    if (!group) {
      frame.insertAdjacentHTML('beforeend', note('No balance in this currency yet.', 'wr-empty'));
      return screen(frame);
    }

    const holdingsByWallet = new Map();
    for (const holding of group.holdings) {
      const id = holding.wallet.id;
      if (!holdingsByWallet.has(id)) holdingsByWallet.set(id, []);
      holdingsByWallet.get(id).push(holding);
    }
    const currencyBalance = units => S.balHide ? '••••' : moneyIn(key, units);
    const walletCount = holdingsByWallet.size;
    const balanceLabel = selected ? 'Wallet balance' : 'Total balance';
    const estimate = key === 'MYR' || S.balHide ? '' : `<span class="wr-asset-estimate">≈ ${ringgit(group.rm)} <span>estimated</span></span>`;
    frame.insertAdjacentHTML('beforeend', `<section class="wr-asset-summary" aria-label="${balanceLabel}">
      <div class="wr-asset-summary-top"><small>${balanceLabel}</small><span>${walletCount} ${walletCount === 1 ? 'wallet' : 'wallets'}</span></div>
      <strong class="wr-asset-total">${esc(currencyBalance(group.units))}</strong>${estimate}
    </section>
    <div class="wr-asset-holdings">${[...holdingsByWallet.values()].map(holdings => {
      const {wallet} = holdings[0];
      const walletName = moneyWalletName(wallet);
      const subtotal = holdings.reduce((sum, holding) => sum + holding.value, 0);
      const subtotalBalance = currencyBalance(subtotal);
      return `<section class="wr-asset-wallet" aria-labelledby="wr-asset-wallet-${wallet.id}">
        <header>
          <span aria-hidden="true">${walletBadge(wallet, 28)}</span>
          <h2 id="wr-asset-wallet-${wallet.id}">${esc(walletName)}</h2>
          <button type="button" class="wr-asset-wallet-open" data-act="${wallet === fiatWallet ? 'ewGate' : 'wOpen'}" data-id="${esc(wallet.id)}" aria-label="Open ${esc(walletName)} details, balance ${S.balHide ? 'hidden' : esc(subtotalBalance)}">
            <strong>${esc(subtotalBalance)}</strong>${ic('chev')}
          </button>
        </header>
        ${wallet === fiatWallet ? '' : `<ul>${holdings.map(({token, value}) => assetHoldingRow(token, value)).join('')}</ul>`}
      </section>`;
    }).join('')}</div>`);
    return screen(frame);
  };

  function alternateMainWallet(id) {
    const alternatives = wList().filter(wallet => wallet.id !== id);
    return alternatives.find(wallet => !wallet.ext) || alternatives[0];
  }

  const walletPreviewLimit = 3;
  const walletListBatch = 20;
  const assetCurrencyNames = new Intl.DisplayNames('en-MY', {type:'currency'});

  function walletAssetItems(wallet) {
    const isFiat = wallet === fiatWallet;
    const holdings = isFiat ? [['MYR', fiatWalletBalance(), 'Ringgit']] : wToks(wallet);
    const heldTokens = new Set(holdings.map(([token]) => token.toUpperCase()));
    const otherTokens = isFiat ? [] : Object.entries(seraTokenCurrencies)
      .filter(([token]) => !heldTokens.has(token))
      .map(([token, currency]) => [token, 0, assetCurrencyNames.of(currency)]);
    return [...holdings, ...otherTokens];
  }

  const walletAssetRows = items => items.map(([token, value, name]) => assetHoldingRow(token, value, name)).join('');

  function walletSeeAll(wallet, kind, title) {
    return `<button type="button" class="wr-wallet-see-all" data-act="walletItemsOpen" data-id="${esc(wallet.id)}" data-kind="${kind}" aria-label="See all ${title}">See all${ic('chev')}</button>`;
  }

  function walletAssets(wallet) {
    const assets = walletAssetItems(wallet);
    const expanded = !S.walletAssetsCollapsed?.[wallet.id];
    return `<section class="wr-asset-wallet wr-wallet-assets" aria-labelledby="wr-wallet-assets">
      <h2 id="wr-wallet-assets"><button type="button" class="wr-assets-toggle" data-act="walletAssetsToggle" data-id="${esc(wallet.id)}" aria-expanded="${expanded}" aria-controls="wr-wallet-assets-content">
        <span>Assets</span><small>${assets.length} ${assets.length === 1 ? 'asset' : 'assets'}</small>${ic('chevdown')}
      </button></h2>
      <div id="wr-wallet-assets-content"${expanded ? '' : ' hidden'}>
        <ul>${walletAssetRows(assets.slice(0, walletPreviewLimit))}</ul>
        ${assets.length > walletPreviewLimit ? walletSeeAll(wallet, 'assets', 'assets') : ''}
      </div>
    </section>`;
  }

  function walletHistoryItems(wallet) {
    const isFiat = wallet === fiatWallet;
    const fiatRows = isFiat ? (S.ewTx || []).map(tx => ({
      id:tx.receiptId || tx.id, merchant:tx.t, date:receiptDate(new Date(tx.at)), value:tx.v, status:'Completed',
      icon:tx.v > 0 ? 'xsDown' : 'receipt', at:new Date(tx.at), kind:tx.kind || (tx.v > 0 ? 'receive' : 'pay'), currency:'MYR',
    })) : [];
    const walletRows = transactions().filter(tx => tx.wallet === wallet.id);
    return isFiat ? [...fiatRows, ...walletRows].sort((a, b) => b.at - a.at) : walletRows;
  }

  function walletHistoryRows(items) {
    const template = $(reference('all'), '.tx');
    return items.map(tx => `<li>${transactionRow(template, tx, false, false).outerHTML}</li>`).join('');
  }

  function walletHistory(wallet) {
    const rows = walletHistoryItems(wallet);
    return `<section class="wr-asset-wallet wr-wallet-history" aria-labelledby="wr-wallet-history">
      <header><h2 id="wr-wallet-history">Transaction history</h2></header>
      ${rows.length ? `<ul>${walletHistoryRows(rows.slice(0, walletPreviewLimit))}</ul>`
        : note('No transactions yet.', 'wr-history-empty')}
      ${rows.length > walletPreviewLimit ? walletSeeAll(wallet, 'history', 'transactions') : ''}
    </section>`;
  }

  const walletListTypes = {pay:'Payment', top:'Top Up', send:'Send', receive:'Receive', convert:'Swap',
    book:'Booking', bill:'Bill Payment', reload:'Mobile Reload', fee:'Fee', ap:'Red Packet', sub:'Subscription'};
  const walletListType = tx => walletListTypes[tx.kind] || 'Other';
  const walletListDate = tx => tx.at || new Date(tx.date.replace(',', ''));
  const walletMonthFormat = new Intl.DateTimeFormat('en-MY', {month:'long', year:'numeric'});
  const walletRowDateFormat = new Intl.DateTimeFormat('en-MY', {day:'numeric', month:'short'});
  const walletMonthKey = date => date.getFullYear() * 12 + date.getMonth();
  const walletHistoryFilters = {sort:'', type:'', status:'', from:'', to:''};

  function walletFullHistoryRows(items, start, end) {
    const template = $(reference('all'), '.tx');
    return items.slice(start, end).map((tx, offset) => {
      const date = walletListDate(tx);
      const previous = items[start + offset - 1];
      const validDate = Number.isFinite(+date);
      const heading = validDate && (!previous || walletMonthKey(date) !== walletMonthKey(walletListDate(previous)))
        ? `<h3 class="wr-wallet-list-month">${esc(walletMonthFormat.format(date))}</h3>` : '';
      const row = transactionRow(template, tx, false, false);
      if (tx.status !== 'Completed') row.dataset.status = tx.status;
      const time = tx.date.match(/\d{1,2}:\d{2}(?:\s*[AP]M)?$/i)?.[0];
      set(row, ':scope > div:not(.rt) small', [validDate ? walletRowDateFormat.format(date) : tx.date, time, walletListType(tx), tx.currency].filter(Boolean).join(' · '));
      return `<li>${heading}${row.outerHTML}</li>`;
    }).join('');
  }

  function walletHistoryMatches(tx, view, query) {
    const date = walletListDate(tx);
    const from = view.from && new Date(view.from + 'T00:00:00');
    const to = view.to && new Date(view.to + 'T23:59:59.999');
    return (!view.type || view.type === walletListType(tx)) && (!view.status || view.status === tx.status)
      && (!from || date >= from) && (!to || date <= to)
      && (!query || [tx.merchant, walletListType(tx), tx.currency, tx.status].join(' ').toLowerCase().includes(query));
  }

  function walletList(view) {
    const wallet = view.id === fiatWallet.id
      ? (fiatWalletActive() ? fiatWallet : null)
      : wList().find(entry => entry.id === view.id);
    if (!wallet) return null;
    const assets = view.kind === 'assets';
    const allItems = assets ? walletAssetItems(wallet) : walletHistoryItems(wallet);
    const enhanced = assets ? myMoneyEnabled : walletHistoryEnabled;
    if (enhanced && !assets) allItems.sort((a, b) =>
      view.sort === 'oldest' ? walletListDate(a) - walletListDate(b) : walletListDate(b) - walletListDate(a));
    const query = view.query?.trim().toLowerCase();
    const matches = !enhanced ? allItems : assets
      ? allItems.filter(([token, , name]) => !query || token.toLowerCase().includes(query) ||
        (name || TOKN[token] || '').toLowerCase().includes(query))
      : allItems.filter(tx => walletHistoryMatches(tx, view, query));
    const items = !assets && enhanced && view.month
      ? matches.filter(tx => String(walletMonthKey(walletListDate(tx))) === view.month) : matches;
    const months = new Map();
    if (!assets && enhanced) for (const tx of allItems) {
      const date = walletListDate(tx);
      if (Number.isFinite(+date)) months.set(String(walletMonthKey(date)), walletMonthFormat.format(date));
    }
    return {
      title:assets ? 'Assets' : 'Transaction history',
      name:moneyWalletName(wallet),
      items, allItems, assets, enhanced, months,
      renderRows:(!assets && enhanced)
        ? (start, end) => walletFullHistoryRows(items, start, end)
        : (start, end) => assets && myMoneyEnabled
          ? items.slice(start, end).map(([token, value, name]) => assetHoldingRow(token, value, name, true)).join('')
          : (assets ? walletAssetRows : walletHistoryRows)(items.slice(start, end)),
    };
  }

  function walletListControls(view, list) {
    const label = list.assets ? 'Search assets' : 'Search transactions';
    return `<div class="wr-wallet-list-search">
      <label for="wr-wallet-search" aria-label="${label}">${ic('search')}</label>
      <input id="wr-wallet-search" type="search" aria-label="${label}" placeholder="${list.assets ? 'Search by name or symbol' : label}" value="${esc(view.query || '')}">
      <button type="button" data-act="walletListClearSearch" aria-label="Clear search"${view.query ? '' : ' hidden'}>${ic('close')}</button>
      ${list.assets ? '' : `<button class="wr-wallet-filter-toggle${walletHasFilters(view) ? ' active' : ''}" type="button" data-act="walletFiltersOpen" aria-label="${walletFilterLabel(view)}" aria-haspopup="dialog">${ic('sliders')}</button>`}
    </div>`;
  }

  function walletMonthOptions(view, list) {
    return [['', 'All months'], ...list.months].map(([key, label]) =>
      `<button type="button" data-act="walletMonthSelect" data-month="${key}" aria-pressed="${(view.month || '') === key}">${esc(label)}</button>`).join('');
  }

  const walletHasFilters = view => Object.keys(walletHistoryFilters).some(field => view[field]);
  const walletFilterLabel = view => walletHasFilters(view) ? 'Sort and filter (active)' : 'Sort and filter';

  function walletFilterSheet(view, list) {
    const choices = (field, title, values) => `<fieldset><legend>${title}</legend><div class="wr-wallet-filter-options">
      ${values.map(([value, label]) => `<label><input type="radio" name="${field}" value="${esc(value)}"${(view[field] || '') === value ? ' checked' : ''}>
        <span>${esc(label)}</span></label>`).join('')}</div></fieldset>`;
    const options = (all, values) => [['', all], ...[...new Set(values.filter(Boolean))].sort().map(value => [value, value])];
    return `<dialog class="wr-wallet-list-filters" aria-labelledby="wr-wallet-filter-title">
      <form>
        <header><h2 id="wr-wallet-filter-title">Sort &amp; Filter</h2><button type="button" data-act="walletFiltersClose" aria-label="Close filters" autofocus>${ic('close')}</button></header>
        <div class="wr-wallet-filter-panel">
        ${choices('type', 'Type', options('All types', list.allItems.map(walletListType)))}
        <fieldset><legend>Date range</legend><div class="wr-wallet-date-range">
          <label>From<input type="date" name="from" value="${esc(view.from || '')}"></label>
          <label>To<input type="date" name="to" value="${esc(view.to || '')}"></label>
        </div></fieldset>
        ${choices('status', 'Status', options('All statuses', list.allItems.map(tx => tx.status)))}
        ${choices('sort', 'Sort by', [['', 'Newest first'], ['oldest', 'Oldest first']])}
        </div>
        <footer>${btn('Reset', 'walletFiltersReset', {kind:'btn-secondary', data:'type="button"'})}${btn('Apply Filters', 'walletFiltersApply', {data:'type="submit"'})}</footer>
      </form></dialog>`;
  }

  function walletListResults(view, list) {
    const month = list.months.get(view.month);
    const clearMonth = month ? `<button type="button" class="wr-wallet-month-clear" data-act="walletMonthSelect" data-month="" aria-label="Clear month filter, ${esc(month)}">${esc(month)}${ic('close')}</button>` : '';
    if (list.items.length) return `${clearMonth}<ul class="wr-wallet-list-rows">${list.renderRows(0, view.limit)}</ul>`;
    if (!list.enhanced || !list.allItems.length) return note(list.assets ? 'No assets yet.' : 'No transactions yet.', 'wr-history-empty');
    const message = list.assets ? 'No matching assets. Try another name or symbol.' : 'No matching transactions. Try another search or change your filters.';
    return `${clearMonth}${note(message, 'wr-history-empty')}${btn(list.assets ? 'Clear Search' : 'Reset Filters', 'walletListReset', {kind:'btn-secondary'})}`;
  }

  V.walletItems = () => {
    const view = S.walletItems;
    const list = view && walletList(view);
    if (!list) return V.wallets();
    const frame = walletDetailFrame('walletitems', list.title);
    frame.classList.add('wr-wallet-items');
    if (list.enhanced) frame.classList.add('wr-wallet-items-enhanced');
    click(frame, '.top .tb:first-child', 'walletItemsBack', {}, 'Back');
    const header = document.createElement('header');
    header.className = 'wr-wallet-list-header';
    header.append(...frame.children);
    frame.append(header);
    const hasHistoryControls = list.enhanced && !list.assets && list.allItems.length;
    if (hasHistoryControls) {
      const showMonths = list.months.size && view.scrollTop > 0;
      frame.classList.add('wr-wallet-history-list');
      header.insertAdjacentHTML('beforeend', `<div class="wr-wallet-history-tools">
        <h2 id="wr-wallet-list-name">${esc(list.name)}</h2>
        ${walletListControls(view, list)}
        ${list.months.size ? `<div class="wr-wallet-month-reveal${showMonths ? ' expanded' : ''}">
          <div class="wr-wallet-months" role="group" aria-label="Filter by month"${showMonths ? '' : ' inert'}>${walletMonthOptions(view, list)}</div>
        </div>` : ''}
      </div>`);
      frame.insertAdjacentHTML('beforeend', walletFilterSheet(view, list));
    }
    const position = view.scrollTop;
    requestAnimationFrame(() => {
      if (S.screen !== 'walletItems' || S.walletItems !== view) return;
      const scroll = document.querySelector('#phone .scroll');
      if (scroll?.querySelector('.wr-wallet-items')) {
        if (position > 0) scroll.scrollTop = position;
        syncWalletMonthReveal(scroll);
        const month = scroll.querySelector('.wr-wallet-months [aria-pressed="true"]');
        if (month) month.parentElement.scrollLeft = month.offsetLeft - month.parentElement.offsetLeft;
      }
    });
    frame.insertAdjacentHTML('beforeend', `<div class="wr-asset-holdings">
      <section class="wr-asset-wallet wr-wallet-history" aria-labelledby="wr-wallet-list-name">
        ${hasHistoryControls ? '' : `<header><h2 id="wr-wallet-list-name">${esc(list.name)}</h2></header>`}
        ${list.enhanced && list.assets ? walletListControls(view, list) : ''}
        <div class="wr-wallet-list-count" role="status">${list.enhanced && list.allItems.length ? walletResultCount(list) : ''}</div>
        <div class="wr-wallet-list-results">${walletListResults(view, list)}</div>
      </section>
    </div>`);
    return screen(frame);
  };
  META.walletItems = {name:'Wallet list', ph:1, rules:['Scroll to load more items for the selected wallet.']};

  function walletResultCount(list) {
    const count = list.items.length;
    return `${count} ${list.assets ? (count === 1 ? 'asset' : 'assets') : (count === 1 ? 'transaction' : 'transactions')}`;
  }

  function updateWalletList(changes) {
    const view = S.walletItems;
    Object.assign(view, changes, {limit:walletListBatch, scrollTop:0});
    const list = walletList(view);
    const frame = document.querySelector('.wr-wallet-items');
    frame.querySelector('.wr-wallet-list-count').textContent = walletResultCount(list);
    frame.querySelector('.wr-wallet-list-results').innerHTML = walletListResults(view, list);
    const clearSearch = frame.querySelector('[data-act="walletListClearSearch"]');
    if (clearSearch) clearSearch.hidden = !view.query;
    const toggle = frame.querySelector('[data-act="walletFiltersOpen"]');
    if (toggle) {
      toggle.setAttribute('aria-label', walletFilterLabel(view));
      toggle.classList.toggle('active', walletHasFilters(view));
    }
    const months = frame.querySelector('.wr-wallet-months');
    if (months && Object.hasOwn(changes, 'sort')) months.innerHTML = walletMonthOptions(view, list);
    if (months) for (const month of months.children) {
      month.setAttribute('aria-pressed', String(month.dataset.month === (view.month || '')));
    }
    const scroll = frame.closest('.scroll');
    scroll.scrollTop = 0;
    syncWalletMonthReveal(scroll);
  }

  document.addEventListener('input', event => {
    if (S.screen === 'walletItems' && event.target.id === 'wr-wallet-search') updateWalletList({query:event.target.value});
  });

  function clearWalletSearch(changes) {
    const search = document.getElementById('wr-wallet-search');
    search.value = '';
    updateWalletList({...changes, query:''});
    search.focus({preventScroll:true});
  }

  A.walletListClearSearch = () => clearWalletSearch();
  A.walletListReset = () => clearWalletSearch({...walletHistoryFilters, month:''});
  A.walletMonthSelect = el => {
    const keyboardFocus = el.matches(':focus-visible');
    updateWalletList({month:el.dataset.month});
    if (keyboardFocus) {
      (document.querySelector('.wr-wallet-month-clear') || document.getElementById('wr-wallet-search')).focus({preventScroll:true});
    }
  };
  function fillWalletFilterForm(form, filters) {
    for (const input of form.querySelectorAll('input')) {
      const value = filters[input.name] || '';
      if (input.type === 'radio') input.checked = input.value === value;
      else input.value = value;
    }
    form.elements.to.setCustomValidity('');
  }

  A.walletFiltersOpen = el => {
    const dialog = el.closest('.wr-wallet-items').querySelector('dialog');
    fillWalletFilterForm(dialog.querySelector('form'), S.walletItems);
    dialog.showModal();
  };
  A.walletFiltersClose = el => el.closest('dialog').close();
  A.walletFiltersReset = el => fillWalletFilterForm(el.closest('form'), walletHistoryFilters);
  A.walletFiltersApply = el => {
    const form = el.closest('form');
    const filters = Object.fromEntries(new FormData(form));
    form.elements.to.setCustomValidity(filters.from && filters.to && filters.from > filters.to ? 'Choose an end date on or after the start date.' : '');
    if (!form.reportValidity()) return;
    el.closest('dialog').close();
    updateWalletList(filters);
  };
  document.addEventListener('submit', event => {
    if (!event.target.closest('.wr-wallet-list-filters')) return;
    event.preventDefault();
    A.walletFiltersApply(event.target.querySelector('[data-act="walletFiltersApply"]'));
  });
  document.addEventListener('click', event => {
    const dialog = event.target;
    if (!dialog.matches?.('.wr-wallet-list-filters[open]')) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientY < bounds.top) dialog.close();
  });

  A.walletItemsOpen = el => {
    const {id, kind} = el.dataset;
    const overviewScroll = el.closest('.scroll').scrollTop;
    S.walletItems = {id, kind, limit:walletListBatch, scrollTop:0, overviewScroll};
    go('walletItems');
    const scroll = document.querySelector('#phone .scroll');
    scroll.focus({preventScroll:true});
  };

  A.walletItemsBack = () => {
    const {kind, overviewScroll} = S.walletItems;
    back();
    const scroll = document.querySelector('#phone .scroll');
    const button = scroll?.querySelector(`.wr-wallet-see-all[data-kind="${kind}"]`);
    if (!button) return;
    scroll.scrollTop = overviewScroll;
    button.focus({preventScroll:true});
  };

  function syncWalletMonthReveal(scroll) {
    const reveal = scroll.querySelector('.wr-wallet-month-reveal');
    if (!reveal) return;
    const rail = reveal.firstElementChild;
    const visible = scroll.scrollTop > 0;
    if (!visible && rail.contains(document.activeElement)) {
      document.getElementById('wr-wallet-search').focus({preventScroll:true});
    }
    rail.inert = !visible;
    reveal.classList.toggle('expanded', visible);
  }

  document.addEventListener('scroll', event => {
    const scroll = event.target;
    if (S.screen !== 'walletItems' || !scroll.matches?.('#phone .scroll')) return;
    const view = S.walletItems;
    view.scrollTop = scroll.scrollTop;
    syncWalletMonthReveal(scroll);
    const rows = scroll.querySelector('.wr-wallet-list-rows');
    if (!rows || scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight > 120) return;
    const start = rows.childElementCount;
    const list = walletList(view);
    if (!list || start >= list.items.length) return;
    view.limit = start + walletListBatch;
    rows.insertAdjacentHTML('beforeend', list.renderRows(start, view.limit));
  }, {capture:true, passive:true});

  function renderWalletDetail(wallet) {
    const isFiat = wallet === fiatWallet;
    const frame = walletDetailFrame(isFiat ? 'fiatwallet' : wallet.ext ? 'externalwallet' : 'youappwallet', moneyWalletName(wallet));
    frame.classList.add('wr-wallet-detail');
    if (isFiat) frame.classList.add('wr-fiat-detail');
    const isMain = !isFiat && wMain().id === wallet.id;
    const onlyWallet = isMain && !alternateMainWallet(wallet.id);
    const watermark = wallet.id === 'ya' ? $(reference('youlong'), '.bal .wm') : null;
    watermark?.setAttribute('aria-hidden', 'true');
    const balanceLabel = isFiat ? 'Balance' : 'Estimated balance';
    const address = isFiat ? fiatWalletAccountNumber : wallet.addr;
    frame.insertAdjacentHTML('beforeend', `<section class="wr-asset-summary wr-wallet-summary${watermark ? ' wr-youapp-summary' : ''}" aria-label="${balanceLabel}">
      ${watermark?.outerHTML || ''}
      <div class="wr-asset-summary-top"><div class="wr-wallet-identity"><span aria-hidden="true">${walletBadge(wallet, 32)}</span><small>${balanceLabel}</small></div><span>${isFiat ? 'DuitNow' : 'Ethereum'}${!wallet.ext && isMain ? ' · Main' : ''}</span></div>
      <strong class="wr-asset-total">${ringgit(moneyWalletBalance(wallet))}</strong>
      ${isFiat ? `<div class="wr-fiat-account-name"><span>Account name</span><b>${esc(XS_ME.n)}</b></div>` : ''}
      <div class="wr-wallet-address">
        <span class="wr-asset-estimate">${esc(isFiat ? address : xsShort(address))}</span>
        <button type="button" data-act="${isFiat ? 'copy' : 'xsCopy'}" data-v="${esc(isFiat ? address.replaceAll(' ', '') : address)}" aria-label="${isFiat ? 'Copy account number' : 'Copy wallet address'}">${ic('copy')}</button>
      </div>
      <div class="wr-wallet-actions${!isFiat && convertAccess(wallet.id) ? ' wr-wallet-actions-convert' : ''}" role="group" aria-label="Wallet actions">
        ${isFiat ? `<button type="button" data-act="ewWalletTopUp">${ic('plus')}Top Up</button>
        <button type="button" data-act="nav" data-to="ewRecv">${ic('xsDown')}Receive</button>` : `<button type="button" data-act="xsOpen" data-from-wallet="${esc(wallet.id)}">${ic('xsUp')}Send</button>
        <button type="button" data-act="ewCryptoRecv" data-id="${esc(wallet.id)}">${ic('xsDown')}Receive</button>
        ${convertAccess(wallet.id) ? `<button type="button" data-act="walletConvertOpen" data-wallet="${esc(wallet.id)}">${ic('swap')}Swap</button>` : ''}`}
      </div>
    </section>
    <div class="wr-asset-holdings">
      ${isFiat ? `<section class="wr-wallet-settings" aria-labelledby="wr-fiat-services-title">
        <h2 id="wr-fiat-services-title">Payments</h2>
        <div class="wr-fiat-services">
          ${naturalButton('Pay bills', 'bills', 'bill')}
          ${naturalButton('Mobile reload', 'mreload', 'mreload')}
        </div>
      </section>` : `<section class="wr-wallet-settings" aria-labelledby="wr-wallet-settings">
        <h2 id="wr-wallet-settings">Wallet settings</h2>
        <button type="button" class="wr-wallet-main" role="switch" aria-checked="${isMain}"${onlyWallet ? ' aria-disabled="true"' : ''} aria-labelledby="wr-wallet-main-label" aria-describedby="wr-wallet-main-help" data-act="walletMainToggle">
          <span><b id="wr-wallet-main-label">Set as main</b><small id="wr-wallet-main-help">${onlyWallet ? 'Connect another wallet to change your main wallet.' : 'Default wallet for Scan to Pay.'}</small></span><span class="wr-wallet-main-track" aria-hidden="true"></span>
        </button>
        ${wallet.ext ? '<button type="button" class="wr-ext-disconnect" data-act="walletDetailSheet" data-s="wDisc">Disconnect wallet</button>' : ''}
      </section>`}
      ${isFiat ? '' : walletAssets(wallet)}
      ${walletHistory(wallet)}
      ${isFiat ? note('Bills and reloads use your Fiat Wallet balance first, then convert MYRT 1:1.', 't-caption subtle') : ''}
    </div>`);
    return screen(frame);
  }

  V.wDetail = () => {
    const wallet = wList().find(entry => entry.id === S.wSel) || wMain();
    return wallet ? renderWalletDetail(wallet) : V.wallets();
  };

  V.ewDetail = () => fiatWalletActive() ? renderWalletDetail(fiatWallet) : V.wallets();

  A.walletAssetsToggle = el => {
    const collapsed = el.getAttribute('aria-expanded') === 'true';
    (S.walletAssetsCollapsed ||= {})[el.dataset.id] = collapsed;
    el.setAttribute('aria-expanded', String(!collapsed));
    document.getElementById(el.getAttribute('aria-controls')).hidden = collapsed;
  };

  SHEETS.wDisc = () => {
    const wallet = W_ALL[S.wSel];
    const next = alternateMainWallet(wallet.id);
    const detail = !next ? 'Create a YouApp Wallet first so you still have a wallet to use.'
      : wMain().id === wallet.id ? `${moneyWalletName(next)} will become your main wallet.` : '';
    return `<div class="grab"></div><div class="stack wr-ext-disconnect-sheet"><h2 class="t-title">Disconnect ${esc(wallet.name)}?</h2>
      <p class="t-body">Your assets stay in ${esc(wallet.app)}. You can reconnect it anytime.</p>
      ${detail ? `<p class="t-body muted">${esc(detail)}</p>` : ''}
      ${next ? btn('Disconnect wallet', 'wDiscGo', {kind:'btn-secondary', cls:'wr-ext-danger-confirm'}) : btn('Create YouApp Wallet', 'wCreateYa')}
      ${btn('Cancel', 'walletSheetClose', {kind:'btn-tertiary'})}</div>`;
  };

  A.walletDetailSheet = el => openWalletSheet(el.dataset.s);

  A.walletMainToggle = el => {
    const wallet = wList().find(entry => entry.id === S.wSel) || wMain();
    if (!wallet) return;
    const next = wMain().id === wallet.id ? alternateMainWallet(wallet.id) : wallet;
    if (!next) return;
    const focused = document.activeElement === el;
    scen.mainW = next.id;
    saveScen();
    retainScroll();
    if (focused) document.querySelector('.wr-wallet-main')?.focus({preventScroll:true});
    toast(`${moneyWalletName(next)} is now your main wallet.`);
  };

  A.wDiscGo = () => {
    const wallet = wList().find(entry => entry.id === S.wSel && entry.ext);
    if (!wallet || S.sheet !== 'wDisc') return;
    const next = alternateMainWallet(wallet.id);
    if (!next) return;
    if (wMain().id === wallet.id) scen.mainW = next.id;
    wSetWl(wIds().filter(id => id !== wallet.id));
    if (S.moneyWallet === wallet.id) S.moneyWallet = 'all';
    if (S.hist.at(-1) === 'walletCurrency' && S.hist.at(-2) === 'wallets') S.hist.pop();
    back();
    toast(`${wallet.name} disconnected.`);
  };

  // A single sample address with two simulated, verified identities. No provider calls.
  if (weeklyReview) {
    let owner = null;
    let identity = 'A';
    let connected = false;
    let blocked = false;
    window.__ownershipPreview = {
      open(mode) {
        owner = mode === 'first' ? null : 'A';
        identity = mode === 'different' ? 'B' : 'A';
        connected = false;
        blocked = identity !== owner && owner !== null;
        window.__open('walletOwnership');
      }
    };
    V.walletOwnership = () => {
      const title = blocked ? 'Wallet linked to another identity' : connected ? 'Wallet connected' : owner ? 'Reconnect wallet' : 'Connect wallet';
      const message = blocked
        ? 'This wallet is permanently linked to the first KYC-verified identity that connected it. Sign in with that identity to reconnect, or choose another wallet.'
        : connected ? 'Disconnecting removes access from this account. The wallet stays linked to your verified identity.'
        : owner ? 'Only the verified identity that first connected this wallet can reconnect it.'
        : 'Connecting this wallet links it permanently to your verified identity, even after you disconnect.';
      return `<div class="screen">${statusBar()}${topBar('External wallet')}
        <div class="scroll"><div class="stack" style="padding:20px">
          <p class="t-body muted">Design preview · Pending implementation</p>
          <div>${walletBadge(W_ALL.mm, 44)}</div>
          <h2 class="t-title" role="status">${title}</h2>
          <p class="t-body">MetaMask · ${esc(xsShort(W_ALL.mm.addr))}</p>
          <p class="t-body">${message}</p>
          ${blocked ? btn('Use original identity', 'ownershipOriginal') : btn(connected ? 'Disconnect wallet' : owner ? 'Reconnect wallet' : 'Connect wallet', 'ownershipToggle')}
          ${blocked ? btn('Choose another wallet', 'nav', {data:'data-to="walletConnect"', kind:'btn-secondary'}) : ''}
          <p class="t-body muted">KYC-verified identity ${identity} · Sample wallet</p>
          ${!connected && owner && !blocked ? btn('Try a different identity', 'ownershipOther', {kind:'btn-secondary'}) : ''}
        </div></div></div>`;
    };
    A.ownershipToggle = () => {
      if (owner && owner !== identity) blocked = true;
      else {
        owner ||= identity;
        connected = !connected;
      }
      render();
    };
    A.ownershipOriginal = () => { identity = owner; blocked = false; render(); };
    A.ownershipOther = () => { identity = 'B'; A.ownershipToggle(); };
  }

  V.walletConnect = () => {
    const frame = reference('connect');
    backButton(frame);
    const [metaMaskBadge, okxBadge] = $$(frame, '.cart .wt').slice(1);
    metaMaskBadge.outerHTML = walletBadge(W_ALL.mm, 44);
    okxBadge.outerHTML = walletBadge(W_ALL.okx, 44);
    $(frame, '.xn.bt').remove();
    const wallets = wList();
    const available = wallets.filter(wallet => wallet.ext).length < 5;
    const rows = $$(frame, '.wr');
    providers.forEach(([id], index) => {
      const wallet = wallets.find(entry => entry.id === id && entry.app === W_ALL[id].app);
      const row = rows[index];
      $(row, '.wt').outerHTML = walletBadge(W_ALL[id], 40);
      set(row, 'small', wallet ? `Ethereum · ${xsShort(wallet.addr)}` : id === 'wc' ? 'Any wallet that supports WalletConnect' : 'Opens the app to connect');
      const button = row.lastElementChild;
      if (wallet) {
        button.outerHTML = `<span class="ok2">${ic('check')} Connected</span>`;
        bind(row, 'wOpen', {id}, `Manage ${wallet.name}`);
      } else {
        button.outerHTML = `<a>${available ? 'Connect' : 'Limit reached'}</a>`;
        bind(row.lastElementChild, 'walletConnectProvider', {id}, `Connect ${W_ALL[id].name}`);
        if (!available) row.lastElementChild.setAttribute('aria-disabled', 'true');
      }
    });
    const unmatched = wallets.filter(wallet => wallet.ext && !providers.some(([id]) => wallet.id === id));
    for (const wallet of unmatched) {
      const row = rows[0].cloneNode(true);
      row.innerHTML = `${walletBadge(wallet, 40)}<div><b>${esc(wallet.name)}</b><small>Ethereum · ${xsShort(wallet.addr)}</small></div><span class="ok2">${ic('check')} Connected</span>`;
      bind(row, 'wOpen', {id:wallet.id});
      $(frame, '.wlist').append(row);
    }
    if (!wHasYa()) $(frame, '.wlist').insertAdjacentHTML('afterend', `<div class="wr-tools">${naturalButton('Create YouApp Wallet', 'wCreateYa', 'plus')}</div>`);
    return screen(frame);
  };

  const legacyConnectDone = A.wConnDone;
  const legacyProvider = A.wProvGo;
  A.wProvGo = el => { S.walletProviderId = null; legacyProvider(el); };
  Object.assign(A, {
    walletMoneyOpen: () => { S.moneyWallet = 'all'; go('wallets'); },
    walletBalancePart: el => {
      const wasPressed = el.getAttribute('aria-pressed') === 'true';
      clearMoneyBreakdown();
      if (!wasPressed) el.setAttribute('aria-pressed', 'true');
    },
    walletMoneyFilter: el => {
      const {id} = el.dataset;
      const restoreFocus = document.activeElement === el;
      S.moneyWallet = id;
      retainScroll();
      if (restoreFocus) document.querySelector(`.wx [data-id="${id}"]`)?.focus({preventScroll:true});
    },
    walletCurrencyOpen: el => { S.moneyCurrency = el.dataset.key; go('walletCurrency'); },
    walletReferenceTx: el => {
      if (pendingTopUp && el.dataset.id === pendingTopUp.id) return showTopUpResult(pendingTopUp.state);
      if (received().some(tx => tx.id === el.dataset.id)) {
        A.openReceiveDetail(el);
        return;
      }
      if ((el.dataset.id || '').startsWith('ap-')) { A.txOpen(el); return; }
      S.txId = el.dataset.id;
      S.scanReceiptFrom = 'history';
      if (S.walletConversions?.some(tx => tx.id === S.txId)) { go('walletConvertReceipt'); return; }
      if (walletRecordedReceipts().some(tx => tx.id === S.txId)) { go('walletRecordedReceipt'); return; }
      go(S.walletTopUps?.some(tx => tx.id === S.txId) ? 'walletTopUpReceipt' : walletScanRecord() ? 'scanReceipt' : 'scanArchiveReceipt');
    },
    walletConnectProvider: el => {
      const wallet = W_ALL[el.dataset.id];
      if (!wallet || wList().filter(entry => entry.ext).length >= 5 || wIds().includes(wallet.id)) return;
      S.walletProviderId = wallet.id;
      S.wCtx = 'add';
      S.wApp = wallet.app;
      if (wallet.id === 'wc') { S.sheet = 'wQR'; render(); return; }
      mwStart('connect', wallet.app, 'Connect wallet', 'connect');
    },
    wConnDone: () => {
      if (!S.walletProviderId || S.wCtx !== 'add') return legacyConnectDone();
      const wallet = W_ALL[S.walletProviderId];
      wSetWl([...new Set([...wIds(), wallet.id])]);
      if (S.wUseMain) { scen.mainW = wallet.id; saveScen(); }
      S.walletProviderId = null;
      S.hist = S.hist.filter(name => !['walletConnect', 'mwWait', 'wVerify', 'wConnected'].includes(name));
      // When the app opened the provider picker directly, return to its wallet sheet.
      if (S.hist.at(-1) === '__back') return back();
      if (S.hist.at(-1) === 'walletTopUpStable') {
        topUp().receivingWallet = wallet.id;
        back();
      } else go('walletConnect', {replace:true});
      toast(`${wallet.name} connected.`);
    },
  });

  function retainScroll(chipsSelector = '.wx') {
    const scroll = document.querySelector('.wallet-reference > .scroll');
    const chips = scroll?.querySelector(chipsSelector);
    const top = scroll?.scrollTop || 0;
    const left = chips?.scrollLeft || 0;
    render();
    const next = document.querySelector('.wallet-reference > .scroll');
    if (next) next.scrollTop = top;
    const nextChips = next?.querySelector(chipsSelector);
    if (nextChips) nextChips.scrollLeft = left;
  }

  V.scan = () => {
    if (!kycOk()) return original.scan();
    const frame = reference('scan');
    frame.classList.toggle('wr-flash', Boolean(S.scanFlash));
    backButton(frame);
    if (recipientTypeLabelsEnabled) {
      set(frame, '.scap b', 'Scan a payment QR');
      set(frame, '.scap span', 'YouApp, local payment, and merchant QR codes.');
    }
    click(frame, '.top .r', 'scanFlash', {}, 'Toggle flash');
    $(frame, '.top .r').setAttribute('aria-pressed', Boolean(S.scanFlash));
    /* Top up from the camera (option 4, Figma 3.1 uix:wallet-topup, white like the flash), for when the balance is too low to pay */
    $(frame, '.top .r').insertAdjacentHTML('beforebegin', `<span class="wr-scan-tu"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.654 19.5H5.5A2.5 2.5 0 0 1 3 17V6a2.5 2.5 0 0 1 2.5-2.5h13A2.5 2.5 0 0 1 21 6v9.173"/><path d="M21 6h-3.75a1.75 1.75 0 0 0 0 3.5H21M18 15v6M15 18h6"/></svg></span>`);
    click(frame, '.top .wr-scan-tu', 'walletReferenceTopUp', {}, 'Top up');
    $(frame, '.top').insertAdjacentHTML('afterend', `<div class="wr-scan-brands">
      <span><img src="assets/scan-duitnow.png" alt="DuitNow"></span>
      <span><img src="assets/scan-paynow.png" alt="PayNow"></span>
    </div>`);
    const finder = $(frame, '.frame');
    finder.prepend($(frame, '.stand'));
    const stage = document.createElement('div');
    stage.className = 'wr-scan-stage';
    finder.before(stage);
    stage.append(finder, $(frame, '.scap'));
    click(frame, '.frame', 'sheet', {s:'scanSim'}, 'Scan a sample QR code');
    const flags = currencies(wList()).slice(0, 3).map(group => `<i>${flag(group.key)}</i>`).join('');
    setHTML(frame, '.sbtm', `
      <button class="sb1" type="button" data-act="xsRecv" aria-label="Show QR">${ic('qr')}</button>
      <button class="sb2" type="button" data-act="sheet" data-s="scanSim">
        <span class="stk" aria-hidden="true">${flags}</span>
        <span class="wr-scan-pay-label">Pay<small>${esc(ringgit(allBalance()))}</small></span>
      </button>
      <button class="sb1" type="button" data-act="sheet" data-s="gallery" aria-label="Choose QR from gallery">${ic('image')}</button>`);
    return screen(frame);
  };

  const scanQr = A.scanQr;
  A.scanQr = el => {
    if (!MERCH[el.dataset.id] || !kycOk() || S.busy) return;
    S.walletQuote = null;
    scanQr(el);
    if (convertEnabled) S.pay.expires = Date.now() + 5 * 60 * 1000;
  };

  function sourceInfo() {
    const wallet = wList().find(entry => entry.id === S.pay.source?.wallet) || (S.payYa && wHasYa() ? W_ALL.ya : wMain());
    const groups = currencies([wallet]);
    const group = groups.find(entry => entry.key === S.pay.source?.key)
      || (wallet.id === 'ya' ? groups.find(entry => entry.key === 'MYR') : groups[0]);
    const key = S.pay.source?.wallet === wallet.id ? S.pay.source.key : group?.key || 'MYR';
    const exact = groups.find(entry => entry.key === key);
    return {wallet, key, units:exact?.units || 0, rm:exact?.rm || 0, rate:exact ? exact.rm / exact.units : 1};
  }

  const sourceUnits = (total, rate) => Math.ceil(total / rate * 100 - 1e-8) / 100;
  const moneyIn = (key, value) => `${currencyInfo(key)[1]}${format(value)}`;

  function paymentFrame() {
    const merchant = MERCH[S.pay.id];
    const source = sourceInfo();
    const external = source.wallet.ext;
    const converted = source.key !== 'MYR';
    const frame = reference(converted ? 'payu' : 'pay');
    backButton(frame);
    set(frame, '.mer2 b', merchant.name);
    const recipientLabel = $(frame, '.mer2 small');
    if (recipientLabel) {
      recipientLabel.textContent = SP_MERCH_SUB(merchant);
      if (recipientTypeLabelsEnabled) recipientLabel.classList.add('recipient-type-label');
    }
    if (merchant.kind === 'local') {
      const icon = $(frame, '.mer2 > svg');
      if (icon) icon.outerHTML = ic('qr');
    }
    const value = scanRinggitAmount(S.pay);
    const fx = merchant.fx;
    const {fee, reb, total} = spFees(value, value ? fx?.gas : 0);
    const funding = convertEnabled && value ? A.walletPaymentFunding({wallet:source.wallet.id, key:source.key}, total) : null;
    const low = convertEnabled && value ? !funding : total > source.rm + 1e-8 || sourceUnits(total, source.rate) > source.units + 1e-8;
    const invalid = !value || value > T().per || S.busy;
    const onYouAppRinggit = !external && !converted;
    const compactPayment = release === '3.4.0' && !merchant.fixed;
    if (release === '3.4.0' && merchant.fixed) frame.classList.add('wr-pay-fixed');
    const summary = $(frame, '.sum');
    const sourceChip = $(summary, '.pf2');
    sourceChip.firstElementChild.outerHTML = flag(source.key);
    set(sourceChip, '.pft b', `${currencyInfo(source.key)[0]} · ${S.balHide ? '••••' : moneyIn(source.key, source.units)}`);
    set(sourceChip, '.pft em', source.wallet.id === 'ya' ? 'YouApp Wallet' : source.wallet.name);
    bind(sourceChip, 'walletPaymentPick', {}, 'Change payment currency or wallet');
    if (S.busy) sourceChip.setAttribute('aria-disabled', 'true');
    const sums = $$(summary, ':scope > div');
    const tier = T();
    setHTML(frame, '.bigamt', `<span>${fx?.currency || 'RM'}</span>${esc(fx?.amount != null ? format(fx.amount) : S.pay.amt || '0.00')}${merchant.fixed ? '' : '<i></i>'}`);
    if (release === '3.4.0' && !merchant.fixed) {
      $(frame, '.bigamt').insertAdjacentHTML('afterend', `<div class="wr-pay-presets" role="group" aria-label="Suggested amounts">
        ${[50, 100, 120, 240].map(preset => `<button type="button" data-act="amtChip" data-v="${preset}" aria-label="Enter ${fx?.currency || 'RM'} ${preset}" aria-pressed="${Number(S.pay.amt) === preset}" ${S.busy ? 'disabled' : ''}>${preset}</button>`).join('')}
      </div>`);
    }
    const emphasizePaymentSummary = ['3.3.0', '3.4.0', '3.5.0'].includes(release);
    set(sums[1], 'span', emphasizePaymentSummary || fx || recipientTypeLabelsEnabled || merchant.kind === 'personal' ? 'Recipient gets' : 'Shop gets');
    if (emphasizePaymentSummary) {
      summary.classList.add('wr-pay-summary');
      sums[1].classList.add('wr-pay-recipient');
    }
    set(sums[1], 'b', fx ? `${fx.currency} ${format(fx.amount ?? Number(S.pay.amt || 0))}` : RM(value));
    if (fx) {
      sums[2].insertAdjacentHTML('beforebegin', `<div class="wr-scan-fx"><span>Exchange rates</span><b>1 ${fx.currency} = RM${fx.rate.toFixed(4)}</b></div>
        <div><span>Gas fee</span><b>${RM(value ? fx.gas : 0)}</b></div>`);
      set(sums[2], 'span', 'Payment fee');
      sums[2].after(sums[1]);
    }
    set(sums[2], 'b', RM(fee));
    set(sums[2], 'em', `${tier.name} plan · ${tier.fee}%${tier.floor ? `, min ${RM(tier.floor)}` : ''}`);
    if (reb) $(summary, '.tot').insertAdjacentHTML('beforebegin', `<div><span>Fee rebate</span><b>−${RM(reb)}</b></div>`);
    set(summary, '.tot b', RM(total));
    if (converted) {
      set(summary, '.cv span', `In ${currencyInfo(source.key)[0].toLowerCase()}`);
      const fx = $(summary, '.cv span');
      fx.insertAdjacentHTML('beforeend', `<em>${moneyIn(source.key, 1)} ≈ ${RM(source.rate)} · Demo rate</em>`);
      set(summary, '.cv b', moneyIn(source.key, sourceUnits(total, source.rate)));
    } else if (tier.key !== 'svip' && value && !(compactPayment && low)) {
      set(summary, '.hint', `With SVIP, the fee here is ${RM(feeFor(value, TIERS.svip))} ›`);
      click(summary, '.hint', 'walletReferencePlan', {key:'svip'});
    } else $(summary, '.hint')?.remove();
    const hint = window.__campaign?.paymentHint(merchant,value);
    if (hint) summary.insertAdjacentHTML('afterend', `<div class="cp-payment-note">${esc(hint)}</div>`);
    const button = $(frame, '.paybtn');
    button.textContent = S.busy ? 'Processing payment' : low && onYouAppRinggit ? `Top up & pay ${RM(total)}`
      : external ? `Pay ${moneyIn(source.key, sourceUnits(total, source.rate))} · approve in ${source.wallet.app}` : `Pay ${RM(total)}`;
    bind(button, 'walletPaymentGo');
    if (invalid || (low && !onYouAppRinggit)) button.setAttribute('aria-disabled', 'true');
    if (value > tier.per) button.insertAdjacentHTML('beforebegin', note(`Your ${tier.name} limit is ${RM(tier.per)} per payment.`));
    else if (low && value) button.insertAdjacentHTML('beforebegin', note(compactPayment
      ? (onYouAppRinggit && total > source.rm ? `Top up ${RM(total - source.rm)} to pay.` : 'Choose a currency with enough balance.')
      : convertEnabled && !external
      ? `This balance cannot cover the payment. ${paymentShortfall() ? `Add ${RM(paymentShortfall())} to your Ringgit balance to pay from it.` : 'Your Ringgit balance can cover the full payment.'}`
      : onYouAppRinggit ? `Top up ${RM(total - source.rm)} to cover the payment.` : 'Choose a currency with enough balance.'));
    if (merchant.kind === 'personal') button.insertAdjacentHTML('beforebegin', note('Check the recipient’s name before paying.'));
    if (merchant.fixed) $(frame, '.keys').remove();
    else {
      if (compactPayment) frame.classList.add('wr-pay-with-keypad');
      bindKeypad(frame, 'kp', 'kpDel');
    }
    if (convertEnabled && value && !invalid) {
      if (paymentExpired()) {
        button.removeAttribute('aria-disabled');
        button.textContent = 'Scan again';
        bind(button, 'walletPaymentRescan');
        button.insertAdjacentHTML('beforebegin', note('This payment QR has expired.'));
      } else if (low && !external) {
        button.removeAttribute('aria-disabled');
        const short = paymentShortfall();
        const canConvert = Boolean(paymentConversionSources()[0]);
        button.textContent = !short ? 'Review Ringgit payment' : canConvert ? 'Swap & Pay' : 'Top up';
        bind(button, !short ? 'walletPaymentRinggit' : canConvert ? 'walletPaymentConvert' : 'walletPaymentTopUp');
        if (short && canConvert) button.insertAdjacentHTML('afterend', '<div class="wr-tools"><button type="button" data-act="walletPaymentTopUp">Top up instead</button></div>');
      }
      if (funding && source.key !== 'MYR') {
        const token = funding.parts[0].token;
        set(summary, '.cv b', assetAmount(token, funding.units));
        set(summary, '.cv em', `1 ${token} ≈ ${RM(funding.rate)} · Demo rate`);
      }
      if (funding?.app && !paymentExpired()) button.textContent = `Pay ${moneyIn(source.key, funding.units)} · approve in ${funding.app}`;
    }
    return frame;
  }

  function bindKeypad(frame, keyAction, deleteAction, fixedDecimals = false) {
    $$(frame, '.keys > div').forEach((el, index) => {
      const key = ['1','2','3','4','5','6','7','8','9','.','0','del'][index];
      if (fixedDecimals && key === '.') {
        el.style.visibility = 'hidden';
        return;
      }
      bind(el, key === 'del' ? deleteAction : keyAction, {k:key}, key === 'del' ? 'Delete digit' : `Enter ${key}`);
      if (S.busy) el.setAttribute('aria-disabled', 'true');
    });
  }

  V.confirm = () => S.pay?.id && kycOk() && wMain() ? screen(paymentFrame()) : original.confirm();

  function paymentSourceFrame() {
    const wallet = wList().find(entry => entry.id === S.moneyPayWallet) || sourceInfo().wallet;
    const isExternal = wallet.ext;
    const frame = reference(isExternal ? 'coinsmm' : 'coins');
    const sheet = $(frame, '.sheet');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Pay with');
    const walletList = $$(frame, '.wcs').at(-1);
    walletList.classList.add('wr-picker-wallets');
    chips(sheet, '.wcs', wList(), wallet.id, 'walletPaymentWallet', null);
    for (const row of $$(sheet, '.cr, .grp')) row.remove();
    const groups = currencies([wallet]);
    const display = !isExternal && !groups.some(group => group.key === 'MYR') ? [...groups, {key:'MYR', units:0, rm:0}] : groups;
    const label = `<div class="grp">In ${esc(moneyWalletName(wallet))}</div>`;
    walletList.insertAdjacentHTML('afterend', label + (display.map(currencyRow).join('') || note('No eligible balance in this wallet.')));
    $$(sheet, '.cr').forEach((el, index) => {
      const key = display[index].key;
      el.classList.toggle('on', sourceInfo().wallet.id === wallet.id && sourceInfo().key === key);
      bind(el, 'walletPaymentSelect', {id:wallet.id, key});
    });
    if (!isExternal) {
      const missing = Object.keys(topUpAssets).filter(key => !display.some(group => group.key === key));
      if (missing.length) {
        sheet.insertAdjacentHTML('beforeend', '<div class="grp">Top up to use</div>');
        for (const key of missing) {
          const [name] = currencyInfo(key);
          const row = document.createElement('div');
          row.className = 'cr z';
          row.innerHTML = `${flag(key)}<div><b>${esc(name)}</b></div><div class="rt"><b>${S.balHide ? '••••' : moneyIn(key, 0)}</b></div><a>Top up</a>`;
          bind(row, 'walletReferenceTopUp', {key}, `Top up ${name}`);
          sheet.append(row);
        }
      }
    }
    if (isExternal) {
      set(sheet, '.xn span', `You’ll approve the payment in ${wallet.app}.`);
      const cta = $(sheet, '.paybtn');
      if (groups.length === 1) {
        cta.textContent = `Use ${currencyInfo(groups[0].key)[0]} from ${wallet.name}`;
        bind(cta, 'walletPaymentSelect', {id:wallet.id, key:groups[0].key});
      } else cta.remove();
    }
    return frame;
  }

  V.walletPaymentSource = () => {
    const frame = paymentSourceFrame();
    frame.classList.add('wr-sheet-screen');
    $(frame, '.dim').replaceChildren(...paymentFrame().childNodes);
    $(frame, '.dim').inert = true;
    click(frame, '.shade', 'back', {}, 'Close payment source picker');
    return screen(frame);
  };

  SHEETS.walletPaymentSource = () => `<div class="wallet-reference wr-payment-source-content">${walletReferenceSymbols}${$(paymentSourceFrame(), '.sheet').innerHTML}</div>`;

  V.walletApprove = () => {
    const quote = S.walletQuote;
    if (!quote) return screen(paymentFrame());
    const frame = reference('approve');
    backButton(frame);
    const app = quote.app;
    set(frame, '.dt', `Approve in ${app}`);
    setHTML(frame, '.ds', 'Review the payment, then confirm it in your wallet.<br>This prototype simulates the approval.');
    $(frame, '.apx .wt:last-child').outerHTML = walletBadge(W_ALL[quote.wallet], 64);
    const rows = $$(frame, '.rcp > div');
    set(rows[0], 'b', moneyIn(quote.key, quote.units));
    set(rows[1], 'span', `${app} shows it as`);
    set(rows[1], 'b', quote.parts.map(part => `${format(part.units)} ${part.token}`).join(' + '));
    set(rows[2], 'b', `${RM(Number(S.pay.amt))} to ${MERCH[S.pay.id].name}`);
    set(rows[3], 'b', `Shown in ${app}`);
    set(rows[4], 'b', S.walletQuoteExpired ? 'Expired' : '30 seconds');
    set(frame, '.wait', S.walletQuoteExpired ? 'Get a new quote to continue.' : 'Ready to open your wallet');
    click(frame, '.fix .b2', 'back');
    set(frame, '.fix .b1', S.walletQuoteExpired ? 'Refresh quote' : `Open ${app}`);
    click(frame, '.fix .b1', S.walletQuoteExpired ? 'walletQuoteRefresh' : 'walletApprovalPrompt');
    return screen(frame);
  };

  const enterQuote = funding => {
    S.walletQuote = {...funding, expires:Date.now() + 30000};
    S.walletQuoteExpired = false;
  };

  function approvalActive() {
    if (S.walletQuote && Date.now() < S.walletQuote.expires) return true;
    S.sheet = null;
    S.walletQuoteExpired = true;
    render();
    return false;
  }

  SHEETS.walletApproval = () => {
    const quote = S.walletQuote;
    return `<div class="grab"></div><div class="stack" style="gap:12px"><h2 class="t-title">${esc(quote.app)}</h2><p>Simulate approving ${moneyIn(quote.key, quote.units)} for this DuitNow payment.</p>${btn('Confirm payment', 'walletApprovalConfirm')}${btn('Cancel', 'closeSheet', {kind:'btn-tertiary'})}</div>`;
  };

  Object.assign(A, {
    walletPaymentFunding: (source, total) => {
      const wallet = wList().find(entry => entry.id === source.wallet);
      const group = wallet && currencies([wallet]).find(entry => entry.key === source.key);
      if (!group || group.rm + 1e-8 < total) return null;
      if (convertEnabled) {
        const holding = group.holdings.find(({token, value}) => value + 1e-8 >= sourceUnits(total, RATE[token]));
        if (!holding) return null;
        const rate = RATE[holding.token];
        const units = sourceUnits(total, rate);
        return {wallet:wallet.id, name:wallet.name, app:wallet.ext ? wallet.app : '', key:source.key, units, rate, parts:[{token:holding.token, units}]};
      }
      const rate = group.rm / group.units;
      const units = sourceUnits(total, rate);
      let remaining = Math.round(units * 100);
      const parts = [];
      for (const {token, value} of group.holdings) {
        const use = Math.min(remaining, Math.floor(value * 100 + 1e-8));
        if (use) parts.push({token, units:use / 100});
        remaining -= use;
      }
      return remaining ? null : {wallet:wallet.id, name:wallet.name, app:wallet.ext ? wallet.app : '', key:source.key, units, rate, parts};
    },
    walletPaymentPick: () => {
      S.moneyPayWallet = sourceInfo().wallet.id;
      if (release === '3.4.0') { S.sheet = 'walletPaymentSource'; render(); }
      else go('walletPaymentSource');
    },
    walletPaymentWallet: el => {
      S.moneyPayWallet = el.dataset.id;
      if (S.sheet !== 'walletPaymentSource') { retainScroll('.wr-picker-wallets'); return; }
      const left = el.closest('.wr-picker-wallets')?.scrollLeft || 0;
      render();
      document.querySelector('.wr-payment-source-content .wr-picker-wallets').scrollLeft = left;
    },
    walletPaymentSelect: el => {
      const {id, key} = el.dataset;
      S.pay.source = id === 'ya' && key === 'MYR' ? null : {wallet:id, key};
      S.payYa = id === 'ya' && key === 'MYR';
      if (S.sheet === 'walletPaymentSource') A.closeSheet();
      else back();
    },
    walletPaymentGo: () => {
      if (S.busy || !(Number(S.pay.amt) > 0) || scanRinggitAmount(S.pay) > T().per) return;
      if (convertEnabled && paymentExpired()) { render(); return; }
      const source = sourceInfo();
      const total = spTotal();
      if (source.wallet.id === 'ya' && source.key === 'MYR') {
        S.pay.source = null;
        S.payYa = true;
        (total > bal() ? A.spTopUp : A.spPay)();
        return;
      }
      S.pay.source = {wallet:source.wallet.id, key:source.key};
      const funding = A.walletPaymentFunding(S.pay.source, total);
      if (!funding) { toast('Choose a currency with enough balance.', 'err'); return; }
      if (!funding.app) { A.spPay(); return; }
      if (scen.eth === 'low' || scen.extSess === 'off') { toast(`Reconnect ${funding.app} and check your network fee balance.`, 'err'); return; }
      enterQuote(funding);
      go('walletApprove');
    },
    walletQuoteRefresh: () => {
      const funding = A.walletPaymentFunding(S.pay.source, spTotal());
      if (!funding) { back(); return; }
      enterQuote(funding);
      render();
    },
    walletApprovalPrompt: () => { if (approvalActive()) { S.sheet = 'walletApproval'; render(); } },
    walletApprovalConfirm: () => {
      if (!approvalActive()) return;
      if (scen.extOk === 'cancel') { back(); toast('Wallet approval was cancelled.', 'err'); return; }
      S.walletQuote = null;
      S.sheet = null;
      S.screen = S.hist.pop() || 'confirm';
      spProceed();
    },
  });

  V.done = () => {
    const tx = walletScanRecord();
    if (!tx || tx.status !== 'Completed') return original.done();
    const frame = reference('celeb');
    setHTML(frame, '.camt', `<span>${tx.fx?.currency || 'RM'}</span>${format(tx.fx?.amount ?? tx.amount)}`);
    set(frame, '.cto', `to ${tx.merchant}`);
    if (window.__campaign) $(frame, '.cto').insertAdjacentHTML('afterend', window.__campaign.feedback(tx));
    click(frame, '.cbtn', 'walletScanReceipt');
    return screen(frame);
  };


  V.scanReceipt = () => {
    const tx = walletScanRecord();
    if (!tx) return original.scanReceipt();
    const paid = tx.status === 'Completed';
    const pending = tx.status === 'Pending';
    const funding = tx.funding;
    const fundingAsset = funding?.parts?.length === 1 ? funding.parts[0].token : funding?.key;
    const fundingAmount = funding && assetAmount(fundingAsset, funding.units);
    const paidWith = funding ? `${fundingAmount} · ${funding.name}` : 'YouApp Wallet · MYRT';
    const tokenIcon = fundingAsset && window.XS_TOKW?.[fundingAsset];
    const provider = funding && Object.values(W_ALL).find(wallet => wallet.app === funding.app);
    const tier = Object.values(TIERS).find(plan => plan.name === tx.tier);
    const feeHint = tier ? `${tx.tier} plan · ${tier.fee}%${tier.floor ? `, min ${RM(tier.floor)}` : ''}` : tx.tier;
    return transactionReceipt({
      status:paid ? 'Paid' : tx.status, tone:receiptTone(tx.status), currency:tx.fx?.currency || 'RM',
      amount:format(tx.fx?.amount ?? tx.amount), subtitle:`to ${tx.merchant} · ${tx.paymentNetwork || 'DuitNow'} QR`,
      back:paid ? 'walletScanClose' : 'back',
      notice:pending ? 'Your payment is still processing. Check its status before paying again.'
        : paid ? window.__campaign?.message(tx) || '' : 'The payment did not go through. The payment amount and fee were not debited.',
      payment:[
        [paid ? 'Recipient gets' : 'Requested amount', tx.fx ? `${tx.fx.currency} ${format(tx.fx.amount)}` : RM(tx.amount)],
        tx.fx && ['Exchange rate', `1 ${tx.fx.currency} = RM${tx.fx.rate.toFixed(4)}`],
        tx.fx && ['Converted amount', RM(tx.amount)],
        tx.fx && ['Gas fee', RM(tx.fx.gas)],
        {label:'Payment fee', value:RM(tx.fee), hint:feeHint},
        tx.rebate && ['Fee rebate', `−${RM(tx.rebate)}`],
        funding?.app && ['Network fee', `Paid in ${funding.app}`],
        {label:paid ? 'Total' : 'Quoted total', value:RM(tx.totalCents / 100), total:true},
        {label:paid ? 'Paid with' : 'Funding source', value:paidWith, html:
          `<span class="tr-funding">${tokenIcon ? `<img src="${esc(tokenIcon)}" alt="">` : ''}${funding ? `${esc(fundingAmount)} · ${provider ? walletBadge(provider, 18) : ''}${esc(funding.name)}` : esc(paidWith)}</span>`},
        funding && funding.key !== 'MYR' && funding.rate && ['Rate', `1 ${fundingAsset} = ${RM(funding.rate)}`],
      ],
      reference:tx.id.toUpperCase(), time:receiptDate(tx.paidAt), hash:tx.hash || tx.txHash, explorerUrl:tx.explorerUrl,
      details:[funding?.parts?.length > 1 && ['Sent as', funding.parts.map(part => assetAmount(part.token, part.units)).join(' + ')],
        paid && tx.cashback && ['Cashback', RM(tx.cashback)]],
      actions:pending ? btn('Check Payment Status', 'walletScanCheck') : paid ? window.__campaign?.receiptAction(tx) || ''
        : btn('Try Again', 'walletScanRetry') + btn('Back to Wallet', 'walletScanHome', {kind:'btn-tertiary'}),
    });
  };

  const topUpAssets = {MYR:'MYRT', USD:'USDC', SGD:'XSGD', JPY:'JPYC', GBP:'TGBP'};
  const modernFunding = weeklyReview || (prototypeRelease === '3.4.0' && !featureTrip) || prototypeRelease === '3.5.0';
  const stablecoinSwap = modernFunding && convertEnabled;
  const localFunding = t => modernFunding && t.currency === 'MYR';
  const guidedTopUp = t => localFunding(t) && !t.payment && t.wallet !== 'fiat';
  const tokens = stablecoinSwap ? ['MYRT', 'USDT', 'USDC', 'EURC', 'JPYC', 'TGBP', 'XSGD'] : modernFunding
    ? ['MYRT', 'EURC', 'JPYC', 'TGBP', 'USDC', 'USDT', 'XSGD']
    : ['USDT', 'USDC', 'MYRT', 'XSGD', 'JPYC', 'TGBP'];
  Object.assign(RATE, {JPYC:RATE.GYEN, TGBP:RATE.GBPT});
  Object.assign(TOKN, {JPYC:'Japanese yen', TGBP:'British pound'});
  const topUpCurrency = token => Object.keys(topUpAssets).find(key => topUpAssets[key] === token) || currencyFor(token);
  const showFundingCurrencies = t => !modernFunding || t?.multiCurrency || (t && t.currency !== 'MYR');
  const bankFee = n => n > 0 ? .10 : 0;
  const methods = [
    ['bank', 'DuitNow Transfer', bankFee, 'RM0.10'],
    ['card', modernFunding ? 'Card' : 'Debit or credit card', n => n * .02, '2%'],
    ['ewallet', modernFunding ? 'E-wallet' : 'Fiat Wallet', n => n * .025, '2.5%'],
    ['other', 'Other ways', n => n * .025, '2.5%'],
    ['stable', modernFunding ? 'Stablecoin' : 'Stablecoins', () => 0, 'Free'],
    ...(modernFunding ? [['fpx', 'Online Banking', bankFee, 'RM0.10']] : []),
  ];
  const fundingDetails = {
    card: ['Visa, Mastercard', 'cards'],
    ewallet: ['DuitNow QR, Boost, Touch ’n Go, ShopeePay', 'boost'],
    fpx: ['FPX, FPX B2B', 'fpx'],
  };

  function fundingChoices(t) {
    if (modernFunding) return localFunding(t) ? ['card', 'ewallet', 'fpx', 'stable'] : ['card'];
    return t.currency === 'MYR' ? ['bank', 'card', 'ewallet', 'other', 'stable'] : ['card', 'stable'];
  }

  const topUp = () => S.walletTopUp ||= {currency:'MYR', method:'card', token:'MYRT', amount:''};

  const paymentExpired = () => S.pay?.expires != null && Date.now() >= S.pay.expires;
  const walletAvailable = (token, wallet = 'ya') => wToks(W_ALL[wallet]).find(([asset]) => asset === token)?.[1] || 0;
  const paymentShortfall = () => Math.max(0, Math.round((spTotal() - walletAvailable('MYRT')) * 100) / 100);
  const paymentConversionAmount = token => {
    const scale = 10 ** conversionDigits(token);
    return Math.ceil(paymentShortfall() / RATE[token] * scale - 1e-8) / scale;
  };
  const paymentConversionSources = () => wToks(W_ALL.ya)
    .filter(([token, units]) => token !== 'MYRT' && RATE[token] && units >= paymentConversionAmount(token))
    .map(([token]) => token);
  const conversionAssets = () => Object.keys(RATE).sort();
  const conversionDigits = token => token === 'MYRT' ? 2 : 6;
  function maxSwapAmount(token, wallet) {
    const scale = 10 ** conversionDigits(token);
    return Math.floor(walletAvailable(token, wallet) * scale + 1e-8) / scale;
  }
  const assetAmount = (token, units) => `${units.toLocaleString('en-MY', {maximumFractionDigits:conversionDigits(token)})} ${token}`;
  const swapEstimate = draft => {
    if (draft.loadingQuote) return '';
    if (!draft.quote) return '0';
    return draft.quote.credit.toLocaleString('en-MY', {
      minimumFractionDigits:draft.topUp ? 2 : 0, maximumFractionDigits:conversionDigits(draft.to),
    });
  };
  const convertAccess = (wallet = 'ya') => convertEnabled && kycOk() && wIds().includes(wallet);
  const conversionRate = draft => RATE[draft.from] / RATE[draft.to];
  const conversionDebit = draft => draft.payment ? paymentConversionAmount(draft.from) : Number(draft.amount);
  const conversionCredit = (draft, debit) => {
    const scale = 10 ** conversionDigits(draft.to);
    return Math.floor(debit * conversionRate(draft) * scale + 1e-8) / scale;
  };

  function conversionError(draft) {
    if (!convertAccess(draft.wallet)) return 'Connect the wallet again to continue.';
    if (draft.topUp && (draft.to !== 'MYRT' || draft.topUp !== S.walletTopUp || receivingWallet(receivingWallets())?.id !== draft.wallet)) return 'The receiving wallet changed. Go back and select a balance again.';
    if (draft.payment && (draft.payment !== S.pay || paymentExpired())) return 'This payment QR has expired. Scan it again to continue.';
    if (!Object.hasOwn(RATE, draft.from) || !Object.hasOwn(RATE, draft.to) || draft.from === draft.to) return 'Choose two different supported assets.';
    if (draft.payment && !paymentShortfall()) return 'Your Ringgit balance now covers this payment.';
    const debit = conversionDebit(draft);
    if (!draft.payment && !new RegExp(`^\\d{1,7}(?:\\.\\d{1,${conversionDigits(draft.from)}})?$`).test(draft.amount)) return 'Enter a valid amount using the asset’s supported decimal places.';
    if (!Number.isFinite(debit) || debit <= 0 || !conversionCredit(draft, debit)) return 'Enter an amount large enough to receive funds.';
    if (debit > walletAvailable(draft.from, draft.wallet) + 1e-8) return 'There is not enough available balance in this asset.';
    return '';
  }

  function convertScreen(title, body, footer) {
    return `<div class="screen wallet-reference wr-convert">${statusBar()}${topBar(title)}<div class="scroll wr-convert-content">${body}</div><div class="w2foot">${footer}</div></div>`;
  }

  function convertTokenLogo(token) {
    const localLogo = ['DAI', 'EURC', 'JPYC', 'PYUSD', 'TGBP', 'USDC', 'USDT'].includes(token) ? `token-icons/${token}.svg` : '';
    const logo = window.XS_TOKW?.[token] || localLogo || (token === 'MYRT' ? 'assets/tokens/myrt.png' : '');
    return `<span class="wr-swap-logo" aria-hidden="true">${logo ? `<img src="${esc(logo)}" alt="">` : esc(token.slice(0, 2))}</span>`;
  }

  function convertTokenButton(field, token) {
    return `<button class="wr-swap-token" id="wr-convert-${field}" type="button" data-act="walletConvertPicker" data-field="${field}" aria-haspopup="dialog" aria-label="${field === 'from' ? 'Token to pay' : 'Token to receive'}, ${esc(token)}">${convertTokenLogo(token)}</button>`;
  }

  SHEETS.walletConvertAmount = () => {
    const draft = S.walletConvertDraft;
    const balance = S.balHide ? 'Balance hidden' : `Available Balance: ${assetAmount(draft.from, walletAvailable(draft.from, draft.wallet))}`;
    const groups = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];
    return `<div class="grab"></div><div class="wr-amount-editor">
      <div class="wr-amount-title">
        <h2 id="wr-swap-amount-title">Amount</h2>
        <button type="button" data-act="walletAmountCancel">Cancel</button>
      </div>
      <div class="wr-amount-field">
        ${convertTokenLogo(draft.from)}<b>${esc(draft.from)}</b>
        <input type="text" id="wr-swap-entry" inputmode="none" autocomplete="off" maxlength="14" aria-label="Amount in ${esc(draft.from)}" aria-describedby="wr-amount-help" placeholder="0" value="${esc(draft.amount)}">
        <button type="button" data-act="walletAmountKey" data-key="clear" aria-label="Clear amount"><span aria-hidden="true">&times;</span></button>
      </div>
      <div id="wr-amount-help">
        <p>${esc(balance)}</p>
        <p role="alert" hidden></p>
      </div>
      ${btn('Done','walletAmountDone',{disabled:!draft.amount})}
      <div class="wr-amount-keys" role="group" aria-label="Number pad">
        ${groups.map((letters, i) => `<button type="button" data-act="walletAmountKey" data-key="${i+1}">${i+1}<small aria-hidden="true">${letters}</small></button>`).join('')}
        <button type="button" data-act="walletAmountKey" data-key="." aria-label="Decimal point">.</button>
        <button type="button" data-act="walletAmountKey" data-key="0">0</button>
        <button type="button" data-act="walletAmountKey" data-key="delete" aria-label="Delete digit">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5h12v14H9l-7-7zM11 9l6 6m0-6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </div>`;
  };

  function swapEntryChanged(input) {
    const panel = input.closest('.wr-amount-editor');
    panel.querySelector('[role=alert]').hidden = true;
    panel.querySelector('[data-act=walletAmountDone]').setAttribute('aria-disabled', String(!input.value.trim()));
  }

  function dismissSwapAmount() {
    S.sheet = null;
    render();
    document.querySelector('.wr-swap-edit')?.focus({preventScroll:true});
  }

  SHEETS.walletConvertTokens = () => {
    const draft = S.walletConvertDraft;
    const field = draft.picker;
    const other = field === 'from' ? draft.to : draft.from;
    const assets = conversionAssets()
      .filter(token => field === 'from' ? !draft.payment || token !== 'MYRT' : token !== other)
      .map(token => ({token, units: walletAvailable(token, draft.wallet)}));
    const held = assets.filter(({units}) => units > 0)
      .sort((a, b) => b.units * RATE[b.token] - a.units * RATE[a.token] || a.token.localeCompare(b.token));
    const otherAssets = assets.filter(({units}) => units <= 0);
    const group = (title, options) => options.length ? `<section class="wr-swap-group">
      <h3>${title}</h3>
      ${options.map(({token, units}) => {
        const name = TOKN[token] || token;
        const selected = token === draft[field];
        return `<button type="button" class="wr-swap-option" data-act="walletConvertPick" data-token="${esc(token)}" data-search="${esc((token + ' ' + name).toLowerCase())}" aria-pressed="${selected}">
          ${convertTokenLogo(token)}
          <span class="wr-swap-option-name"><b>${esc(token)}</b><small>${esc(name)}</small></span>
          ${units > 0 ? `<span class="wr-swap-option-balance">${S.balHide ? '<b aria-label="Balance hidden">&bull;&bull;&bull;&bull;</b>' :
            `<b>${esc(assetAmount(token, units))}</b><small>${esc(RM(units * RATE[token]))}</small>`}</span>` : ''}
          <span class="wr-swap-selected" aria-hidden="true">${selected ? ic('check') : ''}</span>
        </button>`;
      }).join('')}
    </section>` : '';
    return `<div class="grab"></div><div class="wr-swap-picker">
      <div class="wr-swap-picker-head"><h2 class="t-title">Select a token</h2><button type="button" data-act="walletConvertPickerClose" aria-label="Close token picker">&times;</button></div>
      <input type="search" inputmode="search" id="wr-swap-search" placeholder="Search by name or symbol" aria-label="Search tokens">
      <div class="wr-swap-list-wrap"><div class="wr-swap-list">
        ${group('In your wallet', held)}
        ${group('Other tokens', otherAssets)}
        <p class="wr-swap-empty" data-swap-empty hidden>No tokens found</p>
      </div></div>
    </div>`;
  };

  const convertRows = rows => `<dl class="wr-convert-summary">${rows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const showConvertError = message => toast(message, 'convert-error');
  const convertSteps = current => `<ol class="wr-convert-steps" aria-label="Payment steps"><li${current === 'convert' ? ' aria-current="step"' : ''}>Swap</li><li${current === 'pay' ? ' aria-current="step"' : ''}>Pay</li></ol>`;

  const swapQuoteExpired = draft => draft.quote && Date.now() >= draft.quote.expires;

  const SWAP_QUOTE_TTL = 120000;
  const SWAP_REFRESH_INTERVAL = 30000;
  function swapQuoteCountdown(draft) {
    if (swapQuoteExpired(draft)) return 'This quote has expired.';
    const end = draft.executionError ? draft.quote.expires : draft.quote.refreshAt;
    const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    return `0:${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function swapQuoteDetails(draft) {
    if (draft.quoteError) return `<p role="alert">${esc(draft.quoteError)}</p>`;
    const {from, to, quote, loadingQuote} = draft;
    const rate = (quote?.rate ?? conversionRate(draft)).toLocaleString('en-MY', {
      minimumFractionDigits:2, maximumFractionDigits:6,
    });
    const pending = '<span class="wr-swap-skeleton" aria-hidden="true"></span>';
    const timing = swapQuoteExpired(draft) ? 'Quote status' : draft.executionError ? 'Expires in' : 'Refreshing in';
    return `<dl class="wr-convert-summary" aria-busy="${Boolean(loadingQuote)}">
      <div><dt>Network</dt><dd>Ethereum mainnet &middot; ERC-20</dd></div>
      <div><dt>Converted by</dt><dd><a href="https://sera.cx/" target="_blank" rel="noopener noreferrer">Sera.cx</a></dd></div>
      <div><dt>Rate</dt><dd>${loadingQuote ? pending : `1.00 ${esc(from)} = ${rate} ${esc(to)}`}</dd></div>
      <div><dt>Gas fee</dt><dd>${esc(from)} 0.00</dd></div>
      <div><dt>${loadingQuote ? '<span role="status">Getting quote&hellip;</span>' : timing}</dt>
        <dd data-swap-validity>${loadingQuote ? pending : quote ? swapQuoteCountdown(draft) : '&mdash;'}</dd></div>
    </dl>`;
  }

  function swapFooter(draft) {
    if (draft.payment && paymentExpired()) return btn('Scan again', 'walletPaymentRescan');
    if (draft.payment && !paymentShortfall()) return btn('Continue to payment', 'walletConvertContinue');
    const refresh = swapQuoteExpired(draft) || draft.quoteError;
    return btn(refresh ? 'Refresh quote' : draft.executionError ? 'Retry swap' : 'Confirm Swap', refresh ? 'walletSwapQuote' : 'walletConvertConfirm',
      {disabled:!refresh && (!draft.quote || draft.loadingQuote || Boolean(conversionError(draft)))})
      + (draft.payment ? btn('Top up instead', 'walletPaymentTopUp', {kind:'btn-tertiary'}) : '')
      + (!draft.payment ? btn('Cancel', 'back', {kind:'btn-tertiary'}) : '');
  }

  let swapQuoteTimer;
  let swapExpiryTimer;
  function stopSwapQuoteTimers() {
    clearTimeout(swapQuoteTimer);
    clearInterval(swapExpiryTimer);
  }

  function settleSwapQuote(draft) {
    const session = S;
    draft.loadingQuote = false;
    draft.error = draft.payment || draft.amount.trim() !== '' ? conversionError(draft) : '';
    if (!draft.error && (draft.payment || draft.amount.trim() !== '')) {
      const debit = conversionDebit(draft);
      const now = Date.now();
      draft.quote = {from:draft.from, to:draft.to, debit, credit:conversionCredit(draft, debit),
        rate:conversionRate(draft), expires:now + SWAP_QUOTE_TTL, refreshAt:now + SWAP_REFRESH_INTERVAL,
         paymentTotal:draft.payment ? spTotal() : null};
      swapExpiryTimer = setInterval(() => {
        if (S !== session || S.walletConvertDraft !== draft || S.screen !== 'walletConvert' || swapQuoteExpired(draft)) {
          clearInterval(swapExpiryTimer);
          if (S === session) updateSwapQuote(draft);
          return;
        }
        if (Date.now() >= draft.quote.refreshAt && !S.sheet && !S.busy && !document.hidden &&
            !draft.executionError && transactionPreview?.session !== S) {
          requestSwapQuote(draft);
          return;
        }
        const validity = document.querySelector('[data-swap-validity]');
        if (validity) validity.textContent = swapQuoteCountdown(draft);
      }, 1000);
    }
    updateSwapQuote(draft);
    if (draft.error && S.screen === 'walletConvert') showConvertError(draft.error);
  }

  function updateSwapQuote(draft) {
    if (S.screen !== 'walletConvert' || S.walletConvertDraft !== draft) return;
    const quote = document.querySelector('.wr-swap-quote');
    const output = document.querySelector('[data-convert-estimate]');
    const footer = document.querySelector('.wr-convert .w2foot');
    if (!quote || !output || !footer) return;
    quote.closest('.wr-swap-panel').dataset.quoted = String(Boolean(draft.quote));
    quote.innerHTML = swapQuoteDetails(draft);
    const failure = document.querySelector('[data-swap-failure]');
    if (failure) {
      failure.hidden = !draft.executionError;
      failure.textContent = draft.executionError || '';
    }
    output.textContent = swapEstimate(draft);
    const hadFocus = footer.contains(document.activeElement);
    footer.innerHTML = swapFooter(draft);
    if (hadFocus) footer.querySelector('button')?.focus({preventScroll:true});
  }

  function requestSwapQuote(draft) {
    const session = S;
    stopSwapQuoteTimers();
    draft.quote = null;
    draft.error = '';
    draft.quoteError = '';
    draft.executionError = '';
    draft.loadingQuote = true;
    if (S.toast?.kind === 'convert-error') dismissToast();
    updateSwapQuote(draft);
    swapQuoteTimer = setTimeout(() => {
      if (S === session && S.walletConvertDraft === draft && S.screen === 'walletConvert') settleSwapQuote(draft);
    }, 500);
  }

  V.walletConvert = () => {
    const draft = S.walletConvertDraft;
    if (!draft || !convertAccess(draft.wallet)) return convertScreen('Convert', '<p class="wr-convert-label">Connect the wallet again to continue.</p>', btn('Back', 'back'));
    const balance = S.balHide ? 'Balance hidden' : `Available ${assetAmount(draft.from, walletAvailable(draft.from, draft.wallet))}`;
    const fixed = Boolean(draft.payment || draft.topUp);
    const amount = draft.payment
      ? `<strong>${assetAmount(draft.from, conversionDebit(draft)).split(' ')[0]}</strong>`
      : `<input id="wr-convert-amount" data-convert-field="amount" inputmode="decimal" maxlength="14" value="${esc(draft.amount)}" placeholder="0" aria-label="Amount to swap">`;
    const arrow = '<span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v11m-5-5 5 5 5-5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg></span>';
    return convertScreen(draft.payment ? 'Swap & Pay' : 'Convert', `
      ${draft.payment ? convertSteps('convert') : ''}
      ${draft.payment ? convertRows([['Pay to', MERCH[draft.payment.id].name], ['Payment total', RM(spTotal())], ['Ringgit needed', RM(paymentShortfall())]]) : ''}
      ${!draft.topUp && W_ALL[draft.wallet]?.ext ? convertRows([['Wallet', moneyWalletName(W_ALL[draft.wallet])]]) : ''}
      <div class="wr-swap-panel" data-quoted="${Boolean(draft.quote)}">
        <p class="wr-swap-timing">Usually under a minute. It can take longer when the network is busy.</p>
        <div class="wr-swap-pair">
          <section class="wr-swap-side" aria-label="Send Exactly">
            ${draft.topUp ? convertTokenLogo(draft.from) : convertTokenButton('from', draft.from)}
            <div class="wr-swap-value">
              <span>Send Exactly</span>
              <div class="wr-swap-amount"><span class="wr-swap-token-copy"><b>${esc(draft.from)}</b></span>${amount}</div>
            </div>
            ${draft.payment ? '' : '<button type="button" class="wr-swap-edit" data-act="walletConvertEdit" aria-haspopup="dialog">Edit</button>'}
          </section>
          ${draft.payment ? '' : `<div class="wr-swap-balance"><small>${esc(balance)}</small>
            <button type="button" data-act="walletConvertMax">Max</button></div>`}
          <div class="wr-swap-divider">${fixed ? arrow : `<button class="wr-convert-reverse" type="button" data-act="walletConvertReverse" aria-label="Reverse asset pair">${arrow}</button>`}</div>
          <section class="wr-swap-side" aria-label="You receive">
            ${fixed ? convertTokenLogo(draft.to) : convertTokenButton('to', draft.to)}
            <div class="wr-swap-value">
              <span>You receive</span>
              <div class="wr-swap-amount"><span class="wr-swap-token-copy"><b>${esc(draft.to)}</b></span><output data-convert-estimate aria-label="Estimated amount received" aria-live="polite">${swapEstimate(draft)}</output></div>
            </div>
          </section>
        </div>
        <div class="wr-swap-quote">${swapQuoteDetails(draft)}</div>
        <p data-swap-failure role="alert"${draft.executionError ? '' : ' hidden'}>${esc(draft.executionError || '')}</p>
        <p class="wr-swap-hint"><span aria-hidden="true">&#9432;</span>You can keep using the app. Check this transaction&rsquo;s status in your wallet.</p>
      </div>`,
    swapFooter(draft));
  };

  V.walletConvertReceipt = () => {
    const tx = S.walletConversions?.find(item => item.id === S.txId);
    if (!tx) return V.wallets();
    const resume = S.walletConvertDraft?.result === tx.id && S.walletConvertDraft.payment === S.pay && S.hist.includes('confirm') && S.scanReceiptFrom !== 'history';

    return transactionReceipt({
      status:'Swapped', currency:tx.to, amount:assetAmount(tx.to, tx.credit).split(' ')[0], compact:true,
      subtitle:W_ALL[tx.wallet]?.ext ? `Added to ${moneyWalletName(W_ALL[tx.wallet])}` : 'Added to your YouApp Wallet',
      payment:[['Swapped from', assetAmount(tx.from, tx.debit)], ['Swap fee', 'None'],
        {label:'Received', value:assetAmount(tx.to, tx.credit), total:true}],
      reference:tx.id.toUpperCase(), time:dateOf({paidAt:tx.at}), hash:tx.hash || tx.txHash,
      explorerUrl:tx.explorerUrl, demoHash:tx.demoHash,
      actions:resume ? btn(paymentExpired() ? 'Scan again' : 'Continue to payment',
        paymentExpired() ? 'walletPaymentRescan' : 'walletConvertContinue') : '',
    });
  };

  document.addEventListener('input', event => {
    const draft = S.walletConvertDraft;
    if (event.target.id === 'wr-swap-entry') return swapEntryChanged(event.target);
    if (event.target.dataset.convertField !== 'amount' || !draft) return;
    draft.amount = event.target.value;
    draft.error = '';
    requestSwapQuote(draft);
  });

  function updateSwapScrollHint(list) {
    if (!list) return;
    const remaining = list.scrollHeight - list.clientHeight - list.scrollTop;
    list.parentElement.classList.toggle('has-more', remaining > 1);
  }

  document.addEventListener('scroll', event => {
    if (event.target.matches?.('.wr-swap-list')) updateSwapScrollHint(event.target);
  }, true);

  document.addEventListener('input', event => {
    if (event.target.id !== 'wr-swap-search') return;
    const query = event.target.value.trim().toLowerCase();
    let matches = 0;
    document.querySelectorAll('.wr-swap-option').forEach(option => {
      option.hidden = !option.dataset.search.includes(query);
      if (!option.hidden) matches++;
    });
    document.querySelectorAll('.wr-swap-group').forEach(group => {
      group.hidden = !group.querySelector('.wr-swap-option:not([hidden])');
    });
    document.querySelector('[data-swap-empty]').hidden = matches > 0;
    const list = document.querySelector('.wr-swap-list');
    list.scrollTop = 0;
    updateSwapScrollHint(list);
  });

  document.addEventListener('keydown', event => {
    if (S.sheet === 'walletConvertAmount' && ['Escape','Enter'].includes(event.key)) {
      if (event.key === 'Enter' && event.target.id !== 'wr-swap-entry') return;
      event.preventDefault();
      return event.key === 'Escape' ? dismissSwapAmount() : A.walletAmountDone();
    }
    if (event.key !== 'Escape' || S.sheet !== 'walletConvertTokens') return;
    event.preventDefault();
    A.walletConvertPickerClose();
  });

  function changeAssetBalance(token, units) {
    if (token === 'MYRT') S.scanTopUpCents = (S.scanTopUpCents || 0) + Math.round(units * 100);
    else {
      const adjustments = S.walletTopUpAssets ||= {};
      adjustments[token] = Number(((adjustments[token] || 0) + units).toFixed(6));
    }
  }

  function returnToPayment() {
    const index = S.hist.lastIndexOf('confirm');
    if (index < 0 || !S.pay) { go('home', {replace:true}); return; }
    S.hist.length = index;
    go('confirm', {replace:true});
  }

  Object.assign(A, {
    walletConvertOpen: el => {
      const wallet = el?.dataset.wallet || 'ya';
      if (!convertAccess(wallet) || S.busy) return;
      const held = wToks(W_ALL[wallet]).filter(([asset]) => RATE[asset]);
      const to = el?.dataset.token || (held.length === 1 && held[0][0] === 'MYRT' ? 'USDC' : 'MYRT');
      const from = held.find(([asset]) => asset !== to)?.[0] || (to === 'USDC' ? 'MYRT' : 'USDC');
      S.walletConvertDraft = {wallet, from, to, amount:''};
      go('walletConvert');
      requestSwapQuote(S.walletConvertDraft);
    },
    walletPaymentConvert: () => {
      if (!convertAccess() || S.busy || paymentExpired() || !paymentShortfall()) return;
      const from = paymentConversionSources()[0] || wToks(W_ALL.ya).find(([asset]) => asset !== 'MYRT' && RATE[asset])?.[0] || 'USDC';
      S.walletConvertDraft = {from, to:'MYRT', payment:S.pay};
      go('walletConvert');
      requestSwapQuote(S.walletConvertDraft);
    },
    walletPaymentRinggit: () => {
      if (!convertAccess() || S.busy) return;
      S.pay.source = null;
      S.payYa = true;
      render();
    },
    walletPaymentRescan: () => {
      if (S.busy) return;
      const index = S.hist.lastIndexOf('scan');
      if (index >= 0) S.hist.length = index;
      S.pay = null;
      S.walletConvertDraft = null;
      go('scan', {replace:true});
    },
    walletConvertEdit: () => {
      if (!S.walletConvertDraft || S.walletConvertDraft.payment) return;
      S.sheet = 'walletConvertAmount';
      render();
      const input = document.getElementById('wr-swap-entry');
      input.closest('.sheet').setAttribute('aria-labelledby', 'wr-swap-amount-title');
      document.querySelector('.wr-convert').inert = true;
      document.querySelector('.scrim').dataset.act = 'walletAmountCancel';
      input.focus({preventScroll:true});
      input.setSelectionRange(input.value.length, input.value.length);
    },
    walletAmountCancel: dismissSwapAmount,
    walletAmountKey: el => {
      const input = document.getElementById('wr-swap-entry');
      const key = el.dataset.key;
      let start = input.selectionStart;
      let end = input.selectionEnd;
      let insert = key;
      if (key === 'clear') {
        input.value = '';
      } else {
        if (key === 'delete') {
          if (start === end) start = Math.max(0, start - 1);
          insert = '';
        } else if (key === '.' && start === 0) insert = '0.';
        const next = input.value.slice(0, start) + insert + input.value.slice(end);
        if (next.length > input.maxLength || !/^\d*\.?\d*$/.test(next)) return;
        input.setRangeText(insert, start, end, 'end');
      }
      input.focus({preventScroll:true});
      swapEntryChanged(input);
    },
    walletAmountDone: () => {
      const draft = S.walletConvertDraft;
      const input = document.getElementById('wr-swap-entry');
      const amount = input.value.trim().replace(',', '.');
      if (!amount) return;
      const error = conversionError({...draft, amount});
      if (error) {
        const warning = input.closest('.wr-amount-editor').querySelector('[role=alert]');
        warning.textContent = error;
        warning.hidden = false;
        input.focus({preventScroll:true});
        return;
      }
      const refresh = draft.amount !== amount || !draft.quote || swapQuoteExpired(draft);
      draft.amount = amount;
      if (refresh) requestSwapQuote(draft);
      dismissSwapAmount();
    },
    walletConvertPicker: el => {
      if (S.walletConvertDraft.topUp) return;
      S.walletConvertDraft.picker = el.dataset.field;
      S.sheet = 'walletConvertTokens';
      render();
      document.querySelector('.wr-swap-picker-head button')?.focus({preventScroll:true});
      updateSwapScrollHint(document.querySelector('.wr-swap-list'));
    },
    walletConvertPickerClose: () => {
      const field = S.walletConvertDraft.picker;
      S.sheet = null;
      render();
      document.getElementById(`wr-convert-${field}`)?.focus();
    },
    walletConvertPick: el => {
      const draft = S.walletConvertDraft;
      const field = draft.picker;
      const previous = draft[field];
      draft[field] = el.dataset.token;
      if (draft.from === draft.to) draft[field === 'from' ? 'to' : 'from'] = previous;
      draft.error = '';
      A.walletConvertPickerClose();
      requestSwapQuote(draft);
    },
    walletConvertReverse: () => {
      const draft = S.walletConvertDraft;
      if (!draft || draft.payment || draft.topUp) return;
      [draft.from, draft.to] = [draft.to, draft.from];
      draft.amount = '';
      draft.error = '';
      render();
      document.querySelector('.wr-convert-reverse')?.focus();
      requestSwapQuote(draft);
    },
    walletConvertMax: () => {
      const draft = S.walletConvertDraft;
      draft.amount = String(maxSwapAmount(draft.from, draft.wallet));
      draft.error = '';
      render();
      document.getElementById('wr-convert-amount')?.focus();
      requestSwapQuote(draft);
    },
    walletSwapQuote: () => {
      if (S.screen === 'walletConvert') requestSwapQuote(S.walletConvertDraft);
    },
    walletConvertConfirm: () => confirmSwap(),
    walletConvertContinue: returnToPayment,
  });

  function confirmSwap({hold = false, immediate = false} = {}) {
    const draft = S.walletConvertDraft;
    const quote = draft?.quote;
    if (S.screen !== 'walletConvert' || !quote || draft.result || transactionPreview?.session === S) return;
    const validate = () => conversionError(draft) || (quote.from !== draft.from || quote.to !== draft.to || quote.debit !== conversionDebit(draft) || swapQuoteExpired(draft) ||
      (draft.payment && quote.paymentTotal !== spTotal())
      ? 'The quote expired or the payment amount changed. Review an updated quote.' : '');
    const showValidation = () => {
      if (!conversionError(draft)) quote.expires = 0;
      render();
      showConvertError(draft.error);
    };
    draft.error = validate();
    if (draft.error) { showValidation(); return; }
    draft.executionError = '';
    const complete = () => {
      if (S.walletConvertDraft !== draft) return;
      draft.error = validate();
      if (draft.error) { showValidation(); return; }
      if (draft.failOnce) {
        draft.failOnce = false;
        draft.executionError = 'Swap failed. Your balance is unchanged.';
        render();
        return;
      }
      if (!W_ALL[draft.wallet]?.ext) {
        changeAssetBalance(draft.from, -quote.debit);
        changeAssetBalance(draft.to, quote.credit);
      }
      const hash = '0x' + Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
      const tx = {id:`convert-${Date.now()}`, at:new Date(), wallet:draft.wallet || 'ya', from:draft.from, to:draft.to, debit:quote.debit, credit:quote.credit, hash, demoHash:true};
      (S.walletConversions ||= []).unshift(tx);
      S.txId = draft.result = tx.id;
      S.scanReceiptFrom = null;
      if (draft.payment) {
        S.pay.source = null;
        S.payYa = true;
      }
      go('walletConvertReceipt', {replace:true});
    };
    if (immediate) complete();
    else runTransactionPreview('Swapping tokens', complete, {type:'swap', duration:1800, hold});
  }

  let swapPreview;
  const myMoneyEnabled = uses330Baseline;
  const redesignMoneyAvailability = new URLSearchParams(location.search).get('scenario') === 'redesign-home';
  let myMoneyPreview;
  const moneyWalletSetups = {
    connected:'ya,mm,okx',
    limit:'ya,mm,okx,imtoken,tp,cb',
    external:'mm',
  };

  function clearMyMoneyPreview() {
    if (!myMoneyPreview) return false;
    const {original, originalScen, session} = myMoneyPreview;
    myMoneyPreview = null;
    scen = originalScen;
    scenarioPreview = false;
    if (S === session) {
      original.screen = S.screen;
      original.hist = S.hist;
      original.sheet = null;
      S = original;
    }
    return true;
  }

  function selectMyMoneyPreview(id) {
    if (S.screen !== 'wallets') return;
    clearMyMoneyPreview();
    if (id !== 'default') {
      const original = S;
      const originalScen = scen;
      S = structuredClone(S);
      scen = {...scen, wl:moneyWalletSetups[id] || 'ya', mainW:id === 'external' ? 'mm' : 'ya',
        ew:id.startsWith('fiat-') ? 'on' : 'off', ewBalance:id === 'fiat-funded' ? 'funded' : 'default'};
      scenarioPreview = true;
      myMoneyPreview = {id, original, originalScen, session:S};
      S.balHide = id === 'hidden';
      S.ewBal = 0;
      S.fiatSpentCents = 0;
      if (id === 'zero') {
        for (const [token, value] of Object.entries(W_ALL.ya.tok)) changeAssetBalance(token, -value);
      }
    }
    S.sheet = null;
    S.toast = null;
    render();
    document.querySelector('#phone .scroll')?.scrollTo(0, 0);
  }

  if (myMoneyEnabled || redesignMoneyAvailability) {
    A.myMoneyRetry = () => selectMyMoneyPreview('default');
    window.__myMoneyPreview = {
      open() {
        if (S.screen === 'wallets') selectMyMoneyPreview('default');
        else A.walletMoneyOpen();
      },
      select:selectMyMoneyPreview,
      selected:() => myMoneyPreview?.id,
      clear() {
        if (clearMyMoneyPreview()) render();
      },
    };
  }

  const swapPreviewAmounts = {precision:'4.0000001', 'too-small':'0', 'low-balance':'9999999'};
  const swapPreviewPaymentScreens = new Set([
    'confirm', 'walletPaymentSource', 'walletTopUp', 'walletTopUpAmount', 'walletTopUpStable',
    'walletTopUpDone', 'walletTopUpReceipt', 'walletPin', 'scanReceipt', 'scanArchiveReceipt', 'done',
  ]);

  function clearSwapPreview({restoreNavigation = true} = {}) {
    if (!swapPreview) return;
    const {original, session} = swapPreview;
    swapPreview = null;
    stopSwapQuoteTimers();
    if (transactionPreview?.session === session) transactionPreview = undefined;
    if (S !== session) return;
    if (!restoreNavigation) {
      original.screen = session.screen;
      original.hist = session.hist;
      original.sheet = null;
    }
    S = original;
  }

  function startSwapPreview(id) {
    clearSwapPreview();
    stopSwapQuoteTimers();
    const original = S;
    // Keep all balance movements and records created by the preview in a disposable session.
    S = structuredClone(original);
    swapPreview = {id, original, session:S};
    S.sheet = null;
    S.toast = null;
  }

  function selectSwapPreview(id) {
    if (S.screen !== 'walletConvert' || S.walletConvertDraft?.topUp) return;
    startSwapPreview(id);
    const draft = S.walletConvertDraft = {
      from:'USDT', to:'USDC', amount:swapPreviewAmounts[id] ?? '4',
    };
    changeAssetBalance('USDT', 57 - walletAvailable('USDT'));

    if (id.startsWith('payment')) {
      S.pay = {id:'kopi', amt:'25', expires:id === 'payment-expired' ? 0 : Date.now() + 300000};
      S.payYa = false;
      const ringgit = id === 'payment-funded' ? 50 : 5;
      changeAssetBalance('MYRT', ringgit - bal());
      draft.to = 'MYRT';
      draft.payment = S.pay;
      if (!S.hist.includes('confirm')) S.hist.push('confirm');
    }
    if (['default', 'picker', 'no-results', 'reverse'].includes(id)) draft.amount = '';
    if (id === 'invalid-pair') draft.to = draft.from;
    if (id === 'loading') draft.loadingQuote = true;
    if (id === 'quote-error') draft.quoteError = 'Could not get a quote. Refresh the quote to try again.';

    render();
    if (!convertAccess() || draft.loadingQuote || draft.quoteError) return;
    if (id === 'picker' || id === 'no-results') {
      A.walletConvertPicker({dataset:{field:'from'}});
      if (id === 'no-results') {
        const search = document.getElementById('wr-swap-search');
        search.value = 'no-matching-token';
        search.dispatchEvent(new Event('input', {bubbles:true}));
      }
      return;
    }
    if (id === 'reverse') { A.walletConvertReverse(); return; }
    if (id === 'max') { A.walletConvertMax(); return; }
    settleSwapQuote(draft);
    if (id === 'expired') {
      draft.quote.expires = 0;
      stopSwapQuoteTimers();
      updateSwapQuote(draft);
    }
    if (id === 'changed') {
      draft.quote.debit += 1;
      confirmSwap({immediate:true});
    }
    if (id === 'payment-top-up') A.walletPaymentTopUp();
    if (id === 'processing') confirmSwap({hold:true});
    if (id === 'success' || id === 'swap-error') {
      draft.failOnce = id === 'swap-error';
      confirmSwap({immediate:true});
    }
  }

  if (convertEnabled || redesignMoneyAvailability) {
    const renderWallet = render;
    render = function() {
      if (swapPreview) {
        const payment = swapPreview.id.startsWith('payment');
        const inScope = ['walletConvert', 'walletConvertReceipt', 'scanHistory'].includes(S.screen)
          || (swapPreview.id.startsWith('stable-') && S.screen === 'walletTopUpStable')
          || (payment && swapPreviewPaymentScreens.has(S.screen));
        if (S !== swapPreview.session || !inScope) clearSwapPreview({restoreNavigation:false});
      }
      if (myMoneyPreview && (S !== myMoneyPreview.session ||
        (S.screen !== 'wallets' && !S.hist.includes('wallets')))) clearMyMoneyPreview();
      return renderWallet();
    };
  }
  if (convertEnabled) {
    window.__swapPreview = {
      open() {
        if (transactionPreview?.session === S && transactionPreview.screen === 'walletConvert') {
          transactionPreview = undefined;
        }
        if (convertAccess()) A.walletConvertOpen();
        else {
          S.walletConvertDraft = null;
          go('walletConvert');
        }
      },
      select:selectSwapPreview,
      selected:() => swapPreview?.id,
      clear() {
        if (!swapPreview) return;
        clearSwapPreview();
        render();
      },
    };
  }

  function topUpOptions(frame, choices, selected, action, label) {
    const group = $(frame, '.ccs');
    group.classList.add('wr-topup-options');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const chips = $$(group, '.cc');
    group.replaceChildren(...choices.map((key, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = key === selected ? 'cc on' : 'cc';
      Object.assign(button.dataset, {act:action, key});
      button.setAttribute('aria-pressed', key === selected);
      if (action === 'walletTopUpToken') button.textContent = key;
      else button.append(...chips[index].childNodes);
      $(button, 'svg')?.setAttribute('aria-hidden', 'true');
      return button;
    }));
  }

  function selectTopUpOption(button, field) {
    const {act, key} = button.dataset;
    const restoreFocus = document.activeElement === button;
    topUp()[field] = key;
    retainScroll('.wr-topup-options');
    if (restoreFocus) {
      const summary = field === 'token' && document.querySelector('.wr-deposit-picker summary');
      const target = summary || document.querySelector(`[data-act="${act}"][data-key="${key}"]`);
      target?.focus({preventScroll:true});
    }
  }

  if (modernFunding) window.__fundingPreview = {
    mode: () => showFundingCurrencies(S.walletTopUp) ? 'multi' : 'myr',
    select(mode) {
      if (S.screen !== 'walletTopUp' || !['myr','multi','transfer','fpx'].includes(mode)) return;
      const t = topUp();
      t.multiCurrency = mode === 'multi';
      t.currency = 'MYR';
      // Open the review directly so Back always uses the regular MYR picker.
      if (weeklyReview && (mode === 'transfer' || mode === 'fpx')) {
        t.transferReview = mode === 'transfer';
        t.method = t.transferReview ? 'bank' : 'fpx';
        t.token = topUpAssets[t.currency];
        t.amount = '';
        return go('walletTopUpAmount');
      }
      render();
    }
  };

  V.walletTopUp = () => {
    if (!kycOk()) return `<div class="screen">${statusBar()}${topBar('Top up')}<div class="scroll">${stateBlock('lock', 'Activate your wallet', 'Top up opens when your YouApp Wallet is active.', btn('Continue', 'kycStart', {cls:'btn-sm'}))}</div></div>`;
    const t = topUp();
    const frame = reference('topup');
    backButton(frame);
    const currencyTitle = $(frame, '.tq').textContent.trim();
    // Keep a specific foreign funding request from My Money or Swap & Pay visible.
    if (showFundingCurrencies(t)) {
      if (modernFunding) set(frame, '.tq', 'Choose a currency');
      topUpOptions(frame, Object.keys(topUpAssets), t.currency, 'walletTopUpCurrency', modernFunding ? 'Choose a currency' : currencyTitle);
    } else {
      $(frame, '.tq').remove();
      $(frame, '.ccs').remove();
    }
    if (modernFunding) frame.classList.add('wr-funding');
    const list = fundingList(frame, fundingChoices(t));
    $(frame, '.disc').remove();
    if (!wHasYa()) {
      list.replaceWith(Object.assign(document.createElement('div'), {className:'wr-tools', innerHTML:naturalButton('Create YouApp Wallet', 'wCreateYa', 'plus')}));
    }
    return screen(frame);
  };

  function fundingList(frame, choices) {
    const list = $(frame, '.mlist');
    const rows = $$(list, '.mr');
    list.replaceChildren(...choices.map(method => {
      const index = methods.findIndex(([key]) => key === method);
      const row = method === 'fpx' ? rows[0].cloneNode(true) : rows[index];
      set(row, 'b', methods[index][1]);
      if (modernFunding) {
        $(row, '.fee')?.remove();
        if (fundingDetails[method]) {
          const [detail, logo] = fundingDetails[method];
          set(row, 'small', detail);
          setHTML(row, '.si', `<img src="assets/funding-${logo}.svg" width="32" height="32" alt="">`);
        }
      }
      bind(row, 'walletTopUpMethod', {method});
      return row;
    }));
    return list;
  }

  const topUpQuote = () => {
    const t = topUp();
    const method = methods.find(([key]) => key === t.method);
    const value = Number(t.amount) || 0;
    const subtotal = Math.round(value * RATE[topUpAssets[t.currency]] * 100) / 100;
    const fee = Math.round(method[2](subtotal) * 100) / 100;
    return {value, subtotal, fee, total:subtotal + fee, method};
  };

  const canChooseDestination = t => modernFunding && t.wallet !== 'fiat' && !t.payment
    && (['card', 'ewallet', 'fpx'].includes(t.method) || (t.method === 'bank' && !t.transferReview));

  const demoCards = [
    {brand:'Visa', digits:'4242'},
    {brand:'Mastercard', digits:'5353'},
  ];
  const cardLabel = card => `${card.brand} •••• ${card.digits}`;
  const selectedCard = () => demoCards[topUp().card || 0];

  SHEETS.walletFundingCard = () => `<div class="grab"></div><h2 class="t-title">Choose a card</h2>
    <div class="wr-deposit-wallet-options">${demoCards.map((card, index) => `
      <button type="button" data-act="walletFundingCard" data-index="${index}" aria-pressed="${selectedCard() === card}">
        ${cardLabel(card)}${selectedCard() === card ? ic('check') : ''}
      </button>`).join('')}</div>${btn('Cancel', 'closeSheet', {kind:'btn-tertiary'})}`;

  const sampleTopUp = () => ({currency:'MYR', token:'MYRT', method:'card', amount:'100.00', card:0});
  function showTopUpResult(state) {
    const details = {amount:'RM100.00', card:cardLabel(demoCards[0]), reference:'YA-8F21-5C07'};
    parent.__showWalletError(state, details, result => {
      if (result === 'close') return;
      if (state === 'qr') {
        if (result === 'secondary') A.sheet({dataset:{s:'gallery'}});
        return;
      }
      if (pendingTopUp) {
        if (S.screen === 'scanHistory') return render();
        return A.walletScanHistory();
      }
      if (state === 'provider' && result !== 'primary') {
        topUp().method = result;
        return go(result === 'stable' ? 'walletTopUpStable' : 'walletTopUpAmount');
      }
      if (result === 'secondary') return;
      go('walletTopUpAmount');
      if (state === 'declined') A.sheet({dataset:{s:'walletFundingCard'}});
    });
  }

  if (window.parent !== window && window.parent.__showWalletError) {
    A.galBad = () => {
      S.sheet = null;
      render();
      showTopUpResult('qr');
    };
  }
  window.__errorPreview = {
    pending: () => pendingTopUp?.source,
    reset() {
      clearTimeout(checkTimer);
      pendingTopUp = null;
    },
    open(state) {
      if (state !== 'qr') {
        this.reset();
        S.walletTopUp = sampleTopUp();
        const deposit = state === 'deposit';
        if (deposit || state === 'checking' || state === 'uncertain') {
          pendingTopUp = {
            id:'recovery-' + Date.now(), source:deposit ? 'deposit' : 'card', state,
            at:new Date(), key:deposit ? 'USDT' : 'MYR', token:deposit ? 'USDT' : 'MYRT',
            method:deposit ? 'USDT' : 'Card', units:100, value:deposit ? 100 * RATE.USDT : 100,
            wallet:'ya', fee:0, total:deposit ? 100 * RATE.USDT : 100,
          };
          if (state === 'checking') checkTimer = setTimeout(() => {
            if (!pendingTopUp) return;
            pendingTopUp.state = 'uncertain';
            if (parent.document.querySelector('#wvOv.on [data-error-state="checking"]')) showTopUpResult('uncertain');
          }, 60000);
        }
      }
      showTopUpResult(state);
    },
    history() {
      if (!pendingTopUp) return [];
      const {id, at, value, key, method, source} = pendingTopUp;
      return [{id, at, m:at.toLocaleDateString('en-MY',{month:'short',year:'numeric'}),
        t:'Top up · ' + method, d:at.toLocaleString('en-MY',{dateStyle:'medium',timeStyle:'short'}),
        st:'Pending', label:source === 'deposit' ? 'On the way' : 'Checking',
        displayAmount:source === 'deposit' ? '100 USDT' : 'RM100.00', v:value, ic:'plus', kind:'top', currency:key, wallet:'ya'}];
    },
    resolve(outcome) {
      if (!pendingTopUp) return;
      const allowed = pendingTopUp.source === 'deposit' ? ['received'] : ['paid', 'unpaid'];
      if (!allowed.includes(outcome)) return;
      const tx = pendingTopUp;
      this.reset();
      parent.__yaFormClose();
      if (outcome === 'unpaid') {
        window.__open('walletTopUp');
        S.walletTopUp = sampleTopUp();
        return showTopUpResult('unpaid');
      }
      changeAssetBalance(tx.token, tx.units);
      (S.walletTopUps ||= []).unshift(tx);
      window.__open('walletTopUpDone');
    },
  };

  const isCardTopUp = t => guidedTopUp(t) && t.method === 'card';
  function editCardAmount(key) {
    const t = topUp();
    const sen = Math.round(Number(t.amount || 0) * 100);
    const next = key === 'del' ? Math.floor(sen / 10) : sen * 10 + Number(key);
    if (!Number.isInteger(next) || next > 99_999_999) return;
    t.amount = (next / 100).toFixed(2);
    retainScroll();
  }

  V.walletTopUpAmount = () => {
    const t = topUp();
    const frame = reference('topcard');
    backButton(frame);
    const cardEntry = isCardTopUp(t);
    const {value, subtotal, fee, total, method} = topUpQuote();
    const symbol = currencyInfo(t.currency)[1];
    setHTML(frame, '.bigamt', `<span>${symbol}</span>${esc(t.amount || '0.00')}<i></i>`);
    const guided = guidedTopUp(t) && t.method !== 'fpx' && !t.transferReview;
    if (guided) {
      frame.classList.add('wr-local-amount');
      const source = {bank:'DuitNow', card:'card', ewallet:'e-wallet'};
      set(frame, '.ttl', `Top up with ${source[t.method]}`);
    } else {
      set(frame, '.ttl', t.wallet === 'fiat' ? 'Top Up Fiat Wallet' : t.method === 'card' ? 'Top up with card' : `Top up · ${method[1]}`);
    }
    $(frame, '.tcs').remove();
    // Only the payment recovery preview supplies a demo card. Normal entry uses the provider WebView.
    if (guided && t.method === 'card' && t.card != null) {
      const card = selectedCard();
      set(frame, '.sel b', cardLabel(card));
      set(frame, '.cardi', card.brand === 'Visa' ? 'VISA' : 'MC');
      $(frame, '.cardi').dataset.brand = card.brand;
      click(frame, '.sel', 'sheet', {s:'walletFundingCard'}, `Change card, ${cardLabel(card)}`);
    } else $(frame, '.sel').remove();
    if (canChooseDestination(t)) {
      const wallets = receivingWallets();
      const wallet = receivingWallet(wallets);
      if (!wallet) return `<div class="screen">${statusBar()}${topBar('Top up')}<div class="scroll">${stateBlock('wallet2', 'No receiving wallet available', 'Go back to choose another top-up method.', btn('Other Top-Up Methods', 'back'))}</div></div>`;
      $(frame, '.sum').insertAdjacentHTML('beforebegin', receivingWalletField(wallet, wallets));
    }
    const sums = $$(frame, '.sum > div');
    const showNetAmount = guidedTopUp(t) && ['card', 'ewallet', 'fpx'].includes(t.method);
    set(sums[0], 'b', RM(subtotal));
    set(sums[1], 'b', RM(fee));
    set(sums[2], 'b', RM(total));
    if (showNetAmount) {
      set(sums[1], 'span', 'Transaction fee');
      set(sums[0], 'span', 'You receive');
      sums[0].before(sums[1]);
    } else {
      const feeLabel = guided ? 'DuitNow fee' : 'Fee';
      setHTML(sums[1], 'span', `${feeLabel} <em>${esc(method[3])}</em>`);
    }
    set(frame, '.paybtn', cardEntry ? `Top up ${RM(subtotal)}` : `Pay ${RM(total)}`);
    if (pendingTopUp?.source === 'card' && t.method === 'card') {
      set(frame, '.paybtn', 'Check payment status');
      click(frame, '.paybtn', 'walletReferenceTx', {id:pendingTopUp.id});
    } else {
      click(frame, '.paybtn', 'sheet', {s:'walletTopUpConfirm'});
      if (!value || subtotal < 20) $(frame, '.paybtn').setAttribute('aria-disabled', 'true');
    }
    $(frame, '.paybtn').insertAdjacentHTML('afterend', note('Minimum top up is RM20. This payment is simulated.', 'wr-empty'));
    bindKeypad(frame, 'walletTopUpKey', 'walletTopUpDelete', cardEntry);
    return screen(frame);
  };

  const receivingWallets = () => topUp().method === 'stable'
    ? wList().filter(wallet => Object.hasOwn(stablecoinDemoQrPaths, wallet.addr)) : wList();
  const receivingWallet = wallets => wallets.find(wallet => wallet.id === topUp().receivingWallet)
    || wallets.find(wallet => wallet.id === 'ya') || wallets.find(wallet => wallet === wMain()) || wallets[0];
  const receivingWalletLabel = wallet => `<span aria-hidden="true">${walletBadge(wallet, 32)}</span>
    <span class="wr-deposit-wallet-label"><b>${esc(moneyWalletName(wallet))}</b><small>${esc(xsShort(wallet.addr))}</small></span>`;
  const receivingWalletField = (wallet, wallets) => `<div class="wr-deposit-destination">
    <span>Receive to</span>
    ${wallets.length > 1
      ? `<button type="button" data-act="sheet" data-s="walletTopUpWallet" aria-haspopup="dialog" aria-label="Receive to ${esc(moneyWalletName(wallet))} ${esc(xsShort(wallet.addr))}">${receivingWalletLabel(wallet)}<span class="wr-swap-chevron" aria-hidden="true"></span></button>`
      : `<div class="wr-deposit-single-wallet">${receivingWalletLabel(wallet)}</div>`}
  </div>`;

  // A payment shortfall has its own Swap & Pay flow and fixed destination.
  const canTopUpFromBalance = () => stablecoinSwap && guidedTopUp(topUp());
  if (stablecoinSwap) window.__stablecoinPreview = {
    screen() {
      if (S.screen === 'walletTopUpStable' && canTopUpFromBalance()) return 'balances';
      if (S.screen === 'walletConvert' && S.walletConvertDraft?.topUp) return 'quote';
    },
    selected: () => swapPreview?.id || (S.walletTopUp?.showBalances ? 'stable-default' : 'stable-deposit'),
    select(id) {
      if (S.busy || transactionPreview?.session === S) return;
      if (this.screen() === 'quote') {
        const draft = S.walletConvertDraft;
        if (!draft.quote || swapQuoteExpired(draft)) return toast('Enter a valid amount and wait for a quote.');
        if (id === 'expire') {
          draft.quote.expires = 0;
          stopSwapQuoteTimers();
          updateSwapQuote(draft);
        } else if (id === 'fail') {
          draft.failOnce = true;
          toast('The next swap will fail once.');
        }
        return;
      }
      if (this.screen() !== 'balances') return;
      if (id === 'stable-default' || id === 'stable-deposit') {
        clearSwapPreview();
        topUp().showBalances = id === 'stable-default';
        render();
        return;
      }
      if (!convertAccess('ya')) return toast('Connect YouApp Wallet to preview balances.');
      startSwapPreview(id);
      topUp().showBalances = true;
      topUp().receivingWallet = 'ya';
      if (id === 'stable-error') topUp().balanceError = 'ya';
      else {
        for (const [token, units] of stableBalances(W_ALL.ya)) changeAssetBalance(token, -units);
        if (id === 'stable-single') changeAssetBalance('USDT', 3.35);
        if (id === 'stable-low') changeAssetBalance('USDT', 0.001);
        if (id === 'stable-many') {
          changeAssetBalance('USDT', 3.35);
          changeAssetBalance('USDC', 25);
          changeAssetBalance('EURC', 2);
        }
      }
      render();
    }
  };

  function stableBalances(wallet) {
    if (!wallet || !convertAccess(wallet.id) || !canTopUpFromBalance()) return [];
    return wToks(wallet).filter(([token, units]) =>
      !['MYRT', 'XAUT', 'PAXG'].includes(token) && RATE[token] > 0 && units >= 0.000001);
  }

  function stableBalanceRows(wallet, balances) {
    return balances.map(([token, units]) => {
      // Smallest six-decimal input that produces at least one MYRT cent in the demo.
      const min = Math.ceil(10000 / RATE[token]) / 1e6;
      const low = units < min;
      const amount = S.balHide ? '••••' : units.toLocaleString('en-MY', {minimumFractionDigits:2, maximumFractionDigits:6});
      return `<button type="button" class="wr-stable-row" data-act="walletTopUpSwap" data-wallet="${esc(wallet.id)}" data-token="${esc(token)}"${low ? ' disabled' : ''}>
        ${convertTokenLogo(token)}
        <span><b>${esc(token)}</b><small>${low ? 'Minimum ' + assetAmount(token, min) : 'Swap to MYRT'}</small></span>
        <strong>${esc(amount)}</strong>${low ? '' : ic('chev')}
      </button>`;
    }).join('');
  }

  function stableSources(wallet) {
    if (topUp().balanceError === wallet.id) return `<div class="wr-stable-heading" role="status">
      Balances unavailable<button data-act="walletTopUpRetry">Retry</button></div>`;
    const balances = stableBalances(wallet);
    if (!balances.length) return '';
    return `<section aria-label="In your wallet">
      <div class="wr-stable-heading">In your wallet
        ${balances.length > 2 ? `<button type="button" data-act="sheet" data-s="walletTopUpBalances" aria-haspopup="dialog">View all (${balances.length})</button>` : ''}
      </div>
      <div class="wr-stable-list">${stableBalanceRows(wallet, balances.slice(0, 2))}</div>
    </section>`;
  }

  SHEETS.walletTopUpBalances = () => {
    const wallet = receivingWallet(receivingWallets());
    const balances = stableBalances(wallet);
    return `<div class="grab"></div><h2 class="t-title wr-deposit-sheet-title">Swap to MYRT</h2>
      <div class="wr-stable-list wr-stable-picker">${balances.length ? stableBalanceRows(wallet, balances) : 'No balances available'}</div>
      ${btn('Cancel', 'closeSheet', {kind:'btn-tertiary'})}`;
  };

  function depositRate(token) {
    const units = token === 'JPYC' ? 100 : 1;
    return `${units} ${token} ≈ ${RM(units * RATE[token])}`;
  }

  function depositPicker(label, selected, options) {
    return `<details name="deposit" class="wr-deposit-picker">
      <summary><span class="wr-field-name">${label}</span>${selected}${ic('chevdown')}</summary>
      <div class="wr-deposit-menu" role="group" aria-label="Choose ${label.toLowerCase()}">${options}</div>
    </details>`;
  }

  function depositFields(t, wallet, wallets) {
    const token = t.token;
    const balances = new Map(S.balHide || t.balanceError === wallet.id ? [] : wToks(wallet));
    const canSwap = canTopUpFromBalance() && convertAccess(wallet.id);
    const rank = key => !balances.has(key) ? 2 : key === 'MYRT' ? 1 : 0;
    function coinOption(key) {
      const units = balances.get(key);
      const balance = units?.toLocaleString('en-MY', {minimumFractionDigits:2, maximumFractionDigits:6});
      const name = esc(currencyInfo(currencyFor(key))[0]);
      const detail = balance ? `${name} &middot; <b>${balance}</b>` : name;
      const action = canSwap && units > 0
        ? `data-act="walletTopUpSwap" data-wallet="${esc(wallet.id)}" aria-label="Swap ${balance} ${key}"`
        : 'data-act="walletTopUpToken"';
      return `<button type="button" ${action} data-key="${key}">
        ${convertTokenLogo(key)}<b>${key}</b>
        <em class="wr-coin-quote">${depositRate(key)}<span class="wr-coin-balance">${detail}</span></em>
      </button>`;
    }
    const coinOptions = tokens.filter(key => key !== token).sort((a, b) => rank(a) - rank(b)).map(coinOption).join('');
    const coin = depositPicker('Coin', `${convertTokenLogo(token)}<b>${token}</b><em>${depositRate(token)}</em>`, coinOptions);
    const rows = wallets.map(entry => `<button type="button" data-act="walletTopUpReceiveTo" data-id="${esc(entry.id)}" aria-pressed="${entry === wallet}">
      ${receivingWalletLabel(entry)}<strong>${ringgit(moneyWalletBalance(entry))}</strong>${entry === wallet ? ic('check') : ''}
    </button>`).join('');
    const destination = depositPicker('Wallet', `${walletBadge(wallet, 28)}<b>${esc(moneyWalletName(wallet))}</b>`,
      rows + naturalButton('Add wallet', 'walletDepositConnect', 'plus'));
    return `<div class="wr-deposit-fields">${coin}${destination}</div>`;
  }

  document.addEventListener('click', event => {
    const open = document.querySelector('.wr-deposit-picker[open]');
    if (open && !open.contains(event.target)) open.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = document.querySelector('.wr-deposit-picker[open]');
    if (!open) return;
    event.stopImmediatePropagation();
    open.open = false;
    $(open, 'summary').focus();
  }, true);

  V.walletTopUpStable = () => {
    const t = topUp();
    const frame = reference('add');
    backButton(frame);
    const guided = guidedTopUp(t);
    frame.classList.add('wr-stablecoin-deposit');
    if (!guided) {
      topUpOptions(frame, tokens, t.token, 'walletTopUpToken', 'Stablecoin to deposit');
      set(frame, '.ttl', 'Stablecoin Top Up');
      $$(frame, '.cc').forEach(chip => {
        chip.insertAdjacentHTML('afterbegin', convertTokenLogo(chip.dataset.key));
      });
      setHTML(frame, '.aart', '<img class="wr-deposit-art" src="assets/stablecoin-top-up.png" width="166" height="97" alt="">');
    }
    const wallets = receivingWallets();
    const wallet = receivingWallet(wallets);
    const card = $(frame, '.qrc');
    const warning = $(frame, '.warn');
    $(frame, '.info').remove();
    $(frame, '.alt').remove();
    const showBalances = guided && t.showBalances && canTopUpFromBalance();
    if (guided) {
      frame.classList.add('wr-local-deposit');
      set(frame, '.ttl', 'Stablecoin top up');
      $(frame, '.aart').remove();
      $(frame, '.ccs').remove();
    }
    if (wallet) {
      const {addr} = wallet;
      if (guided) {
        card.insertAdjacentHTML('beforebegin', depositFields(t, wallet, wallets));
        setHTML(warning, 'span', "<b>Send on Ethereum only.</b> Stablecoins sent on other networks can't be recovered.");
        card.before(warning);
        if (showBalances) {
          frame.classList.add('wr-stable-sources');
          card.insertAdjacentHTML('afterend', stableSources(wallet));
        }
      } else {
        card.insertAdjacentHTML('beforebegin', receivingWalletField(wallet, wallets));
        warning.remove();
        card.insertAdjacentHTML('beforebegin', `<p class="wr-deposit-network">${esc(t.token)} · Ethereum (ERC-20)</p>`);
      }
      setHTML(card, '.qr', `<svg viewBox="${guided ? '-2 -2 41 41' : '-4 -4 45 45'}" role="img" aria-label="Demo QR for ${esc(moneyWalletName(wallet))}" shape-rendering="crispEdges">
        <path fill="${guided ? 'var(--ink)' : 'var(--deep)'}" d="${stablecoinDemoQrPaths[addr]}"/>
        <rect x="13" y="13" width="11" height="11" rx="2" fill="white" shape-rendering="geometricPrecision"/></svg>`);
      set(card, 'small', guided ? 'Your Ethereum address' : `Demo deposit address · ${t.token}`);
      if (guided) {
        const groups = addr.slice(2).match(/.{1,4}/g);
        setHTML(card, '.ad', `0x${esc(groups.slice(0, 5).join(' '))}<br>${esc(groups.slice(5).join(' '))}`);
      } else setHTML(card, '.ad', `${esc(addr.slice(0, 21))}<wbr>${esc(addr.slice(21))}`);
      const copy = $(card, '.b1');
      copy.lastChild.textContent = guided ? ' Copy' : ' Copy Address';
      bind(copy, 'walletTopUpCopy', {v:addr}, 'Copy demo wallet address');
      click(card, '.b2', 'walletReferenceShare', {
        value:`Demo only. Do not send funds.\n${moneyWalletName(wallet)} · ${t.token} · Ethereum\n${addr}`,
        title:'Demo wallet address',
      }, 'Share demo wallet address');
    } else {
      card.remove();
      setHTML(frame, '.warn span', '<b>No receiving wallet available.</b> Go back to choose another top-up method.');
    }
    return screen(frame);
  };

  SHEETS.walletTopUpWallet = () => {
    const wallets = receivingWallets();
    const selected = receivingWallet(wallets);
    return `<div class="grab"></div><h2 class="t-title wr-deposit-sheet-title">Choose Receiving Wallet</h2>
      <div class="wr-deposit-wallet-options">${wallets.map(wallet => `<button type="button" data-act="walletTopUpReceiveTo"
        data-id="${esc(wallet.id)}" aria-pressed="${wallet === selected}">
        ${receivingWalletLabel(wallet)}${wallet === selected ? `<span aria-hidden="true">${ic('check')}</span>` : ''}
      </button>`).join('')}</div>${btn('Cancel', 'closeSheet', {kind:'btn-tertiary'})}`;
  };

  V.walletTopUpDone = () => {
    const latest = S.walletTopUps?.[0];
    if (!latest) return V.walletTopUp();
    const resume = topUp().payment && topUp().payment === S.pay;
    return `<div class="screen">${statusBar()}${topBar('Top up complete')}<div class="scroll wp19-hero">${cele()}<h1 class="wp19-amount"><small>Added to ${esc(topUpWalletName(latest))}</small>${moneyIn(latest.key, latest.units)}</h1><p>Demo payment · ${esc(latest.method)}</p></div><div class="w2foot">${btn(resume ? paymentExpired() ? 'Scan again' : 'Continue to payment' : 'Done', 'walletReferenceTopUpDone')}</div></div>`;
  };

  SHEETS.walletTopUpConfirm = () => {
    const quote = topUpQuote();
    const wallet = canChooseDestination(topUp()) ? receivingWallet(receivingWallets()) : null;
    const destination = wallet ? `${esc(moneyWalletName(wallet))} (${esc(xsShort(wallet.addr))})` : 'your wallet';
    const source = guidedTopUp(topUp()) && topUp().method === 'card' && topUp().card != null ? ` with ${cardLabel(selectedCard())}` : '';
    return `<div class="grab"></div><h2 class="t-title">${esc(quote.method[1])}</h2><p class="t-body" style="margin:12px 0">Simulate paying ${RM(quote.total)}${source} to top up ${destination}.</p>${btn('Confirm top up', 'walletTopUpConfirm', {data:wallet ? `data-wallet="${esc(wallet.id)}"` : ''})}${btn('Cancel', 'closeSheet', {kind:'btn-tertiary'})}`;
  };

  Object.assign(A, {
    ewWalletTopUp: () => {
      if (!fiatWalletActive() || !kycOk()) return;
      S.walletTopUp = null;
      topUp().wallet = 'fiat';
      topUp().method = 'card';
      go('walletTopUpAmount');
    },
    walletPaymentTopUp: () => {
      if (!convertAccess() || S.busy || !S.pay) return;
      if (paymentExpired()) { A.walletPaymentRescan(); return; }
      const source = S.screen === 'walletConvert' ? S.walletConvertDraft?.from : null;
      const key = Object.keys(topUpAssets).find(currency => topUpAssets[currency] === source);
      S.walletTopUp = {...topUp(), currency:key || 'MYR', payment:S.pay, amount:''};
      go('walletTopUp');
    },
    walletReferenceTopUp: el => {
      S.walletTopUp = null;
      const key = el?.dataset.key;
      if (Object.hasOwn(topUpAssets, key)) topUp().currency = key;
      if (convertEnabled && (S.screen === 'walletPaymentSource' || S.sheet === 'walletPaymentSource')) topUp().payment = S.pay;
      go('walletTopUp');
    },
    walletFundingCard: el => {
      topUp().card = Number(el.dataset.index);
      S.sheet = null;
      retainScroll();
    },
    walletTopUpCurrency: el => selectTopUpOption(el, 'currency'),
    walletTopUpMethod: el => {
      const t = topUp();
      if (!fundingChoices(t).includes(el.dataset.method)) return;
      delete t.transferReview;
      delete t.showBalances;
      t.method = el.dataset.method;
      t.token = topUpAssets[t.currency];
      t.amount = t.payment && t.payment === S.pay
        ? sourceUnits(Math.max(20, paymentShortfall() - (t.token === 'MYRT' ? 0 : walletAvailable(t.token) * RATE[t.token])), RATE[t.token]).toFixed(2)
        : '';
      go(t.method === 'stable' ? 'walletTopUpStable' : 'walletTopUpAmount');
    },
    walletDepositConnect: () => go('walletConnect'),
    walletTopUpToken: el => selectTopUpOption(el, 'token'),
    walletTopUpRetry: () => {
      delete topUp().balanceError;
      retainScroll('.wr-topup-options');
    },
    walletTopUpSwap: el => {
      if (S.screen !== 'walletTopUpStable' || S.busy) return;
      const wallet = receivingWallet(receivingWallets());
      const from = el.dataset.key || el.dataset.token;
      const fromPicker = Boolean(el.dataset.key);
      const available = wallet && wallet.id === el.dataset.wallet && topUp().balanceError !== wallet.id && (fromPicker
        ? !S.balHide && canTopUpFromBalance() && convertAccess(wallet.id) && walletAvailable(from, wallet.id) > 0
        : stableBalances(wallet).some(([token]) => token === from));
      if (!available) {
        S.sheet = null;
        render();
        toast('Your balances changed. Choose a balance again.');
        return;
      }
      const amount = fromPicker ? maxSwapAmount(from, wallet.id).toLocaleString('en-MY', {
        useGrouping:false, minimumFractionDigits:2, maximumFractionDigits:conversionDigits(from)
      }) : '';
      // MYRT is already the top-up destination. Use the regular editable pair for it.
      S.walletConvertDraft = from === 'MYRT'
        ? {wallet:wallet.id, from, to:'USDC', amount}
        : {wallet:wallet.id, from, to:'MYRT', amount, topUp:topUp()};
      go('walletConvert');
      if (fromPicker) requestSwapQuote(S.walletConvertDraft);
      else document.getElementById('wr-convert-amount')?.focus({preventScroll:true});
    },
    walletTopUpReceiveTo: el => {
      const wallet = receivingWallets().find(entry => entry.id === el.dataset.id);
      if (!wallet) return;
      topUp().receivingWallet = wallet.id;
      S.sheet = null;
      retainScroll('.wr-topup-options');
      document.querySelector('.wr-deposit-picker:nth-child(2) summary, [data-s="walletTopUpWallet"]')?.focus({preventScroll:true});
    },
    walletTopUpCopy: async el => {
      try {
        await navigator.clipboard.writeText(el.dataset.v);
        toast('Address copied.');
      } catch {
        toast('Couldn’t copy the address. Try again or select the address to copy it.');
      }
    },
    walletTopUpKey: el => {
      const t = topUp();
      const key = el.dataset.k;
      if (isCardTopUp(t)) return editCardAmount(key);
      const next = (key === '.' && !t.amount ? '0.' : t.amount + key).replace(/^0+(?=\d)/, '');
      if (/^\d{1,6}(?:\.\d{0,2})?$/.test(next)) { t.amount = next; retainScroll(); }
    },
    walletTopUpDelete: () => {
      const t = topUp();
      if (isCardTopUp(t)) return editCardAmount('del');
      t.amount = t.amount.slice(0, -1);
      retainScroll();
    },
    walletTopUpConfirm: el => {
      if (S.sheet !== 'walletTopUpConfirm' || !kycOk()) return;
      if (pendingTopUp?.source === 'card' && topUp().method === 'card') {
        S.sheet = null;
        render();
        return showTopUpResult(pendingTopUp.state);
      }
      const t = topUp();
      const isFiat = t.wallet === 'fiat';
      const destination = canChooseDestination(t) ? el.dataset.wallet : isFiat ? 'fiat' : 'ya';
      if (isFiat ? !fiatWalletActive() : !wIds().includes(destination)) {
        S.sheet = null;
        render();
        toast('Wallet unavailable. Check the receiving wallet and try again.');
        return;
      }
      const quote = topUpQuote();
      if (quote.subtotal < 20 || !quote.value) return;
      const currency = t.currency;
      runTransactionPreview('Processing top up', () => {
        const token = topUpAssets[currency];
        if (destination === 'ya') changeAssetBalance(token, quote.value);
        (S.walletTopUps ||= []).unshift({key:currency, token, units:quote.value, method:quote.method[1], at:new Date(), value:quote.subtotal, fee:quote.fee, total:quote.total,
          id:`scan-topup-${Date.now()}`, wallet:destination});
        go('walletTopUpDone', {replace:true});
      });
    },
    walletReferenceTopUpDone: () => {
      if (topUp().payment && topUp().payment === S.pay) {
        if (paymentExpired()) A.walletPaymentRescan();
        else {
          S.pay.source = null;
          S.payYa = true;
          returnToPayment();
        }
        return;
      }
      if (S.hist.at(-1) === 'walletTopUp') S.hist.pop();
      back();
    },
  });

  const planFrames = {free:'plansfree', vip:'plansvip', svip:'plans'};
  const selectedPlan = () => S.sub.sel || (T().key === 'free' ? 'vip' : T().key);
  V.subscribe = () => {
    const key = selectedPlan();
    const frame = reference(planFrames[key]);
    backButton(frame);
    const current = T().key;
    $$(frame, '.seg2 > div').forEach((tab, index) => {
      const k = PLAN_ORDER[index];
      tab.innerHTML = `${TIERS[k].name}${current === k ? '<em>Current</em>' : ''}`;
      tab.setAttribute('aria-pressed', k === key);
      bind(tab, 'walletPlanSelect', {key:k});
    });
    const carousel = $(frame, '.car');
    carousel.classList.add('wr-plan-car');
    $$(carousel, '.pc').forEach(card => {
      const k = $(card, '.pn b').textContent.trim().toLowerCase();
      const tier = TIERS[k];
      if (!tier) return;
      const cta = $(card, '.pb');
      if (!cta) return;
      const requirements = $(card, '.pq');
      requirements.innerHTML = `<span class="wr-plan-id-icon" aria-hidden="true"></span><span><strong>Required to join</strong><span>ID check${k === 'svip' ? ' + proof of income' : ''}</span></span>`;
      const badge = $(card, '.pn .tg');
      if (k === current) {
        badge.className = 'tg cur';
        badge.textContent = 'Current';
      } else if (k === 'free') badge.remove();
      const benefits = $$(card, 'li > span');
      const limit = benefits.find(el => /up to rm|higher limits/i.test(el.textContent));
      if (limit && k !== 'svip') limit.textContent = `Up to ${RM(tier.per, 0)} a payment`;
      if (k === 'vip') set(card, '.pm', 'or RM120 a year');
      if (k === 'svip') {
        set(card, '.pp b', SVIP_RM());
        if (scen.svipP === 'late') { $(card, '.pp s')?.remove(); set(card, '.pm', 'One-time membership'); }
      }
      if (key !== k) {
        bind(card, 'walletPlanSelect', {key:k}, `Compare ${tier.name}`);
        return;
      }
      if (k === current && current === 'vip') {
        cta.textContent = 'Renew VIP';
        bind(cta, 'walletVipCheckout');
      } else if (PLAN_ORDER.indexOf(k) <= PLAN_ORDER.indexOf(current)) {
        cta.textContent = k === current ? 'Your current plan' : `Included in ${T().name}`;
        cta.classList.add('off');
        cta.setAttribute('aria-disabled', 'true');
      } else if (k === 'vip' || k === 'svip') {
        cta.textContent = k === 'vip' ? 'Get VIP' : `Get SVIP · ${SVIP_RM()}`;
        bind(cta, k === 'vip' ? 'walletVipCheckout' : 'svipStart');
      }
    });
    const dots = $(frame, '.dots');
    dots.classList.add('wr-plan-dots');
    $$(dots, 'i').forEach((dot, index) => {
      const k = PLAN_ORDER[index];
      bind(dot, 'walletPlanSelect', {key:k}, `Compare ${TIERS[k].name}`);
      dot.setAttribute('aria-pressed', k === key);
    });
    if (!kycOk()) frame.insertAdjacentHTML('beforeend', note('Verify your identity before choosing a plan.'));
    return screen(frame);
  };

  Object.assign(A, {
    walletReferencePlan: el => {
      if (P() < 3) { A.upgrade(); return; }
      S.sub.sel = el.dataset.key || 'svip';
      go('subscribe');
    },
    walletVipDismiss: el => {
      S.dismissedVipReminder = el.dataset.reminder;
      retainScroll();
    },
    walletVipPlans: el => {
      if (el.dataset.reminder) S.dismissedVipReminder = el.dataset.reminder;
      S.sub.sel = 'vip';
      go('subscribe');
    },
    walletPlanSelect: el => {
      const {key} = el.dataset;
      if (key === selectedPlan()) return;
      const focusGroup = document.activeElement === el && (el.closest('.wr-plan-dots') ? '.wr-plan-dots' : '.seg2');
      S.sub.sel = key;
      retainScroll();
      if (focusGroup) document.querySelector(`${focusGroup} [data-key="${key}"]`)?.focus({preventScroll:true});
    },
    walletVipCheckout: () => {
      S.sub.plan = 'm';
      if (!kycOk()) { S.sheet = null; A.kycStart(); }
      else if (T().key === 'vip') A.renewVip();
      else A.subGo();
    },
  });

  let planSwipe;
  document.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !event.target.closest('.wr-plan-car')) return;
    planSwipe = {pointerId:event.pointerId, x:event.clientX, y:event.clientY};
  });
  document.addEventListener('pointercancel', event => {
    if (planSwipe?.pointerId === event.pointerId) planSwipe = null;
  });
  document.addEventListener('pointerup', event => {
    if (planSwipe?.pointerId !== event.pointerId) return;
    const dx = event.clientX - planSwipe.x;
    const dy = event.clientY - planSwipe.y;
    planSwipe = null;
    if (S.screen !== 'subscribe') return;
    if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy)) return;
    const index = PLAN_ORDER.indexOf(selectedPlan());
    const key = PLAN_ORDER[index + (dx < 0 ? 1 : -1)];
    if (key) A.walletPlanSelect({dataset:{key}});
  });

  V.walletTopUpReceipt = () => {
    const tx = S.walletTopUps?.find(row => row.id === S.txId);
    if (!tx) return V.scanHistory();

    return transactionReceipt({
      status:'Topped up', currency:currencyInfo(tx.key)[1].trim(), amount:format(tx.units),
      subtitle:`Added to ${topUpWalletName(tx)}`, reference:tx.id.toUpperCase(), time:dateOf({paidAt:tx.at}),
      payment:[['Amount added', moneyIn(tx.key, tx.units)], ['Top-up fee', tx.fee == null ? null : RM(tx.fee)],
        tx.total != null && {label:'Total paid', value:RM(tx.total), total:true}, ['Paid with', tx.method]],
      hash:tx.hash || tx.txHash, explorerUrl:tx.explorerUrl,
    });
  };

  const share = (value, title) => {
    const data = /^https?:/.test(value) ? {url:value, title} : {text:value, title};
    if (navigator.share && navigator.canShare?.(data)) navigator.share(data).catch(error => {
      if (error.name !== 'AbortError') A.copy({dataset:{v:value}});
    });
    else A.copy({dataset:{v:value}});
  };

  function referralButtons(frame) {
    click(frame, '.code .cpy', 'copy', {v:inviteLink()}, 'Copy invite link');
    click(frame, '.rbot .b2', 'walletReferenceReferralQr');
    click(frame, '.rbot .b1, .rbt .w', 'walletReferenceShare', {value:inviteLink(), title:'Invite friends to YouApp'});
  }

  function unifiedInviteCard(frame) {
    frame.classList.add('wr-invite-unified');
    const offer = $(frame, '.rfh');
    const qr = $(frame, '.rfq2');
    const heading = $(offer, 'b');
    $(offer, 'img')?.remove();
    const title = document.createElement('div');
    title.className = 'wr-invite-title';
    title.innerHTML = `<i>${ic('gift')}</i>`;
    heading.before(title);
    title.append(heading);
    if (T().key !== 'svip') set(offer, ':scope > span', 'Get 1 free month of VIP each when your friend verifies. More verified friends, more months.');

    const card = document.createElement('section');
    card.className = 'wr-invite-card';
    offer.before(card);
    card.append(offer, qr);
    const code = $(qr, '.cdp');
    setHTML(code, '.cpb', ic('copy'));
    setHTML(qr, '.rbt .g', `${ic('qr')} Share QR`);
    setHTML(qr, '.rbt .w', `${ic('share')} Share link`);
    const codePanel = document.createElement('div');
    codePanel.className = 'wr-invite-code';
    codePanel.innerHTML = '<small>Your referral code</small>';
    const qrRow = document.createElement('div');
    qrRow.className = 'wr-invite-code-row';
    const qrImage = $(qr, '.qrw2');
    qrImage.before(qrRow);
    codePanel.append(code);
    qrRow.append(qrImage, codePanel);

    const stats = $(frame, '.rfs');
    stats.insertAdjacentHTML('beforebegin', `<div class="wr-invite-tracking"><b>Your referrals</b><button type="button" data-act="rewards">View earnings ${ic('chev')}</button></div>`);
    const earned = $(stats, '.earn');
    set(earned, 'small', 'Total earned');
    earned.setAttribute('aria-label', `View earnings, ${$(earned, 'b').textContent}`);
    earned.insertAdjacentHTML('beforeend', `<span class="wr-invite-rate-pill">${T().ref}% per payment</span>`);
    set(frame, '.ref-vip-rate', 'Friends pay nothing extra.');
    const upsell = $(frame, '.adrow');
    if (upsell) {
      set(upsell, 'div b', 'Earn more with SVIP');
      set(upsell, 'div small', `${TIERS.svip.ref}% instead of ${T().ref}%`);
      $(frame, '.sec').before(upsell);
    }
    set(frame, '.sec b', 'Referred friends');
  }

  V.rewards = () => {
    if (!kycOk() || shActive() || shPast()) return original.rewards();
    const referral = referralState();
    const cashback = (S.scanPayments || []).filter(tx => tx.status === 'Completed' && tx.cashback > 0);
    const frame = reference(referral.history.length || cashback.length || S.rfWd?.length ? 'rew1' : 'rew0');
    backButton(frame);
    statusTier(frame);
    const value = rfBal();
    set(frame, '.amt b', amount(value));
    const withdraw = $(frame, '.eq2');
    withdraw.textContent = value >= 100 ? 'Move to your wallet ›' : value > 0 ? `${RM(100 - value)} more to move it to your wallet.` : 'Move to your wallet from RM100.';
    if (value >= 100) bind(withdraw, 'sheet', {s:'wdSheet'});
    if (frame.dataset.reference === 'rew0') {
      set(frame, '.rh em', `${T().ref}%`);
      set(frame, '.eg b', `${RM(10000 * T().ref / 100)} a month`);
      set(frame, '.code b', inviteLink().replace('https://', ''));
      referralButtons(frame);
    } else {
      set(frame, '.inv b', referral.paying ? `${referral.paying} ${referral.paying === 1 ? 'friend earns' : 'friends earn'} you rewards` : 'Earn when friends pay');
      set(frame, '.inv small', `Invite more. You get ${T().ref}% when they pay.`);
      nav(frame, '.inv a', 'invite', 'Invite friends');
      const filter = S.walletRewardFilter || 'all';
      $$(frame, '.chips > span').forEach((tab, index) => {
        const key = ['all', 'referrals', 'cashback'][index];
        tab.classList.toggle('on', filter === key);
        tab.setAttribute('aria-pressed', filter === key);
        bind(tab, 'walletRewardFilter', {key});
      });
      const rows = $$(frame, '.tx');
      const items = [
        ...(filter === 'referrals' ? [] : cashback.map(tx => ({id:tx.id, name:`Cashback · ${tx.merchant}`, detail:dateOf(tx), value:tx.cashback, action:'walletReferenceTx'}))),
        ...(filter === 'cashback' ? [] : referral.history.map(entry => ({id:entry.id, name:`Referral · ${Array.from(entry.n)[0]}•••`, detail:entry.d, value:rfAmt(entry), action:'rwOpen'}))),
        ...(filter === 'all' ? (S.rfWd || []).map(item => ({name:'Moved to YouApp Wallet', detail:item.d, value:-item.v})) : []),
      ];
      const anchor = rows[0];
      items.forEach(item => {
        const row = rows[item.action === 'rwOpen' ? 0 : 1].cloneNode(true);
        set(row, ':scope > div:not(.rt) b', item.name);
        set(row, ':scope > div:not(.rt) small', item.detail);
        set(row, '.rt b', S.balHide ? '••••' : `${item.value < 0 ? '−' : '+'}${RM(Math.abs(item.value))}`);
        if (item.action) bind(row, item.action, {id:item.id});
        anchor.before(row);
      });
      if (!items.length) anchor.insertAdjacentHTML('beforebegin', note('No rewards in this category yet.', 'wr-empty'));
      rows.forEach(row => row.remove());
    }
    referralUpsell($(frame, '.adrow'));
    return screen(frame);
  };

  V.invite = () => {
    if (!kycOk() || shActive() || shPast()) return original.invite();
    const frame = reference('refer');
    backButton(frame);
    const referral = referralState();
    const {friends, verified, paying, history, earned} = referral;
    set(frame, '.rfh em', `${T().ref}%`);
    const vip = window.__vipReferral?.invite();
    if (vip) {
      set(frame, '.rfh b', vip.headline);
      set(frame, '.rfh span', vip.detail);
      $(frame, '.rfh').insertAdjacentHTML('beforeend', vip.progress);
      $(frame, '.rfs').insertAdjacentHTML('afterend', `<p class="ref-vip-rate">You also earn <strong>${T().ref}%</strong> when friends pay. They pay nothing extra.</p>`);
    }
    setHTML(frame, '.qrw2', `<img src="${FG.qr}" alt="Referral QR code">`);
    const code = $(frame, '.cdp');
    code.firstChild.textContent = `${RF_ME.code} `;
    click(code, '.cpb', 'copy', {v:RF_ME.code}, 'Copy referral code');
    referralButtons(frame);
    click(frame, '.rbt .g', 'walletShareQr');
    referralUpsell($(frame, '.adrow'));
    $$(frame, '.rfs b').forEach((el, index) => { el.textContent = [friends.length, verified, paying, ringgit(earned)][index]; });
    click(frame, '.rfs .earn', 'rewards');
    const unpaid = verified - paying;
    if (unpaid) $(frame, '.rfn').lastChild.textContent = ` ${unpaid} verified ${unpaid === 1 ? 'friend hasn’t' : 'friends haven’t'} paid yet. Show them how and start earning.`;
    else $(frame, '.rfn').remove();
    set(frame, '.sec a', `See all ${friends.length}`);
    click(frame, '.sec a', 'walletReferralFilter', {key:'all'});
    const filters = [['all', 'All'], ['unverified', `Not verified · ${friends.length - verified}`], ['unpaid', `Not paying · ${unpaid}`], ['paying', `Paying · ${paying}`]];
    const filter = S.walletReferralFilter || 'all';
    $$(frame, '.fch > span').forEach((tab, index) => {
      const [key, label] = filters[index];
      tab.textContent = label;
      tab.classList.toggle('on', key === filter);
      tab.setAttribute('aria-pressed', key === filter);
      bind(tab, 'walletReferralFilter', {key});
    });
    const rows = $$(frame, '.frw');
    const visible = friends.map(friend => ({...friend, payments:history.filter(tx => tx.n === friend.n)}));
    const shown = visible.filter(friend => filter === 'all' || (filter === 'unverified' ? !friend.v : filter === 'unpaid' ? friend.v && !friend.payments.length : friend.payments.length));
    for (const friend of shown) {
      const kind = friend.payments.length ? 0 : friend.v ? 1 : 2;
      const row = rows[kind].cloneNode(true);
      set(row, 'b', friend.n);
      set(row, '.av', friend.n.split(' ').slice(0, 2).map(part => part[0]).join(''));
      if (!kind) set(row, 'small', `Paying · you earned ${ringgit(friend.payments.reduce((sum, tx) => sum + rfAmt(tx), 0))}`);
      else click(row, '.fx', 'rfChat', {n:friend.n});
      rows[0].before(row);
    }
    if (!shown.length) rows[0].insertAdjacentHTML('beforebegin', note('No friends in this category yet.', 'wr-empty'));
    rows.forEach(row => row.remove());
    if (unifiedInviteEnabled && vip) unifiedInviteCard(frame);
    if (weeklyReview && vip) {
      const exampleVolume = 90000;
      set(frame, '.ref-vip-rate', `${T().name} · ${T().ref}% of RM${exampleVolume.toLocaleString('en-MY')} in eligible payments earns you ${ringgit(exampleVolume * T().ref / 100)}.`);
    }
    return screen(frame);
  };

  Object.assign(A, {
    walletRewardFilter: el => { S.walletRewardFilter = el.dataset.key; retainScroll(); },
    walletReferralFilter: el => { S.walletReferralFilter = el.dataset.key; retainScroll('.fch'); },
    walletReferenceShare: el => share(el.dataset.value, el.dataset.title),
    walletUpcomingPlans: el => {
      const kind = el.dataset.k;
      if (kind !== 'all' || window.parent === window || !window.parent.__bridge) {
        toast('Plans are unavailable. Please try again.', 'err');
        return;
      }
      window.parent.__bridge('w2', 'plans', {kind});
    },
    walletReferenceReferralQr: () => {
      if (window.__invites) return window.__invites.showQr();
      if (S.screen !== 'invite') go('invite');
      requestAnimationFrame(() => document.querySelector('.wallet-reference .rfq2, .rf-qr')?.scrollIntoView({block:'center'}));
    },
    walletShareQr: async () => {
      const blob = await (await fetch(FG.qr)).blob();
      const file = new File([blob], 'youapp-referral-qr.png', {type:blob.type});
      if (navigator.canShare?.({files:[file]})) {
        try { await navigator.share({files:[file], title:'YouApp referral QR'}); return; }
        catch (error) { if (error.name === 'AbortError') return; }
      }
      Object.assign(document.createElement('a'), {href:FG.qr, download:file.name}).click();
    },
  });

  const preferences = {
    language:{title:'Language', values:['English', 'Bahasa Melayu', '中文'], initial:'English'},
    home:{title:'Home country', values:['Malaysia', 'Singapore', 'Indonesia'], initial:'Malaysia'},
    current:{title:'Using YouApp in', values:['Malaysia', 'Singapore', 'Indonesia'], initial:'Malaysia'},
  };
  const preference = key => S.walletPreferences?.[key] || preferences[key].initial;

  V.settings = () => {
    const frame = reference('settingslong');
    backButton(frame);
    renderProfile($(frame, '.spf'), walletProfile());
    const plan = $(frame, '.spf .pl');
    const hideProfileBadge = new URLSearchParams(location.search).get('release') === '3.5.0' && ['free', 'svip'].includes(T().key);
    if (!hideProfileBadge && release === '3.4.0' && plan?.lastChild?.nodeType === Node.TEXT_NODE) {
      plan.lastChild.textContent = ` ${T().name}`;
    } else plan?.remove();
    click(frame, '.spf', 'editProfile');
    const groups = $$(frame, '.sg');
    const group = index => $$(groups[index], '.sr');
    const [history, connection, address, withdraw, travel] = group(0);
    bind(history, 'walletScanHistory');
    set(history, 'small', 'Payments, top ups and bookings');
    const connected = wList().filter(wallet => wallet.ext);
    set(connection, '.sv', connected.length > 2 ? `${connected.length} connected` : connected.map(wallet => wallet.name).join(', ') || 'None');
    bind(connection, 'nav', {to:'walletConnect'});
    set(address, 'small', wHasYa() ? `${xsShort(W_ALL.ya.addr)} · Ethereum` : 'Create a YouApp Wallet first');
    click(address, '.sc', wHasYa() ? 'copy' : 'wCreateYa', {v:W_ALL.ya.addr}, wHasYa() ? 'Copy wallet address' : 'Create YouApp Wallet');
    if (!wHasYa()) set(address, '.sc', 'Create');
    bind(withdraw, 'walletSettingInfo', {key:'withdraw'});
    bind(travel, 'walletSettingInfo', {key:'travel'});
    if (S.walletTravelWaitlist) set(travel, '.pl', 'On waitlist');
    const [pin, ask, limits, auth, backup] = group(1);
    bind(pin, 'pinStart');
    set(ask, '.sv', `From ${RM(100)}`);
    bind(ask, 'walletSettingInfo', {key:'pin'});
    set(limits, 'small', `${RM(T().per)} a payment · ${RM(T().mon)} a month`);
    bind(limits, 'nav', {to:'limits'});
    set(auth, 'b', 'Connected account');
    bind(auth, 'walletSettingInfo', {key:'auth'});
    set(backup, 'b', 'Export wallet');
    bind(backup, 'walletSettingInfo', {key:'backup'});
    const [invite, referrer, coupons] = group(2);
    set(invite, 'small', window.__vipReferral?.invite().headline || `Earn ${T().ref}% when they pay`);
    bind(invite, 'nav', {to:'invite'});
    if (window.__vipReferral) set(referrer, 'b', 'Referral code');
    set(referrer, '.sv', rfRefBy()?.n || 'Add code');
    bind(referrer, 'nav', {to:'refCode'});
    bind(coupons, 'coupons');
    const [language, permissions, home, current] = group(3);
    for (const [key, row] of Object.entries({language, home, current})) {
      set(row, '.sv', preference(key));
      bind(row, 'walletPreference', {key});
    }
    bind(permissions, 'walletSettingInfo', {key:'permissions'});
    if (prototypeVersion === '3.4.0' && window.parent !== window && window.parent.__bridge) {
      permissions.insertAdjacentHTML('beforebegin', `<div class="sr"><span class="si"><img src="../../design-system/assets/Icons/bell.svg" width="20" height="20" alt=""></span><div><b>Notification Settings</b></div>${ic('chev')}</div>`);
      bind(permissions.previousElementSibling, 'openNotificationSettings', {}, 'Notification Settings');
    }
    const [help, report, blocked, terms] = group(4);
    for (const [key, row] of Object.entries({help, report, blocked, terms})) bind(row, 'walletSettingInfo', {key});
    const membership = hasExpiredVip() ? 'expired' : T().key;
    const membershipTitle = {free:'Free plan', vip:'VIP active', svip:'SVIP active', expired:'VIP expired'}[membership];
    const membershipDescription = {
      free:'Standard fees and rewards.',
      vip:`Active until ${vipEndTxt()}.`,
      svip:shActive() ? 'Access through Elite.' : 'Lifetime membership.',
      expired:release === '3.4.0' ? 'Renew to enjoy VIP benefits again' : 'You’re on the Free plan.',
    }[membership];
    $(frame, '.spf').insertAdjacentHTML('afterend', `<section aria-labelledby="wr-settings-membership">
        <h2 class="sl" id="wr-settings-membership">Membership</h2>
        <div class="sg sr wr-settings-membership" data-membership="${membership}">
          <span class="si" aria-hidden="true">${ic('crown')}</span>
          <div>
            <h3 id="wr-settings-vip-status">${membershipTitle}</h3>
            <p>${membershipDescription}</p>
          </div>
          ${membership === 'expired'
            ? '<button type="button" class="sc" data-act="walletVipPlans" aria-describedby="wr-settings-vip-status">Renew</button>'
            : `<span class="wr-settings-membership-chevron" aria-hidden="true">${ic('chev')}</span>
              <button type="button" class="wr-settings-benefits" data-act="tierInfo" aria-haspopup="dialog" aria-label="View ${T().name} benefits"></button>`}
        </div>
      </section>`);
    click(frame, '.lo', 'walletSettingInfo', {key:'logout'});
    return screen(frame);
  };

  const info = {
    withdraw:['Withdraw to bank', 'Bank withdrawals require an eligible destination and a confirmed quote. This prototype shows the entry point.'],
    travel:['Travel card', 'Join the waitlist for the YouApp travel card.'],
    pin:['Ask for PIN', 'YouApp Wallet payments of RM100 or more ask for your 6-digit PIN.'],
    auth:['Connected account', 'This demo account is signed in with Google.'],
    backup:['Export wallet', 'The live wallet asks for your PIN before showing a private key. The prototype uses a demo wallet.'],
    permissions:['Permissions', 'Manage camera, notifications, photos and microphone permissions in your device settings.'],
    help:['Help centre', 'Need help with a payment? Include the reference from Transactions.'],
    report:['Report a problem', 'Open the affected transaction and copy its reference for the support team.'],
    blocked:['Blocked users', 'You haven’t blocked anyone.'],
    terms:['Terms, privacy and licences', 'YouApp Pte Ltd'],
    logout:['Log out', 'You’ll return to the Welcome screen.'],
  };

  SHEETS.walletSettingInfo = () => {
    const key = S.walletSetting;
    const [title, description] = info[key];
    const actions = {
      travel:S.walletTravelWaitlist ? '' : btn('Join waitlist', 'walletTravelWaitlist'),
      help:btn('Open transactions', 'walletScanHistory'),
      report:btn('Open transactions', 'walletScanHistory'),
      logout:btn('Log out', 'walletLogOut'),
    };
    return `<div class="grab"></div><h2 class="t-title">${title}</h2><p class="t-body" style="margin:12px 0">${description}</p>${actions[key] || ''}${btn('Close', 'walletSheetClose', {kind:'btn-tertiary'})}`;
  };

  SHEETS.walletPreference = () => {
    const key = S.walletSetting;
    const item = preferences[key];
    return `<div class="grab"></div><h2 class="t-title">${item.title}</h2><div class="stack" style="gap:8px;margin-top:12px">${item.values.map(value => btn(value, 'walletPreferenceSet', {kind:value === preference(key) ? 'btn-primary' : 'btn-secondary', data:`data-value="${esc(value)}"`})).join('')}${btn('Cancel', 'walletSheetClose', {kind:'btn-tertiary'})}</div>`;
  };

  Object.assign(A, {
    openNotificationSettings: () => window.parent.__bridge('w2', 'notificationSettings'),
    walletSettingInfo: el => { S.walletSetting = el.dataset.key; openWalletSheet('walletSettingInfo'); },
    walletPreference: el => { S.walletSetting = el.dataset.key; openWalletSheet('walletPreference'); },
    walletSheetClose: () => { S.sheet = null; retainScroll(); },
    walletTravelWaitlist: () => { S.walletTravelWaitlist = true; A.walletSheetClose(); toast('You joined the travel card waitlist.'); },
    walletPreferenceSet: el => {
      const key = S.walletSetting;
      const value = el.dataset.value;
      if (!preferences[key]?.values.includes(value)) return;
      (S.walletPreferences ||= {})[key] = value;
      A.walletSheetClose();
    },
    walletLogOut: () => {
      window.__invites?.reset();
      window.__errorPreview.reset();
      S.sheet = null;
      if (window.parent !== window && window.parent.__bridge) window.parent.__bridge('w2', 'restart');
      else go('splash');
    },
  });

  function openWalletSheet(name) {
    S.sheet = name;
    retainScroll();
  }

  const oldTxOpen = A.txOpen;
  A.txOpen = el => {
    const walletRows = [...received(), ...(S.walletTopUps || []), ...(S.walletConversions || [])];
    if (pendingTopUp?.id === el.dataset.id || walletRows.some(tx => tx.id === el.dataset.id)) return A.walletReferenceTx(el);
    return oldTxOpen(el);
  };
  walletEntryRoutes.walletTopUp = () => {
    S.walletTopUp = null;
  };

  walletEntryRoutes.scanReceipt = ({txId}) => {
    if (!txId) return;
    if (pendingTopUp?.id === txId) {
      requestAnimationFrame(() => {
        if (pendingTopUp?.id === txId && S.screen === 'scanHistory') showTopUpResult(pendingTopUp.state);
      });
      return 'scanHistory';
    }
    if (txId.startsWith('ap-') && apReceiptRow(txId)) { S.txId = txId; return 'apReceipt'; }
    if (S.walletTopUps?.some(tx => tx.id === txId)) { S.txId = txId; return 'walletTopUpReceipt'; }
    if (S.walletConversions?.some(tx => tx.id === txId)) { S.txId = txId; S.scanReceiptFrom = 'history'; return 'walletConvertReceipt'; }
    if (walletRecordedReceipts().some(tx => tx.id === txId)) { S.txId = txId; return 'walletRecordedReceipt'; }
  };

  Object.assign(META, {
    wallets:{name:'My money', ph:1, rules:['Combined estimated balance, currencies grouped by wallet, recent activity and Connect a wallet.']},
    walletConnect:{name:'Connect a wallet', ph:1, rules:['Providers are simulated. A wallet becomes connected after ownership verification.']},
    walletPaymentSource:{name:'Pay with', ph:1, rules:['Choose a wallet and a currency. An external payment needs approval in the connected wallet.']},
    walletApprove:{name:'Approve in your wallet', ph:1, rules:['External approval and the exchange quote are simulated.']},
    walletTopUp:{name:'Top up', ph:1, rules:['Choose a payment method to add money. Top ups here use demo balances.']},
    walletConvert:{name:'Swap', ph:1, rules:['Swap supported tokens in YouApp Wallet using demo rates.']},
  });
  render();
})();
