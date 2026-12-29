// The shared view only has the fields a sender published. It never opens wallet History.
(() => {
  const catalog = parent.YouAppDeeplinks;
  if (!catalog) return;

  const cards = {
    receipt:{
      status:'Topped up', currency:'MYRT', amount:'100.00', title:'Online Banking · FPX',
      type:'Wallet top-up', time:'8 Oct 2026, 6:02 PM',
      rows:[['Amount added','100.00 MYRT'], ['Reload charge','RM1.00'], ['Total paid','RM101.00']],
    },
    'moment-pay':{
      status:'Paid', currency:'RM', amount:'100.00', title:'Being Juice Dink Arena',
      type:'Scan & Pay · DuitNow QR', time:'10 Oct 2026, 9:41 AM',
      rows:[['Merchant receives','RM100.00'], ['Payment fee','RM1.70'], ['Total paid','RM101.70']],
    },
    'moment-topup':{
      status:'Topped up', currency:'MYRT', amount:'210.55', title:'Stablecoin top-up · Ethereum',
      type:'Wallet top-up', time:'12 Oct 2026, 8:12 AM',
      rows:[['Sent','50.00 USDT'], ['Network fee','0.001 USDT'], ['Amount added','210.55 MYRT']],
    },
    'moment-bill':{
      status:'Bill paid', currency:'RM', amount:'80.00', title:'Tenaga Nasional · Electricity',
      type:'Bill payment', time:'14 Oct 2026, 4:17 PM',
      rows:[['Bill amount','RM80.00'], ['YouApp fee','RM0.00'], ['Total paid','RM80.00']],
    },
    'moment-transfer':{
      status:'Sent', currency:'MYRT', amount:'25.00', title:'To an external wallet · Ethereum',
      type:'MYRT transfer', time:'16 Oct 2026, 7:35 PM',
      rows:[['Recipient gets','25.00 MYRT'], ['Payment fee','0.43 MYRT'], ['Network fee','1.00 MYRT'], ['Total debited','26.43 MYRT']],
    },
    'moment-upgrade':{
      status:'Upgraded to VIP', currency:'RM', amount:'10.00', title:'VIP Monthly',
      type:'Membership upgrade', time:'20 Oct 2026, 10:28 AM',
      rows:[['Plan','VIP'], ['Duration','1 month'], ['Total paid','RM10.00']],
    },
    'moment-withdraw':{
      status:'Rewards withdrawn', currency:'RM', amount:'100.00', title:'From Rewards to YouWallet',
      type:'Reward withdrawal', time:'23 Oct 2026, 6:21 PM',
      rows:[['Rewards withdrawn','RM100.00'], ['Withdrawal fee','RM0.00'], ['Amount added','100.00 MYRT']],
    },
  };

  const style = document.createElement('style');
  style.textContent = `
    .dl-wallet .tr-content { padding:12px 16px 32px; }
    .dl-wallet .dl-ticket { border-radius:20px; padding:0 8px 8px; background:var(--a-grad); }
    .dl-wallet .dl-ticket > img { display:block; width:108px; height:48px; margin:auto; object-fit:contain; }
    .dl-wallet .dl-paper { background:var(--a-white); padding:12px 12px 20px; border-radius:16px; }
    .dl-wallet .tr-hero { padding:8px 0 20px; }
    .dl-wallet .tr-amount { font-size:clamp(32px,16cqi,48px); }
    .dl-wallet .tr-row { grid-template-columns:minmax(0,1fr) minmax(0,1.45fr); font-size:13px; min-height:38px; }
    .dl-wallet .tr-row dd { font-variant-numeric:tabular-nums; }
    .dl-wallet .tr-section dl { padding-inline:12px; border-radius:16px; }
    .dl-wallet .dl-note { margin:16px 8px 0; text-align:center; font-size:13px; line-height:20px; color:var(--a-ink-2); }
    .dl-wallet .dl-preview { display:block; margin:0 0 16px; color:var(--a-indigo); text-align:center; font-size:14px; font-weight:600; }
    .dl-wallet .dl-festival { border-radius:16px; overflow:hidden; }
    .dl-wallet .dl-christmas { padding:24px; background:#7e0610 url(../features/red-packet/art/christmas-scene.jpg) center / cover; }
    .dl-wallet .dl-christmas img { display:block; margin:auto; height:clamp(144px,28vh,236px); max-width:100%; object-fit:contain; }
    .dl-wallet .keyArt { display:block; width:100%; height:auto; }
    .dl-wallet .dl-intro { margin:20px 0; text-align:center; }
    .dl-wallet .dl-intro h2 { margin:0 0 8px; font-size:22px; }
    .dl-wallet .dl-intro p { margin:0; font-size:14px; line-height:20px; color:var(--a-ink-2); }
    .dl-wallet .tr-footer { padding-inline:16px; }
    .dl-wallet button:focus-visible { outline:2px solid var(--a-indigo); outline-offset:2px; }
  `;
  document.head.appendChild(style);

  function details(title, rows) {
    return `<section class="tr-section"><h2>${esc(title)}</h2><dl>${rows.map(([label, value]) =>
      `<div class="tr-row"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></section>`;
  }

  function viewer(title, content, note, proposed = false) {
    return `<div class="screen tr-screen dl-wallet">${statusBar()}
      <header class="tr-header"><button type="button" data-act="back" aria-label="Back"><span class="tr-icon tr-icon-back" aria-hidden="true"></span></button><h1>${esc(title)}</h1></header>
      <div class="scroll tr-content">${proposed ? '<span class="dl-preview">Proposed link · Simulation only</span>' : ''}
        ${content}<p class="dl-note">${esc(note)}</p>
      </div>${proposed ? `<footer class="tr-footer">${btn('Close Preview','back')}</footer>` : ''}</div>`;
  }

  function sharedCard(item) {
    const card = cards[item.id];
    const title = item.id === 'receipt' ? 'Shared Receipt' : 'Shared Moment';
    return viewer(title, `<article class="dl-ticket">
      <img src="../../design-system/assets/Logos/youapp-horizontal-white.svg" alt="YouApp">
      <div class="dl-paper"><div class="tr-hero">
        <span class="tr-status">${ic('check')}${esc(card.status)}</span>
        <p class="tr-amount"><small>${card.currency}</small>${card.amount}</p><p class="tr-subtitle">${esc(card.title)}</p>
      </div>
      ${details('Transaction details', [['Type',card.type], ['Reference',item.path.split('/')[1]], ['Time',card.time]])}
      ${details('Payment details', card.rows)}</div>
    </article>`, 'Demo transaction. Only shared details are shown.');
  }

  const proposals = {
    festive() {
      return viewer('Festive Red Packet', `<div class="dl-festival dl-christmas">
        <img src="../features/red-packet/art/christmas-packet.png" alt="">
      </div><div class="dl-intro"><h2>Merry Christmas!</h2><p>Lara sent you a festive red packet.</p></div>
      ${details('Packet details', [['Theme','Christmas'], ['Type','Random split'], ['Recipients','7 people']])}`,
      'This preview cannot claim a packet or add money to YouWallet.', true);
    },
    campaign() {
      const campaign = Campaign350.defaults('cny');
      const date = value => new Date(value + 'T12:00:00').toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric'});
      return viewer('Campaign Details', `<div class="dl-festival">${Campaign350.artwork(campaign.type)}</div>
        <div class="dl-intro"><h2>${esc(campaign.title)}</h2><p>${esc(campaign.desc)}</p></div>
        ${details('Promotion', [['Prize pool','RM' + campaign.prize.toLocaleString('en-MY')], ['Starts', date(campaign.start)], ['Ends', date(campaign.end)]])}
        <p class="dl-note">Opt-in and identity verification are required for eligible spending to count. Personal QR payments don’t count.</p>`,
      'You’re viewing a sample offer. You haven’t joined the campaign.', true);
    },
    payment() {
      return viewer('Payment Review', `<div class="tr-hero"><span class="tr-status tr-tone-pending">${ic('clock')}Payment requested</span>
        <p class="tr-amount"><small>RM</small>30.00</p><p class="tr-subtitle">Kopitiam Lee · Petaling Jaya</p></div>
        ${details('Payment request', [['Merchant','Kopitiam Lee'], ['Requested amount','RM30.00'], ['Payment fee (1.70%)','RM0.51'], ['Total with fee','RM30.51']])}`,
      'Check the merchant and amount before paying. This preview can’t send money.', true);
    },
  };

  V.deeplinkWallet = () => {
    const item = S.deeplinkWallet;
    return Object.hasOwn(cards, item.id) ? sharedCard(item) : proposals[item.id]();
  };

  window.YouAppDeeplinkWallet = (item, variant = 'valid') => {
    const sample = catalog.find(entry => entry.id === item.id);
    if (!sample || item.target === undefined && item.path !== undefined && item.path !== sample.path) return false;
    if (sample.id.startsWith('packet-')) {
      const token = item.target === undefined ? sample.path.slice('angpao/'.length) : item.target;
      return window.__apOpenLink(token, variant);
    }
    if (variant !== 'valid' || item.target !== undefined || !Object.hasOwn(cards, sample.id) && !Object.hasOwn(proposals, sample.id)) return false;
    S.deeplinkWallet = sample;
    go('deeplinkWallet');
    return true;
  };
})();
