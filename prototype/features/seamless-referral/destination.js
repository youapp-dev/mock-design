(() => {
  if (new URLSearchParams(location.search).get('version') !== '3.4.0' || !parent.document.getElementById('openSeamless')) return;
  const logout = A.logoutOk;
  A.logoutOk = el => {
    wallet2Frame()?.__invites?.reset();
    logout(el);
  };

  // Only the destination opens here. The wallet owns signup and the referral record.
  const photos = key => '../features/feed/photos/' + key + '.webp';
  const places = {
    'px-kopi': {title:'Kedai Kopi Lima', photo:photos('mx_cafe')},
    'px-dimsum': {title:'Dim Sum Garden', photo:IMG.mx_dimsum},
  };
  const gift = '../../assets/referral-onboarding-gift.webp';
  function describe(id) {
    if (places[id]) return {...places[id], id, kind:'merchant'};
    const item = [...SERVICES, ...EXPERIENCES].find(x => x.id === id);
    if (item) return {id, kind:id.startsWith('s-') ? 'service' : 'activity',
      title:item.title, photo:photos(item.img), host:item.host};
    if (Object.hasOwn(HOSTS, id)) {
      const photo = photos(({lucas:'pb1', ismaul:'act3', juan:'act5'})[id] || 'act6');
      return {id, kind:'profile', title:HOSTS[id].name, photo};
    }
    if (id === 'moonexe') return {id, kind:'campaign', title:'MoonExe', photo:'../features/moon-referral/moonexe-malaysia.webp'};
    return {id:'home', kind:'home', title:'YouApp', photo:gift};
  }
  function welcome(owner, place, showVip) {
    const first = owner.name.split(' ')[0];
    const direct = owner.name === place.title;
    const [title, copy, action] = {
      merchant: direct
        ? ['Welcome to ' + place.title + '!', 'You’re in! Explore the café, check today’s hours and see how much cashback you can earn.', 'Explore merchant']
        : ['Discover ' + place.title, 'Welcome to YouApp! Start with a local favourite ' + first + ' picked for you.', 'Explore merchant'],
      service:['Ready to play?', 'You’re in! Explore ' + place.title + ' with ' + first + ' and find a time that works for you.', 'Explore service'],
      activity:['Let’s explore together!', 'Welcome to YouApp! Get to know Kuala Lumpur on a walk with ' + first + '.', 'Explore activity'],
      profile:['Meet ' + first, 'You joined YouApp through ' + owner.name + '. Explore their profile to get started.', 'View profile'],
      home:['Welcome to YouApp!', 'You’re part of the community. Meet local hosts, discover new places and plan your first outing.', 'Start exploring'],
    }[place.kind];
    const dialog = document.createElement('dialog');
    dialog.className = 'sr-welcome';
    dialog.setAttribute('aria-labelledby', 'sr-title');
    dialog.setAttribute('aria-describedby', 'sr-copy');
    dialog.innerHTML = `<form method="dialog">
      <div class="sr-picture ${place.kind}">
        <img src="${place.photo}" alt="">
        <img class="sr-logo" src="../../design-system/assets/Logos/youapp-horizontal-white.svg" alt="YouApp">
        <button class="sr-close" aria-label="Close welcome"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <div class="sr-body">
        <div class="sr-inviter"><img src="${owner.photo}" alt="">Invited by ${esc(owner.name)}</div>
        <h1 id="sr-title">${esc(title)}</h1><p id="sr-copy">${esc(copy)}</p>
        ${showVip ? `<div class="sr-benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m2 6 5.5 4.5L12 4l4.5 6.5L22 6l-2 11H4zM5 20h14"/></svg><span>Verify your identity to get <b>1 free month of VIP.</b></span></div>` : ''}
        <button class="sr-primary" autofocus>${action}</button>
      </div></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    dialog.showModal();
    dialog.focus({preventScroll:true});
  }
  function referralNotice(notice, place) {
    const dialog = document.createElement('dialog');
    dialog.className = 'sr-welcome sr-notice';
    dialog.setAttribute('aria-labelledby','sr-title');
    dialog.setAttribute('aria-describedby','sr-copy');
    const action = {merchant:'Explore merchant',service:'Explore service',activity:'Explore activity',profile:'View profile'}[place.kind] || 'Got it';
    dialog.innerHTML = `<form method="dialog" class="sr-body">
      <div class="sr-link-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"><path d="m9 15 6-6M7 12l-2 2a4 4 0 0 0 5.7 5.7l2.3-2.3M17 12l2-2a4 4 0 0 0-5.7-5.7L11 6.6"/></svg></div>
      <h1 id="sr-title">${notice.referrer ? esc(notice.referrer) + ' is already your referrer' : 'Referral codes are closed'}</h1>
      <p id="sr-copy">${notice.referrer ? 'Scanning another QR code won’t change your referrer.' : 'You can only add a referral code before your first payment.'} You can still explore ${esc(place.title)}.</p>
      <button class="sr-primary">${action}</button></form>`;
    document.body.append(dialog);
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    dialog.showModal();
    dialog.focus({preventScroll:true});
  }
  window.__inviteDestination = {
    describe,
    avatar: key => IMG[key],
    registerProfile(owner) {
      if (Object.hasOwn(HOSTS, owner.id)) return;
      IMG['inviter-' + owner.id] = owner.photo;
      HOSTS[owner.id] = {name:owner.name,handle:'@'+owner.id,country:'MY',title:'YouApp member',av:'inviter-'+owner.id,host:false};
    },
    close() { document.querySelector('.sr-welcome')?.close(); },
    open({owner, place, joined, preview, name, notice, confirmed, showVip = true}) {
      this.close();
      window.__open('discover', {name, kyc:joined && !preview ? 'none' : undefined});
      if (joined && !preview) {
        scen.kyc = 'none';
        scen.wallet = 'off';
        saveScen();
      }
      const action = {merchant:'mxOpen', service:'openSvc', activity:'openExp', profile:'openProfile'}[place.kind];
      if (action) A[action]({dataset:{id:place.id, h:place.id}});
      if (place.kind === 'profile') {
        const header = document.querySelector('#phone .phero img');
        if (header) header.src = place.photo;
      }
      if (notice) referralNotice(notice, place);
      else if (joined) welcome(owner, place, showVip);
      else if (confirmed) toast('You’re now linked to ' + owner.name + '.');
    },
  };
})();
