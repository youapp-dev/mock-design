(() => {
  const series = [5, 1, 6, 0, 0, 1, 0, 0, 0, 1];
  const x = i => 102 + i * 81;
  const y = value => 348 - value * 47;
  const curve = series.slice(1).map((value, i) => {
    const midpoint = (x(i) + x(i + 1)) / 2;
    return `C${midpoint} ${y(series[i])},${midpoint} ${y(value)},${x(i+1)} ${y(value)}`;
  }).join(' ');
  const axis = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${value}</text>`;
  const svg = (box, label, content) => `<svg class="dashboard-chart" viewBox="${box}" role="img" aria-label="${label}">${content}</svg>`;

  document.getElementById('accounts-chart').innerHTML = svg('0 0 864 426', 'New profiles from November 25 to December 4, 2026', `
    <text x="425" y="21" text-anchor="middle" font-weight="700">Summary Total New Profile</text>
    <rect x="378" y="43" width="42" height="14" fill="#2d9fec"/><text x="426" y="54">Profiles</text>
    ${Array.from({length:7}, (_, i) => `<line x1="102" x2="831" y1="${y(i)}" y2="${y(i)}"/>${axis(91,y(i)+4,i,'text-anchor="end"')}`).join('')}
    ${series.map((value,i) => {
      const day = i < 6 ? `${25+i} November` : `${i-5} December`;
      return `<line x1="${x(i)}" x2="${x(i)}" y1="66" y2="348"/>${axis(x(i),369,day+' 2026',`text-anchor="end" transform="rotate(-15 ${x(i)} 369)"`)}`;
    }).join('')}
    <path d="M${x(0)} ${y(series[0])} ${curve}" fill="none" stroke="#2d9fec" stroke-width="3"/>
    ${series.map((value,i) => `<circle cx="${x(i)}" cy="${y(value)}" r="5" fill="${i === 9 ? '#ffed26' : '#2d9fec'}" stroke="#2d9fec"><title>${value} new profiles</title></circle>`).join('')}
    ${axis(468,416,'Date of Sign-up','text-anchor="middle"')}
    ${axis(72,210,'Total','text-anchor="middle" transform="rotate(-90 72 210)"')}`);

  document.getElementById('users-chart').innerHTML = svg('0 0 344 344', 'Gender distribution, 62 percent male and 38 percent female', `
    <path d="M172 172V2a170 170 0 1 1-113 297Z" fill="#ffdee4" stroke="#ff5379" stroke-width="2"/>
    <path d="M172 172 59 299A170 170 0 0 1 172 2Z" fill="#d4eafa" stroke="#329ff3" stroke-width="2"/>`);
  document.getElementById('users-legend').innerHTML =
    '<span><i style="--key:#ffdee4;--stroke:#ff5379"></i>Male</span><span><i style="--key:#d4eafa;--stroke:#329ff3"></i>Female</span>';

  const countries = 'Malaysia|Indonesia|Singapore|Thailand|China|United States|India|Taiwan|Viet Nam|Australia|Japan|Brazil|Hong Kong|Nigeria|United Kingdom|Yemen|Philippines|Cambodia|Germany|South Korea|France|Pakistan|Italy|Bangladesh|Canada|Netherlands|United Arab Emirates|Saudi Arabia|Viet Nam|Lao People’s Democratic Republic|Myanmar|Poland|Spain|Egypt|Sri Lanka|Ireland|Brunei Darussalam|Romania|South Africa|Mexico|Uganda|Russian Federation|Kenya|Ghana|United States of America|Sweden|Morocco|New Zealand|Israel|Austria|Uzbekistan|Chile|Iraq|Bahrain|Tunisia|Portugal|Algeria|Palestine|Iran|Nepal|Tanzania|Finland|Norway|Belgium|Argentina|Switzerland|Armenia|Serbia|Colombia|Somalia|Luxembourg|Bulgaria|Croatia|Malawi|Ukraine|Czechia|Gambia|Peru|Hungary|Macao|Congo|Denmark|Oman|Ecuador|Ethiopia|Mongolia|Chad|Korea, Republic of|Azerbaijan|Iceland|Namibia|Maldives|Afghanistan|Bolivia|Sudan|Greece|Qatar|Kuwait|Slovakia|Estonia|Slovenia|Lithuania|Latvia|Uruguay|Paraguay'.split('|');
  const values = [61.4, 15.2, 10, 2.5, 1.4, 1.1, .8, .7, .65, .45, .32, .3, .27, .2, .17, .14];
  const colors = ['#ff88a3','#77c5f4','#ffdb79','#75cfd4','#ae8afa','#ffb875','#c8cdd2','#8f97fa','#64bb7b'];
  const width = 80 + countries.length * 16;
  const bottom = 432;
  const grid = Array.from({length:8}, (_, i) => {
    const height = bottom - i * 55;
    return `<line x1="70" x2="${width}" y1="${height}" y2="${height}"/>${axis(60,height+4,i*10+'%','text-anchor="end"')}`;
  }).join('');
  const bars = countries.map((country,i) => {
    const left = 70 + i * 16;
    const value = values[i] ?? Math.max(.01, .12 * (countries.length - i) / countries.length);
    const height = value * 5.5;
    return `<line x1="${left}" x2="${left}" y1="47" y2="${bottom}"/>
      <rect x="${left+2}" y="${bottom-height}" width="12" height="${height}" fill="${colors[i%colors.length]}"><title>${country}: ${value.toFixed(2)}%</title></rect>
      ${axis(left+9,bottom+12,country,`text-anchor="end" transform="rotate(-90 ${left+9} ${bottom+12})"`)}`;
  }).join('');
  document.getElementById('country-chart').innerHTML = svg(`0 0 ${width} 600`, 'Percentage of users by country', `
    <text x="1540" y="32" text-anchor="end" font-size="16" font-weight="700">Total User Distribution by Country</text>
    ${grid}${bars}${axis(24,239,'Percentage (%)','text-anchor="middle" transform="rotate(-90 24 239)"')}${axis(width/2,582,'Countries','text-anchor="middle"')}`);
})();
