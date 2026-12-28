(() => {
  const [major, minor] = prototypeVersion.split('.').map(Number);
  if (!(major > 3 || (major === 3 && minor >= 4))) return;

  const {categories, statuses, rows, families} = notificationCatalog;
  const byId = new Map(rows.map(row => [row.id, row]));
  const familiesByKey = new Map(families.map(family => [family.key, family]));
  const recent = [
    'booking-rescheduled', 'scan-pending', 'chat-mention', 'activity-accepted', 'topup-completed',
    'feed-follower', 'red-packet-received', 'rewards-cashback', 'membership-reminder',
    'security-approved', 'support-reply', 'announcement-cashback', 'announcement-funding', 'announcement-host',
  ].map(id => byId.get(id));
  const modes = ['ready', 'catalog', 'empty', 'loading', 'error', 'offline', 'expired', 'unavailable'];
  const initialRead = () => new Set(['activity-accepted', 'membership-reminder', 'announcement-cashback']);
  const inbox = () => (D.notifications ??= {
    mode:'ready', family:'all', outcome:'all', read:initialRead(),
    preferences:Object.fromEntries(Object.keys(categories).map(category => [category, true])),
  });
  const isLoading = mode => ['loading', 'retrying'].includes(mode);
  const active = () => S.screen === 'notifications' || S.hist.includes('notifications');
  const canOpen = row => row.family.category !== 'business' || inbox().reviewMerchant;
  const enabledHere = row => row.family.key !== 'trip' || tripsEnabled;
  const reference = row => 'YA-' + row.id.toUpperCase();
  const dateOf = row => {
    if (row.live) return row.at ? fmtShort(new Date(row.at)) : '';
    const index = recent.indexOf(row);
    return fmtShort(addDays(index < 0 ? -recent.length - Math.floor(rows.indexOf(row) / 8) : -index));
  };

  function vipRows() {
    const events = wallet2Frame()?.__vipReferral?.notices() || [];
    return events.map(event => {
      const sample = byId.get('referral-vip-' + (event.extended ? 'extended' : event.kind));
      const row = {...sample, ...event, live:true};
      if (event.expiry) {
        const end = new Date(event.expiry).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'});
        const reason = event.kind === 'earned' ? 'A friend joined through your invite.' : 'Thanks for using a referral code!';
        row.message = event.extended ? `You earned another free month through a referral. Your VIP now ends on ${end}.`
          : `${reason} Enjoy VIP until ${end}.`;
      }
      return row;
    });
  }
  const vipRow = id => vipRows().find(row => row.id === id);
  function openVip(row) {
    if (!row || isGuest()) return;
    inbox().read.add(row.id);
    window.parent.__dismissVipPush?.();
    if (row.kind === 'pending') {
      S.gateFrom = 'vipReferral';
      go('gate');
    } else {
      window.parent.__bridge('a30', row.kind === 'earned' ? 'invite' : 'refCode', {});
    }
  }

  function entries(model) {
    if (model.mode === 'empty') return [];
    if (model.mode === 'expired') return [byId.get('booking-expired')];
    if (model.mode === 'unavailable') return [byId.get('chat-removed')];
    if (model.mode === 'catalog') {
      return rows.filter(row => (model.family === 'all' || model.family === row.family.key) &&
        (model.outcome === 'all' || model.outcome === row.status));
    }
    return [...vipRows(), ...recent];
  }

  function bell() {
    const model = inbox();
    const unread = !isGuest() && entries(model).some(row => !model.read.has(row.id));
    return `<button type="button" class="iconbtn notifications-bell" data-act="notificationsOpen" aria-label="${unread ? 'Notifications, unread updates' : 'Notifications'}">
      ${ic('bell')}${unread ? '<span class="notifications-dot" aria-hidden="true"></span>' : ''}
    </button>`;
  }

  function header(title, right = '', backAction = 'back') {
    return `<header class="topbar notifications-header">
      <button type="button" class="iconbtn" data-act="${backAction}" aria-label="Back">${ic('back')}</button>
      <h1 class="t-headline" tabindex="-1">${esc(title)}</h1>${right}
    </header>`;
  }

  function focusTitle() {
    document.querySelector('.notifications-header h1')?.focus({preventScroll:true});
  }

  function rowMarkup(row, model) {
    const unread = !model.read.has(row.id);
    const date = dateOf(row);
    return `<li><button type="button" class="notifications-row${unread ? ' is-unread' : ''}" data-act="notificationsItem" data-id="${row.id}">
      <span class="notifications-type">${ic(row.family.icon)}
        ${unread ? '<span class="notifications-dot"><span class="notifications-sr">Unread</span></span>' : ''}
      </span>
      <span class="notifications-copy">
        <span class="notifications-heading"><strong>${esc(row.title)}</strong>
          <small><span aria-hidden="true">${esc(date.replace(/ \d{4}$/, ''))}</span><span class="notifications-sr">${esc(date)}</span></small>
        </span>
        <span>${esc(row.message)}</span>
        <small>${esc(categories[row.family.category])}</small>
      </span>
    </button></li>`;
  }

  function renderRows(model) {
    let items = entries(model);
    if (model.unreadOnly && items.length) {
      items = items.filter(row => !model.read.has(row.id));
      if (!items.length) return stateBlock('bell', 'No unread notifications', 'Select All to see earlier updates.');
    }
    if (!items.length) {
      return stateBlock('bell', model.mode === 'catalog' ? 'No matching updates' : 'No notifications yet',
        model.mode === 'catalog' ? 'Choose another feature or outcome in the scenario panel.' : 'Your updates will appear here.');
    }
    return `<ul class="notifications-list">${items.map(row => rowMarkup(row, model)).join('')}</ul>`;
  }

  function restoreInboxPosition() {
    if (!S.notificationsReturn) return;
    const {offset, item, index} = S.notificationsReturn;
    S.notificationsReturn = null;
    queueMicrotask(() => {
      const scroll = document.querySelector('.notifications-inbox');
      if (!scroll) return;
      scroll.scrollTop = offset;
      const rows = scroll.querySelectorAll('.notifications-row');
      const target = item ? scroll.querySelector('[data-id="' + item + '"]')
        ?? rows[Math.min(index, rows.length - 1)]
        ?? document.querySelector('.notifications-filters [aria-pressed="true"]')
        : document.querySelector('.notifications-header [data-act="notificationSettingsOpen"]');
      target?.focus({preventScroll:true});
    });
  }

  V.notifications = () => {
    const model = inbox();
    const {mode} = model;
    const settings = `<button type="button" class="iconbtn" data-act="notificationSettingsOpen" aria-label="Notification Settings">${ic('gear')}</button>`;
    const loading = isLoading(mode);
    let body;
    if (loading) {
      body = `<p class="notifications-sr" role="status">Loading notifications</p>
        <div class="notifications-skeleton" aria-hidden="true">${'<div><span class="skel"></span><span class="skel"></span></div>'.repeat(3)}</div>`;
    } else if (mode === 'offline' || mode === 'error') {
      body = stateBlock('warn', mode === 'offline' ? 'You’re offline' : 'Notifications didn’t load',
        'Check your connection and try again.', btn('Try Again', 'notificationsRetry', {kind:'btn-secondary'}));
    } else {
      body = renderRows(model);
    }
    restoreInboxPosition();
    const filters = loading || mode === 'offline' || mode === 'error' ? '' : `
      <div class="notifications-filters" role="group" aria-label="Filter notifications">
        <button type="button" data-act="notificationsFilter" data-filter="all" aria-pressed="${!model.unreadOnly}">All</button>
        <button type="button" data-act="notificationsFilter" data-filter="unread" aria-pressed="${!!model.unreadOnly}">Unread</button>
      </div>`;
    return `<div class="screen notifications-screen">${statusBar()}${header('Notifications', settings, 'notificationsBack')}${filters}
      <main class="scroll notifications-inbox" aria-label="Notification list" aria-busy="${loading}">${body}</main>
    </div>`;
  };

  function rememberInbox(item) {
    const index = [...document.querySelectorAll('.notifications-row')].findIndex(row => row.dataset.id === item);
    S.notificationsReturn = {item, index, offset:document.querySelector('.notifications-inbox')?.scrollTop || 0};
  }

  const walletLink = (screen, label) => ({screen, label, wallet:true});
  const appLink = (screen, label) => ({screen, label});
  const nextLinks = {
    hostBooking: appLink('hsplans', 'View Host Bookings'),
    bookingClosed: {label:'View Service', action:'bookingListing'},
    applicant: appLink('actmine', 'Open My Activities'),
    activity: {label:'Open Activity', action:'activityListing'},
    trip: appLink('trips', 'Open Trips'),
    packet: appLink('aplist', 'View Red Packet History'),
    couponExpired: appLink('coupons', 'View Coupons'),
    reward: walletLink('rewards', 'Open Rewards'),
    inviteFriends: walletLink('invite', 'Open Invite Friends'),
    membership: walletLink('settings', 'Open Membership Settings'),
    security: walletLink('settings', 'Open Security Settings'),
    verification: {label:'View Verification', action:'verification'},
    merchant: walletLink('business', 'Open Merchant Dashboard'),
    support: {label:'Open Help Center', action:'help'},
    card: walletLink('settings', 'Open Wallet Settings'),
  };
  const featureLinks = {
    hosttab: walletLink('business', 'Open Host Dashboard'),
    scan: walletLink('scan', 'Scan Again'),
    walletTopUp: walletLink('walletTopUp', 'Open Top Up'),
    ewEntry: walletLink('ewEntry', 'Open Fiat Wallet'),
    walletConvert: walletLink('walletConvert', 'Refresh Quote'),
    xsTo: walletLink('xsTo', 'Open Send'),
    bills: walletLink('bills', 'Open Pay Bill'),
    mreload: walletLink('mreload', 'Open Mobile Reload'),
    scanHistory: walletLink('scanHistory', 'View Transaction History'),
  };

  function nextFor(row) {
    if (row.event === 'payment' && row.family.key === 'swap') return walletLink('scan', 'Continue to Pay');
    if (row.target === 'receipt' && ['success','pending','refunded'].includes(row.status)) return null;
    if (row.family.key === 'booking' && row.target === 'receipt') return null;
    if (row.family.key === 'fiat' && row.event === 'active') return walletLink('ewDetail', 'Open Fiat Wallet');
    return nextLinks[row.target] || featureLinks[row.family.next];
  }

  function showUnavailable(row, message = row.message) {
    S.notificationUnavailable = message;
    go('notificationUnavailable');
  }

  V.notificationUnavailable = () => `<div class="screen notifications-screen">${statusBar()}${header('Notification')}
    <main class="scroll">${stateBlock('info', 'Update no longer available', esc(S.notificationUnavailable || 'The linked update cannot be opened.'),
      btn('Back to Notifications', 'back', {kind:'btn-secondary'}))}</main>
  </div>`;

  V.notificationRecord = () => {
    const row = byId.get(S.notificationRecord);
    if (!row) return V.notificationUnavailable();
    const next = nextFor(row);
    return `<div class="screen notifications-screen">${statusBar()}${header(row.family.label)}
      <main class="scroll pad16 notifications-record">
        <p class="notifications-record-status" data-outcome="${row.status}">${esc(statuses[row.status])}</p>
        <h2 class="t-title">${esc(row.title)}</h2><p class="t-body muted">${esc(row.message)}</p>
        <dl><div><dt>Reference</dt><dd>${esc(reference(row))}</dd></div>
          <div><dt>Updated</dt><dd>${esc(dateOf(row))}</dd></div></dl>
        ${next ? btn(next.label, 'notificationContinue', {kind:'btn-secondary'}) : ''}
      </main></div>`;
  };

  const fallbackAmounts = {booking:['RM','150.00'], fiat:['RM','10.00'], 'red-packet':['MYRT','8.88']};
  const eventAmounts = {'scan-nets-paid':['SGD','12.00']};
  V.notificationReceipt = () => {
    const row = byId.get(S.notificationRecord);
    if (!row) return V.notificationUnavailable();
    const [currency, amount] = eventAmounts[row.id] || row.family.amount || fallbackAmounts[row.family.key];
    const next = nextFor(row);
    return transactionReceipt({
      status:statuses[row.status],
      tone:row.status === 'success' ? 'success' : row.status === 'pending' ? 'pending' : 'inactive',
      currency, amount, subtitle:row.family.subject,
      notice:row.message, reference:reference(row), time:dateOf(row),
      actions:next ? btn(next.label, 'notificationContinue', {kind:'btn-secondary'}) : '',
    });
  };

  V.notificationSettings = () => {
    const {preferences} = inbox();
    return `<div class="screen notifications-screen">${statusBar()}${header('Notification Settings')}
      <main class="scroll pad16 notifications-settings">
        <p class="t-body muted">Choose which updates can send a push notification.</p>
        <div class="setgroup">${Object.entries(categories).map(([key, label]) => `<div class="setrow"><span><b>${label}</b></span>
          <button type="button" class="switch${preferences[key] ? ' on' : ''}" role="switch" aria-checked="${preferences[key]}"
            aria-label="${label}" data-act="notificationPreference" data-key="${key}"><i></i></button></div>`).join('')}</div>
      </main>
    </div>`;
  };

  function fixtureBooking(row, confirmed = false) {
    const id = 'b-notification-' + row.id;
    if (!bkById(id)) {
      const status = {confirmed:'accepted', 'experience-confirmed':'accepted', reminder:'accepted', rescheduled:'accepted',
        complete:'completed', review:'completed', refunded:'refunded'};
      seedBooking();
      const booking = D.bookings[0];
      Object.assign(booking, {
        id, txn:reference(row), paidAt:dateOf(row), status:confirmed ? 'accepted' : status[row.event] || 'pending',
        time:'2 hours · 02:00 PM - 04:00 PM',
      });
      if (row.event === 'experience-confirmed') {
        const experience = expById('e-art');
        Object.assign(booking, {kind:'experience', expId:experience.id, title:experience.title,
          host:experience.host, img:experience.img, unit:'RM80 per person', sub:80, promo:0, total:80});
      }
    }
    return id;
  }

  function openChat(id, row, messageId) {
    const chat = C6().convs.find(item => item.id === id);
    if (!chat) return showUnavailable(row, 'This conversation could not be opened.');
    if (row.event === 'mention' && !chat.msgs.some(message => message.id === messageId)) {
      chat.msgs.push({id:messageId, t:'text', who:'catherine', text:'@Elsa Can you review the booking flow?', at:'09:13'});
    }
    A.openConv({dataset:{id}});
    if (messageId) setTimeout(() => {
      if (S.screen === 'chat' && S.conv === id) {
        document.querySelector('[data-act="mSel"][data-id="' + messageId + '"]')?.scrollIntoView({block:'center'});
      }
    }, 40);
  }

  function openRecord(row, screen = 'notificationRecord') {
    S.notificationRecord = row.id;
    go(screen);
  }

  const destinations = {
    moon: row => {
      const chat = window.__syncMoonChat?.();
      if (chat) return openChat(chat.id, row);
      // Unlinked reviewers can inspect the sample thread in an isolated preview.
      const campaign = wallet2Frame()?.__moonReferral;
      if (campaign && inbox().mode === 'catalog') return campaign.scenario('chat');
      showUnavailable(row, 'This MoonExe conversation is unavailable.');
    },
    booking: row => A.openTxn({dataset:{id:fixtureBooking(row)}}),
    bookingChat: row => A.openBkChat2({dataset:{id:fixtureBooking(row, true)}}),
    directChat: row => openChat('c-cat', row),
    chat: row => openChat('g-products', row, {mention:'yp-notification-mention', reply:'yp-reply'}[row.event]),
    call: row => openChat('g-products', row, 'yp-call3'),
    invite: row => {
      if (!C6().convs.some(chat => chat.id === 'g-sera')) return openRecord(row);
      openChat('g-products', row, 'yp-invite');
      A.gInvView({dataset:{g:'g-sera'}});
    },
    post: row => {
      A.serviceFeedOpenSharedPost({dataset:{k:'s-pb1'}});
      const comment = {comment:'sample-0', reply:'sample-1'}[row.event];
      if (comment) document.getElementById('feed-comment-s-pb1-' + comment)?.scrollIntoView({block:'center'});
    },
    applicant: row => {
      C6();
      if (!window.AV.mine.some(activity => activity.id === 'a1')) return showUnavailable(row);
      S.actId = 'a1';
      A.actAppl();
    },
    profile: () => A.openProfile({dataset:{h:'lucas'}}),
    people: () => A.pplOpen(),
    announcement: row => {
      const id = {cashback:'a1', funding:'a2', host:'a3'}[row.event];
      if (scen.ann === 'none' || !ANNS.some(item => item.id === id)) return showUnavailable(row);
      A.openAnnD({dataset:{id}});
    },
    coupon: () => go('coupons'),
    topupReceipt: row => {
      if (!W().txns.some(transaction => transaction.id === 't1')) return openRecord(row, 'notificationReceipt');
      A.openRcpt({dataset:{id:'t1'}});
    },
    packet: row => {
      const token = {received:'apLaraLucky', random:'apCatherine', equal:'apLaraOpened', claimed:'apSeraFriday',
        full:'apSeraWelcome', cancelled:'apLaraCancelled', expired:'apSeraKopi'}[row.event];
      if (!token) return openRecord(row);
      C6();
      S.apSim = null;
      A.apOpenTok({dataset:{tok:token}});
    },
    receipt: row => openRecord(row, 'notificationReceipt'),
    unavailable: row => showUnavailable(row),
  };

  function openItem(id) {
    if (S.screen !== 'notifications' || isGuest()) return;
    if (id.startsWith('vip-live-')) {
      rememberInbox(id);
      const event = vipRow(id);
      if (event) openVip(event);
      else render();
      return;
    }
    const row = byId.get(id);
    if (!row) return;
    inbox().read.add(row.id);
    rememberInbox(row.id);
    if (!canOpen(row)) return showUnavailable(row, 'This update is available to authorized merchant users.');
    if (!enabledHere(row)) return showUnavailable(row, 'This Trips update is available in the Feature Trip prototype.');
    (destinations[row.target] || openRecord)(row);
  }

  function openNext(row) {
    if (!row || isGuest() || !canOpen(row)) return;
    const next = nextFor(row);
    if (!next) return;
    if (next.wallet && window.parent.__bridge) {
      window.parent.__bridge('a30', next.screen, {kyc:scen.kyc, wallet:scen.wallet, host:scen.host});
    } else if (next.action === 'verification') {
      S.gateFrom = 'locals';
      go('gate');
    } else if (next.action === 'activityListing') {
      A.openExp({dataset:{id:'e-art'}});
    } else if (next.action === 'bookingListing') {
      A.openSvc({dataset:{id:'s-photo'}});
    } else if (next.action === 'help') {
      A.openHelp();
    } else if (next.screen && V[next.screen]) {
      go(next.screen);
    }
  }

  Object.assign(A, {
    notificationsOpen: guard(() => {
      inbox().unreadOnly = false;
      S.notificationsLocalsOffset = document.querySelector('#phone .scroll')?.scrollTop || 0;
      go('notifications');
      focusTitle();
    }),
    notificationsBack: () => {
      A.back();
      if (S.screen !== 'chats' && !(S.screen === 'trips' && prototypeParams.get('localsChanges') === '1')) return;
      queueMicrotask(() => {
        const scroll = document.querySelector('#phone .scroll');
        if (scroll) scroll.scrollTop = S.notificationsLocalsOffset || 0;
        document.querySelector('[data-act="notificationsOpen"]')?.focus({preventScroll:true});
      });
    },
    notificationsFilter: el => {
      const model = inbox();
      if (el.getAttribute('aria-pressed') === 'true') return;
      model.unreadOnly = el.dataset.filter === 'unread';
      for (const button of el.parentElement.children) button.setAttribute('aria-pressed', String(button === el));
      const list = document.querySelector('.notifications-inbox');
      list.innerHTML = renderRows(model);
      list.scrollTop = 0;
    },
    notificationsItem: el => openItem(el.dataset.id),
    notificationContinue: () => openNext(byId.get(S.notificationRecord)),
    notificationsRetry: () => {
      const model = inbox();
      model.mode = 'retrying';
      render();
      setTimeout(() => {
        if (D.notifications !== model || model.mode !== 'retrying') return;
        model.mode = 'ready';
        if (S.screen === 'notifications') {
          render();
          focusTitle();
        }
      }, 400);
    },
    notificationSettingsOpen: guard(() => {
      if (S.screen === 'notifications') rememberInbox();
      go('notificationSettings');
    }),
    notificationPreference: el => {
      const {preferences} = inbox();
      const {key} = el.dataset;
      if (!Object.hasOwn(preferences, key)) return;
      preferences[key] = !preferences[key];
      if (key === 'rewards' && !preferences[key]) window.parent.__dismissVipPush?.();
      el.classList.toggle('on', preferences[key]);
      el.setAttribute('aria-checked', String(preferences[key]));
    },
  });

  function preview(mode, family = 'all', outcome = 'all') {
    if (!modes.includes(mode) || isGuest()) return;
    Object.assign(inbox(), {
      mode, family:familiesByKey.has(family) ? family : 'all',
      outcome:Object.hasOwn(statuses, outcome) ? outcome : 'all',
      reviewMerchant: mode === 'catalog',
      read:new Set([...initialRead(), ...[...inbox().read].filter(id => id.startsWith('vip-live-'))]), unreadOnly:false,
    });
    S.notificationsReturn = null;
    const index = S.hist.lastIndexOf('notifications');
    if (index >= 0) {
      S.hist = S.hist.slice(0, index);
      go('notifications', {replace:true});
      focusTitle();
    } else if (S.screen === 'notifications') {
      render();
      focusTitle();
    } else {
      A.notificationsOpen();
    }
  }

  window.YouAppNotifications = {
    active, bell, preview,
    vipPushEnabled:() => inbox().preferences.rewards && !wallet2Frame()?.__vipReferral?.previewMuted(),
    vipPush(id) {
      if (isGuest() || !this.vipPushEnabled() || inbox().read.has(id)) return null;
      return vipRow(id);
    },
    refreshVip() {
      if (S.screen === 'notifications' && inbox().mode === 'ready') render();
    },
    vipOpen(id) { openVip(vipRow(id)); },
    vipInbox() {
      if (isGuest()) return;
      if (!active() && S.screen !== 'chats') go('chats');
      preview('ready');
    },
    settingsRow: () => sr7('bell', 'Notification Settings', '', 'notificationSettingsOpen'),
    filters: () => ({families:families.map(({key, label}) => [key, label]), statuses:Object.entries(statuses)}),
    scenario: () => { const {mode, family, outcome} = inbox(); return {mode, family, outcome}; },
    demo(id) {
      go('chats');
      preview('ready');
      const row = byId.get(id);
      if (!row) return;
      preview('catalog', row.family.key, row.status);
      openItem(id);
    },
  };
})();
