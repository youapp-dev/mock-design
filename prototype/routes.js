/* Public entry points from the scenario panel and ?jump=. */
const YouAppPrototypeRoutes = (() => {
  const walletEntries = new Map([
    ['signup', {screen:'signup', backTo:'welcome'}],
    ['home', {screen:'home', backTo:'discover'}],
    ['scan', {screen:'scan', backTo:'discover'}],
    ['subscribe', {screen:'subscribe', backTo:'discover'}],
    ['bills', {screen:'bills', backTo:'discover'}],
    ['mreload', {screen:'mreload', backTo:'home'}],
    ['ewallet', {screen:'ewConfirm', backTo:'wallets'}],
    ['fiatWallet', {screen:'ewEntry', backTo:'discover'}],
    ['invite', {screen:'invite', backTo:'discover'}],
    ['settings', {screen:'settings', backTo:'discover'}],
    ['topup', {screen:'walletTopUp', backTo:'discover'}],
    ['sendEmpty', {screen:'sendEmpty', backTo:'home'}],
  ]);
  const appAliases = new Map([['start', 'restart'], ['host', 'hosttab']]);

  const screenNames = {splash:'Splash', welcome:'Welcome', discover:'Discover', guestlock:'Guest page', gate:'Badge Verification', activate:'Activate wallet', walletActive:'Wallet active',
    home:'YouPage · You', business:'YouPage · Host', scan:'Scan to Pay', confirm:'Confirm payment', done:'Payment done', scanReceipt:'Scan Payment Receipt', scanArchiveReceipt:'Receipt', scanHistory:'Wallet Transactions', walletBooking:'Booking Balance', subscribe:'Choose your plan', checkout:'Checkout', ckResult:'Upgrade result',
    wallets:'My money', walletReceiveDetail:'Transaction Details', walletReceiveList:'Received Transfers', walletCurrency:'Currency details', mwTok:'Choose a token', walletOwnership:'External wallet ownership', walletConnect:'Connect a wallet', walletPaymentSource:'Pay with', walletApprove:'Approve in your wallet', walletTopUp:'Top up', walletTopUpAmount:'Top up amount', walletTopUpStable:'Stablecoin top up', walletTopUpDone:'Top up complete', walletTopUpReceipt:'Top up receipt',
    bills:'Pay Bill', mreload:'Mobile Reload', ewOpening:'Opening Fiat Wallet', ewAutoFail:'Fiat Wallet opening failed', ewConfirm:'Activate Fiat Wallet', ewDone:'Fiat Wallet activated', ewFail:'Fiat Wallet opening failed', ewDetail:'Fiat Wallet', ewRecv:'Receive to Fiat Wallet', billReceipt:'Bill receipt', billInput:'Bill number', billConfirm:'Bill payment', billDone:'Bill paid', invite:'Refer a Friend', rewards:'Rewards', signup:'Get Started', otp:'OTP', obName:'Onboarding · Name', obDob:'Onboarding · Birthday', obGender:'Onboarding · Gender', obRef:'Onboarding · Referral',
    hosttab:'Host tab (become a host)', settings:'Settings', topup:'Top Up', whist:'Transactions', chats:'Inbox', people:'People', peopleScanned:'Scanned', peopleFollowList:'Follow list', trips:'Trips', tripAdd:'Add a trip', trip:'Trip page', tpStop:'Add a stop', tpStay:'Add a stay', tpPlace:'Add a place', tpPeople:'Add people to trip', tpJoin:'Friend adds you to a trip', tpEdit:'Edit trip', tpPlan:'A plan', tpPlanChat:'Plan chat', tpPlanNew:'Start a plan', tpFriend:'What friends see', chat:'Chatroom', limits:'Limits', profedit:'Edit profile', cexp:'Create experience',
    apform:'Red Packet · Create', apconf:'Red Packet · Confirm', apdone:'Red Packet · Share', aprecv:'Red Packet · Receive', apdet:'Red Packet · Details', aplist:'My Red Packet', actmine:'My Activities', actd:'My activity', actedit:'Edit activity', actappl:'Activity applicants', products:'YouApp Products', ginvite:'Group · Invite link', gpick:'Create group · Members', gform:'Create group · Details'};
  Object.assign(screenNames, {
    deeplinkSource:'Deeplink · Shared link', deeplinkGate:'Deeplink · Continue', deeplinkWallet:'Deeplink · Shared preview',
    deeplinkTravel:'Travel Card', deeplinkBooking:'Booking Invitation', deeplinkTrip:'Trip Invitation',
    profile:'Profile', svc:'Service Detail', exp:'Activity Detail', mer:'Merchant Detail', serviceFeedDetail:'Post Detail', post:'Post Detail',
  });
  Object.assign(screenNames, {refCode:'Referral code', notifications:'Notifications', notificationUnavailable:'Notification unavailable',
    notificationSettings:'Notification Settings', notificationRecord:'Notification details', notificationReceipt:'Receipt'});

  return {
    resolve(name) {
      const wallet = walletEntries.get(name);
      if (wallet) return {renderer:'w2', ...wallet};
      return {renderer:'a30', screen:appAliases.get(name) ?? name};
    },
    label(screen, tripsEnabled) {
      if (screen === 'nearbyPeople') return 'Search · Nearby';
      if (screen === 'nearbyComposer') return 'Nearby · Introduction';
      if (screen === 'chats' && tripsEnabled === false) return 'Locals';
      if (screen === 'walletConvert') return 'Swap';
      if (screen === 'walletConvertReceipt') return 'Swap receipt';
      return Object.hasOwn(screenNames, screen) ? screenNames[screen] : screen || '…';
    },
  };
})();
