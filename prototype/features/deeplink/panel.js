function installDeeplinkPanel({jump, closeP, app, params}) {
  const form = document.getElementById('deeplinkOptions');
  const {scenario, source, account, state, condition} = form.elements;
  const platformButtons = form.querySelectorAll('[data-platform]');
  const links = app.YouAppLinks;
  let platform = params.get('platform') === 'ios' ? 'ios' : 'android';
  let path = params.get('path');
  const custom = path && links.resolve(path);
  const groups = new Map();
  for (const item of window.YouAppDeeplinks) {
    if (!groups.has(item.group)) {
      const group = document.createElement('optgroup');
      group.label = item.group;
      groups.set(item.group, group);
      scenario.append(group);
    }
    groups.get(item.group).append(new Option(item.name, item.id));
  }
  function choose(select, value) {
    select.value = value;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
  }
  choose(scenario, custom?.id || params.get('scenario') || 'service');
  for (const field of [source, account, state]) choose(field, params.get(field.name));
  function conditions(selected) {
    const id = scenario.value;
    const choices = {valid:'Valid'};
    if (id.endsWith('group')) Object.assign(choices, {member:'Already a member', kyc:'KYC required', reset:'Invite reset'});
    if (id.startsWith('packet-')) Object.assign(choices, {claimed:'Already claimed', exhausted:'Fully claimed'});
    if (id.startsWith('ref-') || id === 'profile-qr') Object.assign(choices, {
      same:'Same referrer', linked:'Different referrer', unverified:'KYC pending',
    });
    Object.assign(choices, {expired:'Expired', unavailable:'Deleted or unavailable', invalid:'Invalid link', restricted:'Access restricted', offline:'Offline · retry'});
    condition.replaceChildren(...Object.entries(choices).map(([key, label]) => new Option(label, key)));
    choose(condition, selected);
  }
  conditions((path && !custom) || (!path && params.has('scenario') && params.get('scenario') !== scenario.value) ? 'invalid' : params.get('condition'));
  document.getElementById('deeplinkCases').hidden = false;
  function preview(open) {
    const chat = ['personal','group','booking'].includes(source.value);
    account.parentElement.hidden = chat;
    state.parentElement.hidden = chat || account.value === 'install';
    platformButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.platform === platform)));
    const item = path && custom || window.YouAppDeeplinks.find(entry => entry.id === scenario.value);
    const handoff = chat ? 'In-app navigation' : platform === 'ios' ? 'iOS Universal Link' : 'Android App Link';
    document.getElementById('deeplinkHint').textContent = `${item.group} · ${handoff} simulation. ${item.location}`;
    const options = {platform, scenario:item.id, source:source.value, condition:condition.value,
      account:chat ? 'signed-in' : account.value, state:chat ? 'foreground' : state.value};
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(options)) url.searchParams.set(key, value);
    if (!path) url.searchParams.delete('path');
    if (open) url.searchParams.set('open', '1'); else url.searchParams.delete('open');
    history.replaceState(null, '', url);
    jump('discover');
    links.preview(item, options, open);
  }
  form.addEventListener('change', event => {
    if (event.target === scenario) {
      path = null;
      conditions(condition.value);
    }
    preview(false);
  });
  platformButtons.forEach(button => button.onclick = () => {
    platform = button.dataset.platform;
    preview(false);
  });
  form.querySelector('[data-preview]').onclick = () => { preview(false); closeP(); };
  form.onsubmit = event => { event.preventDefault(); preview(true); closeP(); };
  preview(params.get('open') === '1');
}
