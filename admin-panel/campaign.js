(() => {
  const C = window.Campaign350, root = document.getElementById('admin-campaigns');
  const {read,save,money,status,stamp,short,capacity,used} = C;
  const esc = s => String(s ?? '').replace(/[&<>"']/g,x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const user = id => id === 'me' ? 'YouApp demo user' : esc(id);
  const button = (action,text = action,id = '',cls = 'ca-btn') => `<button type="button" class="${cls}" data-ca="${action}" data-id="${esc(id)}">${esc(text)}</button>`;
  const primary = (action,text,id) => button(action,text,id,'operation-submit');
  const tag = s => `<span class="operation-pill" data-tone="${({Active:'green',Paid:'green',Approved:'blue',Scheduled:'blue',Pending:'amber',Paused:'amber',Failed:'red',Full:'amber'})[s] || ''}">${esc(s)}</span>`;
  const tabs = ['Overview','Participants','Transactions','Rewards','Activity log','Report'];
  let current,tab = 'Overview',role = 'Florence',editing,notice = '';
  const panel = (title,body) => `<section class="operation-panel"><h3>${title}</h3><div class="operation-surface">${body}</div></section>`;
  function table(headers,rows,search = true) {
    return `<div class="operation-panel">${search ? '<div class="operation-tools"><input type="search" placeholder="Search records" aria-label="Search records"></div>' : ''}
      <div class="operation-table" tabindex="0"><table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="ca-empty" ${rows.length ? 'hidden' : ''}>No matching records</div></div></div>`;
  }
  const stats = rows => `<div class="badge-summary">${rows.map(([title,n,label]) => `<div class="badge-stat"><span>${title}<strong>${n}</strong></span><small>${label}</small></div>`).join('')}</div>`;
  const people = c => Object.entries(c.members);
  const paid = c => people(c).filter(([,m]) => m.reward === 'Paid').length;
  function summary(list) {
    const all = list.flatMap(people);
    return stats([
      ['Opt-ins',all.length,'Participants who accepted terms'],
      ['Qualifying payments',all.reduce((n,[,m]) => n + (m.count || 0),0),'After refunds and exclusions'],
      ['Rewards reserved',money(list.reduce((n,c) => n + (used(c)-paid(c))*c.reward,0)),'Awaiting review or payout'],
      ['Paid',money(list.reduce((n,c) => n + paid(c)*c.reward,0)),'Credited in MYRT']
    ]);
  }
  function overview(list) {
    return summary(list.filter(c => !c.demo)) + table(['Campaign','Status','Payment goal','Opt-ins','Rewards used','Budget','Actions'],list.map(c => [
      button('View',c.name,c.id) + `<small>${short(c.start)} – ${short(c.end)}</small>${c.demo ? tag('F&B demo') : ''}`,
      tag(status(c)),`${c.target} × ${c.min ? money(c.min) + '+' : 'any amount'}<small>${esc(C.categories[c.category])}</small>`,
      people(c).length,`${used(c)} / ${capacity(c)}<small>${money(c.reward)} each</small>`,money(c.budget),
      button('View','Manage',c.id) + (role === 'Florence' ? button('Duplicate','Duplicate',c.id) : '')
    ])) + '<p class="ca-help">Totals exclude the separate F&amp;B demo. Open a campaign to review payments and release rewards.</p>';
  }
  function detail(c) {
    const members = people(c), state = status(c);
    const control = role === 'Florence' ? button('Duplicate','Duplicate',c.id) +
      (state === 'Draft' ? button('Edit','Edit draft',c.id) + primary('Publish','Publish') :
      state === 'Ended' ? '' : button(state === 'Paused' ? 'Resume' : 'Pause') + button('End','End campaign')) : '';
    const nav = `<div class="ca-bar"><nav>${tabs.map(t => button('Tab',t,t,t === tab ? 'ca-selected' : '')).join('')}</nav><div>${control}</div></div>`;
    let body;
    if (tab === 'Overview') {
      const fields = [['Status',tag(state)],['Payment method','DuitNow merchant QR'],['Category',esc(C.categories[c.category]) + (C.codes[c.category] ? ' · MCC ' + C.codes[c.category].join(', ') : '')],
        ['Excluded merchant',({kopi:'Kopitiam Lee',mydin:'Mydin Mart'})[c.exclude] || 'None'],
        ['Reward',money(c.reward) + ' in MYRT'],['Budget',money(c.budget)],['Remaining budget',money(c.budget-used(c)*c.reward)],
        ['Recipients',used(c) + ' of ' + capacity(c)],['Daily limit per merchant',c.daily || 'No limit'],['Minimum interval',c.interval ? c.interval + ' min' : 'None']];
      body = summary([c]) + `<div class="ca-grid">${panel('Campaign rules',`<dl>${fields.map(([k,v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`)}
        ${panel('App preview · Terms v1',`<div class="ca-copy">${esc(C.terms(c))}</div>`)}</div>`;
    } else if (tab === 'Participants') {
      body = table(['Participant','Opt-in · MYT','Terms','Payments','Reward','Details'],members.map(([id,m]) =>
        [user(id),stamp(m.at),'v' + m.version,`${m.count || 0} / ${c.target}`,tag(m.reward || 'In progress'),button('History','Payments',id)]));
    } else if (tab === 'Transactions') {
      const rows = members.flatMap(([id,m]) => m.payments.map(p => ({id,p}))).sort((a,b) => b.p.at-a.p.at);
      body = table(['Participant','Merchant','Time · MYT','Payment','Refund','Eligibility','Action'],rows.map(({id,p}) => [
        user(id) + `<small>${esc(p.id)}</small>`,esc(p.name) + `<small>MCC ${esc(p.mcc || 'unknown')}</small>`,stamp(p.at),money(p.amount),money(p.refund),
        tag(p.reason || 'Counted'),p.amount > p.refund && p.status === 'Completed' && role === 'Florence' ? button('Refund','Refund',p.id) : '—'
      ]));
    } else if (tab === 'Rewards') {
      body = `<p class="ca-help">Florence approves eligible rewards. Switch the demo role to Jessie to release or retry a payout.</p>` +
        table(['Participant','Reward','Status','Reference','Action'],members.filter(([,m]) => m.reward).map(([id,m]) => {
          const allowed = role === 'Jessie' && ['Approved','Failed'].includes(m.reward);
          const action = m.reward === 'Failed' ? 'Retry' : 'Release';
          return [user(id),money(c.reward),tag(m.reward) + (m.review ? ' · Review refund' : m.repeated && m.reward === 'Pending' ? ' · Repeated payments' : ''),esc(m.ref || '—'),
            allowed ? button(action,action,id) + (action === 'Release' ? button('Fail','Simulate failure',id) : '') :
              role === 'Florence' && m.reward === 'Pending' ? button('Approve','Approve',id) : '—'];
        }));
    } else if (tab === 'Report') {
      const payments = members.flatMap(([,m]) => m.payments).filter(p => !p.reason);
      const count = state => members.filter(([,m]) => m.reward === state).length;
      body = panel('Telegram report preview',`<div class="ca-copy"><strong>${esc(c.name)} · ${stamp(Date.now())} MYT</strong>
${members.length} opt-ins · ${payments.length} qualifying payments
${money(payments.reduce((n,p) => n + p.amount - p.refund,0))} in eligible spending

${count('Pending')} awaiting review · ${count('Approved')} ready to release
${count('Failed')} failed · ${paid(c)} paid
${money(c.budget - used(c)*c.reward)} remaining budget</div>
<p class="ca-help">Read-only simulation. No messages are sent.</p>`);
    } else body = table(['Time · MYT','By','Activity'],c.log.map(line => [stamp(line.at),user(line.actor),esc(line.text)]));
    return nav + body;
  }
  function formFor(c) {
    const field = (name,label,value,type = 'number',attrs = 'min="0" step="1"') => `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required ${attrs}></label>`;
    const amount = 'min="0.01" step="0.01" max="99999999"';
    return `<form class="operation-form" id="ca-form"><div class="ca-grid">
      ${panel('Campaign setup',`<div class="ca-fields">
        ${field('name','Campaign name',c.name,'text','maxlength="55"')}
        ${field('start','Starts · MYT',c.start,'date','')}${field('end','Ends · MYT',c.end,'date','')}
        <label>Eligible DuitNow merchants<select name="category">${Object.entries(C.categories).map(([k,v]) =>
          `<option value="${k}" ${k === c.category ? 'selected' : ''}>${esc(v)}${C.codes[k] ? ' · ' + C.codes[k].join(', ') : ''}</option>`).join('')}</select></label>
        <label>Merchant exception<select name="exclude"><option value="">None</option>
          <option value="kopi" ${c.exclude === 'kopi' ? 'selected' : ''}>Exclude Kopitiam Lee</option>
          <option value="mydin" ${c.exclude === 'mydin' ? 'selected' : ''}>Exclude Mydin Mart</option></select></label>
        ${field('target','Payments required',c.target,'number','min="1" max="999"')}
        ${field('min','Minimum per payment (RM) · 0 for any amount',c.min/100,'number','min="0" step="0.01"')}
        </div>`)}
      ${panel('Rewards and safeguards',`<div class="ca-fields">
        ${field('reward','Fixed reward (RM)',c.reward/100,'number',amount)}
        ${field('budget','Total budget (RM)',c.budget/100,'number',amount)}
        ${field('limit','Maximum recipients',c.limit,'number','min="1" max="9999999"')}
        ${field('daily','Payments per merchant per day · 0 for unlimited',c.daily)}
        ${field('interval','Minutes between payments · 0 for none',c.interval)}
        <small>One reward per verified user. Florence reviews each payout before Jessie releases it.</small></div>`)}
      </div>${panel('Opt-in terms',`<label>Additional terms<textarea name="terms" required maxlength="1600">${esc(c.terms)}</textarea></label><small>Dates, eligibility, reward and limits are included automatically. Review the full terms before publishing.</small>`)}
      <p role="alert" class="ca-error"></p><div class="ca-actions">${button('Cancel')}<button class="operation-submit">Save draft</button></div></form>`;
  }
  function render() {
    const list = read(), c = list.find(x => x.id === current);
    const title = editing ? 'Campaign setup' : c ? esc(c.name) : 'Spending campaigns';
    const sub = c ? short(c.start) + ' – ' + short(c.end) + ' · MYT' : '3.5.0 · DuitNow QR payments and fixed rewards';
    root.innerHTML = `<header class="operations-header">
      <nav class="operations-breadcrumb"><a href="#overview">Dashboard</a> / ${c || editing ? button('List','Campaigns') : 'Campaigns'}</nav>
      <div class="ca-bar"><div><h2 class="operations-title">${title}</h2><p class="operations-subtitle">${sub}</p></div>
      <div class="ca-actions">${editing ? '' : `<a href="../3.5.0/?scenario=campaign" target="_blank" rel="noopener">Open app ↗</a>
        <label>Demo role <select id="ca-role"><option>Florence</option><option ${role === 'Jessie' ? 'selected' : ''}>Jessie</option></select></label>
        ${!c && role === 'Florence' ? primary('New','+ Create campaign') : ''}`}</div></div></header>
      <div role="status" class="ca-note">${esc(notice)}</div>
      ${editing ? formFor(editing) : c ? detail(c) : overview(list)}
      <dialog class="operation-dialog" id="ca-confirm"></dialog>`;
    notice = '';
  }
  root.addEventListener('submit', e => {
    if (e.target.id !== 'ca-form') return;
    e.preventDefault();
    const list = read(), f = new FormData(e.target), data = {...editing};
    for (const k of ['name','start','end','terms','category','exclude']) data[k] = f.get(k).trim();
    for (const k of ['reward','budget','min']) data[k] = Math.round(Number(f.get(k))*100);
    for (const k of ['daily','interval','target','limit']) data[k] = Number(f.get(k));
    const error = !data.name || !data.terms ? 'Enter a name and terms.' : data.end < data.start || data.end < C.day() ? 'Choose an end date on or after both today and the start date.' :
      data.limit * data.reward > data.budget ? 'Budget must cover all recipients. Increase it to ' + money(data.limit*data.reward) + ' or reduce the recipient limit.' : '';
    if (error) { root.querySelector('.ca-error').textContent = error; return; }
    const idx = list.findIndex(x => x.id === data.id);
    if (idx >= 0 && status(list[idx]) !== 'Draft') { editing = null; notice = 'Published rules are locked.'; return render(); }
    C.log(data,role,'Saved campaign draft');
    if (idx < 0) list.unshift(data);
    else list[idx] = data;
    save(list);
    current = data.id; editing = null; tab = 'Overview'; notice = 'Draft saved. Review the rules before publishing.';
    render();
    root.scrollIntoView({block:'start'});
  });
  root.addEventListener('change', e => {
    if (e.target.id === 'ca-role') { role = e.target.value; render(); }
  });
  root.addEventListener('input',e => {
    if (e.target.type !== 'search') return;
    const q = e.target.value.trim().toLowerCase();
    root.querySelectorAll('tbody tr').forEach(tr => tr.hidden = !tr.textContent.toLowerCase().includes(q));
    root.querySelector('.ca-empty').hidden = !!root.querySelector('tbody tr:not([hidden])');
  });
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-ca]');
    if (!el) return;
    const {ca:action,id} = el.dataset;
    const list = read(), c = list.find(x => x.id === current);
    if (action === 'View' || action === 'List') { current = id; editing = null; tab = 'Overview'; }
    else if (action === 'Tab') tab = id;
    else if (action === 'Cancel') editing = null;
    else if (action === 'History') {
      tab = 'Transactions'; render();
      const input = root.querySelector('input[type=search]');
      input.value = user(id); input.dispatchEvent(new Event('input',{bubbles:true})); return;
    } else if (action === 'New' || action === 'Duplicate') {
      const source = list.find(x => x.id === id);
      editing = {...(source || C.template('','',10,8800,8800)),id:crypto.randomUUID(),name:source ? source.name + ' copy' : '',
        state:'Draft',demo:false,members:{},log:[],start:C.date(0),end:C.date(30)};
    } else if (action === 'Edit') editing = c;
    else if (c) {
      const dialog = root.querySelector('dialog');
      const p = people(c).flatMap(([,m]) => m.payments).find(x => x.id === id);
      const max = p && (p.amount-p.refund)/100;
      const desc = action === 'Refund' ? `<label>Refund amount (RM)<input name="amount" required type="number" min=".01" max="${max}" value="${max}" step=".01"></label><p>Progress will be recalculated for this payment.</p>`
        : id ? `<p>${user(id)} · ${money(c.reward)} in MYRT</p>${action === 'Approve' && c.members[id].repeated ? '<p>Repeated payments detected. Confirm only after checking the payment history.</p>' : ''}`
        : `<p>${esc(c.name)} · ${action === 'Publish' ? 'Publishing locks the rules and terms.' : action === 'End' ? 'This cannot be reopened.' : 'Existing progress will be kept.'}</p>`;
      dialog.innerHTML = `<form class="operation-form"><h2>${action === 'Fail' ? 'Simulate payout failure' : action}${id ? '' : ' campaign'}?</h2>${desc}<div class="ca-actions"><button type="button" class="ca-btn">Cancel</button><button class="operation-submit">Confirm</button></div></form>`;
      dialog.querySelector('button').onclick = () => dialog.close();
      dialog.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const latest = read(), live = latest.find(x => x.id === current);
        if (!live || JSON.stringify(live) !== JSON.stringify(c)) { notice = 'Campaign changed. Check the latest details and try again.'; return render(); }
        if (action === 'Refund') C.refund(latest,id,Math.round(Number(dialog.querySelector('input').value)*100));
        else if (id) C.payout(live,id,action,role);
        else {
          live.state = {Publish:'Published',Pause:'Paused',Resume:'Published',End:'Ended'}[action];
          C.log(live,role,action + ' campaign');
        }
        save(latest); notice = 'Campaign updated. See Activity log for details.'; render();
      };
      dialog.showModal(); return;
    }
    render();
  });
  window.addEventListener('storage',e => {
    if (e.key === C.key && !editing && !root.querySelector('dialog[open]')) render();
  });
  render();
})();
