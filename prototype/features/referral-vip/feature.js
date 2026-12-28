(() => {
  if (prototypeVersion !== '3.4.0') return;
  const params = new URLSearchParams(location.search);
  const compactCode = (params.get('release') || prototypeVersion) === '3.4.0' && params.get('scenario') !== 'feature-trip';
  const rules = window.ReferralVipRules;
  const key = 'youapp-referral-vip-340';
  const app = () => window.parent.document.getElementById('a30')?.contentWindow;
  const date = at => new Date(at).toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
  let demo;
  let saved;
  const moon = () => window.__moonReferral?.vipContext();
  const fixture = () => demo || moon()?.preview;
  const actor = () => demo?.actor || moon()?.id || 'demo-settings';
  const read = () => JSON.parse(localStorage.getItem(key) || 'null') || rules.empty();
  let live = read();
  const book = () => {
    const preview = fixture();
    return preview ? (preview.vipBook ??= rules.empty()) : live;
  };
  const member = () => book().members[actor()];
  const relation = () => book().links[actor()];
  const until = () => member()?.until || 0;
  // A fresh Moon preview is a different account from the shell's saved persona.
  const baseTier = () => !S.vipTierPreview && !demo && moon()?.preview ? 'free' : shActive() ? 'svip' : scen.tier;
  const isSvip = () => baseTier() === 'svip';
  function notices() {
    return rules.notices(book(), actor()).filter(event => event.kind !== 'pending' || !isSvip());
  }
  function notifyLatest() {
    const event = notices()[0];
    if (event) window.parent.__vipPush?.(event.id);
  }
  function verified() {
    if (demo) return demo.verified;
    const preview = moon()?.preview;
    if (preview) return preview.verified ?? (preview.wallet !== 'off');
    const identity = app()?.__state?.().kyc;
    return identity ? identity === 'approved' : kycOk();
  }

  function identityChanged(approved) {
    const preview = fixture();
    if (preview) preview.verified = approved;
    if (approved) identityApproved();
  }

  function change(operation) {
    if (!fixture()) live = read();
    const changed = operation(book(), actor());
    if (changed && !fixture()) localStorage.setItem(key, JSON.stringify(live));
    return changed;
  }
  function approve(book, id) {
    if (!book.links[id] || book.links[id].grants) return false;
    const user = book.members[id] ??= {};
    user.svip = isSvip();
    if (baseTier() === 'vip' && !user.until) {
      user.until = Date.now() + (scen.vipEnd === 'soon' ? 3 : 30) * 86400000;
    }
    return rules.approve(book, id);
  }
  function linked(owner, code, approved = verified(), {silent = false} = {}) {
    if (!owner) return false;
    const added = change((data, id) => {
      if (!rules.link(data, id, owner.id, owner.name, code)) return false;
      if (approved) approve(data, id);
      return true;
    });
    if (added && approved) S.vipTierPreview = false;
    if (added && !silent && !isSvip()) notifyLatest();
    return added;
  }
  function identityApproved() {
    if (!relation()) return false;
    const preview = fixture();
    if (preview) preview.verified = true;
    const changed = change(approve);
    if (changed) {
      S.vipTierPreview = false;
      S.dismissedVipReminder = null;
      if (!isSvip()) notifyLatest();
      if (window.frameElement?.classList.contains('on')) render();
    }
    return changed;
  }
  function statusCard(title, text, granted = false, {icon='crown', expiry=''} = {}) {
    return `<section class="ref-vip${granted ? ' granted' : ''}">
      <div class="ref-vip-icon" aria-hidden="true">${ic(icon)}</div>
      <div><strong>${title}</strong><p>${text}</p>${expiry?`<b class="rc-expiry">${expiry}</b>`:''}</div></section>`;
  }
  function offer() {
    if (demo?.noPromo) return '';
    return statusCard('1 free month of VIP each', 'You and your referrer get VIP automatically when you verify your identity.');
  }
  function codeEntry(value, moonOnly) {
    const code = value.trim().toUpperCase();
    const scanned = window.__invites?.settingsOwner(code);
    const owner = scanned || window.__moonReferral?.match(code) ||
      (!moonOnly && Object.hasOwn(RF_CODES, code) && referrerByCode(code));
    const name = owner ? esc(owner.name) : 'your friend';
    const decoration = compactCode ? {icon:'gift'} : {};
    const benefit = isSvip()
      ? statusCard('Give 1 free month of VIP', verified()
        ? `Your permanent SVIP stays the same. When you confirm, ${name} gets a free month.`
        : `Your permanent SVIP stays the same. Once you verify your identity, ${name} gets a free month.`, false, decoration)
      : statusCard('1 free month of VIP each', verified()
        ? `You and ${name} get VIP as soon as you confirm the code.`
        : `You and ${name} get VIP automatically once you verify your identity.`, false, decoration);
    const match = owner ? `<div class="rc-owner" role="status">
      ${img(owner.avatar)}<div class="rf-col"><b>${name}</b><small>@${esc(owner.username)}</small></div>
      <span class="rc-match">${ic('check')}Valid code</span></div>` : '';
    const label = scanned ? 'Confirm referral' : owner ? `Use ${name}’s code` : 'Check code';
    const note = owner ? `<div class="rc-note" id="rcNote">${ic('lock')}${compactCode?'You can’t change your referrer after linking.':'You can’t switch codes after confirming.'}</div>` : '';
    return {
      intro:scanned
        ? '<div><h1 class="t-title">Confirm your referrer</h1><p class="t-body muted">We filled in the code from your invitation.</p></div>'
        : '<div><h1 class="t-title">Who invited you?</h1><p class="t-body muted">Enter the code your friend shared with you.</p></div>',
      match, benefit,
      footer:note + btn(label, code ? 'rfLink' : 'noop', {
        disabled:!code, data:owner ? 'aria-describedby="rcNote"' : '',
      }),
    };
  }
  A.clearReferralCode = () => {
    S.rfCode = S.rfErr = '';
    render();
    document.getElementById('rcIn')?.focus();
  };
  function status(by) {
    if (demo?.noPromo) return '';
    const entry = relation();
    const name = esc(entry?.name || by.n);
    if (!entry) return statusCard('Give VIP, get VIP', 'Invite a friend. You each get a free month when they verify their identity.', false, compactCode?{icon:'gift'}:{});
    if (!entry.grants) return statusCard('VIP pending verification', isSvip()
      ? `Once you verify your identity, ${name} gets a free month. Your permanent SVIP stays the same.`
      : `Verify your identity and you’ll both get 1 free month of VIP automatically.`, false, compactCode?{icon:'gift'}:{});
    const skipped = entry.grants[actor()] === 'svip';
    const otherSkipped = entry.grants[entry.inviter] === 'svip';
    if (skipped) return statusCard('Your SVIP stays active', otherSkipped
      ? 'You both have permanent SVIP, so no extra VIP time was added.'
      : `${name} received 1 free month of VIP. You already have permanent SVIP.`, true, compactCode?{icon:'check'}:{});
    if (compactCode) return statusCard('1 free month of VIP added',
      otherSkipped ? `${name} already has SVIP.` : `You and ${name} received one month of VIP.`, true,
      {icon:'check',expiry:`${until() > Date.now() ? 'Ends' : 'Ended'} ${date(until())}`});
    return statusCard('1 free month of VIP added',
      `${otherSkipped ? name + ' already has SVIP.' : name + ' got a month too.'} Your VIP ${until() > Date.now() ? 'ends' : 'ended'} on ${date(until())}.`, true);
  }
  function invite() {
    const months = member()?.months || 0;
    const headline = isSvip() ? 'Give 1 month of VIP' : 'Give VIP, get VIP';
    const detail = isSvip()
      ? 'Each friend who verifies gets 1 free month of VIP. Your SVIP is already permanent.'
      : 'You each get 1 free month of VIP when your friend verifies their identity. Invite more friends to add more months.';
    const pending = relation() && !relation().grants;
    const progress = pending
      ? `<div class="ref-vip-progress">${ic('clock')} Your referral is pending ID verification</div>`
      : months && !isSvip()
        ? `<div class="ref-vip-progress">${ic('crown')} ${months} free month${months === 1 ? '' : 's'} earned · ${until() > Date.now() ? 'Until' : 'Ended'} ${date(until())}</div>` : '';
    return {headline, detail, progress};
  }

  function benefitsLink() {
    if (S.vipTierPreview) return '';
    const count = rules.includedMonths(member());
    if (!count) return '';
    const label = `Includes ${count} free month${count === 1 ? '' : 's'} from referrals`;
    return `<button type="button" class="tm-referral" data-act="nav" data-to="invite" aria-label="${label}. View Invite friends">
      <span class="tm-referral-pill">${ic('gift')}<span>${label}</span>${ic('chev')}</span></button>`;
  }

  function clear() {
    if (!demo) return;
    scen = saved.scen;
    scenarioPreview = saved.scenarioPreview;
    S = saved.state;
    saved = demo = null;
  }
  function scenario(name, {silent = false, noPromo = false} = {}) {
    if (name === 'approve' || name === 'retry') {
      if (!fixture() || !relation()) return;
      const changed = identityApproved();
      window.__open('refCode', {});
      if (!changed) toast('Already processed. No extra VIP time was added.');
      return;
    }
    clear();
    window.__moonReferral?.clearPreview();
    if (name === 'moon-pending' || name === 'moon-approved') {
      window.__moonReferral.scenario(name);
      if (!silent) notifyLatest();
      return;
    }
    saved = {scen, state:S, scenarioPreview};
    scenarioPreview = true;
    demo = {actor:'demo-friend', verified:!['signup','pending','invitation'].includes(name), muted:name === 'muted', noPromo};
    S = fresh();
    S.su = {email:'', code:'', from:'', err:''};
    scen = {...scen, tier:['svip','svip-owner','svip-both'].includes(name) ? 'svip' : 'free', sh:'none', vipEnd:'far', ref:'none',
      kyc:demo.verified ? 'passed' : 'none', paid:'no'};
    if (name === 'invitation' || name === 'invitation-verified') return;
    if (name === 'signup') return window.__open('obRef', {});
    if (name === 'benefits') {
      book().members[actor()] = {until:Date.now() + 3 * 86400000, months:3};
      window.__open('home', {});
      return A.tierInfo();
    }
    if (['stack','earned','waiting','svip-owner'].includes(name)) {
      const data = book();
      if (name === 'stack') data.members[actor()] = {until:Date.now() + 30 * 86400000};
      if (name === 'svip-owner') data.members[actor()] = {svip:true};
      const friends = RF_F.filter(f => Boolean(f.v) === (name !== 'waiting'));
      for (const friend of friends.slice(0, name === 'stack' ? 3 : 1)) {
        rules.link(data, friend.h, actor(), RF_ME.name, RF_ME.code);
        if (friend.v) rules.approve(data, friend.h);
      }
      if (!silent) notifyLatest();
      return window.__open('invite', {});
    }
    if (name === 'code') {
      S.rfCode = 'SCAR88';
      window.__open('settings', {});
      go('refCode');
      return;
    }
    if (name === 'extended') book().members[actor()] = {until:Date.now() + 30 * 86400000};
    if (name === 'svip-both') book().members.scarlette = {svip:true};
    linked(referrerById('scarlette'), 'SCAR88', verified(), {silent:silent || name === 'duplicate'});
    if (name === 'duplicate') identityApproved();
    scen.ref = 'scarlette';
    window.__open('refCode', {});
  }
  window.__vipReferral = {
    notices, compactCode, isPreview:() => !!fixture(), previewMuted:() => !!demo?.muted,
    linked, identityApproved, identityChanged, verified, offer, codeEntry, status, invite, benefitsLink, scenario, clear,
    until:() => S.vipTierPreview ? 0 : until(),
    selectScenarioTier() { S.vipTierPreview = true; },
    inviteCard() {
      const {headline, detail, progress} = invite();
      return statusCard(headline, detail) + progress;
    },
    isDemo:() => !!demo,
    hasPromo:() => !demo?.noPromo,
    selectReferrer(value) {
      // Switching the Quick Scenario persona must preserve the saved account’s referral.
      if (!relation() && !demo?.referral && !moon()?.preview) return;
      const approved = verified();
      window.__moonReferral?.clearPreview();
      if (!demo) {
        saved = {scen, state:S, scenarioPreview};
        scenarioPreview = true;
        scen = {...scen};
        S = {...S};
      }
      demo = {actor:'demo-friend', verified:approved, noPromo:demo?.noPromo};
      S.rfCode = S.rfErr = '';
      S.scannedInvitation = null;
      if (value === 'scarlette') linked(referrerById('scarlette'), 'SCAR88', approved, {silent:true});
    },
    attribution() {
      const entry = demo?.referral || relation();
      if (!entry) return null;
      return {n:entry.name, c:entry.code, avatar:referrerById(entry.inviter)?.avatar};
    },
    reviewAction:() => fixture() && relation() ? (relation().grants ? 'retry' : 'approve') : null,
    signup(owner, code) {
      S.vipTierPreview = false;
      // Preserve attribution without enrolling this preview account in the VIP reward ledger.
      if (demo?.noPromo) {
        if (owner) demo.referral = {inviter:owner.id, name:owner.name, code};
        return;
      }
      if (!fixture() && !relation()) {
        scen.tier = 'free';
        scen.sh = 'none';
        scen.paid = 'no';
        scen.vipEnd = 'far';
        saveScen();
      }
      linked(owner, code, false);
    },
    tier() {
      if (isSvip()) return 'svip';
      if (S.vipTierPreview) return baseTier();
      return until() ? (until() > Date.now() ? 'vip' : 'free') : baseTier();
    },
    purchased(end) {
      S.vipTierPreview = false;
      change((data, id) => {
        const user = data.members[id] ??= {};
        rules.setExpiry(user, end);
        return true;
      });
    },
    reset() { clear(); localStorage.removeItem(key); live = rules.empty(); },
  };
  window.addEventListener('storage', e => {
    if (e.key === key) {
      const previous = notices()[0]?.id;
      live = read();
      if (!fixture() && previous !== notices()[0]?.id) notifyLatest();
      if (!fixture() && window.frameElement?.classList.contains('on')) render();
    }
  });
})();
