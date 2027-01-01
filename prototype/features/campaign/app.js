(() => {
  if (prototypeRelease !== '3.5.0') return;
  const store = window.Campaign350;
  const discover = document.currentScript.dataset.surface === 'discover';
  const source = discover ? 'Discover' : 'You page';
  const phone = () => document.getElementById('phone');
  const host = () => phone()?.parentElement.querySelector('.cp-host');

  const isDouglas = store.design === 'douglas';
  const feed = discover && isDouglas;
  const assets = new URL('.',document.currentScript.src);
  let joinedExample = false;
  const design = () => store.design;

  function campaigns({prefs, selected}) {
    const ids = feed ? [selected, ...Object.keys(prefs).filter(id => id !== selected)] : [selected];
    return ids.map(id => ({...prefs[id], id}));
  }
  function banner() {
    const data = store.read();
    const offers = campaigns(data).filter(cfg => !(discover ? cfg.noDiscover : cfg.noWallet));
    if (!offers.length) return '<span class="cp-placement" hidden></span>';
    if (offers.length === 1) return bannerCard(offers[0], data, 'cp-placement');
    return `<campaign-slider class="cp-placement"><div class="cp-track">${offers.map(cfg =>
      bannerCard(cfg, data, '')).join('')}</div></campaign-slider>`;
  }
  function bannerCard(cfg, {members,selected}, placement) {
    const member = members[cfg.id] || (joinedExample && cfg.id === selected ? {m:'pre'} : null);
    const date = (iso,long=false) => new Date(iso+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:long?'long':'short'});
    const headline = member ? (member.m==='pre' ? 'You’re in. It starts on '+date(cfg.start,true) : 'You’re in') :
      cfg.banner || 'Share up to RM' + Number(cfg.prize).toLocaleString('en-MY');
    const label = member ? 'See your campaign' : store.schedule(cfg).status==='soon' ? 'Opt-in opens soon' : 'Opt in now';
    if (isDouglas) {
      const art = new URL(cfg.type+'-discover.svg',assets);
      return `<button type="button" class="${placement} cp-douglas ${cfg.type}" data-title="${store.esc(cfg.title)}" data-campaign-open="${store.esc(cfg.id)}">
        <img src="${art}" alt="" draggable="false"><span><small>${store.esc(cfg.title)} · ${date(cfg.start)} to ${date(cfg.end)}</small>
        <strong>${store.esc(headline)}</strong><em>${label}</em></span></button>`;
    }
    return `<button type="button" class="cp-placement cp-pass ${cfg.type}" data-campaign-open>
      ${store.artwork(cfg.type)}
      <span><small>${store.esc(cfg.title)} · ${date(cfg.start)} to ${date(cfg.end)}</small>
      <strong>${store.esc(headline)}</strong><em>${label} →</em></span></button>`;
  }
  if (discover) {
    const original = V.discover;
    V.discover = () => {
      const html = original();
      return html.replace(/<div class="discover-content[^"]*">|<div class="scroll" id="mainScroll">/, tag => tag + banner());
    };
  }
  function refresh() {
    const placement = phone()?.querySelector('.cp-placement');
    if (placement) placement.outerHTML = banner();
  }
  function close() {
    host()?.remove();
    const screen = phone()?.matches('[data-campaign-background]') && phone();
    if (screen) {
      screen.inert = false;
      delete screen.dataset.campaignBackground;
    }
    refresh();
  }
  function restart() {
    joinedExample = false;
    close();
  }
  function preview(mode, requestedId, invitationPhase) {
    close();
    if (mode === 'reset') store.reset();
    if (['cny','ram'].includes(mode)) store.update(data => data.selected = mode);
    const data = store.read();
    const sampleJoined = joinedExample && mode === 'open' && requestedId === data.selected;
    if (requestedId && Object.hasOwn(data.prefs, requestedId) && data.selected !== requestedId) {
      data.selected = requestedId;
      store.save(data);
    }
    const {selected,prefs,members} = data;
    const phase = invitationPhase || {day:'d1',mid:'mid'}[mode];
    // Membership decides which invitation leads, not which cards can be swiped.
    const offers = feed && ['start','reset','popup','new','cny','ram','day','mid'].includes(mode)
      ? campaigns(data).filter(cfg => store.schedule(cfg, phase).show)
          .map(cfg => ({...cfg, joined:mode !== 'new' && !!members[cfg.id]}))
          .sort((a,b) => Number(a.joined) - Number(b.joined))
      : [];
    const id = mode === 'start' && offers.length ? offers[0].id : selected;
    const cfg = prefs[id];
    joinedExample = isDouglas && mode === 'registered';
    refresh();
    if (mode === 'dismiss' || (isDouglas && ['discover','registered','wallet'].includes(mode))) return;
    if (sampleJoined) mode = 'accepted';
    const entry = ['start','reset','cny','ram','open','receipt','day','mid','wallet','discover'].includes(mode);
    const member = entry && members[id];
    const schedule = store.schedule(cfg,phase);
    if (isDouglas && mode==='start' && member) return;
    if (isDouglas && entry && mode!=='open' && !member && !schedule.show) return;
    const view = ['wallet','discover'].includes(mode) ? mode : entry ? (member || !schedule.show || mode === 'open' ? 'guide':'popup') : mode;
    const fixture = !entry && (!!members[id] || !['popup','guide','new','newGuide','opt','newopt','retry'].includes(mode));
    const overlay = document.createElement('div');
    overlay.className = 'cp-host';
    const background = phone();
    if (background && !background.inert) {
      background.inert = true;
      background.dataset.campaignBackground = '';
    }
    phone().parentElement.append(overlay);
    overlay.dataset.design = design();
    let keyboard=false;
    const invitation = view === 'popup' || view === 'new';
    const frame = store.frame(overlay,{...cfg,source,offers:invitation && offers.length>1 ? offers : null,
      selectOnOpen:id !== selected, joined:feed && mode === 'popup' && !!members[id],
      openSpending:mode==='receipt',unverified:isDouglas && window.parent.__campaignHost?.unverified(),
      id,member,view,phase,fixture,registration:entry ? schedule.status : 'open',disabled:entry && cfg.disabled});
    // Let the actual Discover status bar show through the translucent popup.
    overlay.insertAdjacentHTML('afterbegin', statusBar());
    if (isDouglas) {
      const shell = window.parent.__campaignHost;
      overlay.insertAdjacentHTML('beforeend', shell.nav());
      const nav = overlay.querySelector('.bnav');
      nav.hidden = true;
      nav.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        event.stopPropagation();
        const target = button.dataset.to || 'search';
        close();
        if (target !== 'discover' || !discover) shell.go(target);
      },true);
      frame.addEventListener('campaign-screen', () => {
        nav.hidden = !frame.contentDocument.documentElement.classList.contains('with-nav');
      });
      for (const target of ['kyc','scan']) frame.addEventListener('campaign-'+target, () => {
        close();
        shell.go(target);
      });
    }
    overlay.dataset.festival = cfg.type;
    overlay.classList.toggle('cp-popup', invitation);
    frame.addEventListener('campaign-screen', () => {
      overlay.classList.toggle('cp-popup', frame.contentDocument.documentElement.classList.contains('overlay'));
    });
    frame.addEventListener('campaign-close',() => {
      close();
      if (keyboard) phone()?.querySelector('[data-campaign-open]')?.focus({preventScroll:true});
    });
    frame.addEventListener('campaign-next',() => preview('ram'));
    frame.addEventListener('campaign-open', event => preview(mode === 'new' ? 'newGuide' : 'open',event.detail,phase));
    frame.addEventListener('load',()=>{
      frame.contentDocument.addEventListener('keydown',()=>keyboard=true,true);
      frame.contentDocument.addEventListener('pointerdown',()=>keyboard=false,true);
    });
    frame.focus();
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-campaign-open]');
    if (button) preview(button.matches('.cp-receipt') ? 'receipt' : 'open', button.dataset.campaignOpen);
  });
  window.addEventListener('storage',event => {
    if (event.key !== store.key) return;
    if (!event.newValue) close();
    else refresh();
  });

  function payment(cfg,user,merchant,amount) {
    const day=store.schedule(cfg,user.m).today;
    const shop=merchant.id==='festival-'+cfg.type ? 0 : merchant.id==='mydin' ? 20 : 10;
    return [day,shop,Number(amount),0,0,merchant.name];
  }
  // Keep the demo Wallet receipt on the same calendar day as My spending.
  function scanDate(merchant) {
    if (!isDouglas || merchant.kind!=='merchant' || merchant.fx) return;
    const {selected,prefs,members}=store.read(), cfg=prefs[selected], user=members[selected];
    if (!user?.kyc || !['d1','mid'].includes(user.m)) return;
    const date=new Date(cfg.start+'T12:00:00');
    date.setDate(date.getDate()+store.schedule(cfg,user.m).today);
    const now=new Date();
    date.setHours(now.getHours(),now.getMinutes(),now.getSeconds(),now.getMilliseconds());
    return date;
  }
  function contribution(cfg,user,extra) {
    const today=store.schedule(cfg,user.m).today;
    const campaign={pio:cfg.type==='cny',end:(Date.parse(cfg.end)-Date.parse(cfg.start))/86400000};
    const member=extra ? {...user,pays:[...user.pays,extra]} : user;
    return store.ledger(member,campaign,today).raw.slice(-member.pays.length);
  }
  const amountText = n => 'RM'+n.toLocaleString('en-MY',{maximumFractionDigits:2});
  function paymentHint(merchant,value) {
    if (!isDouglas || !value || merchant.fx) return '';
    const {selected,prefs,members}=store.read(), cfg=prefs[selected], user=members[selected];
    if (merchant.kind!=='merchant') return 'Personal QR payments do not count.';
    if (!user) return 'Opt in to '+cfg.title+' to participate.';
    if (!user.kyc) return 'Verify your identity to qualify.';
    if (!['d1','mid'].includes(user.m)) return 'The campaign is not active yet.';
    const item=contribution(cfg,user,payment(cfg,user,merchant,value)).at(-1);
    if (item.why==='Waiting for receipt') return 'Upload a receipt to count this payment.';
    if (item.why) return item.why;
    return cfg.title+' · '+item.x+'× · '+amountText(item.n)+' towards your total';
  }
  function record(tx) {
    const merchant=MERCH[tx.merchantId];
    if (tx.status !== 'Completed' || !tx.id || !(Number(tx.amount)>0) || tx.fx || merchant?.kind !== 'merchant') return;
    store.update(({members,selected,prefs}) => {
      const user = members[selected];
      if (!user || !user.kyc || user.txIds.includes(tx.id) || !['d1','mid'].includes(user.m)) return;
      user.txIds.push(tx.id);
      user.pays.push(payment(prefs[selected],user,{...merchant,name:tx.merchant},tx.amount));
    });
  }
  function message(tx) {
    const {prefs,members,selected} = store.read(), cfg=prefs[selected], member=members[selected];
    if (isDouglas && tx.id==='festival-sample') return cfg.title+' · RM250 added to My spending';
    const index=member?.txIds.indexOf(tx.id) ?? -1;
    if (index<0) return '';
    if (!isDouglas) return cfg.title+' · View My spending for details.';
    const item=contribution(cfg,member)[index];
    if (item.why==='Waiting for receipt') return cfg.title+' · Upload a receipt in My spending';
    return cfg.title+' · '+(item.why || amountText(item.n)+' added to My spending');
  }
  function scanOptions() {
    if (!isDouglas) return [];
    const {selected,prefs}=store.read();
    const type=prefs[selected].type;
    const id='festival-'+type;
    const name=type==='ram'?'Selera Senja Buffet':'Golden Lantern Dim Sum';
    MERCH[id]={...MERCH.kopi,id,name,username:undefined,cbRate:0,youAppPartner:false,sub:'Merchant DuitNow QR'};
    return [[id,'DuitNow QR · 10× shop',name+' · enter amount','scan']];
  }
  function identityChanged(approved) {
    if (!isDouglas) return;
    store.update(({members,records})=>{
      for (const [id, member] of Object.entries(members)) {
        member.kyc = approved;
        records[id][0].kyc = approved ? 'Verified' : 'Pending';
      }
    });
    const frame = host()?.querySelector('iframe');
    frame?.contentWindow?.dispatchEvent(new CustomEvent('campaign-identity', {detail:approved}));
  }
  function scanExample(mode) {
    if (mode==='scan') return;
    const id=scanOptions()[0][0];
    if (mode==='paid') {
      S.txId='festival-sample';
      S.scanReceiptFrom='payment';
      go('scanReceipt');
      return;
    }
    A.scanAs({dataset:{k:mode==='personal'?'duitPersonal':mode==='ordinary'?'duit':id}});
    for (const digit of mode==='large'?'1160':'25') A.kp({dataset:{k:digit}});
  }
  function sampleReceipt() {
    if (!isDouglas || S.txId!=='festival-sample') return;
    const id=scanOptions()[0][0];
    return {id:S.txId,merchantId:id,merchant:MERCH[id].name,amount:25,fee:1.5,totalCents:2650,
      paidAt:new Date(),tier:TIERS.free.name,status:'Completed'};
  }
  window.__campaign = {
    paymentHint,scanDate,scanExample,sampleReceipt,verify:()=>A.kycGate({dataset:{from:'wallet'}}),
    restart,refresh,scanOptions,identityChanged,verified:()=>identityChanged(true),
    nav:()=>bottomNav(''),
    preview,close,banner,record,message,credit:() => 0,
    receiptAction:tx => isDouglas && tx.id!=='festival-sample' && message(tx)
      ? '<button type="button" class="btn btn-secondary cp-receipt" data-campaign-open>View My spending</button>' : '',
    feedback:tx => message(tx) ? `<button class="cp-receipt" data-campaign-open>${store.esc(message(tx))}</button>` : '',
    design,
    reset:() => { store.reset(); restart(); },
    active:() => !!host() || !!phone()?.querySelector('.cp-placement')
  };
})();
