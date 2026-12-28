// Shared, same-origin demo ledger. All monetary values are in sen.
(() => {
  const key = 'youapp-campaign-350-v1';
  const day = (at = Date.now()) => new Date(at + 8 * 3600000).toISOString().slice(0, 10);
  const date = offset => day(Date.now() + offset * 86400000);
  const money = n => 'RM' + (n / 100).toLocaleString('en-MY', {minimumFractionDigits:n % 100 ? 2 : 0});
  const short = d => new Date(d + 'T00:00:00+08:00').toLocaleDateString('en-GB', {timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',year:'numeric'});
  const stamp = t => new Date(t).toLocaleString('en-GB', {timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const categories = {all:'All merchants', food:'Food & beverage', grocery:'Groceries'};
  const codes = {food:['5812','5814'],grocery:['5411']};
  const rule = c => `Make ${c.target} DuitNow QR merchant payment${c.target === 1 ? '' : 's'} ${c.min ? 'of at least ' + money(c.min) + ' each' : 'of any amount'}${c.category === 'all' ? '' : ' at participating ' + (c.category === 'food' ? 'restaurants and fast food outlets' : 'grocery stores')} to earn ${money(c.reward)}.`;
  const capacity = c => Math.min(c.limit, Math.floor(c.budget / c.reward));
  const terms = c => [rule(c), `${short(c.start)} – ${short(c.end)} (Malaysia time). Only successful payments made after you opt in count. Fees, transfers, personal QR codes, cash withdrawals and refunded amounts are excluded.`,
    `One reward per verified user. The first ${capacity(c).toLocaleString('en-GB')} eligible participants to complete the challenge receive MYRT in their YouApp wallet after review. You can only join one campaign for overlapping dates. You cannot switch after joining.`,
    c.exclude ? `${c.exclude === 'kopi' ? 'Kopitiam Lee' : 'Mydin Mart'} is excluded from this offer.` : '',
    c.daily ? `Up to ${c.daily} payments per merchant per day.` : '',
    c.interval ? `Allow at least ${c.interval} minutes between qualifying payments.` : '', c.terms].filter(Boolean).join('\n\n');
  const used = c => Object.values(c.members).filter(m => m.reward).length;
  const status = c => c.state === 'Draft' ? 'Draft' : c.state === 'Ended' || day() > c.end ? 'Ended'
    : c.state === 'Paused' ? 'Paused' : day() < c.start ? 'Scheduled' : used(c) >= capacity(c) ? 'Full' : 'Active';
  const log = (c, actor, text) => c.log.unshift({actor,text,at:Date.now()});
  const conflict = (list,c,id = 'me') => list.find(other => other.id !== c.id && !!other.demo === !!c.demo &&
    other.members[id] && status(other) !== 'Ended' && other.start <= c.end && other.end >= c.start);
  function join(c, id = 'me', at = Date.now(), list = [c]) {
    if (status(c) !== 'Active' || c.members[id] || conflict(list,c,id)) return;
    c.members[id] = {at,version:1,language:'en',terms:terms(c),payments:[],reward:null,count:0};
    log(c,id,'Accepted terms v1');
  }
  function reason(c, p, prior) {
    if (p.excluded) return p.excluded;
    if (p.status !== 'Completed') return p.status;
    if (!p.merchant || ['0000','6010'].includes(p.mcc)) return 'Merchant QR required';
    if (c.exclude && p.shop === c.exclude) return 'Excluded merchant';
    if (c.category !== 'all' && !codes[c.category].includes(p.mcc)) return p.mcc ? 'Outside category' : 'Category unverified';
    if (p.amount <= p.refund) return 'Refunded';
    if (p.amount - p.refund < c.min) return 'Below ' + money(c.min);
    if (c.daily && prior.filter(x => x.shop === p.shop && day(x.at) === day(p.at)).length >= c.daily) return 'Merchant daily limit';
    if (c.interval && prior.length && p.at - prior.at(-1).at < c.interval * 60000) return 'Payments too close together';
    return '';
  }
  function recalc(c, id) {
    const m = c.members[id], valid = [];
    m.payments.sort((a,b) => a.at - b.at);
    for (const p of m.payments) {
      p.reason = reason(c,p,valid);
      if (!p.reason) valid.push(p);
    }
    m.count = valid.length;
    m.repeated = valid.some((p,i) => valid.slice(0,i).filter(x =>
      x.shop === p.shop && x.amount === p.amount && p.at - x.at < 600000).length >= 2);
    if (m.reward === 'Paid') {
      m.review = m.count < c.target;
      return;
    }
    if (m.count < c.target) {
      if (m.reward) log(c,'System','Qualification withdrawn for ' + id);
      m.reward = null;
    } else if (!m.reward && used(c) < capacity(c)) {
      m.reward = 'Pending';
      log(c,'System','Reward reserved for ' + id);
    }
  }
  function record(list, p, id = 'me') {
    for (const c of list) {
      const m = c.members[id];
      if (!m || p.at < m.at || day(p.at) < c.start || day(p.at) > c.end) continue;
      const prev = m.payments.find(x => x.id === p.id);
      if (prev) {
        if (prev.status !== 'Pending' || p.status === 'Pending') continue;
        prev.status = p.status;
      } else {
        const state = status(c);
        if (state === 'Ended' || m.reward === 'Paid') continue;
        m.payments.push({...p,refund:0,excluded:state === 'Active' ? '' : 'Campaign ' + state.toLowerCase()});
      }
      recalc(c,id);
    }
  }
  function refund(list, ref, amount) {
    for (const c of list) for (const [id,m] of Object.entries(c.members)) {
      const p = m.payments.find(x => x.id === ref);
      if (!p || p.status !== 'Completed' || amount <= 0 || amount > p.amount - p.refund) continue;
      p.refund += amount;
      if (['Approved','Failed'].includes(m.reward)) m.reward = 'Pending';
      log(c,'System',`Refunded ${money(amount)} on ${ref}`);
      recalc(c,id);
    }
  }
  function payout(c,id,action,actor) {
    const m = c.members[id];
    if (actor === 'Florence' && m.reward === 'Pending' && action === 'Approve') m.reward = 'Approved';
    else if (actor === 'Jessie' && ['Approved','Failed'].includes(m.reward) && ['Release','Retry','Fail'].includes(action)) {
      m.reward = action === 'Fail' ? 'Failed' : 'Paid';
      m.ref ||= 'RW-' + c.id + '-' + id;
      if (m.reward === 'Paid') m.paidAt = Date.now();
    } else return;
    log(c,actor,`${id} · ${money(c.reward)} · ${m.reward}${action === 'Approve' && m.repeated ? ' · Repeated payments reviewed' : ''}`);
  }
  function template(id,name,target,min,reward,category = 'all') {
    return {id,name,target,min,reward,category,start:date(-7),end:date(23),budget:reward * 1000,limit:1000,
      daily:0,interval:0,state:'Published',terms:'Only genuine purchases qualify. We may review repeated or split payments before crediting your reward.',members:{},log:[]};
  }
  function sample(i, id, at, amount = 8800) {
    return {id,at,amount,shop:i % 2 ? 'kopi' : 'deli',name:i % 2 ? 'Kopitiam Lee' : 'Taman Deli',merchant:true,mcc:i % 2 ? '5812' : '5814',status:'Completed'};
  }
  function seed() {
    const a = template('ten','Spend & earn',10,8800,8800);
    const b = template('eight','Everyday rewards',8,0,800);
    const f = template('food','Dining rewards',5,3000,2000,'food');
    f.demo = true;
    for (const c of [a,b]) {
      const then = Date.now() - 5 * 86400000;
      const people = c === a ? ['Aisha Tan','Ken Lim','Mei Wong','Arif Lee'] : ['Farah Goh','Sam Foo','Min Lee','Amir Yap'];
      for (const [index,id] of people.entries()) {
        join(c,id,then);
        for (let i = 0; i < (index === 3 ? 3 : c.target); i++)
          record([c],sample(i,`DEMO-${c.id}-${index}-${i}`,then + (i+1)*3600000,c.min || 1850),id);
        if (index < 2) {
          payout(c,id,'Approve','Florence');
          payout(c,id,index ? 'Fail' : 'Release','Jessie');
        }
      }
    }
    return [a,b,f];
  }
  const save = list => localStorage.setItem(key,JSON.stringify(list));
  function read() {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    const list = seed();
    save(list);
    return list;
  }
  window.Campaign350 = {key,day,date,money,short,stamp,categories,codes,rule,terms,capacity,used,status,log,join,record,refund,payout,template,sample,read,save,seed,conflict};
})();
