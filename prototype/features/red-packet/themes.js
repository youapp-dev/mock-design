const festivePackets = typeof location !== 'undefined' && (new URLSearchParams(location.search).get('release') || new URLSearchParams(location.search).get('version')) === '3.5.0';
const redPacketThemes = Object.freeze({
  ...(festivePackets ? {christmas: {name:'Christmas', preview:'#a80e18,#bd1823', scene:'#7e0610,#d8222c,#7e0610', sheet:'#fff6f1,#fdedee', card:'#e83443,#b5121b'}} : {}),
  red: {name:'Red', preview:'#fff0ec,#ffe3e6', scene:'#770b1a,#bf1d2b,#790c1d', sheet:'#fff6f0,#ffe4e6', card:'#e83443,#b5122b'},
  raya: {name:'Raya', preview:'#ecfbf2,#ddf5e8', scene:'#084534,#148657,#084534', sheet:'#f3fcf4,#daf5e8', card:'#169762,#086442'},
  deepavali: {name:'Deepavali', preview:'#f6eeff,#ffebd9', scene:'#2e105b,#6d269a,#2e105b', sheet:'#fff8f0,#f0e3ff', card:'#8849c8,#4f1987'},
  birthday: {name:'Birthday', preview:'#fff0f7,#f4efff', scene:'#6f1b50,#a93376,#67174e', sheet:'#fff7fc,#f8e6fa', card:'#c03e83,#90225e'},
  youapp: {name:'YouApp', preview:'#f4efff,#e9e0fb', scene:'#221052,#513095,#251056', sheet:'#fbf8ff,#eae0fa', card:'#754db4,#44238c'},
});

function redPacketTheme(value) {
  return Object.hasOwn(redPacketThemes, value) ? value : 'red';
}

function redPacketArt(theme, part, className = '') {
  const design = redPacketTheme(theme);
  if (design === 'christmas') {
    const asset = part === 'scene' ? 'scene.jpg' : part === 'strip' ? 'strip.jpg' : 'packet.png';
    return `<img class="${className} rp-xmas-${part}" src="../features/red-packet/art/christmas-${asset}" alt="" aria-hidden="true" draggable="false">`;
  }
  const revision = design === 'youapp' && part === 'packet' ? '?v=seal-logo' : '?v=coin-rm';
  return `<img class="${className}" src="../features/red-packet/art/${design}-${part}.svg${revision}" alt="" aria-hidden="true" draggable="false">`;
}

function redPacketThemeStyle(value) {
  const theme = redPacketThemes[redPacketTheme(value)];
  const [accentStart, accent] = theme.card.split(',');
  return `--rp-preview:linear-gradient(160deg,${theme.preview});--rp-scene:linear-gradient(160deg,${theme.scene});--rp-sheet:linear-gradient(180deg,${theme.sheet});--rp-card:linear-gradient(135deg,${theme.card});--rp-primary:linear-gradient(110deg,color-mix(in srgb,${accentStart} 55%,${accent}),${accent});--rp-accent:${accent}`;
}
