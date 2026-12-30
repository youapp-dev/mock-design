(() => {
  if (!parent.YouAppDeeplinks) return;

  window.YouAppDeeplinkSharePath = kind => {
    if (kind === 'personal-post') return `post/${S.menuPost}`;
    if (S.screen === 'profile' && (!kind || kind === 'profile') && Object.hasOwn(HOSTS, S.prof)) {
      return `${HOSTS[S.prof].host ? 'host' : 'user'}/${S.prof}`;
    }
    if (S.screen === 'svc' && (!kind || kind === 'service') && svcById(S.svc)) return `service/${S.svc}`;
    if (S.screen === 'exp' && (!kind || kind === 'activity' || kind === 'experience') && expById(S.exp)) return `activity/${S.exp}`;
    return null;
  };

  function profile(id, host) {
    if (id === 'juan' && !host) {
      window.__inviteDestination.registerProfile({id, name:'Juan', photo:IMG.act5});
      HOSTS.juan.age ??= 'Not shared';
    }
    if (!Object.hasOwn(HOSTS, id) || !!HOSTS[id].host !== host || D.blocked[id]) return false;
    const person = HOSTS[id];
    if (C6().blocked.some(p => p.name === person.name || p.handle === person.handle)) return false;
    A.openProfile({dataset:{h:id}});
    return true;
  }

  const listings = {
    service: [svcById, A.openSvc],
    activity: [expById, A.openExp],
    merchant: [window.YouAppMerchantShare.place, A.mxOpen],
  };
  function listing(kind, id, post) {
    const [find, open] = listings[kind];
    if (!find(id)) return false;
    if (!post) {
      open({dataset:{id}});
      return true;
    }
    // The Feed owns the set of published posts, which is smaller than the listing catalog.
    A.serviceFeedOpenSharedPost({dataset:{k:id}});
    return S.screen === 'serviceFeedDetail' && S.feedDetailId === id;
  }

  // Use the participant room, not the separate activity owner's conversation.
  const activityRoom = 'g-exp-e-art';
  function enterActivityRoom() {
    A.actOpenExpGroup({dataset:{id:'e-art'}});
    conv().myRole = 'member';
  }
  const join = A.gJoin;
  A.gJoin = () => {
    if (S.ginv !== activityRoom) return join();
    if (!gNeedKyc()) enterActivityRoom();
  };

  // Render the unverified scenario without saving a different identity or wallet state.
  const gate = V.gate;
  V.gate = () => {
    if (S.gateFrom !== 'deeplinkGroup') return gate();
    const saved = scen.kyc;
    scen.kyc = 'none';
    try { return gate(); } finally { scen.kyc = saved; }
  };

  function memberRoom(id) {
    const {name, bio, mem} = GINV[id];
    gStore().convs.unshift({id, name, bio, group:true, myRole:'member', perm:GPERM0(), unread:0, at:'Today',
      mem:[{k:'me', role:'member'}, ...mem.map((k, i) => ({k, role:i ? 'member' : 'owner'}))],
      msgs:[{id:nid(), t:'text', who:mem[0], at:'09:00', text:'Who’s joining the coffee walk this weekend?'}]});
    A.openConv({dataset:{id}});
  }

  // Keep the member scenario from permanently joining the group being reviewed.
  let sampleRoom;
  window.leaveDeeplinkRoom = () => {
    if (!sampleRoom) return;
    const conversations = gStore().convs;
    const index = conversations.indexOf(sampleRoom);
    if (index >= 0) conversations.splice(index, 1);
    sampleRoom = null;
  };

  function invitation(activity, target, variant) {
    const id = activity ? activityRoom : 'g-kopi';
    const room = groups().find(g => target === undefined ? g.id === id : window.matchesGroupInvite(g, target));
    // Copied links point to a live group. Never substitute the example for an old or reset token.
    if (room?.gone || (target !== undefined && (!room || (activity && !window.__actLinkOf(room))))) return false;
    if (variant === 'kyc') {
      A.kycGate({dataset:{from:'deeplinkGroup'}});
    } else if (room) {
      A.openConv({dataset:{id:room.id}});
    } else if (variant === 'member') {
      if (activity) enterActivityRoom();
      else memberRoom(id);
      sampleRoom = conv();
    } else {
      if (activity) {
        const walk = expById('e-art');
        GINV[id] = {name:`Activity: ${walk.title}`, mem:['maulguy','maulaura','maulana'],
          bio:'Meet the group and plan your photo walk. Joining this chat does not reserve a place on the walk.'};
      }
      S.gJoinMore = false;
      A.gInvView({dataset:{g:id}});
    }
    return true;
  }

  // Feature Trip is separate in 3.4.0. Display its shared totals and artwork, not the sender's itinerary.
  V.deeplinkTravel = () => `<div class="screen tp-screen">${statusBar()}${topBar('Travel Card')}
    <div class="scroll pad16">
      <div class="tp-scard sm">
        <div class="tp-sch">${img('avatar', '', 'tp-av xs tp-me')}<b>${esc(HOSTS.elsa.name)} has been to</b></div>
        <div class="tp-scn"><span><b>11</b><small>cities</small></span><span><b>10</b><small>countries</small></span></div>
        <p>47,005 miles travelled</p><em>Can you beat that?</em>
        <span class="tp-scglobe" aria-hidden="true">${TRIP_ART.globe}</span><span class="tp-scbrand">YouApp</span>
      </div>
      <button class="srow" style="margin-top:16px" data-act="openProfile" data-h="elsa">${img('avatar')}
        <span><b>${esc(HOSTS.elsa.name)}</b><span class="subtle">View Profile</span></span>${ic('chev')}</button>
    </div></div>`;

  function preview(title, art, name, details, note) {
    return `<div class="screen">${statusBar()}${topBar(title)}
      <div class="scroll pad16" style="padding-block:12px 24px">
        ${art}
        <h1 class="t-title" style="margin:16px 0">${esc(name)}</h1>
        <div class="boxcard" style="padding-block:4px">${details.map(([label, value]) =>
          `<div class="kvrow"><span>${label}</span><b style="text-align:right">${esc(value)}</b></div>`).join('')}</div>
        <div class="notice" style="margin-top:16px">${ic('info')}<span>${note}</span></div>
      </div></div>`;
  }
  V.deeplinkBooking = () => {
    const booking = bkById('b-seed');
    const service = svcById('s-photo');
    return preview('Booking Invitation', img(booking?.img || 'svct1', '', '', 'width:100%;height:168px;object-fit:cover;border-radius:16px'),
      booking?.title || service.short, [['Host', HOSTS[service.host].name], ['Date', booking?.when || fmtLong(addDays(2))],
        ['Time', booking?.time || '2 hours · 11:00 AM - 01:00 PM'], ['Location', booking?.place || 'Barka Studio']],
      'Preview only. Viewing this invitation doesn’t confirm a booking or take a payment.');
  };
  V.deeplinkTrip = () => preview('Trip Invitation', `<div class="tp-art" style="height:160px" aria-hidden="true">${TRIP_ART.suitcase}</div>`,
    'Penang weekend', [['Invited by', 'Hafiz'], ['From', 'Kuala Lumpur'], ['To', 'Penang'], ['Dates', '6–8 February 2027'],
      ['Going', 'Hafiz and Mei Ling']], 'Preview only. You haven’t joined this trip.');

  window.YouAppDeeplinkSocial = (item, variant) => {
    const kind = item.id;
    const id = item.target ?? item.path.split('/')[1];
    switch (kind) {
      case 'user': case 'host': return profile(id, kind === 'host');
      case 'merchant': case 'service': case 'activity': return listing(kind, id, false);
      case 'post-merchant': case 'post-service': case 'post-activity': return listing(kind.slice(5), id, true);
      case 'post-personal': {
        const post = D.myPosts.find(p => p.id === id) || D.posts.find(p => p.id === id);
        if (!post || D.blocked[post.by]) return false;
        A.openPost({tagName:'BUTTON', dataset:{id}});
        return true;
      }
      case 'group': case 'activity-group': return invitation(kind === 'activity-group', item.target, variant);
      case 'travel': if (id !== 'elsajap') return false; go('deeplinkTravel'); return true;
      case 'booking': if (id !== 'b-seed') return false; go('deeplinkBooking'); return true;
      case 'trip': if (id !== 't-penang') return false; go('deeplinkTrip'); return true;
      default: return false;
    }
  };
})();
