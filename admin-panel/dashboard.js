const sections = [
  ['Dashboard', ['Dashboard', 'Badge Verification', 'Broadcast Notification', 'Announcement Push', 'Behavior Analytics', 'Finance Analytics']],
  ['Users', ['User List', 'User Update Request', 'Reported User']],
  ['Content', ['Feed List', 'Reported Feed']],
  ['Referrals', ['Referral List']],
  ['Service Management', ['Service Categories', 'Host Management', 'Featured Service', 'Service Management', 'Booking Management', 'Reported Review', 'Meet Setting']],
  ['Experience Management', ['Experience Categories', 'Experience Management']],
];
const links = new Map([['Dashboard', '#overview'], ['Referral List', '#merchant-referral']]);
const badges = new Set(['Badge Verification', 'Feed List', 'Reported Feed']);
document.getElementById('admin-nav').innerHTML = sections.map(([title, items]) => `
  <details class="sidebar-group" open><summary>${title}<i class="chevron down" aria-hidden="true"></i></summary>
    ${items.map(item => {
      const body = `<img src="../design-system/assets/Icons/profile.svg" alt="">${item}${badges.has(item) ? '<span class="sidebar-count">99+</span>' : ''}`;
      return links.has(item) ? `<a class="sidebar-item" href="${links.get(item)}">${body}</a>` : `<span class="sidebar-item">${body}</span>`;
    }).join('')}
  </details>`).join('');

const metrics = document.getElementById('admin-metrics');
const position = document.getElementById('metric-position');
metrics.innerHTML = ['Total Accounts', 'Total Host', 'Total Services', 'Service Book', 'Total Experiences', 'Bookings'].map(label =>
  `<article class="metric-card"><b>1,000</b><span>${label}<i class="chevron" aria-hidden="true"></i></span></article>`).join('');
metrics.addEventListener('scroll', () => {
  const extent = metrics.scrollWidth - metrics.clientWidth;
  position.value = extent ? (metrics.scrollLeft / extent) * 100 : 0;
});
position.addEventListener('input', () => { metrics.scrollLeft = (metrics.scrollWidth - metrics.clientWidth) * Number(position.value) / 100; });
document.querySelectorAll('[data-scroll-metrics]').forEach(button => button.addEventListener('click', () => {
  metrics.scrollBy({left: Number(button.dataset.scrollMetrics) * 258, behavior: 'smooth'});
}));

