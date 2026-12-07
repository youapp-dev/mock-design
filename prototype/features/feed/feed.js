(function () {
  if (prototypeVersion !== '3.5.0') return;

  const categories = {all: 'Everything', pickleball: 'Pickleball', training: 'Personal Training', photography: 'Photography'};
  const posts = [
    {category:'pickleball', service:'s-pb1', location:'Kuala Lumpur', caption:'Get on court with a local coach and learn the basics of pickleball.'},
    {category:'training', service:'s-pt1', location:'Kuala Lumpur', caption:'Work on your fitness goals with a local personal trainer.'},
    {category:'photography', service:'s-photo', location:'Kuala Lumpur', caption:'Build your photography skills with a local photographer.'},
    {category:'photography', experience:'e-art', location:'Kuala Lumpur', caption:'Explore Kuala Lumpur street art and find new angles with a local photographer.'},
  ].map(post => ({...post, listing:post.service ? svcById(post.service) : expById(post.experience)}));

  const current = () => S.serviceFeed ??= {category:'all', mode:'ready', following:new Set(), offset:0};
  let loadingTimer;
  const match = (name, value) => document.querySelector(`.service-feed [data-act="${name}"][data-k="${value}"]`);
  const redraw = (selector, offset = 0) => {
    render();
    const scroll = document.querySelector('.service-feed #mainScroll');
    if (scroll) scroll.scrollTop = offset;
    selector?.()?.focus({preventScroll:true});
  };

  const sections = {locals:'Hosts', activities:'Activities', merchants:'Merchants'};

  function tabs(active) {
    return `<div class="service-feed-tabs" role="group" aria-label="Discover views">${Object.entries(sections).map(([id, label]) =>
      `<button type="button" data-act="serviceFeedTab" data-k="${id}" aria-pressed="${id === active}">${label}</button>`).join('')}</div>`;
  }

  function header(active) {
    return `<header class="appbar service-feed-header">
      <button type="button" class="service-feed-home" data-act="discoverHostsHome" aria-label="Discover Hosts">
        <img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp">
      </button>
      <button class="iconbtn" data-act="serviceFeedInbox" aria-label="Inbox">${ic('chat')}</button>
    </header>${active ? tabs(active) : ''}`;
  }

  function postCard(post) {
    const {listing, location, caption} = post;
    const host = HOSTS[listing.host];
    const following = !isGuest() && current().following.has(listing.host);
    const available = current().mode !== 'unavailable' || post !== posts[0];
    return `<article class="service-feed-post">
      <div class="service-feed-author">
        ${img(host.av, '')}<div><strong>${esc(host.name)}</strong><span>${esc(location)}</span></div>
        <button type="button" class="service-feed-follow" data-act="serviceFeedFollow" data-k="${listing.host}" aria-pressed="${following}" aria-label="Follow ${esc(host.name)}">${following ? 'Following' : 'Follow'}</button>
      </div>
      ${img(listing.img, '', 'service-feed-photo')}
      <div class="service-feed-listing">
        <h2>${esc(listing.title)}</h2><p>${esc(caption)}</p>
        <div><strong>${rm(listing.price)}${post.service ? '/hour' : '/person'}</strong>
        ${available ? `<button type="button" data-act="serviceFeedListing" data-k="${listing.id}" aria-label="View ${esc(listing.title)}">${post.service ? 'View service' : 'View experience'} ${ic('chev')}</button>` : '<span>Currently unavailable</span>'}</div>
      </div>
    </article>`;
  }

  function feedBody() {
    const {category, mode} = current();
    const visible = posts.filter(post => category === 'all' || category === post.category);
    const title = category === 'all' ? 'This week in the city' : categories[category];
    const state = mode === 'loading'
      ? '<div class="service-feed-message" role="status"><h2>Loading Feed…</h2></div>'
      : mode === 'error'
        ? '<div class="service-feed-message" role="status"><h2>Feed couldn’t load</h2><p>Check your connection and try again.</p><button data-act="serviceFeedRetry">Retry</button></div>'
        : mode === 'empty'
          ? '<div class="service-feed-message" role="status"><h2>No posts in this category yet</h2><p>Explore another category to find local services and experiences.</p><button data-act="serviceFeedCategory" data-k="all">See everything</button></div>'
          : visible.map(postCard).join('');
    return `<div class="service-feed-categories" role="group" aria-label="Feed categories">${Object.entries(categories).map(([id, label]) => {
      const cover = posts.find(post => post.category === id);
      return `<button type="button" data-act="serviceFeedCategory" data-k="${id}" aria-pressed="${id === category}"><span>${cover ? img(cover.listing.img) : '<i>all</i>'}</span>${label}</button>`;
    }).join('')}</div>
    <div class="service-feed-intro"><h1>${title}</h1>${category === 'all' ? '<p>Meet the people who live here and explore the services and experiences they offer.</p>' : ''}</div>
    ${state}`;
  }

  const discovery = V.discover;
  V.discover = () => {
    if (S.htab !== 'serviceFeed') {
      const screen = discovery();
      return screen.replace(/<div class="appbar">[\s\S]*?<div class="htabs"[^>]*>[\s\S]*?<\/div>[\s\S]*?<\/div>/,
        () => header(S.seg));
    }
    const offset = current().offset;
    if (offset) queueMicrotask(() => {
      const scroll = document.querySelector('.service-feed #mainScroll');
      if (scroll) scroll.scrollTop = offset;
    });
    return `<div class="screen service-feed">${statusBar()}${header()}
      <main class="scroll" id="mainScroll" aria-busy="${current().mode === 'loading'}">${feedBody()}</main>
      ${bottomNav('feed')}</div>`;
  };

  A.serviceFeedTab = button => {
    const key = button.dataset.k;
    if (!Object.hasOwn(sections, key) || key === S.seg) return;
    S.seg = key;
    render();
    document.querySelector(`.service-feed-tabs [data-k="${key}"]`)?.focus({preventScroll:true});
  };

  A.discoverHostsHome = () => {
    if (S.htab === 'serviceFeed') current().offset = document.querySelector('#mainScroll').scrollTop;
    S.htab = 'discover';
    S.seg = 'locals';
    S.hist = [];
    go('discover', {replace:true});
    document.querySelector('#mainScroll').scrollTop = 0;
    document.querySelector('.service-feed-home')?.focus({preventScroll:true});
  };

  const navigate = A.nav;
  A.nav = button => {
    const {to} = button.dataset;
    const feedOpen = S.screen === 'discover' && S.htab === 'serviceFeed';
    if (feedOpen) current().offset = document.querySelector('#mainScroll').scrollTop;
    if (to === 'feed') {
      if (feedOpen) return;
      S.htab = 'serviceFeed';
      S.hist = [];
      go('discover', {replace:true});
      return;
    }
    if (to === 'profile') return A.youpage();
    navigate(button);
  };

  A.serviceFeedInbox = () => {
    if (S.htab === 'serviceFeed') current().offset = document.querySelector('#mainScroll').scrollTop;
    if (isGuest()) return openSheet('loginGuest');
    go('chats');
  };
  A.serviceFeedCategory = button => {
    const category = button.dataset.k;
    if (!Object.hasOwn(categories, category)) return;
    const feed = current();
    if (feed.category !== category && feed.mode === 'empty') feed.mode = 'ready';
    feed.category = category;
    feed.offset = 0;
    redraw(() => match('serviceFeedCategory', category));
  };
  A.serviceFeedFollow = button => {
    const offset = document.querySelector('#mainScroll').scrollTop;
    current().offset = offset;
    if (isGuest()) return openSheet('loginGuest');
    const {following} = current();
    const host = button.dataset.k;
    if (following.has(host)) following.delete(host);
    else following.add(host);
    redraw(() => match('serviceFeedFollow', host), offset);
  };
  A.serviceFeedListing = button => {
    const post = posts.find(item => item.listing.id === button.dataset.k);
    if (!post || (current().mode === 'unavailable' && post === posts[0])) return;
    current().offset = document.querySelector('#mainScroll').scrollTop;
    if (post.service) A.openSvc({dataset:{id:post.service}});
    else A.openExp({dataset:{id:post.experience}});
  };
  A.serviceFeedRetry = () => {
    const session = S;
    const feed = current();
    feed.mode = 'loading';
    render();
    clearTimeout(loadingTimer);
    loadingTimer = setTimeout(() => {
      if (S !== session || feed.mode !== 'loading') return;
      feed.mode = 'ready';
      if (S.screen === 'discover' && S.htab === 'serviceFeed') {
        redraw(() => match('serviceFeedCategory', feed.category));
      }
    }, 500);
  };

  const state = window.__state;
  window.__state = () => ({...state(), serviceFeedContext:S.htab === 'serviceFeed' &&
    (S.screen === 'discover' || (['svc','exp'].includes(S.screen) && S.hist.at(-1) === 'discover'))});
  window.__serviceFeedPreview = (mode = 'ready') => {
    clearTimeout(loadingTimer);
    const feed = current();
    feed.mode = mode === 'guest' ? 'ready' : mode;
    feed.category = ({category:'pickleball', empty:'training', unavailable:'pickleball'})[mode] || 'all';
    if (['category','service','experience'].includes(mode)) feed.mode = 'ready';
    if (mode === 'service') feed.category = 'pickleball';
    if (mode === 'experience') feed.category = 'photography';
    feed.offset = 0;
    if (mode === 'guest') S.session = 'guest';
    else if (S.session === 'guest') S.session = 'user';
    S.htab = 'serviceFeed';
    S.hist = [];
    go('discover', {replace:true});
    if (mode === 'service' || mode === 'experience') {
      const post = posts.find(item => item.category === feed.category && item[mode]);
      A.serviceFeedListing(match('serviceFeedListing', post.listing.id));
    }
  };
})();
