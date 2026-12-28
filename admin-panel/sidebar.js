(() => {
  const groups = [
    ['Main Menu', [['Dashboard','dashboard','#overview'],['Badge Verification','verified','#badge-verification'],['Broadcast Notification','bell','#broadcast'],['Broadcast Message','chat'],['Behavior Analytics','activity'],['Announcement Push','announcement']]],
    ['Engineering', [['Tech Timeline','calendar','../timeline/']]],
    ['Users', [['User List','profile'],['User Update Request','clipboard'],['Reported user','warning']]],
    ['Content', [['Feed List','feed'],['Reported Feed','warning']]],
    ['Referrals', [['Referral List','users','#merchant-referral']]],
    ['Merchant Management', [['Merchant Management','building','#features'],['Merchant Applications','checklist']]],
    ['Service Management', [['Service Categories','tree'],['Host Management','user-star'],['Featured Host','coins'],['Service Management','box'],['Reported Service','warning'],['Booking Management','calendar'],['Reported Review','star'],['Meet Setting','settings']]],
    ['Experience Management', [['Experience Categories','tree'],['Experience Management','sparkles'],['Reported Experience','warning'],['Booking Management','calendar'],['Reported Review','star'],['Experience Setting','settings']]],
    ['Venue', [['Venue Categories','tag'],['Venue List','location']]],
    ['Retentions', [['Campaigns','gift','#campaigns'],['Banner Promotions','megaphone'],['In-app Banner','gift'],['Promo Code','tag']]],
    ['Finance Management', [['Profit Overview','trend'],['Scan Pay & Gas','qr'],['User Wallets & Top-up','wallet'],['Merchant Cashback','coins'],['Elite & Membership','crown'],['Purchase List','bag'],['Withdrawal List','withdraw'],['User Live Asset Holding','bank'],['Payment Method Fee','card'],['Setting','wallet-settings']]],
    ['Tier Management', [['Subscriptions','diamond'],['SVIP Applications','checklist'],['Tier & Fee Settings','crown']]],
    ['Elite Management', [['Elite List','crown'],['Elite Levels','star'],['Elite Applications','checklist']]],
    ['Reward Management', [['Reward Setting','coins'],['Reward Issuance','reward']]],
    ['Local Operator', [['Local Market Operator','building'],['Operator List','users'],['Roles and Permissions','shield']]],
    ['Administration Panel', [['Log History','history'],['Offensive Words','shield-alert'],['Interest Words','sparkles'],['Contact Us Setting','comment'],['Blacklist IP Address','shield-alert'],['Report Feedback','chat']]],
  ];
  const shapes = {
    dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    activity:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
    announcement:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M7 11h10m-10 4h6"/>',
    clipboard:'<path d="M8 5H5v16h14V5h-3"/><rect x="8" y="3" width="8" height="5" rx="1.5"/>',
    checklist:'<path d="M8 5H5v16h14V5h-3"/><rect x="8" y="3" width="8" height="5" rx="1.5"/><path d="m9 14 2 2 4-4"/>',
    warning:'<path d="M11 3.7a1.2 1.2 0 0 1 2 0l8 15A1.2 1.2 0 0 1 20 20H4a1.2 1.2 0 0 1-1-1.3Z"/><path d="M12 9v4m0 3v.1"/>',
    feed:'<rect x="5" y="3" width="14" height="6" rx="1"/><rect x="3" y="12" width="18" height="6" rx="1"/><path d="M3 21h18"/>',
    users:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m1-17a3 3 0 0 1 0 6m2 4c2 .8 3 2.4 3 5v2"/>',
    building:'<path d="M8 3h9v18H8zM3 11h5v10H3zm14-3h4v13h-4M11 7h3m-3 4h3m-3 4h3"/>',
    tree:'<path d="M3 3v15a2 2 0 0 0 2 2h3M3 10h5"/><path d="M11 4h4l2 2h4v5H11zm0 11h4l2 2h4v5H11z"/>',
    coins:'<circle cx="8" cy="8" r="5"/><path d="M16 7a6 6 0 1 1-8 8m0-9v4"/>',
    box:'<path d="m12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-9 5v10"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    sparkles:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4ZM5 2v5M2.5 4.5h5m12 12v5m-2.5-2.5h5"/>',
    tag:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7" cy="7" r="1"/>',
    megaphone:'<path d="m3 10 17-5v12L3 13zm3 4 2 5h3l-1-4m10-6h2m-2 4h2"/>',
    gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9m-7-4v13m0-13H9c-5 0-4-7 0-5 1 .5 2 2.5 3 5Zm0 0h3c5 0 4-7 0-5-1 .5-2 2.5-3 5Z"/>',
    trend:'<path d="m3 17 6-6 4 4 8-8m-5 0h5v5"/>',
    withdraw:'<path d="M3 19h18m-18-4 6-6 4 4 7-7m-5 0h5v5"/>',
    qr:'<path d="M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0h3v3h3v3h-6z"/>',
    wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h16m2 4h-6v4h6m-3-2h.1"/>',
    card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-14 6h5"/>',
    'wallet-settings':'<path d="M18 8V5H3v14h8M3 8h15"/><circle cx="17" cy="15" r="4"/><path d="M17 13v4m-2-2h4"/>',
    crown:'<path d="m2 6 5 4 5-6 5 6 5-4-3 11H5zm3 14h14"/>',
    diamond:'<path d="M2 9 7 3h10l5 6-10 12Zm0 0h20M7 3l5 18 5-18"/>',
    reward:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v12"/>',
    shield:'<path d="m12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5Z"/>',
    'shield-alert':'<path d="m12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5Zm0 5v5m0 3v.1"/>',
    history:'<path d="M3 5v5h5M3 10a9 9 0 1 1 1 7m8-10v5l3 2"/>',
  };

  function icon(name) {
    return shapes[name]
      ? `<svg class="sidebar-icon" viewBox="0 0 24 24" aria-hidden="true">${shapes[name]}</svg>`
      : `<span class="sidebar-icon sidebar-icon-mask" style="--sidebar-icon:url('../design-system/assets/Icons/${name}.svg')" aria-hidden="true"></span>`;
  }

  const nav = document.getElementById('admin-nav');
  nav.innerHTML = groups.map(([title, items]) => `
    <details class="sidebar-group" open><summary><span>${title}</span><i class="chevron down" aria-hidden="true"></i></summary>
      ${items.map(([label, symbol, href]) => {
        const content = `${icon(symbol)}<span class="sidebar-label">${label}</span>`;
        return href
          ? `<a class="sidebar-item" href="${href}" title="${label}">${content}</a>`
          : `<span class="sidebar-item" title="${label}">${content}</span>`;
      }).join('')}
    </details>`).join('') + '<p class="sidebar-empty" role="status" hidden>No matching menu items.</p>';

  const search = document.getElementById('admin-menu-search');
  const groupNodes = [...nav.querySelectorAll('.sidebar-group')];
  const collapse = document.querySelector('.sidebar-collapse');
  const workspace = document.querySelector('.workspace');
  let savedGroups;

  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    if (query && !savedGroups) savedGroups = groupNodes.map(group => group.open);
    let hasMatches = false;
    groupNodes.forEach((group, i) => {
      const items = [...group.querySelectorAll('.sidebar-item')];
      const groupMatches = group.querySelector('summary').textContent.toLowerCase().includes(query);
      items.forEach(item => { item.hidden = !groupMatches && !item.textContent.toLowerCase().includes(query); });
      group.hidden = items.every(item => item.hidden);
      hasMatches ||= !group.hidden;
      if (query && !group.hidden) group.open = true;
      else if (!query && savedGroups) group.open = savedGroups[i];
    });
    if (!query) savedGroups = null;
    nav.querySelector('.sidebar-empty').hidden = hasMatches;
    nav.scrollTop = 0;
  });
  function setCollapsed(collapsed) {
    workspace.classList.toggle('sidebar-collapsed', collapsed);
    collapse.setAttribute('aria-expanded', String(!collapsed));
    collapse.setAttribute('aria-label', collapsed ? 'Expand side menu' : 'Collapse side menu');
    if (collapsed && search.value) {
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
  }
  collapse.addEventListener('click', () => setCollapsed(!workspace.classList.contains('sidebar-collapsed')));
  document.addEventListener('keydown', event => {
    if (workspace.hidden || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    setCollapsed(false);
    search.focus();
  });
  window.dispatchEvent(new Event('admin-navigation-ready'));
})();