const range = n => Array.from({length:n}, (_, index) => index);
const chart = (viewBox, label, children) => `<svg class="dashboard-chart" viewBox="${viewBox}" role="img" aria-label="${label}">${children}</svg>`;
const axisText = (x, y, text, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" fill="#72777a">${text}</text>`;
const accounts = [10, 5, 0, 0, 8, 1, 0, 0, 3, 0];
const profiles = [9, 5, 0, 0, 4, 1, 0, 0, 3, 0];
const x = i => 69 + i * 65.5;
const y = value => 248 - value * 23.8;
const series = (values, color) => `<polyline stroke="${color}" points="${values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>` +
  values.map((value, i) => `<circle cx="${x(i)}" cy="${y(value)}" r="4.5" fill="${i === 4 ? color : 'white'}" stroke="${color}"><title>${10+i} February: ${value}</title></circle>`).join('');
document.getElementById('accounts-chart').innerHTML = chart('0 0 691 297', 'New accounts and profiles from 10 to 19 February 2026', `
  ${range(11).map(value => `<line x1="63" x2="659" y1="${y(value)}" y2="${y(value)}" stroke="#e2e2e2"/>${axisText(45,y(value)+4,value,'end')}`).join('')}
  ${range(10).map(i => `<line x1="${x(i)}" x2="${x(i)}" y1="10" y2="248" stroke="${i === 4 ? '#adadad' : '#e2e2e2'}"/>${axisText(x(i),272,`${10+i} Feb`)}`).join('')}
  ${series(accounts, '#d400f5')}${series(profiles, '#0876ff')}
  <g transform="translate(339 62)"><rect width="135" height="86" rx="7" fill="white" stroke="#ddd"/>
  <text x="8" y="22" font-size="14" font-weight="700" fill="#0b171e">14 February 2026</text>
  <circle cx="14" cy="44" r="4" stroke="#d400f5"/><circle cx="14" cy="69" r="4" stroke="#0876ff"/>
  <text x="30" y="48" font-size="12" fill="#0b171e">Accounts: 8</text>
  <text x="30" y="73" font-size="12" fill="#0b171e">Profiles: 4</text></g>
  <text x="11" y="140" transform="rotate(-90 11 140)" text-anchor="middle" font-size="10" fill="#72777a">Total</text>
  <text x="346" y="294" text-anchor="middle" font-size="10" fill="#72777a">Date of Sign Up</text>`);

const categoryColors = ['#f9ab90', '#f96e80', '#966ab7'];
const distributions = {
  age: {names:['25 - 35', '> 35', '< 25'], weights:[25, 46, 29], labels:['32%', '32%', '32%'], counts:[143, 143, 143]},
  gender: {names:['Women', 'Men', 'Other'], weights:[45, 45, 10], labels:['45%', '45%', '10%'], counts:[193,193,43]},
  country: {names:['Malaysia', 'Singapore', 'Other'], weights:[42, 32, 26], labels:['42%', '32%', '26%'], counts:[180,137,112]},
};
function drawDistribution(key) {
  const {names, weights, labels, counts} = distributions[key];
  const circle = document.getElementById('users-chart');
  let start = 0;
  circle.innerHTML = '';
  const slices = weights.map((weight, i) => {
    const angle = (start + weight / 2) * Math.PI / 50;
    const label = document.createElement('span');
    label.className = 'pie-label';
    label.style.left = `${50 + 29 * Math.sin(angle)}%`;
    label.style.top = `${50 - 28 * Math.cos(angle)}%`;
    label.textContent = labels[i];
    const count = document.createElement('small');
    count.textContent = `${counts[i]} users`;
    label.append(count);
    circle.append(label);
    const slice = `${categoryColors[i]} ${start}% ${start + weight}%`;
    start += weight;
    return slice;
  });
  circle.style.background = `conic-gradient(${slices.join(',')})`;
  circle.setAttribute('aria-label', names.map((name, i) => `${name}: ${counts[i]} users`).join(', '));
  document.getElementById('users-legend').innerHTML = [2,0,1].map(i => `<span><i style="--key:${categoryColors[i]}"></i>${names[i]}</span>`).join('');
}
const filters = [...document.querySelectorAll('[data-distribution]')];
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  drawDistribution(button.dataset.distribution);
}));
drawDistribution('age');

const countryBars = [49,22,36,53,10,36,64,41,28,49,10,41,36,28,10,41,64,28,49];
const barColors = ['#8875ff', '#ff928a', '#36bed5'];
const barTones = [0,1,0,1,2,0,2,1,2,0,2,1,0,2,2,1,2,2,0];
document.getElementById('country-chart').innerHTML = chart('0 0 1072 322', 'Sample user distribution across countries', `
  ${range(6).map(i => `<line x1="30" x2="1072" y1="${317-i*62.8}" y2="${317-i*62.8}" stroke="#d4d9e4" stroke-dasharray="2 2"/>${axisText(24,Math.max(12,321-i*62.8),i*20,'end')}`).join('')}
  ${countryBars.map((value,i) => {
    const left = 30 + i * 55;
    const height = value * 3.14;
    const color = barColors[barTones[i]];
    return `<rect x="${left}" y="3" width="51" height="314" fill="#edf0f7" opacity=".82"/><rect x="${left}" y="${317-height}" width="51" height="${height}" fill="${color}" opacity=".58"/><rect x="${left}" y="${317-height}" width="51" height="3" fill="${color}"/>`;
  }).join('')}
  <line x1="30" x2="1072" y1="317" y2="317" stroke="#a7a7a7"/>`);
document.getElementById('country-legend').innerHTML = ['Chinese','Singapore','Thailand','Vietnam','Korean','Malaysia','Indonesia','Myanmar'].map((name,i) =>
  `<span><i style="--key:${barColors[i === 1 ? 0 : i === 5 ? 1 : 2]}"></i>${name}</span>`).join('');
window.dispatchEvent(new Event('admin-navigation-ready'));
