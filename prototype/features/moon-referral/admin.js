(() => {
  const panel = document.getElementById('merchantReferralAdmin');
  if (!panel) return;

  const api = () => document.getElementById('w2').contentWindow.__moonReferral;
  const merchant = panel.querySelector('[data-merchant-picker]');
  const group = panel.querySelector('[data-merchant-group]');
  const status = panel.querySelector('[data-merchant-status]');
  const format = cents => (cents / 100).toFixed(2) + ' MYRT';
  const date = at => new Date(at).toLocaleString('en-MY', {dateStyle:'medium', timeStyle:'short'});
  const item = text => Object.assign(document.createElement('li'), {textContent:text});

  function refresh() {
    const model = api()?.admin(merchant.value);
    if (!model) return;
    const {pool, funding, users, changes} = model;
    const selectedMerchant = merchant.value;
    merchant.replaceChildren(...model.merchantIds.map(id => new Option(id, id)));
    if (model.merchantIds.includes(selectedMerchant)) merchant.value = selectedMerchant;
    panel.querySelector('[data-merchant-account]').textContent =
      `${model.merchant.name || 'Moon'} · Manual KYB confirmed${model.merchant.email ? ' · ' + model.merchant.email : ''}`;
    panel.querySelector('[data-merchant-pool]').textContent =
      `Funded ${format(pool.funded)} · Reserved ${format(pool.reserved)} · Distributed ${format(pool.distributed)} · Available ${format(pool.available)}`;
    panel.querySelector('[data-merchant-funding]').replaceChildren(...funding.map(entry =>
      item(`${format(entry.cents)} · ${date(entry.at)} · ${entry.id}`)));

    const selected = group.value;
    const groups = [...new Set([merchant.value, ...Object.values(users).map(user => user.group)])].sort();
    group.replaceChildren(new Option('All groups', ''), ...groups.map(value => new Option(value, value)));
    if (groups.includes(selected)) group.value = selected;
    const rows = Object.entries(users).filter(([, user]) => !group.value || user.group === group.value).map(([id, user]) => {
      const entry = user.packet;
      const state = entry?.txHash ? `Opened · 8.88 MYRT · Gas ${format(entry.gas ?? 0)} · Debited ${format(entry.deduction ?? 888)}`
        : entry && Date.now() >= entry.expiresAt ? 'Expired · Reservation released'
        : entry ? `Delivered · ${format(entry.reservation ?? 888)} reserved`
        : user.outcome === 'empty' ? 'Pool empty' : user.outcome === 'expired' ? 'Expired' : 'Awaiting Hi in chat';
      const row = item(`${id} · ${user.group} · ${state}`);
      if (entry?.txHash) {
        const hash = document.createElement('p');
        hash.textContent = `Demo TxHash ${entry.txHash}`;
        hash.style.overflowWrap = 'anywhere';
        row.append(hash);
      }
      const form = document.createElement('form');
      const label = document.createElement('label');
      label.textContent = 'Move to referral group ';
      const target = document.createElement('input');
      target.required = true;
      target.maxLength = 32;
      label.append(target);
      const button = Object.assign(document.createElement('button'), {type:'submit', textContent:'Move'});
      form.append(label, button);
      form.onsubmit = async event => {
        event.preventDefault();
        const changed = await api().reassign(id, target.value.trim().toLowerCase());
        status.textContent = changed ? 'Referral group updated.' : 'Enter a different group using letters, numbers, hyphens, or underscores.';
        if (changed) refresh();
      };
      row.append(form);
      return row;
    });
    panel.querySelector('[data-merchant-users]').replaceChildren(...(rows.length ? rows : [item('No users in this group yet.')]));
    panel.querySelector('[data-merchant-changes]').replaceChildren(...changes.map(entry =>
      item(`${entry.id} · ${entry.from} → ${entry.to} · ${date(entry.at)}`)));
  }

  panel.querySelector('[data-merchant-deposit]').onsubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const changed = await api()?.deposit(form.elements.amount.value, merchant.value);
    status.textContent = changed ? 'Simulated deposit recorded.' : 'Enter a valid amount.';
    if (changed) { form.reset(); refresh(); }
  };
  panel.querySelector('[data-merchant-provision]').onsubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const id = data.get('id').trim().toLowerCase();
    const changed = await api()?.provision({id, name:data.get('name').trim(), email:data.get('email').trim(),
      confirmed:data.has('confirmed')});
    status.textContent = changed ? 'Demo merchant created.' : 'Use a new merchant username and confirm manual KYB.';
    if (changed) {
      refresh();
      merchant.value = id;
      group.value = '';
      refresh();
      form.reset();
    }
  };
  merchant.onchange = () => { group.value = ''; refresh(); };
  group.onchange = refresh;
  panel.addEventListener('toggle', () => { if (panel.open) refresh(); });
  window.addEventListener('storage', event => {
    if (panel.open && event.key === 'youapp-merchant-referral-3.4.0') refresh();
  });
})();
