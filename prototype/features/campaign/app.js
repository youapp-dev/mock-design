(() => {
  if (prototypeRelease !== '3.5.0') return;
  const C = window.Campaign350;
  const {money, status, read, save} = C;
  let demo = false, selected, accepted = false;
  const visible = list => list.filter(c => !!c.demo === demo && status(c) !== 'Draft' && (status(c) !== 'Ended' || c.members.me));
  const find = list => list.find(c => c.id === selected);
  const art = '<img class="cp-art" src="../../assets/referral-onboarding-gift.webp" alt="">';
  const progress = c => Math.min(c.target,c.members.me?.count || 0);
  const caption = c => {
    const m = c.members.me;
    if (m?.reward === 'Paid') return money(c.reward) + (c.demo ? ' credited in the F&B demo' : ' credited to your YouApp wallet');
    if (m?.reward === 'Failed') return 'Payout delayed. We’ll retry your reward.';
    if (m?.reward) return m.reward === 'Approved' ? 'Approved · Payout pending' : 'Completed · Under review';
    if (status(c) === 'Full') return 'All rewards have been reserved';
    if (status(c) !== 'Active') return status(c);
    return m ? `${progress(c)} of ${c.target} payments` : `${c.target} payments · ${c.min ? money(c.min) + ' minimum each' : 'Any amount'}`;
  };
  function banner() {
    const list = visible(read());
    const c = list.find(x => x.members.me && status(x) !== 'Ended') || list.find(x => status(x) === 'Active') || list[0];
    if (!c) return '';
    return `<button class="cp-banner" data-act="cpOpen">${art}<span><b>${c.members.me ? esc(c.name) : 'Earn ' + money(c.reward)}${demo ? ' · F&B demo' : ''}</b><small>${caption(c)}</small></span>${ic('chev')}</button>`;
  }
  const meter = c => `<div class="cp-meter" role="progressbar" aria-label="Qualifying payments" aria-valuenow="${progress(c)}" aria-valuemin="0" aria-valuemax="${c.target}"><i style="width:${progress(c)*100/c.target}%"></i></div>`;
  function card(c,list) {
    const m = c.members.me, lock = C.conflict(list,c);
    const open = status(c) === 'Active' && !lock;
    return `<article class="cp-offer ${m ? 'joined' : ''}">
      <div class="cp-hero"><div><small>${esc(c.name)}</small><h2>${m?.reward === 'Paid' ? 'Earned' : 'Get'} ${money(c.reward)}</h2></div>${art}</div>
      <div class="cp-body"><p>${esc(C.rule(c))}</p><small>${C.short(c.start)} – ${C.short(c.end)}</small>
      ${m ? `<strong>${caption(c)}</strong>${meter(c)}` : !open ? `<strong>${lock ? 'You chose ' + esc(lock.name) : caption(c)}</strong>` : ''}
      ${btn(m ? 'View progress' : open ? 'Review & opt in' : 'View details','cpView',{kind:m || open ? 'btn-primary' : 'btn-secondary', data:`data-id="${c.id}"`})}
      </div></article>`;
  }
  function details(c) {
    const m = c.members.me;
    const rows = [...m.payments].reverse().map(p => `<div class="cp-tx">
      <span class="cp-icon">${ic(p.reason ? 'alert' : 'check')}</span>
      <div><b>${esc(p.name)}</b><small>${C.stamp(p.at)} · ${esc(p.reason || 'Counted')}</small></div>
      <b>${money(p.amount)}${p.refund ? `<small>−${money(p.refund)}</small>` : ''}</b></div>`).join('');
    return `<article class="cp-offer joined"><div class="cp-hero"><div><small>${esc(c.name)}</small><h2>${money(c.reward)} reward</h2></div>${art}</div>
      <div class="cp-body"><strong role="status">${caption(c)}</strong>${meter(c)}
      <p>${m.reward ? `${progress(c)} of ${c.target} payments completed.` : esc(C.rule(c))}</p>
      <small>${m.paidAt ? 'Paid ' + C.stamp(m.paidAt) + ' · ' + esc(m.ref) : 'Ends ' + C.short(c.end) + ' · Malaysia time'}</small>
      ${!m.reward && status(c) === 'Active' ? btn('Scan to Pay','nav',{data:'data-to="scan"'}) : ''}
      <button class="cp-link" data-act="cpTerms">Campaign terms ${ic('chev')}</button></div></article>
      <h2 class="cp-heading">Payment history</h2>${rows || '<p class="cp-empty">Your payments will appear here after you scan a DuitNow QR.</p>'}`;
  }
  META.campaigns = {name:'Campaigns',ph:1,rules:['Choose one offer for overlapping dates. Only verified merchant payments after opt-in count.']};
  META.campaignProgress = {...META.campaigns,name:'Campaign progress'};
  function page(detail) {
    const list = visible(read()), c = find(list);
    const showDetail = detail && c?.members.me;
    return `<div class="screen">${statusBar()}${topBar(showDetail ? 'Campaign progress' : 'Campaigns')}
      <div class="scroll cp-page">${demo ? '<button class="cp-link" data-act="cpExit">F&B demo · Return to all offers</button>' : ''}
      ${showDetail ? details(c) : list.length ? `<p class="cp-intro">Choose one offer for the same dates. You can’t switch after you opt in.</p>${list.map(x => card(x,list)).join('')}` : '<p>No campaigns available right now.</p>'}</div></div>`;
  }
  V.campaigns = () => page(false);
  V.campaignProgress = () => page(true);
  SHEETS.cpTerms = () => {
    const list = read(), c = find(list);
    if (!c) return btn('Close','closeSheet');
    const m = c.members.me, joinable = !m && !C.conflict(list,c) && status(c) === 'Active';
    return `<div class="cp-sheet"><div class="grab"></div>
      <h2>${joinable ? 'Opt in to ' + esc(c.name) : 'Campaign terms'}</h2>
      <div class="cp-summary">${ic('gift')}<b>${money(c.reward)} reward</b></div>
      <div class="cp-terms" tabindex="0">${esc(m?.terms || C.terms(c))}</div>
      ${joinable ? `<label><input type="checkbox" id="cpAgree">I agree to the campaign terms and conditions.</label>
        <button class="btn btn-primary" data-act="cpJoin" disabled>Opt in</button>` : ''}
      ${btn(joinable ? 'Not now' : 'Close','closeSheet',{kind:'btn-secondary'})}</div>`;
  };
  document.addEventListener('change', e => {
    if (e.target.id !== 'cpAgree') return;
    accepted = e.target.checked;
    document.querySelector('[data-act="cpJoin"]').disabled = !accepted;
  });
  Object.assign(A,{
    cpOpen:() => go('campaigns'),
    cpExit:() => { demo = false; go('campaigns',{replace:true}); },
    cpView:el => {
      selected = el.dataset.id;
      if (find(read())?.members.me) go('campaignProgress');
      else A.cpTerms();
    },
    cpTerms:() => {
      accepted = false;
      S.sheet = 'cpTerms';
      render();
      document.querySelector('.cp-terms')?.focus({preventScroll:true});
    },
    cpJoin:() => {
      if (!accepted) return;
      const list = read(), c = find(list);
      if (!c || C.conflict(list,c) || status(c) !== 'Active') {
        A.closeSheet();
        return toast('This offer is no longer available.');
      }
      if (!kycOk()) return toast('Verify your identity before joining.');
      C.join(c,'me',Date.now(),list);
      save(list);
      go('campaignProgress');
      toast('You’ve joined ' + c.name);
    }
  });
  function record(tx) {
    const list = read(), merchant = MERCH[tx.merchantId];
    C.record(visible(list),{id:tx.id,at:tx.paidAt.getTime(),amount:Math.round(tx.amount*100),name:tx.merchant,
      shop:tx.merchantId,merchant:merchant?.kind === 'merchant' && !tx.fx && (!tx.paymentNetwork || tx.paymentNetwork === 'DuitNow'),
      mcc:({kopi:'5812',mydin:'5411',ali:'0000'})[tx.merchantId],status:tx.status});
    save(list);
  }
  function message(tx) {
    for (const c of visible(read())) {
      const p = c.members.me?.payments.find(x => x.id === tx.id);
      if (p) return p.reason ? 'Not counted · ' + p.reason : 'Campaign · ' + caption(c);
    }
    return '';
  }
  function openList() {
    if (S.screen === 'home') go('campaigns');
    else { S.hist = ['discover','home']; go('campaigns',{replace:true}); }
  }
  function preview(mode) {
    if (mode === 'fresh') {
      if (!confirm('Switch to a new demo user? Previous progress and payouts will stay in the admin panel.')) return;
      const list = read(), previous = 'Demo ' + crypto.randomUUID().slice(0,8);
      for (const c of list) {
        if (!c.members.me) continue;
        c.members[previous] = c.members.me;
        delete c.members.me;
        C.log(c,'System','Previous demo user archived as ' + previous);
      }
      save(list);
      mode = 'start';
    }
    if (mode === 'reset') {
      if (!confirm('Restore the sample campaigns and remove all custom campaigns and demo payouts?')) return;
      save(C.seed());
      mode = 'start';
    }
    if (mode === 'start' || mode === 'food') {
      demo = mode === 'food';
      return openList();
    }
    const list = read(), offers = visible(list);
    const c = offers.find(x => x.members.me && status(x) !== 'Ended') || offers.find(x => status(x) === 'Active');
    if (!c) return toast('No active offers. Check the campaign admin.');
    selected = c.id;
    if (mode === 'join' || !c.members.me) {
      openList();
      return A.cpTerms();
    }
    const now = Date.now();
    const m = c.members.me;
    if (m.reward === 'Paid' && mode !== 'refund') return toast('This reward was already paid.');
    const add = (amount,extra = {}) => C.record([c],{...C.sample(m.payments.length,crypto.randomUUID(),now,amount),...extra});
    if (['progress','complete','paid'].includes(mode)) {
      const count = mode === 'progress' ? Math.min(6,c.target) : c.target;
      for (let i = m.count || 0; i < count; i++) add(Math.max(8800,c.min));
      if (mode === 'paid') {
        C.payout(c,'me','Approve','Florence');
        C.payout(c,'me','Release','Jessie');
      }
    } else if (mode === 'refund') {
      const p = m.payments.findLast(x => !x.reason);
      if (p) C.refund(list,p.id,p.amount-p.refund);
      else return toast('No counted payment to refund.');
    } else if (mode === 'pending') add(8800,{status:'Pending'});
    else if (mode === 'failed') add(8800,{status:'Failed'});
    else if (mode === 'settle') {
      const p = m.payments.find(x => x.status === 'Pending');
      if (!p) return toast('No pending payments.');
      C.record([c],{...p,status:'Completed'});
    } else if (mode === 'personal') add(8800,{merchant:false,name:'Ali Rahman',mcc:'0000'});
    else if (mode === 'grocery') add(8800,{shop:'mydin',name:'Mydin Mart',mcc:'5411'});
    else add(mode === 'low' ? 8799 : 8800);
    save(list);
    S.hist = ['discover','home','campaigns'];
    go('campaignProgress',{replace:true});
  }
  const active = () => ['campaigns','campaignProgress'].includes(S.screen) || S.sheet === 'cpTerms';
  window.__campaign = {preview,active,banner,record,message,
    feedback:tx => message(tx) ? `<button class="cp-result" data-act="cpOpen">${esc(message(tx))} ${ic('chev')}</button>` : '',
    credit:() => read().reduce((n,c) => n + (!c.demo && c.members.me?.reward === 'Paid' ? c.reward : 0),0),
    reset:() => localStorage.removeItem(C.key)};
  window.addEventListener('storage',e => {
    if (e.key === C.key && (active() || S.screen === 'home' && !S.sheet)) render();
  });
})();
