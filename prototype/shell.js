(function(){
  const F = {a30: document.getElementById('a30'), w2: document.getElementById('w2')};
  const params = new URLSearchParams(location.search);
  const redesignHome = params.get('scenario') === 'redesign-home' &&
    new URL(F.a30.dataset.src, document.baseURI).searchParams.get('version') === '3.2.0';
  const launchApp30 = redesignHome || params.get('app') === 'app30';
  const launchJump = launchApp30 ? (params.get('jump') || (redesignHome ? 'discover' : null)) : null;
  const releaseParams = new URL(F.a30.dataset.src, document.baseURI).searchParams;
  const featureTrip = releaseParams.get('scenario') === 'feature-trip';
  const releaseVersion = releaseParams.get('version');
  const tripsTabEnabled = releaseParams.get('tripsTab') === '1';
  const weeklyFeatures = document.getElementById('weeklyFeatures');
  const requestedFeature = params.get('feature')?.trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const focusLink = [...(weeklyFeatures?.querySelectorAll('a') || [])].find(link =>
    new URL(link.href).searchParams.get('feature') === requestedFeature);
  if (focusLink) {
    focusLink.setAttribute('aria-current', 'page');
    document.title = focusLink.firstChild.textContent + ' · 3.4.0';
    for (const frame of Object.values(F)) {
      const src = new URL(frame.dataset.src, document.baseURI);
      src.searchParams.set('review', 'weekly-340');
      frame.dataset.src = src.href;
    }
  }
  const animationRelease = releaseVersion === '3.4.0' && !featureTrip && params.get('scenario') === 'animation';

  document.getElementById('prototypeVersions').outerHTML = renderPrototypeVersionLinks(true);
  if (animationRelease) {
    document.documentElement.classList.add('animation-release');
    document.getElementById('animationCoverage').hidden = false;
    for (const frame of Object.values(F)) {
      const src = new URL(frame.dataset.src, document.baseURI);
      src.searchParams.set('motion', 'on');
      frame.dataset.src = src.href;
    }
  }

  if (redesignHome) {
    const src = new URL(F.a30.dataset.src, document.baseURI);
    src.searchParams.set('scenario', 'redesign-home');
    F.a30.dataset.src = src.href;
    const walletSrc = new URL(F.w2.dataset.src, document.baseURI);
    walletSrc.searchParams.set('scenario', 'redesign-home');
    F.w2.dataset.src = walletSrc.href;
    const availability = document.getElementById('redesignHomeMoneyAvailability');
    availability.replaceWith(availability.content.cloneNode(true));
    document.querySelector('[data-j="discover"] small').textContent = 'Hosts, activities, merchants';
  }
  let active = 'a30';
  const loaded = new Set();
  let started = false;
  const win = k => F[k].contentWindow;
  const ready = k => { try { return !!win(k).__open; } catch(e){ return false; } };
  window.YouAppPrototypeWallet = {
    hostProgress: () => win('a30').__hostProgress?.(),
    hostListings: () => win('a30').__createServiceListings?.() ?? [],
    upcomingBookings: () => win('a30').__youPageUpcomingBookings?.() ?? [],
    bookingBalance: () => win('a30').__bookingBalance?.() ?? 0,
    baseCents: () => win('w2').__apBal?.(),
    connectedNames: () => win('w2').__apConnectedNames?.() ?? [],
    redPacketDelta: () => win('a30').__apWalletDelta?.() ?? 0,
    redPacketHistory: () => win('a30').__apHistory?.() ?? [],
    refreshBalance() {
      if (active === 'w2') win('w2').__refresh?.();
    },
  };
  function show(k, keepReferral = false){
    closeAnimationPreview();
    if (k !== 'a30') win('a30').__inviteDestination?.close();
    const changed = active !== k;
    if (active === 'w2' && k !== 'w2') {
      win('w2').__swapPreview?.clear();
      win('w2').__myMoneyPreview?.clear();
      if (!keepReferral) {
        win('w2').__moonReferral?.clearPreview();
        if (!win('w2').__moonReferral?.vipContext().preview) win('w2').__vipReferral?.clear();
      }
    }
    active = k;
    F.a30.classList.toggle('on', k==='a30');
    F.w2.classList.toggle('on', k==='w2');
    if (animationRelease && changed) {
      F[k].getAnimations().forEach(animation => animation.cancel());
      F[k].animate([{opacity:.72}, {opacity:1}], {duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 200});
    }
    status();
  }
  if (launchApp30) { F.a30.classList.add('on'); F.w2.classList.remove('on'); }
  window.__bridge = function(from, screen, ctx){
    if (screen === 'inviteDestination' && win('a30').__inviteDestination) {
      show('a30', true);
      win('a30').__inviteDestination.open(ctx);
      status();
      return;
    }
    const to = from==='a30' ? 'w2' : 'a30';
    show(to, screen === '__back' && win('a30').YouAppNotifications?.active());
    if (screen==='__back') { try { win(to).__refresh(); } catch(e){} return; }
    setTimeout(() => { if (ready(to)) win(to).__open(screen, ctx||{}); status(); }, 0);
  };
  const ctxOf = k => { try { return win(k).__state(); } catch(e){ return {}; } };
  function jump(name, appContext = {}) {
    win('a30').YouAppLinks?.leave();
    if (name === 'webAppError') return recovery ? recovery.open('server') : previewError();
    if (document.getElementById('wvOv').classList.contains('on')) window.__yaFormClose();
    win(active).__campaign?.close();
    window.__dismissVipPush?.();
    win('a30').__inviteDestination?.close();
    win('w2').__invites?.leave();
    win('w2').__vipReferral?.clear();
    win('w2').__moonReferral?.clearPreview();
    win('w2').__swapPreview?.clear();
    win('w2').__myMoneyPreview?.clear();
    const {renderer, screen, backTo} = YouAppPrototypeRoutes.resolve(name);
    if (renderer === 'w2') {
      const {kyc, wallet, host} = ctxOf('a30');
      win('a30').__open(backTo, {});
      show('w2');
      win('w2').__open(screen, {kyc, wallet, host});
      return;
    }
    if (screen === 'gate') {
      show('a30');
      win('a30').__set('kyc', 'none');
      win('a30').__open(screen, {});
      return;
    }
    if (screen !== 'restart') {
      const {kyc, wallet, host} = ctxOf('a30');
      win('w2').__open('home', {kyc, wallet, host});
    }
    show('a30');
    win('a30').__open(screen, appContext);
  }
  document.querySelectorAll('[data-j]').forEach(button => button.addEventListener('click', () => {
    if (!ready('a30') || !ready('w2')) return;
    jump(button.dataset.j, button.hasAttribute('data-packet-access') ? {kyc:'passed'} : {});
    closeP();
  }));
  document.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => {
    if (!(ready('a30') && ready('w2'))) return; const k = b.dataset.s, v = b.dataset.v;
    if (k==='merchantCount' || k==='merchantMix') {
      const wallet=win('w2');
      if (ctxOf('w2').biz!=='merchant') wallet.__set('biz','merchant');
      const listings=wallet.YouAppListings;
      const mix=k==='merchantMix'?v:listings.mix();
      const count=k==='merchantCount'?Number(v):Math.max(mix==='mixed'?3:1,listings.count());
      listings.previewCount(count,mix);
      openListingSearch('hub');
      win('a30').__refresh();
      return status();
    }
    if (k==='biz' && v==='off') win('w2').YouAppListings?.previewCount(0);
    if (k==='upcomingBookings') { win('a30').__set(k, v); if (active==='w2') win('w2').__refresh(); status(); return; }
    if (k==='gList') { win('a30').__set(k, v); show('a30'); status(); return; }
    if (k==='localsEmpty' || k==='localsContent') { win('a30').__set(k, v); show('a30'); status(); closeP(); return; }
    if (k==='chatConnection') { win('a30').__set(k, v); status(); closeFeatureDrawer(); return; }
    if (k==='pplScanLayout') { win('a30').__set(k, v); show('a30'); status(); closeP(); return; }
    if (['tpList', 'tpLb', 'actMine', 'mxLb', 'pplLiked', 'pplFollowed', 'pplMine', 'pplScannedMe'].includes(k)) { win('a30').__set(k, v); show('a30'); status(); return; }
    if (k==='kyc' || k==='wallet' || k==='host') {
      win('a30').__set(k, v);
      const a = ctxOf('a30');
      if (k === 'kyc' || (k === 'wallet' && v !== 'off')) {
        win('w2').__vipReferral?.identityChanged(a.kyc === 'approved');
        win(active).__campaign?.identityChanged(a.kyc === 'approved');
      }
      win('w2').__set('kyc', a.kyc==='approved' && a.wallet==='active' ? 'passed' : a.kyc==='rejected' ? 'rejected' : 'none');
      if (k === 'wallet' && v === 'reconnect') {
        if (active !== 'a30' || a.screen !== 'activate') win('a30').__open('activate', {reconnectPreview:true});
        show('a30');
        closeP();
      }
    } else {
      win('w2').__set(k, v);
      if (k==='lvl' && v!=='0') { win('w2').__set('fph','2'); if (ctxOf('w2').sh!=='active') win('w2').__set('sh','active'); }
      if (k==='fph' && v==='1') win('w2').__set('lvl','0');
      try { win('a30').__refresh(); } catch(e){}
    }
    status();
  }));
  const merchantLoadInput = document.getElementById('merchantLoadSeconds');
  const syncMerchantLoad = () => {
    if (merchantLoadInput && ready('a30')) merchantLoadInput.value = ctxOf('a30').merchantLoadSeconds ?? 1;
  };
  merchantLoadInput?.addEventListener('input', () => {
    if (ready('a30') && merchantLoadInput.value !== '' && merchantLoadInput.validity.valid) {
      win('a30').__set('merchantLoadSeconds', merchantLoadInput.valueAsNumber);
    }
  });
  merchantLoadInput?.addEventListener('blur', syncMerchantLoad);
  document.getElementById('openScen').addEventListener('click', () => { closeP(); try { win(active).__panel(); } catch(e){} });
  document.getElementById('resetAll').addEventListener('click', () => { try { localStorage.removeItem('w2scen'); localStorage.removeItem('ya-proto-scen'); localStorage.removeItem('youapp-artifact-benchmark'); localStorage.removeItem(YouAppLuckyDraw.storageKey); localStorage.removeItem('youapp-receive-3.3.0'); localStorage.removeItem('youapp-receive-3.4.0'); } catch(e){} location.reload(); });
  const panel = document.getElementById('panel'), scrim = document.getElementById('scrim');
  const closeP = () => { panel.classList.remove('open'); scrim.classList.remove('open'); };
  const openSwap = document.getElementById('openSwap');
  const campaignCases = document.getElementById('campaignCases');
  const jadeBackup = campaignCases && params.get('scenario') === 'campaign-jade';
  if (campaignCases) {
    // Select the backup before either renderer reads its campaign data.
    if (jadeBackup) {
      for (const frame of Object.values(F)) {
        const src = new URL(frame.dataset.src, document.baseURI);
        src.searchParams.set('design', 'jade');
        frame.dataset.src = src.href;
      }
      document.getElementById('openCampaign').textContent = 'Jade Pass (backup)';
      document.getElementById('campaignAdmin').textContent = 'Jade admin ↗';
    }
    window.__campaignHost = {
      nav: () => win('a30').__campaign.nav(),
      unverified: () => ctxOf('a30').kyc !== 'approved',
      go(target) {
        if (target==='kyc') {
          if (active!=='a30') jump('discover');
          // The new-user preset also needs the unverified state in the host.
          if (ctxOf('a30').kyc==='approved') win('a30').__set('kyc','none');
          win('a30').__campaign.verify();
        } else {
          if (active!=='a30') jump('discover');
          const nav=F.a30.contentDocument.querySelector('#phone .bnav');
          const button=nav?.querySelector(target==='search'?'[data-act="feedSearch"]':`[data-to="${target}"]`);
          if (button) button.click();
          else jump(target);
        }
        status();
      }
    };
    const launchCampaign = mode => {
      if (!ready('w2') || !ready('a30')) return;
      const original = !jadeBackup;
      if (mode==='start') {
        for (const f of ['a30','w2']) win(f).__campaign.restart();
      }
      if (mode==='start' || !win(active).__campaign?.active() ||
          (original && ['cny','ram','popup','new','registered','discover','reset'].includes(mode))) jump('discover');
      if (mode==='wallet') jump('home');
      else if (original && mode==='kyc') {
        jump('discover');
        window.__campaignHost.go('kyc');
      } else if (original && ['scan','pay','personal','ordinary','large','paid'].includes(mode)) {
        activeWallet('scan',()=>win('w2').__campaign.scanExample(mode));
      } else win(active).__campaign.preview(mode);
      status();
      closeFeatureDrawer();
    };
    document.getElementById('openCampaign').onclick = () => launchCampaign('start');
    const adminPath = jadeBackup ? 'admin-panel/?design=jade#campaigns' : 'admin-panel/#campaigns';
    document.getElementById('campaignAdmin').onclick = () => window.open(new URL(adminPath,document.baseURI),'_blank','noopener');
    campaignCases.querySelectorAll('[data-campaign]').forEach(b => b.onclick = () => launchCampaign(b.dataset.campaign));
    document.getElementById('resetAll').addEventListener('click', () => win('w2').__campaign?.reset());
  }
  const openMyMoney = document.getElementById('openMyMoney');
  const myMoneyScenarios = document.getElementById('myMoneyScenarios');
  const moneyButtons = [...(myMoneyScenarios?.querySelectorAll('[data-money-preview]') || [])];
  const openFiatWallet = document.getElementById('openFiatWallet');
  const openExpiredVip = document.getElementById('openExpiredVip');
  const expiredVipScenarios = document.getElementById('expiredVipScenarios');
  const membershipButtons = [...(expiredVipScenarios?.querySelectorAll('[data-membership-preview]') || [])];
  let membershipPreviewOpen = false;
  const fiatWalletScenarios = document.getElementById('fiatWalletScenarios');
  const swapScenarios = document.getElementById('swapScenarios');
  const openMoonReferral = document.getElementById('openMoonReferral');
  const invitationPanel = document.getElementById('seamlessScenarios');
  function initInvitations() {
    const invites = win('w2').__invites;
    if (!invitationPanel || !invites) return;
    const open = () => {
      jump('invite');
      invites.showQr();
      closeP();
    };
    document.getElementById('openSeamless').onclick = open;
    document.getElementById('resetAll').addEventListener('click', () => invites.reset());
    for (const [id, choices] of Object.entries(invites.scenarios)) {
      for (const [key, label] of Object.entries(choices)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.dataset.invitation = key;
        button.onclick = () => {
          window.__dismissVipPush?.();
          show('w2');
          invites.scenario(key);
          status();
          closeP();
        };
        document.getElementById(id).append(button);
      }
    }
  }
  const vipScenarios = document.getElementById('referralVipScenarios');
  const vipNoticeCase = document.getElementById('vipNoticeCase');
  const vipNoticeHelp = document.getElementById('vipNoticeHelp');
  const vipNoticeCases = [
    ['Invited friend', [
      ['pending', 'KYC pending', 'One reminder opens identity verification.'],
      ['approved', 'VIP received', 'The free month is active. Tap to see referral benefits.'],
      ['extended', 'VIP extended', 'The extra month extends the existing VIP end date.'],
    ]],
    ['Referrer', [
      ['earned', 'VIP earned', 'A verified friend earned you one free month. Tap to open Invite friends.'],
      ['stack', '3 months stacked', 'Three inbox entries. Only the latest extension appears as a push.'],
    ]],
    ['MoonExe', [
      ['moon-pending', 'MoonExe · KYC pending', 'Verify your identity to get VIP. You can chat with MoonExe now.'],
      ['moon-approved', 'MoonExe · VIP received', 'Your VIP is active. Open the referral details to chat with MoonExe.'],
    ]],
    ['No push expected', [
      ['muted', 'Push turned off', 'Inbox only. This preview keeps your settings unchanged.'],
      ['duplicate', 'Repeat approval', 'The original award stays in the inbox. No extra month is added.'],
      ['waiting', 'Friend not verified', 'No update for the referrer until the friend verifies.'],
      ['svip', 'Invited friend has SVIP', 'No update for the invited friend. The referrer still earns VIP.'],
      ['svip-owner', 'Referrer has SVIP', 'No update for the referrer. The invited friend still gets VIP.'],
      ['svip-both', 'Both have SVIP', 'Neither account gets an award or a notification.'],
    ]],
  ];
  function resetNoticeChoice() {
    vipNoticeHelp.textContent = vipNoticeCase.selectedOptions[0].dataset.help;
    vipScenarios.querySelectorAll('[data-vip-channel]').forEach(button => button.setAttribute('aria-pressed', 'false'));
  }
  if (vipNoticeCase) {
    for (const [label, cases] of vipNoticeCases) {
      const group = document.createElement('optgroup');
      group.label = label;
      for (const [key, title, help] of cases) {
        const option = new Option(title, key);
        option.dataset.help = help;
        group.append(option);
      }
      vipNoticeCase.append(group);
    }
    vipNoticeCase.addEventListener('change', resetNoticeChoice);
    resetNoticeChoice();
  }
  const moonReferralScenarios = document.getElementById('moonReferralScenarios');
  const swapButtons = [...(swapScenarios?.querySelectorAll('[data-swap-preview]') || [])];
  function closeFeatureDrawer() {
    if (!matchMedia('(max-width: 760px)').matches) return;
    closeP();
    document.getElementById('fab').focus();
  }
  const animationPreview = document.getElementById('animationPreview');
  const animationScenarios = document.getElementById('animationScenarios');
  const animationReduce = document.getElementById('animationReduce');
  const openAnimation = document.getElementById('openAnimation');
  let animationScenario = 'fade';
  function markAnimationScenario() {
    animationScenarios.querySelectorAll('[data-motion]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.motion === animationScenario));
    });
  }
  function syncAnimationPreview() {
    animationPreview.contentWindow.showMotionScenario?.(animationScenario, animationReduce.checked);
    markAnimationScenario();
  }
  function closeAnimationPreview() {
    if (!animationPreview) return;
    animationPreview.classList.remove('on');
    animationScenarios.hidden = true;
  }
  if (animationPreview) {
    animationPreview.addEventListener('load', syncAnimationPreview);
    openAnimation.addEventListener('click', () => {
      if (!animationPreview.hasAttribute('src')) animationPreview.src = animationPreview.dataset.previewSrc;
      animationPreview.classList.add('on');
      animationScenarios.hidden = false;
      syncAnimationPreview();
      closeFeatureDrawer();
    });
    animationScenarios.addEventListener('click', event => {
      const button = event.target.closest('[data-motion]');
      if (!button) return;
      animationScenario = button.dataset.motion;
      syncAnimationPreview();
      closeFeatureDrawer();
    });
    animationReduce.addEventListener('change', syncAnimationPreview);
    window.selectPrototypeAnimation = scenario => {
      animationScenario = scenario;
      markAnimationScenario();
    };
    window.closePrototypeAnimation = () => {
      closeAnimationPreview();
      (matchMedia('(max-width: 760px)').matches ? document.getElementById('fab') : openAnimation).focus();
    };
  }
  const openServiceFeed = document.getElementById('openServiceFeed');
  const openFeedSearch = document.getElementById('openFeedSearch');
  const openNotifications = document.getElementById('openNotifications');
  const notificationScenarios = document.getElementById('notificationScenarios');
  const notificationButtons = [...(notificationScenarios?.querySelectorAll('[data-notifications-preview]') || [])];
  const notificationFeature = document.getElementById('notificationFeature');
  const notificationOutcome = document.getElementById('notificationOutcome');
  let vipPushTimer;
  window.__dismissVipPush = () => {
    clearTimeout(vipPushTimer);
    document.querySelector('.vip-push')?.remove();
  };
  window.__vipPush = id => {
    window.__dismissVipPush();
    const notifications = win('a30').YouAppNotifications;
    if (!notifications) return;
    notifications.refreshVip();
    function present() {
      const row = notifications.vipPush(id);
      if (!row) return;
      // Leave the partner welcome and its chat alert unobstructed.
      if (F.a30.contentDocument.querySelector('.sr-welcome[open]') ||
          (active === 'w2' && F.w2.contentDocument.querySelector('.moon-welcome[open], .moon-chat-notice.is-push'))) {
        vipPushTimer = setTimeout(present, 400);
        return;
      }
      const banner = document.createElement('aside');
      banner.className = 'vip-push';
      banner.setAttribute('aria-label', 'YouApp notification');
      banner.innerHTML = `<button type="button" class="vip-push-open">
        <img alt="" src="design-system/assets/Logos/youapp-app-icon-rounded.svg">
        <span aria-live="polite"><small>YouApp · now</small><strong></strong><span></span></span>
        </button><button type="button" aria-label="Dismiss notification" class="vip-push-close">×</button>`;
      banner.querySelector('strong').textContent = row.title;
      banner.querySelector('span > span').textContent = row.message;
      banner.querySelector('.vip-push-close').onclick = window.__dismissVipPush;
      banner.querySelector('.vip-push-open').onclick = () => {
        window.__dismissVipPush();
        if (!notifications.vipPush(id)) return;
        if (row.kind === 'pending') show('a30', true);
        notifications.vipOpen(id);
      };
      document.querySelector('.screenbox').append(banner);
      vipPushTimer = setTimeout(window.__dismissVipPush, 8000);
    }
    vipPushTimer = setTimeout(present, 350);
  };
  const serviceFeedScenarios = document.getElementById('serviceFeedScenarios');
  const feedSearchScenarios = document.getElementById('feedSearchScenarios');
  const localsChatScenarios = document.getElementById('localsChatScenarios');
  const chatConnectionScenarios = document.getElementById('chatConnectionScenarios');
  const openUpcomingBookings = document.getElementById('openUpcomingBookings');
  const upcomingBookingScenarios = document.getElementById('upcomingBookingScenarios');
  openUpcomingBookings?.addEventListener('click', () => {
    if (!(ready('a30') && ready('w2'))) return;
    win('a30').__set('upcomingBookings', 'mixed');
    jump('home');
    closeFeatureDrawer();
  });
  function previewServiceFeed(mode) {
    if (!ready('a30') || !win('a30').__serviceFeedPreview) return;
    show('a30');
    win('a30').__serviceFeedPreview(mode);
    status();
    closeFeatureDrawer();
  }
  function previewNotifications(id) {
    if (!ready('a30') || !ready('w2') || !win('a30').YouAppNotifications) return;
    window.__dismissVipPush();
    if (!id && win('w2').__vipReferral?.isPreview()) {
      show('a30', true);
      win('a30').YouAppNotifications.vipInbox();
    } else {
      jump('discover');
      win('a30').YouAppNotifications.demo(id);
    }
    status();
    closeFeatureDrawer();
  }
  openNotifications?.addEventListener('click', () => previewNotifications());
  function selectNotificationScenario(mode) {
    const notifications = win('a30').YouAppNotifications;
    if (active !== 'a30' || !notifications?.active()) return;
    notifications.preview(mode, notificationFeature.value, notificationOutcome.value);
    status();
    closeFeatureDrawer();
  }
  notificationButtons.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.notificationsPreview === 'catalog') {
      notificationFeature.value = 'all';
      notificationOutcome.value = 'all';
    }
    selectNotificationScenario(button.dataset.notificationsPreview);
  }));
  for (const select of [notificationFeature, notificationOutcome]) {
    select?.addEventListener('change', () => selectNotificationScenario('catalog'));
  }
  if (animationRelease) {
    const tap = (renderer, selector) => F[renderer].contentDocument.querySelector('#phone ' + selector)?.click();
    const feed = selector => {
      previewServiceFeed('ready');
      if (selector) tap('a30', selector);
    };
    const wallet = screen => {
      jump('home');
      win('w2').__open(screen);
    };
    const examples = {
      feed: () => feed(),
      inbox: () => jump('inbox'),
      chat: () => jump('products'),
      business: () => wallet('business'),
      listing: () => feed('[data-act="serviceFeedListing"]'),
      history: () => wallet('scanHistory'),
      photo: () => feed('[data-act="serviceFeedOpenPhoto"]'),
      share: () => feed('[data-act="serviceFeedShare"]'),
      scan: () => {
        jump('scan');
        tap('w2', '[data-s="scanSim"]');
      },
      bills: () => jump('bills'),
      welcome: () => jump('welcome'),
      wallet: () => jump('home'),
      fieldNote: () => {
        feed();
        F.a30.contentDocument.querySelector('#phone .service-feed-note summary')?.scrollIntoView({block:'center'});
      },
      send: () => wallet('xsTo'),
      sendNote: () => {
        wallet('xsTo');
        tap('w2', '[data-act="xsPick"]:not(:disabled)');
      },
      merchant: () => feed('[data-act="serviceFeedMerchant"]'),
      swap: () => openSwap.click(),
    };
    document.getElementById('animationCoverage').addEventListener('click', event => {
      const button = event.target.closest('[data-motion-entry]');
      if (!button || !ready('a30') || !ready('w2')) return;
      examples[button.dataset.motionEntry]?.();
      status();
      if (matchMedia('(max-width: 760px)').matches) {
        closeP();
        F[active].focus();
      }
    });
  }
  openServiceFeed?.addEventListener('click', () => previewServiceFeed('ready'));
  openFeedSearch?.addEventListener('click', () => previewServiceFeed('search-entry'));
  const fundingModes = document.getElementById('fundingModes');
  const stablecoinCases = document.getElementById('stablecoinCases');
  document.getElementById('openStablecoin')?.addEventListener('click', () => {
    if (!ready('a30') || !ready('w2')) return;
    activeWallet('topup');
    F.w2.contentDocument.querySelector('[data-act="walletTopUpMethod"][data-method="stable"]')?.click();
    status();
    closeFeatureDrawer();
  });
  stablecoinCases?.addEventListener('click', e => {
    const id = e.target.closest('[data-stable-case]')?.dataset.stableCase;
    if (!id || active !== 'w2') return;
    win('w2').__stablecoinPreview?.select(id);
    status();
    closeFeatureDrawer();
  });
  const directRates = document.getElementById('directRates');
  const regularPacketCases = document.getElementById('regularPacketCases');
  const customPacketCases = document.getElementById('customPacketCases');
  const openCustomPacket = document.getElementById('openCustomPacket');
  function launchCustomPacket(requested) {
    if (!customPacketCases || !ready('a30') || !ready('w2')) return false;
    const allowed = [...customPacketCases.querySelectorAll('[data-custom-packet]')].map(button => button.dataset.customPacket);
    activeWallet('apCustomPreview:' + (allowed.includes(requested) ? requested : 'editor'));
    status();
    closeFeatureDrawer();
    return true;
  }
  openCustomPacket?.addEventListener('click', () => launchCustomPacket('editor'));
  if (customPacketCases) document.getElementById('fab').addEventListener('click', () => {
    if (!customPacketCases.hidden) openCustomPacket.scrollIntoView({block:'start'});
  });
  customPacketCases?.addEventListener('click', event => {
    const button = event.target.closest('[data-custom-packet]');
    if (button) launchCustomPacket(button.dataset.customPacket);
  });
  const packetAccessCases = document.getElementById('packetAccessCases');
  const merchantListingCases = document.getElementById('merchantListingCases');
  document.getElementById('openDirectRates')?.addEventListener('click', () => {
    jump('invite');
    status();
    closeFeatureDrawer();
  });
  regularPacketCases?.addEventListener('click', e => {
    const entry = e.target.closest('[data-packet-preview]')?.dataset.packetPreview;
    if (!entry) return;
    jump(entry);
    status();
    closeFeatureDrawer();
  });
  fundingModes?.addEventListener('click', e => {
    const mode = e.target.closest('[data-funding]')?.dataset.funding;
    if (!mode) return;
    win('w2').__fundingPreview.select(mode);
    status();
    closeFeatureDrawer();
  });
  directRates?.addEventListener('click', e => {
    const tier = e.target.closest('[data-direct-tier]')?.dataset.directTier;
    if (!tier) return;
    const wallet = win('w2');
    wallet.__set('sh','none');
    wallet.__set('vipEnd','far');
    wallet.__set('tier',tier);
    status();
    closeFeatureDrawer();
  });
  window.__merchantBusiness = () => openListingSearch('hub');
  window.__findMerchant = id => {
    openListingSearch('search');
    if (id) win('a30').YouAppListings.openPlace(id);
  };
  function openListingSearch(mode) {
    const app = win('a30').YouAppListings;
    const wallet = win('w2').YouAppListings;
    if (mode === 'expired') return win(active).YouAppListings.scenario(mode);
    if (mode === 'reset') {
      app.scenario('reset');
      wallet.scenario('reset');
      mode = 'search';
    }
    if (mode === 'hub' || mode === 'multiple') {
      show('w2');
      win('w2').__open('business',{merchant:true});
      wallet.scenario(mode === 'multiple' ? 'multiple' : 'hub');
      status();
      return;
    }
    if (['approved','changes','declined','revoked','notice'].includes(mode)) {
      win(active).YouAppListings.scenario(mode);
      status();
      return;
    }
    previewServiceFeed('search-entry');
    const doc = F.a30.contentDocument;
    const entry = tripsTabEnabled ? '[data-act="feedSearch"][data-k="explore"]' : '.service-feed-header-search';
    doc.querySelector(entry)?.click();
    if (mode === 'empty') win('a30').__feedSearchPreview(0,'empty');
    if (mode === 'add') doc.querySelector('.merchant-owner-entry')?.click();
    if (['detail','claim','managed','status'].includes(mode)) {
      const item = app.places()[0];
      app.openPlace(item.id,mode);
      if (mode === 'status') app.reviewExample(item);
      if (mode === 'claim') app.claim(item.id);
    }
    status();
  }
  document.getElementById('openMerchantOwner')?.addEventListener('click', () => openListingSearch());
  merchantListingCases?.addEventListener('click', e => {
    const mode = e.target.closest('[data-owner-case]')?.dataset.ownerCase;
    if (mode) openListingSearch(mode);
  });
  const openNearbyOptions = document.getElementById('openNearbyOptions');
  const nearbyOptions = document.getElementById('nearbyOptions');
  function previewNearby(option) {
    if (!ready('a30') || !win('a30').YouAppNearby) return;
    show('a30');
    win('a30').YouAppNearby.preview(option);
    status();
    closeFeatureDrawer();
  }
  openNearbyOptions?.addEventListener('click', () => previewNearby('interests'));
  nearbyOptions?.addEventListener('click', event => {
    const option = event.target.closest('[data-nearby-option]')?.dataset.nearbyOption;
    if (option) previewNearby(option);
  });
  serviceFeedScenarios?.querySelectorAll('[data-feed-preview]').forEach(button => {
    button.addEventListener('click', () => previewServiceFeed(button.dataset.feedPreview));
  });
  feedSearchScenarios?.querySelectorAll('[data-search-state]').forEach(button => {
    button.addEventListener('click', () => {
      if (active !== 'a30' || ctxOf(active).screen !== 'feedSearch') return;
      win('a30').__feedSearchPreview(Number(button.dataset.searchTab), button.dataset.searchState);
      closeFeatureDrawer();
    });
  });
  vipScenarios?.addEventListener('click', event => {
    const channel = event.target.closest('[data-vip-channel]')?.dataset.vipChannel;
    const name = event.target.closest('[data-vip-ref]')?.dataset.vipRef;
    if ((!name && !channel) || !ready('w2') || !ready('a30')) return;
    if (name === 'inbox') return previewNotifications();
    win('w2').__invites?.leave();
    window.__dismissVipPush();
    show('w2');
    const vip = win('w2').__vipReferral;
    if (channel) {
      const selected = vipNoticeCase.value;
      vip.scenario(selected, {silent:channel === 'inbox'});
      resetNoticeChoice();
      vipScenarios.querySelector('[data-vip-channel=' + channel + ']').setAttribute('aria-pressed', 'true');
      if (channel === 'inbox') return previewNotifications();
      const muted = !win('a30').YouAppNotifications.vipPushEnabled();
      if (muted || selected === 'duplicate' || !vip.notices().length) {
        if (muted && selected !== 'muted' && selected !== 'duplicate' && vip.notices().length) {
          vipNoticeHelp.textContent = 'Push is off. Enable Rewards and Membership in Notification Settings to see the banner.';
        } else {
          vipNoticeHelp.textContent = 'No push sent. ' + vipNoticeHelp.textContent;
        }
        status();
        return;
      }
    } else {
      vip.scenario(name);
      const key = name === 'approve' ? 'approved' : name === 'retry' ? 'duplicate' : name;
      if (vipNoticeCase.querySelector('[value="' + key + '"]')) vipNoticeCase.value = key;
      resetNoticeChoice();
    }
    status();
    closeFeatureDrawer();
  });
  if (vipScenarios) document.getElementById('resetAll').addEventListener('click', () => win('w2').__vipReferral?.reset());
  openMoonReferral?.addEventListener('click', () => {
    const moonReferral = win('w2').__moonReferral;
    if (!ready('a30') || !moonReferral) return;
    jump('signup');
    moonReferral.startPreview();
    status();
    closeFeatureDrawer();
  });
  moonReferralScenarios?.querySelectorAll('[data-moon-preview]').forEach(button => {
    button.addEventListener('click', () => {
      win('w2').__invites?.leave();
      window.__dismissVipPush();
      if (active !== 'w2') show('w2');
      win('w2').__vipReferral?.clear();
      win('w2').__moonReferral.scenario(button.dataset.moonPreview);
      closeFeatureDrawer();
    });
  });
  if (openMoonReferral) document.getElementById('resetAll').addEventListener('click', () => win('w2').__moonReferral?.reset());
  const checkReceive = window.installReceivePreview?.({
    wallet: () => win('w2'),
    current: () => ({screen:ctxOf(active).screen, phone:F[active].contentDocument?.getElementById('phone')}),
    openWallet(entry) {
      const fromApp = active === 'a30';
      if (entry) {
        if (fromApp) jump('home');
        win('w2').__receivePreview.open();
      } else if (fromApp) show('w2');
      return fromApp;
    },
    closeDrawer: closeFeatureDrawer,
    showExisting: !params.has('demo') || params.get('demo') === 'receive',
  });
  openSwap?.addEventListener('click', () => {
    if (!(ready('a30') && ready('w2'))) return;
    win('w2').__swapPreview?.clear();
    win('w2').__myMoneyPreview?.clear();
    if (active !== 'w2' || ctxOf('w2').screen !== 'home') jump('home');
    win('w2').__swapPreview.open();
    status();
    closeFeatureDrawer();
  });
  openMyMoney?.addEventListener('click', () => {
    if (!(ready('a30') && ready('w2'))) return;
    win('w2').__swapPreview?.clear();
    win('w2').__myMoneyPreview.clear();
    if (active !== 'w2' || !['home', 'wallets'].includes(ctxOf('w2').screen)) jump('home');
    win('w2').__myMoneyPreview.open();
    status();
    closeFeatureDrawer();
  });
  moneyButtons.forEach(button => button.addEventListener('click', () => {
    if (active !== 'w2' || ctxOf('w2').screen !== 'wallets') return;
    win('w2').__myMoneyPreview.select(button.dataset.moneyPreview);
    status();
    closeFeatureDrawer();
  }));
  openFiatWallet?.addEventListener('click', () => {
    if (!(ready('a30') && ready('w2'))) return;
    jump('fiatWallet');
    status();
    closeFeatureDrawer();
  });
  openExpiredVip?.addEventListener('click', () => {
    if (!(ready('a30') && ready('w2'))) return;
    membershipPreviewOpen = true;
    win('w2').__set('vipEnd', 'expired');
    jump('settings');
    status();
    closeFeatureDrawer();
  });
  membershipButtons.forEach(button => button.addEventListener('click', () => {
    const tier = button.dataset.membershipPreview;
    const wallet = win('w2');
    membershipPreviewOpen = true;
    wallet.__set('vipEnd', tier === 'expired' ? 'expired' : 'far');
    if (tier !== 'expired') wallet.__set('tier', tier);
    status();
    closeFeatureDrawer();
  }));
  swapButtons.forEach(button => button.addEventListener('click', () => {
    if (active !== 'w2' || ctxOf('w2').screen !== 'walletConvert') return;
    win('w2').__myMoneyPreview?.clear();
    if (button.dataset.swapPreview === 'unavailable') {
      win('w2').__swapPreview.clear();
      win('a30').__open('activate', {swapPreview:true});
      show('a30');
    } else {
      win('w2').__swapPreview.select(button.dataset.swapPreview);
    }
    status();
    closeFeatureDrawer();
  }));
  const ownershipCases = document.getElementById('walletOwnershipCases');
  function previewOwnership(mode) {
    jump('home');
    win('w2').__ownershipPreview.open(mode);
    status();
    closeFeatureDrawer();
  }
  ownershipCases?.addEventListener('click', event => {
    const mode = event.target.closest('[data-owner-preview]')?.dataset.ownerPreview;
    if (mode) previewOwnership(mode);
  });

  function activeWallet(entry, action) {
    win('a30').__set('kyc', 'approved');
    win('a30').__set('wallet', 'active');
    jump(entry);
    action?.();
  }

  function launchWeeklyFeature(name, scenario) {
    const tap = (panel, key, value) => {
      const buttons = [...panel.querySelectorAll('button')];
      buttons.find(button => button.dataset[key] === value)?.click();
    };
    const app = F.a30.contentDocument;
    const wallet = F.w2.contentDocument;
    function openBusinessTab(role) {
      activeWallet('home', () => {
        const business = win('w2');
        if (role === 'elite' && ctxOf('w2').sh !== 'none') business.__set('sh', 'none');
        business.__open('business', {merchant: role === 'merchant'});
        if (role === 'elite') wallet.querySelector('#phone [data-act="bizRole"][data-k="elite"]').click();
      });
    }
    function openFunding(mode) {
      activeWallet('topup');
      win('w2').__fundingPreview.select(mode);
    }
    const launch = {
      deeplink: () => installDeeplinkPanel({jump, closeP, app:win('a30'), params}),
      'direct-referral': () => {
        activeWallet('invite');
        tap(directRates, 'directTier', ['vip', 'svip'].includes(scenario) ? scenario : 'free');
      },
      'elite-tab': () => openBusinessTab('elite'),
      'merchant-tab': () => openBusinessTab('merchant'),
      'wallet-top-up': () => openFunding(['multi','fpx'].includes(scenario) ? scenario : 'myr'),
      'merchant-listings': () => openListingSearch(['add','empty','search','status','detail','managed','multiple'].includes(scenario) ? scenario : 'claim'),
      'festive-red-packets': () => {
        const choice = [...regularPacketCases.querySelectorAll('[data-packet-preview]')]
          .find(button => button.dataset.packetPreview === 'apRecv:festive-' + scenario);
        jump(choice?.dataset.packetPreview || 'apRecv:festive-christmas');
      },
      'external-wallet-ownership': () => previewOwnership(['first','same'].includes(scenario) ? scenario : 'different'),
      'seamless-referral': () => {
        document.getElementById('openSeamless').click();
        if (scenario) tap(invitationPanel, 'invitation', scenario);
      },
      'give-vip-get-vip': () => {
        jump('invite');
        if (['push','inbox'].includes(scenario)) {
          const notice = params.get('notice') || 'earned';
          if ([...vipNoticeCase.options].some(option => option.value === notice)) vipNoticeCase.value = notice;
          tap(vipScenarios, 'vipChannel', scenario);
        } else tap(vipScenarios, 'vipRef', scenario || 'earned');
      },
      'moonexe-welcome-reward': () => tap(moonReferralScenarios, 'moonPreview', ['notice','replied','packet'].includes(scenario) ? scenario : 'chat'),
      'locals-and-chat': () => {
        jump('inbox');
        if (scenario === 'empty') win('a30').__set('localsEmpty', 'all');
        else if (['loading','error'].includes(scenario)) win('a30').__set('localsContent', scenario);
        else app.querySelector('.locals-actions summary')?.click();
      },
      'duitnow-transfer': () => openFunding(scenario === 'methods' ? 'myr' : 'transfer'),
    };
    if (!Object.hasOwn(launch, name)) return;
    launch[name]();
    status();
    const controls = {
      'direct-referral':directRates, 'wallet-top-up':fundingModes, 'merchant-listings':merchantListingCases,
      'festive-red-packets':regularPacketCases, 'external-wallet-ownership':ownershipCases,
      'seamless-referral':invitationPanel, 'give-vip-get-vip':vipScenarios,
      'moonexe-welcome-reward':moonReferralScenarios, 'locals-and-chat':localsChatScenarios,
      'duitnow-transfer':fundingModes,
      deeplink:document.getElementById('deeplinkCases'),
    }[name];
    if (!controls) return;
    // Keep controls within reach in both the desktop panel and mobile drawer.
    const features = weeklyFeatures.closest('section');
    features.querySelector('h2').after(controls);
    if (!controls.hidden && matchMedia('(min-width:761px)').matches) {
      controls.scrollIntoView({block:'nearest'});
    }
    controls.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const data = button.dataset;
      let choice = data.directTier || data.funding || data.ownerCase || data.ownerPreview ||
        data.moonPreview || data.vipChannel || data.vipRef || data.invitation || data.packetPreview?.split(':festive-')[1];
      if (data.s === 'localsContent') choice = data.v;
      if (data.s === 'localsEmpty') choice = data.v === 'all' ? 'empty' : 'normal';
      if (!choice) return;
      const url = new URL(location.href);
      url.searchParams.set('scenario', choice);
      if (data.vipChannel) url.searchParams.set('notice', vipNoticeCase.value);
      else url.searchParams.delete('notice');
      if (data.funding) {
        url.searchParams.set('feature', 'wallet-top-up');
        focusLink.removeAttribute('aria-current');
        weeklyFeatures.querySelector('a[href$="feature=wallet-top-up"]').setAttribute('aria-current', 'page');
      }
      history.replaceState(null, '', url);
    });
  }

  function launchReleaseDemo(name) {
    const tapWallet = selector => F.w2.contentDocument.querySelector('#phone ' + selector)?.click();
    function receiveDemo() {
      closeP();
      document.getElementById('openReceive').click();
      document.querySelector('[data-receive="foreground"]').click();
    }
    const shared = {
      receive: receiveDemo,
      'red-packet': () => jump('apRecv:lucky'),
    };
    const demos = {
      '3.3.0': {
        discover: () => jump('discover'),
        'scan-pay': () => activeWallet('scan', () => {
          tapWallet('[data-s="scanSim"]');
          tapWallet('[data-act="scanAs"][data-k="duit"]');
        }),
        'my-qr': () => activeWallet('scan', () => tapWallet('[data-act="xsRecv"]')),
        'payment-pin': () => activeWallet('settings', () => win('w2').__open('pinOtp')),
        'vip-expired': () => activeWallet('home', () => {
          win('w2').__set('tier', 'free');
          win('w2').__set('vipEnd', 'expired');
        }),
        'group-chat': () => jump('products'),
        permissions: () => {
          jump('settings');
          tapWallet('[data-act="walletSettingInfo"][data-key="permissions"]');
        },
        rewards: () => activeWallet('home', () => win('w2').__open('rewards')),
        language: () => jump('slang'),
        'web3-send': () => activeWallet('scan', () => {
          tapWallet('[data-s="scanSim"]');
          tapWallet('[data-act="scanAs"][data-k="ya"]');
        }),
      },
      '3.4.0': {
        trips: () => jump('trips'),
        'moon-referral': () => {
          openMoonReferral.click();
          win('w2').__moonReferral.scenario(params.get('scenario') === 'packet' ? 'packet' : 'moon');
        },
        'referral-admin': () => {
          jump('discover');
          const admin = document.getElementById('merchantReferralAdmin');
          admin.open = true;
          panel.classList.add('open');
          scrim.classList.add('open');
          admin.querySelector('summary').focus();
          admin.scrollIntoView({ block: 'nearest' });
        },
        swap: () => activeWallet('home', () => {
          openSwap.click();
          win('w2').__swapPreview.select('ready');
        }),
        'fiat-wallet': () => activeWallet('fiatWallet', () => {
          win('w2').__set('ew', 'off');
          win('w2').__set('ewMyrtActivity', 'none');
          tapWallet('[data-act="ewGate"]');
        }),
      },
    };
    const demoVersion = releaseVersion === '3.4.0' && !featureTrip ? '3.3.0' : releaseVersion;
    if (!Object.hasOwn(demos, demoVersion)) return false;
    const actions = { ...shared, ...demos[demoVersion] };
    if (openMoonReferral) {
      actions['moon-referral'] = demos['3.4.0']['moon-referral'];
      actions['referral-admin'] = demos['3.4.0']['referral-admin'];
    }
    if (tripsTabEnabled) Object.assign(actions, demos['3.4.0']);
    if (openNotifications) actions.notifications = () => previewNotifications(params.get('notification'));
    if (releaseVersion === '3.4.0' && !featureTrip) {
      actions.paynow = () => activeWallet('scan', () => {
        tapWallet('[data-s="scanSim"]');
        tapWallet('[data-act="scanAs"][data-k="sgd"]');
      });
      actions.business = () => activeWallet('home', () => win('w2').__open('business'));
      if (openFeedSearch) actions.search = () => {
        openFeedSearch.click();
        if (!tripsTabEnabled) F.a30.contentDocument.querySelector('.service-feed-header-search')?.click();
      };
      if (openServiceFeed) actions['feed-post'] = () => {
        openServiceFeed.click();
        win('a30').__serviceFeedOpenPost('s-pb1');
      };
      actions.chat = () => jump('inbox');
      actions['vip-referral'] = () => jump('invite');
      actions.topup = () => jump('topup');
      actions.transactions = () => activeWallet('home', () => win('w2').__open('scanHistory'));
      actions.voice = () => jump('products');
      if (invitationPanel) actions['seamless-referral'] = () => document.getElementById('openSeamless').click();
      if (openAnimation) actions.animation = () => openAnimation.click();
      if (openServiceFeed) actions['discover-feed'] = () => openServiceFeed.click();
      if (openUpcomingBookings) actions.bookings = () => openUpcomingBookings.click();
      if (merchantListingCases) actions['merchant-owner'] = () => openListingSearch('claim');
      if (regularPacketCases) actions['festive-packet'] = () => jump('apRecv:festive-christmas');
      if (openNearbyOptions) {
        actions.nearby = () => openNearbyOptions.click();
        actions['create-service'] = () => jump('actNewSvc');
        actions['become-host'] = () => {
          win('a30').__set('host', 'no');
          jump('host');
        };
      }
      if (document.getElementById('openTripLocals')) {
        const locals = localsPlusScenario => window.__bridge('w2', 'tripLocals', {localsPlusScenario});
        actions['trip-locals'] = () => locals('first');
        actions['locals-picks'] = () => locals('picks');
        actions['locals-inbox'] = () => locals('inbox');
        actions['locals-plus'] = () => locals('limit');
      }
      if (!tripsTabEnabled && openSwap) actions.swap = demos['3.4.0'].swap;
      if (!tripsTabEnabled && openFiatWallet) actions['fiat-wallet'] = demos['3.4.0']['fiat-wallet'];
    }
    if (stablecoinCases) actions['stablecoin-topup'] = () => {
      document.getElementById('openStablecoin').click();
      if (params.get('balance') === 'single') win('w2').__stablecoinPreview.select('stable-single');
    };
    if (!Object.hasOwn(actions, name)) return false;
    actions[name]();
    status();
    return true;
  }
  document.getElementById('fab').addEventListener('click', () => { panel.classList.add('open'); scrim.classList.add('open'); });
  scrim.addEventListener('click', closeP);

  const demoInputs = document.getElementById('demoInputs');
  const demoText = demoInputs.querySelector('p');
  function updateDemoInputs() {
    const phone = F[active].contentDocument?.getElementById('phone');
    const overlay = Array.from(phone?.querySelectorAll(':scope > .sheet, :scope > [role="dialog"], [role="dialog"][aria-modal="true"]') ?? []).at(-1);
    const hints = document.getElementById('wvOv').classList.contains('on') ? []
      : (overlay || phone)?.querySelectorAll('template[data-demo-input]') ?? [];
    const next = Array.from(hints, hint => hint.content.textContent.trim()).join('\n');
    if (demoText.textContent !== next) demoText.textContent = next;
    demoInputs.hidden = !next;
  }

  let recovery;
  function status(){
    recovery?.update();
    if (invitationPanel) {
      const invites = win('w2').__invites;
      invitationPanel.hidden = !invites?.visible(active, ctxOf(active).screen);
      if (!invitationPanel.hidden) invitationPanel.querySelectorAll('#inviteOwners button').forEach(b =>
        b.setAttribute('aria-pressed', String(invites.owner() === b.dataset.invitation)));
    }
    checkReceive?.();
    updateDemoInputs();
    const st = ctxOf(active);
    if (packetAccessCases) {
      packetAccessCases.hidden = active !== 'a30' || st.screen !== 'aprecv' || Boolean(win('a30').__moonPacketContext?.());
    }
    if (campaignCases) {
      const campaign = win(active).__campaign;
      campaignCases.hidden = !campaign?.active() && !(campaign?.design()==='douglas' &&
        ['scan','confirm','pin','processing','done','scanReceipt','gate','kycPhotos','didit'].includes(ctxOf(active).screen));
      const design = campaign?.design();
      if (campaignCases.dataset.design !== (design || 'none')) {
        campaignCases.dataset.design = design || 'none';
        document.getElementById('douglasCases').hidden = design!=='douglas';
        document.getElementById('festivalTitle').textContent = design==='douglas' ? 'Campaign scenarios' : 'Jade Pass · Backup';
      }
    }
    if (ownershipCases) ownershipCases.hidden = active !== 'w2' || st.screen !== 'walletOwnership';
    if (fundingModes && win('w2').__fundingPreview) {
      fundingModes.hidden = active !== 'w2' || st.screen !== 'walletTopUp';
      const mode = win('w2').__fundingPreview?.mode();
      fundingModes.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(mode === b.dataset.funding)));
      directRates.hidden = active !== 'w2' || !['invite','rewards','tiers'].includes(st.screen);
      directRates.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(st.tier === b.dataset.directTier)));
      regularPacketCases.hidden = active !== 'a30' || !['aprecv','apform','apdet','aplist'].includes(st.screen) || Boolean(win('a30').__moonPacketContext?.());
      if (customPacketCases) {
        const selected = active === 'a30' && win('a30').__customPacketScenario?.();
        customPacketCases.hidden = !selected;
        openCustomPacket.setAttribute('aria-expanded', String(Boolean(selected)));
        if (selected) {
          const latest = customPacketCases.querySelector('[data-custom-packet="latest"]');
          latest.disabled = !win('a30').__hasSentCustomPacket();
          latest.querySelector('small').hidden = !latest.disabled;
        }
        customPacketCases.querySelectorAll('[data-custom-packet]').forEach(button =>
          button.setAttribute('aria-pressed', String(button.dataset.customPacket === selected)));
      }
      const listings = win(active).YouAppListings;
      const visible = listings && (['feedSearch','mer','listingClaim'].includes(st.screen) || (st.screen==='business' && win('w2').__merchantTabActive()));
      merchantListingCases.hidden = !visible;
      if (visible) {
        const request = listings.current();
        const states = {approved:['pending','waiting'], changes:['pending'], declined:['pending','waiting'],
          revoked:['approved']};
        for (const el of merchantListingCases.querySelectorAll('[data-owner-case]')) {
          if (el.dataset.ownerCase==='expired') { el.hidden=listings.step()!=='code'; continue; }
          if (el.dataset.ownerCase==='notice') {el.hidden=!request;continue}
          const allowed=states[el.dataset.ownerCase];
          el.hidden = !!allowed && !allowed.includes(request?.status);
        }
      }
    }
    if (expiredVipScenarios) {
      const expired = st.tier === 'free' && st.vipEnd === 'expired';
      const visible = active === 'w2' && st.screen === 'settings' && (membershipPreviewOpen || expired);
      if (!visible && expiredVipScenarios.contains(document.activeElement)) openExpiredVip.focus();
      expiredVipScenarios.hidden = !visible;
      const selected = expired ? 'expired' : st.tier;
      membershipButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.membershipPreview === selected)));
    }
    if (serviceFeedScenarios) {
      document.getElementById('fab').hidden = active === 'a30' && Boolean(st.feedShareOpen);
      const visible = active === 'a30' && st.serviceFeedContext;
      if (!visible && serviceFeedScenarios.contains(document.activeElement)) openServiceFeed.focus();
      serviceFeedScenarios.hidden = !visible;
    }
    if (feedSearchScenarios) {
      const visible = active === 'a30' && st.screen === 'feedSearch';
      if (!visible && feedSearchScenarios.contains(document.activeElement)) openFeedSearch.focus();
      feedSearchScenarios.hidden = !visible;
    }
    if (nearbyOptions) {
      const nearby = active === 'a30' ? win('a30').YouAppNearby : null;
      const visible = Boolean(nearby?.active());
      nearbyOptions.hidden = !visible;
      nearbyOptions.querySelectorAll('[data-nearby-option]').forEach(button => {
        button.setAttribute('aria-pressed', String(visible && button.dataset.nearbyOption === nearby.selected()));
      });
    }
    if (notificationScenarios) {
      const notifications = win('a30').YouAppNotifications;
      const visible = active === 'a30' && Boolean(notifications?.active());
      if (!visible && notificationScenarios.contains(document.activeElement)) openNotifications.focus();
      notificationScenarios.hidden = !visible;
      if (visible) {
        const {families, statuses} = notifications.filters();
        if (notificationFeature.options.length === 1) {
          families.forEach(([key, label]) => notificationFeature.add(new Option(label, key)));
          statuses.forEach(([key, label]) => notificationOutcome.add(new Option(label, key)));
        }
        const {mode, family, outcome} = notifications.scenario();
        notificationFeature.value = family;
        notificationOutcome.value = outcome;
        notificationButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.notificationsPreview === mode)));
      }
    }
    if (localsChatScenarios) {
      const visible = active === 'a30' && ['chats','chat','bchat','gpick','gform','ginfo','people','peopleScanned','peopleFollowList'].includes(st.screen);
      if (!visible && localsChatScenarios.contains(document.activeElement)) document.getElementById('openLocalsChat')?.focus();
      localsChatScenarios.hidden = !visible;
      const listScenarios = document.getElementById('localsContentScenarios');
      if (listScenarios) listScenarios.hidden = !visible || st.screen !== 'chats';
    }
    if (chatConnectionScenarios) chatConnectionScenarios.hidden = active !== 'a30' || !['chat','bchat'].includes(st.screen);
    if (upcomingBookingScenarios) {
      const visible = active === 'w2' && st.screen === 'home';
      if (!visible && upcomingBookingScenarios.contains(document.activeElement)) openUpcomingBookings.focus();
      upcomingBookingScenarios.hidden = !visible;
    }
    if (myMoneyScenarios) {
      const visible = active === 'w2' && st.screen === 'wallets';
      if (!visible && myMoneyScenarios.contains(document.activeElement)) openMyMoney.focus();
      myMoneyScenarios.hidden = !visible;
      const preview = visible && (win('w2').__myMoneyPreview.selected() || 'default');
      moneyButtons.forEach(button => button.setAttribute('aria-pressed', String(preview === button.dataset.moneyPreview)));
    }
    if (fiatWalletScenarios) {
      const visible = active === 'w2' && st.fiatWalletContext;
      if (!visible && fiatWalletScenarios.contains(document.activeElement)) openFiatWallet.focus();
      fiatWalletScenarios.hidden = !visible;
    }
    const stableStage = active === 'w2' && win('w2').__stablecoinPreview?.screen();
    if (stablecoinCases) {
      stablecoinCases.hidden = !stableStage;
      for (const group of stablecoinCases.querySelectorAll('[data-stable-stage]')) {
        group.hidden = group.dataset.stableStage !== stableStage;
      }
      const selected = stableStage && win('w2').__stablecoinPreview.selected();
      stablecoinCases.querySelectorAll('[data-stable-stage="balances"] button').forEach(b =>
        b.setAttribute('aria-pressed', String(b.dataset.stableCase === selected)));
    }
    if (swapScenarios) {
      const visible = active === 'w2' && st.screen === 'walletConvert' && !stableStage;
      if (!visible && !swapScenarios.hidden && swapScenarios.contains(document.activeElement)) openSwap.focus();
      swapScenarios.hidden = !visible;
      const preview = visible && win('w2').__swapPreview?.selected();
      swapButtons.forEach(button => button.setAttribute('aria-pressed', String(preview === button.dataset.swapPreview)));
    }
    if (vipScenarios) {
      const vip = win('w2').__vipReferral;
      const reviewing = active === 'a30' && vip?.isPreview() && ['notifications','notificationSettings','gate'].includes(st.screen);
      vipScenarios.hidden = !reviewing && (active !== 'w2' || !['obRef','invite','refCode','settings','home','rewards'].includes(st.screen));
      for (const action of ['approve','retry']) {
        vipScenarios.querySelector('[data-vip-ref=' + action + ']').hidden = vip?.reviewAction() !== action;
      }
      vipScenarios.querySelector('[data-vip-ref=inbox]').hidden = !vip?.notices().length;
    }
    if (moonReferralScenarios) {
      const visible = active === 'w2' ? !!win('w2').__moonReferral?.featuresActive()
        : !!win('a30').__moonPacketContext?.();
      if (!visible && moonReferralScenarios.contains(document.activeElement)) openMoonReferral.focus();
      moonReferralScenarios.hidden = !visible;
    }
    document.querySelector('.stage').classList.toggle('has-preview-dock', active==='w2' || st.screen==='apform' || st.screen==='activate' || Boolean(invitationPanel && !invitationPanel.hidden));
    document.getElementById('nowTag').textContent = active==='a30' ? '3.0' : 'Wallet 2.0';
    document.getElementById('nowTag').classList.toggle('w2', active==='w2');
    const businessTab = st.screen === 'business' && F.w2.contentDocument.querySelector('#phone [data-act="bizRole"][aria-selected="true"]');
    document.getElementById('nowName').textContent = businessTab ? `YouPage · ${businessTab.textContent}` : st.screen==='activate' && st.wallet==='reconnect' ? 'Reconnect Wallet' : st.screen === 'chats' && tripsTabEnabled ? 'Chat' : YouAppPrototypeRoutes.label(st.screen, st.tripsEnabled);
    const a = ctxOf('a30'), w = ctxOf('w2');
    const cur = {transactionHistory:w.transactionHistory||'populated', txb:w.txb||'none', ew:w.ew||'off', ewMarket:w.ewMarket||'eligible', ewBalance:w.ewBalance, ewMyrtActivity:w.ewMyrtActivity||'none', bal:w.bal||'enough', actMine:a.actMine||'has', tpList:a.tpList||'has', tpLb:a.tpLb||'friends', mxLb:a.mxLb||'has', gList:a.gList||'empty', mreq:w.mreq||'none', fph:w.fph||'1', lvl:w.lvl||'0', elChk:w.elChk||'first90', kyc:a.kyc, wallet:a.wallet, host:a.hostSt, tier:w.tier, vipEnd:w.vipEnd, sh:w.sh, ref:w.ref==='none'?'none':'scarlette', paid:w.paid||'no', criteria:w.criteria, biz:w.biz, merch:w.merch||'has', pz:w.pz||'won'};
    cur.pplLiked = a.pplLiked || 'live';
    cur.pplScanLayout = a.pplScanLayout || 'b';
    cur.pplFollowed = a.pplFollowed || 'has';
    cur.upcomingBookings = a.upcomingBookings || 'empty';
    cur.localsEmpty = a.localsEmpty || 'normal';
    cur.localsContent = a.localsContent || 'normal';
    cur.chatConnection = a.chatConnection || 'online';
    cur.merchantCount=String(win('w2').YouAppListings?.count() || 0);
    cur.merchantMix=win('w2').YouAppListings?.mix();
    for (const key of ['pplMine', 'pplScannedMe']) cur[key] = a[key] || 'has';
    document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', String(cur[b.dataset.s]===b.dataset.v)));
  }
  document.getElementById('resetAll')?.addEventListener('click', () => { delete window.__merchantSession; });
  const {hookFrame, previewError, showError} = installPrototypeForms({win, activeRenderer: () => active, status, discover: () => jump('discover')});
  if (document.getElementById('openErrorStates')) {
    recovery = installErrorStates({wallet: () => win('w2'), activeWallet, previewError, showError, closeP});
  }
  function frameLoaded(key) {
    if (!ready(key)) return;
    hookFrame(key);
    const phone = win(key).document.getElementById('phone');
    if (phone) new MutationObserver(() => {
      if (active !== key) return;
      if (key === 'a30') win(key).YouAppLinks?.returned();
      if (swapScenarios || myMoneyScenarios || moonReferralScenarios || serviceFeedScenarios || upcomingBookingScenarios || notificationScenarios) status();
      else updateDemoInputs();
    }).observe(phone, {childList:true});
    loaded.add(key);
    if (started || loaded.size !== Object.keys(F).length) return;
    started = true;
    initInvitations();
    if (win('a30').YouAppLinks) {
      win('a30').YouAppLinks.invite = (code, to, variant) => {
        show('w2');
        win('w2').__invites.previewLink(code, to, variant);
      };
    }
    document.getElementById('loading').remove();
    syncMerchantLoad();
    status();
    if (campaignCases && (jadeBackup || ['campaign','campaign-douglas-ori'].includes(params.get('scenario')))) {
      document.title = jadeBackup ? '3.5.0 (Jade Pass backup) · YouApp' : '3.5.0 (Campaign) · YouApp';
      document.getElementById('openCampaign').click();
    } else if (openMoonReferral && params.has('ref')) {
      jump('signup');
      if (invitationPanel) win('w2').__invites.receive(params.get('ref'), params.get('to'));
      else win('w2').__moonReferral?.captureInvite(params.get('ref'));
      status();
    } else if (recovery && (requestedFeature === 'error-states' || launchJump === 'webAppError')) {
      recovery.open(params.get('scenario') || 'server');
    } else if (requestedFeature === 'custom-red-packet' && launchCustomPacket(params.get('scenario'))) {
      document.title = 'Custom Red Packet · 3.5.0';
    } else if (focusLink) {
      launchWeeklyFeature(requestedFeature, params.get('scenario'));
    } else if (invitationPanel && launchJump === 'seamless-referral') {
      document.getElementById('openSeamless').click();
    } else if (document.getElementById('openTripLocals') && params.get('feature') === 'trip-locals') {
      launchReleaseDemo('trip-locals');
    } else if (!(params.has('demo') && launchReleaseDemo(params.get('demo'))) && launchJump) {
      jump(launchJump);
      if (launchJump === 'discover' && serviceFeedScenarios && params.has('post')) {
        win('a30').__serviceFeedOpenPost?.(params.get('post'));
      }
    }
  }
  Object.keys(F).forEach(key => {
    F[key].addEventListener('load', () => frameLoaded(key));
    // Both renderers look up the parent bridge when they initialize.
    F[key].src = F[key].dataset.src;
  });
  setInterval(() => { hookFrame('a30'); hookFrame('w2'); }, 800);
  setInterval(status, 600);
})();
