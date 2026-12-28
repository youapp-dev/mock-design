const form = document.querySelector('.login-form');
const password = document.getElementById('password');
const toggle = document.getElementById('toggle-password');
const login = document.querySelector('.login');
const workspace = document.querySelector('.workspace');
const title = document.getElementById('workspace-title');
const scenarios = document.querySelector('.admin-scenarios');
const views = {overview:'Dashboard Overview', broadcast:'Broadcast Notification', 'badge-verification':'Badge Verification', features:'Features', 'merchant-referral':'Merchant Referral'};
const session = 'youapp-admin-demo-session';
views.campaigns = 'Spending campaigns';

function render(focus = false) {
  const route = location.hash.slice(1);
  const signedIn = sessionStorage.getItem(session) === 'active';
  const view = Object.hasOwn(views, route) ? route : 'overview';
  login.hidden = signedIn;
  workspace.hidden = !signedIn;
  document.body.classList.toggle('is-signed-in', signedIn);
  for (const key of Object.keys(views)) document.getElementById('admin-' + key).hidden = key !== view;
  title.textContent = views[view];
  for (const link of workspace.querySelectorAll('.workspace-nav a')) {
    const current = '#' + view;
    if (link.hash === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (focus) (signedIn ? title : document.getElementById('email')).focus();
}

function openScenario(view) {
  if (view === 'login') {
    sessionStorage.removeItem(session);
    form.reset();
    setPasswordVisibility(false);
  } else {
    sessionStorage.setItem(session, 'active');
  }
  scenarios.open = false;
  workspace.querySelector('.admin-profile').open = false;
  workspace.querySelector('.sidebar-account').open = false;
  if (location.hash === '#' + view) render(true);
  else location.hash = view;
}

function setPasswordVisibility(visible) {
  password.type = visible ? 'text' : 'password';
  toggle.setAttribute('aria-pressed', String(visible));
  toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
}

toggle.addEventListener('click', () => setPasswordVisibility(password.type === 'password'));

form.addEventListener('submit', event => {
  event.preventDefault();
  password.value = '';
  setPasswordVisibility(false);
  openScenario(location.hash === '#campaigns' ? 'campaigns' : 'overview');
});

document.querySelectorAll('[data-admin-scenario]').forEach(button => {
  button.addEventListener('click', () => openScenario(button.dataset.adminScenario));
});
window.addEventListener('hashchange', () => render(true));
window.addEventListener('admin-navigation-ready', () => render());
render();
