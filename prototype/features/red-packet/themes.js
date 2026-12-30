const festivePackets = weeklyReview || prototypeRelease === '3.5.0';
const redPacketThemes = Object.freeze({
  ...(festivePackets ? {christmas: {name:'Christmas', preview:'#a80e18,#bd1823', scene:'#7e0610,#d8222c,#7e0610', sheet:'#fff6f1,#fdedee', card:'#e83443,#b5121b'}} : {}),
  red: {name:'Red', preview:'#fff0ec,#ffe3e6', scene:'#770b1a,#bf1d2b,#790c1d', sheet:'#fff6f0,#ffe4e6', card:'#e83443,#b5122b'},
  raya: {name:'Raya', preview:'#ecfbf2,#ddf5e8', scene:'#084534,#148657,#084534', sheet:'#f3fcf4,#daf5e8', card:'#169762,#086442'},
  deepavali: {name:'Deepavali', preview:'#f6eeff,#ffebd9', scene:'#2e105b,#6d269a,#2e105b', sheet:'#fff8f0,#f0e3ff', card:'#8849c8,#4f1987'},
  birthday: {name:'Birthday', preview:'#fff0f7,#f4efff', scene:'#6f1b50,#a93376,#67174e', sheet:'#fff7fc,#f8e6fa', card:'#c03e83,#90225e'},
  youapp: {name:'YouApp', preview:'#f4efff,#e9e0fb', scene:'#221052,#513095,#251056', sheet:'#fbf8ff,#eae0fa', card:'#754db4,#44238c'},
});

// Keep the artwork with its packet so editing the next draft cannot change a sent one.
class CustomPacketTheme {
  constructor(color, artwork) {
    this.name = 'Custom';
    this.color = color;
    this.artwork = artwork;
    const dark = `color-mix(in srgb, ${color} 58%, #170d31)`;
    const tint = `color-mix(in srgb, ${color} 25%, white)`;
    this.preview = `${tint},${color}`;
    this.scene = `${dark},${color},${dark}`;
    this.sheet = `#fff,${tint}`;
    this.card = [dark, `color-mix(in srgb, ${color} 38%, #170d31)`];
    this.src = artwork || this.profileEnvelope();
    Object.freeze(this);
  }

  profileEnvelope() {
    const profile = HOSTS.elsa;
    const picture = IMG[profile.av] || IMG.avatar;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="300" viewBox="0 0 240 300">
      <defs>
        <linearGradient id="shade" x2="0" y2="1"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".58"/></linearGradient>
        <clipPath id="photo"><circle cx="120" cy="123" r="51"/></clipPath>
      </defs>
      <rect width="240" height="300" rx="26" fill="${this.color}"/>
      <rect width="240" height="300" rx="26" fill="url(#shade)"/>
      <path d="M0 64Q120 180 240 64" fill="none" stroke="#ffdc90" stroke-width="4"/>
      <circle cx="120" cy="123" r="56" fill="#ffdc90"/>
      <image href="${picture}" x="69" y="72" width="102" height="102" preserveAspectRatio="xMidYMid slice" clip-path="url(#photo)"/>
      <text x="120" y="234" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="22" fill="white">${esc(profile.name)}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
}

function redPacketTheme(value) {
  if (value instanceof CustomPacketTheme) return value;
  return Object.hasOwn(redPacketThemes, value) ? value : 'red';
}

function redPacketDesign(value) {
  const theme = redPacketTheme(value);
  return theme instanceof CustomPacketTheme ? theme : redPacketThemes[theme];
}

function redPacketArt(theme, part, className = '') {
  const design = redPacketTheme(theme);
  if (design instanceof CustomPacketTheme) {
    if (part === 'scene' || part === 'strip' || part === 'preview') return '';
    return `<img class="${className} rp-custom-art" src="${design.src}" alt="" aria-hidden="true" draggable="false">`;
  }
  if (design === 'christmas') {
    const asset = part === 'scene' ? 'scene.jpg' : part === 'strip' ? 'strip.jpg' : 'packet.png';
    return `<img class="${className} rp-xmas-${part}" src="../features/red-packet/art/christmas-${asset}" alt="" aria-hidden="true" draggable="false">`;
  }
  const revision = design === 'youapp' && part === 'packet' ? '?v=seal-logo' : '?v=coin-rm';
  return `<img class="${className}" src="../features/red-packet/art/${design}-${part}.svg${revision}" alt="" aria-hidden="true" draggable="false">`;
}

function redPacketThemeStyle(value) {
  const theme = redPacketDesign(value);
  const [accentStart, accent] = Array.isArray(theme.card) ? theme.card : theme.card.split(',');
  return `--rp-preview:linear-gradient(160deg,${theme.preview});--rp-scene:linear-gradient(160deg,${theme.scene});--rp-sheet:linear-gradient(180deg,${theme.sheet});--rp-card:linear-gradient(135deg,${theme.card});--rp-primary:linear-gradient(110deg,color-mix(in srgb,${accentStart} 55%,${accent}),${accent});--rp-accent:${accent}`;
}
