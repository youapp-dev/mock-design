(function () {
  if (prototypeVersion !== '3.5.0') return;

  const categories = {all: 'Everything', pickleball: 'Pickleball', training: 'Personal Training', photography: 'Photography', merchants:'Merchants'};
  const posts = [
    {category:'pickleball', service:'s-pb1', location:'Kuala Lumpur', caption:'Get on court with a local coach and learn the basics of pickleball.', note:'Bring court shoes. The session starts with scoring and serving practice.'},
    {category:'merchants', merchant:'px-kopi', location:'Bangsar, Kuala Lumpur', caption:'Take a coffee break just off Jalan Telawi and watch the neighbourhood go by.', note:'Check the merchant page for opening hours before you visit.', related:['px-noodle','px-dimsum','px-bread']},
    {category:'training', service:'s-pt1', location:'Kuala Lumpur', caption:'Work on your fitness goals with a local personal trainer.', note:'Bring water and tell your trainer about any movements you want to adapt.'},
    {category:'photography', service:'s-photo', location:'Kuala Lumpur', caption:'Build your photography skills with a local photographer.', note:'A phone camera works too. Bring a few photos you would like to discuss.'},
    {category:'photography', experience:'e-art', location:'Kuala Lumpur', caption:'Explore Kuala Lumpur street art and find new angles with a local photographer.', note:'Wear comfortable shoes and bring a camera or phone for the walk.'},
  ].map(post => ({...post, listing:post.merchant ? MX.feedPlace(post.merchant) : post.service ? svcById(post.service) : expById(post.experience)}));

  const current = () => S.serviceFeed ??= {category:'all', mode:'ready', following:new Set(), posts:new Map(), offset:0};
  function postState(id) {
    const feed = current();
    if (!feed.posts.has(id)) {
      feed.posts.set(id,{liked:false,saved:false,comments:[],draft:''});
    }
    return feed.posts.get(id);
  }
  const findPost = id => posts.find(post => post.listing.id === id);
  let loadingTimer;
  const match = (name, value) => document.querySelector(`.service-feed [data-act="${name}"][data-k="${value}"]`);
  const redraw = (selector, offset = 0) => {
    render();
    const scroll = document.querySelector('.service-feed #mainScroll');
    if (scroll) scroll.scrollTop = offset;
    selector?.()?.focus({preventScroll:true});
  };

  const sections = {feed:'Feed', locals:'Hosts', activities:'Activities', merchants:'Merchants'};
  const view = () => S.discoverView || 'feed';

  function header() {
    const active = view();
    return `<header class="appbar service-feed-header">
      <button type="button" class="avatar service-feed-profile" data-act="youpage" aria-label="YouProfile">
        ${isGuest() ? ic('person') : img(C6().prof.media[0]?.k || 'avatar')}
      </button>
      <button type="button" class="service-feed-home" data-act="discoverHostsHome" aria-label="Discover Hosts">
        <img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp">
      </button>
      <details class="service-feed-picker">
        <summary class="iconbtn" aria-label="Change Discover view, current view: ${sections[active]}">${ic('sliders')}</summary>
        <div class="service-feed-options" role="group" aria-label="Discover views">${Object.entries(sections).map(([id,label]) =>
          `<button type="button" data-act="serviceFeedTab" data-k="${id}" aria-pressed="${id === active}">${label}${id === active ? ic('check') : ''}</button>`).join('')}</div>
      </details>
    </header>`;
  }

  function postCard(post) {
    const {listing, location, caption, note} = post;
    const host = post.merchant ? {name:listing.name,av:listing.img} : HOSTS[listing.host];
    const title = post.merchant ? listing.name : listing.title;
    const following = !isGuest() && current().following.has(listing.host);
    const available = current().mode !== 'unavailable' || post !== posts[0];
    const id = listing.id;
    const interaction = postState(id);
    const comments = post === posts[0] ? [
      {name:'Jordan', text:'Is this suitable for a first-time player?'},
      {name:host.name, text:'Yes, we start with the basics.', host:true},
      ...interaction.comments,
    ] : interaction.comments;
    return `<article class="service-feed-post" id="feed-post-${id}">
      <div class="service-feed-author">
        ${img(host.av, '')}<div><strong>${esc(host.name)}</strong><span>${esc(location)}</span></div>
        ${post.merchant ? '<span class="service-feed-merchant-label">Merchant</span>' : `<button type="button" class="service-feed-follow" data-act="serviceFeedFollow" data-k="${listing.host}" aria-pressed="${following}" aria-label="Follow ${esc(host.name)}">${following ? 'Following' : 'Follow'}</button>`}
      </div>
      ${img(listing.img, '', 'service-feed-photo')}
      <div class="service-feed-listing">
        <div class="service-feed-actions" role="group" aria-label="Post actions">
          <button type="button" data-act="serviceFeedLike" data-k="${id}" aria-label="Like post" aria-pressed="${interaction.liked}">${ic('heart')}</button>
          <button type="button" data-act="serviceFeedComment" data-k="${id}" aria-label="Comment on post">${ic('comment')}</button>
          <button type="button" data-act="serviceFeedShare" data-k="${id}" aria-label="Share post">${ic('send')}</button>
          <button type="button" class="service-feed-save" data-act="serviceFeedSave" data-k="${id}" aria-label="Save post" aria-pressed="${interaction.saved}"><span aria-hidden="true"></span></button>
        </div>
        <div class="service-feed-story">
          <p class="service-feed-topic">${categories[post.category]}</p>
          <h2>${esc(title)}</h2>
          <p class="service-feed-byline">${esc(host.name)} &middot; ${esc(location)}</p>
          <p class="service-feed-caption"><strong>${esc(host.name)}</strong> ${esc(caption)}</p>
          <div class="service-feed-note-body">
            <strong>${post.merchant ? merchantHours(listing) : `${rm(listing.price)}${post.service ? '/hour' : '/person'}`}</strong>
            ${available ? `<button type="button" class="service-feed-link" data-act="serviceFeedListing" data-k="${id}" aria-label="View ${esc(title)}">${post.merchant ? 'View merchant' : post.service ? 'View service' : 'View experience'} ${ic('chev')}</button>` : '<span>Currently unavailable</span>'}
            ${post.merchant && listing.full ? `<button type="button" class="service-feed-link" data-act="serviceFeedDirections" data-k="${id}">${ic('pin')}Directions</button>` : ''}
          </div>
          <details class="service-feed-note">
            <summary>Field note</summary>
            <p>${esc(note)}</p>
          </details>
          <div class="service-feed-comments" aria-label="Comments">
            ${comments.map(comment => `<p><strong>${esc(comment.name)}</strong>${comment.host ? ' <span class="service-feed-host-label">Host</span>' : ''} ${esc(comment.text)}</p>`).join('')}
          </div>
          <form class="service-feed-composer" data-post="${id}">
            <span class="service-feed-comment-avatar">${isGuest() ? ic('person') : img(C6().prof.media[0]?.k || 'avatar')}</span>
            <input maxlength="240" name="comment" value="${esc(interaction.draft)}" placeholder="Ask ${esc(host.name.split(' ')[0])} something" aria-label="Comment for ${esc(host.name)}">
            <button type="submit" class="service-feed-link">Post</button>
          </form>
        </div>
      </div>
      ${post.related ? relatedSection(post) : ''}
    </article>`;
  }

  const merchantHours = place => place.open ? `Open until ${esc(place.close)}` : `Closed &middot; opens ${esc(place.opens || 'later')}`;

  function merchantCards(places, nearby, hours) {
    return `<div class="service-feed-card-grid">${places.map(place=>`<button type="button" data-act="serviceFeedMerchant" data-k="${place.id}" class="service-feed-place">
      ${img(place.img, '')}<strong>${esc(place.name)}</strong>
      <span aria-label="Rated ${place.rating} out of 5">${ic('star')}${place.rating.toFixed(1)}${nearby ? ` &middot; ${MX.feedDistance(place.m)}` : ''}</span>
      ${hours ? `<span class="service-feed-hours">${merchantHours(place)}</span>` : ''}
    </button>`).join('')}</div>`;
  }

  function relatedSection(post) {
    const places = post.related.map(id=>MX.feedPlace(id)).filter(Boolean);
    if (!places.length) return '';
    return `<section class="service-feed-recommendations" aria-label="If this moves you">
      <h3>If this moves you</h3><p>More food and coffee spots</p>${merchantCards(places,false,false)}
    </section>`;
  }

  function aroundSection(visible) {
    const area = MX.feedArea(current().withoutLocation);
    const earlier = new Set(visible.slice(0,2).flatMap(post=>[post.merchant,...(post.related || [])]));
    const distinct = area.list.filter(place=>!earlier.has(place.id));
    const fallback = area.list.filter(place=>earlier.has(place.id));
    const places = [...distinct,...fallback].slice(0,3);
    const title = area.nearby ? 'Around you' : `In ${area.city || 'your area'}`;
    return `<section class="service-feed-recommendations service-feed-around" aria-label="${esc(title)}">
      <div class="service-feed-section-head"><h3>${esc(title)}</h3>${places.length ? '<button type="button" class="service-feed-link" data-act="serviceFeedSeeAll">See all</button>' : ''}</div>
      ${places.length ? merchantCards(places,area.nearby,true) : '<p>No merchants in this area yet.</p>'}
    </section>`;
  }

  function feedPosts(visible) {
    const cards = visible.map(postCard);
    cards.splice(Math.min(2,cards.length),0,aroundSection(visible));
    return cards.join('');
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
          : feedPosts(visible);
    return `<div class="service-feed-categories" role="group" aria-label="Feed categories">${Object.entries(categories).map(([id, label]) => {
      const cover = posts.find(post => post.category === id);
      return `<button type="button" data-act="serviceFeedCategory" data-k="${id}" aria-pressed="${id === category}"><span>${cover ? img(cover.listing.img) : '<i>all</i>'}</span>${label}</button>`;
    }).join('')}</div>
    <div class="service-feed-intro"><h1>${title}</h1>${category === 'all' ? '<p>Meet the people who live here and explore the services and experiences they offer.</p>' : ''}</div>
    ${state}`;
  }

  const discovery = V.discover;
  V.discover = () => {
    if (view() !== 'feed') {
      const screen = discovery();
      return screen.replace(/<div class="appbar">[\s\S]*?<div class="htabs"[^>]*>[\s\S]*?<\/div>[\s\S]*?<\/div>/,
        () => header());
    }
    const offset = current().offset;
    if (offset) queueMicrotask(() => {
      const scroll = document.querySelector('.service-feed #mainScroll');
      if (scroll) scroll.scrollTop = offset;
    });
    return `<div class="screen service-feed">${statusBar()}${header()}
      <main class="scroll" id="mainScroll" aria-busy="${current().mode === 'loading'}">${feedBody()}</main>
      ${bottomNav('discover')}</div>`;
  };

  function keepFeedPosition() {
    const scroll = document.querySelector('.service-feed #mainScroll');
    if (scroll) current().offset = scroll.scrollTop;
  }

  function selectView(key, focus) {
    keepFeedPosition();
    S.discoverView = key;
    S.htab = key === 'feed' ? 'serviceFeed' : 'discover';
    if (key !== 'feed') S.seg = key;
    S.hist = [];
    go('discover', {replace:true});
    if (focus) document.querySelector(focus)?.focus({preventScroll:true});
  }

  A.serviceFeedTab = button => {
    const key = button.dataset.k;
    if (!Object.hasOwn(sections,key)) return;
    if (view() === key) {
      const picker = button.closest('details');
      picker.open = false;
      picker.querySelector('summary').focus();
      return;
    }
    selectView(key,'.service-feed-picker summary');
  };
  A.discoverHostsHome = () => selectView('locals','.service-feed-home');

  const navigate = A.nav;
  A.nav = button => {
    const {to} = button.dataset;
    if (to === 'discover') return selectView('feed');
    keepFeedPosition();
    if (to === 'locals') {
      if (isGuest()) return openSheet('loginGuest');
      if (S.screen !== 'chats') {
        S.hist = ['discover'];
        go('chats',{replace:true});
      }
      return;
    }
    navigate(button);
  };

  const openDiscover = appEntryRoutes.discover;
  appEntryRoutes.discover = (open,context) => {
    S.discoverView = 'feed';
    return openDiscover ? openDiscover(open,context) : open('discover',context);
  };

  document.addEventListener('pointerdown',event => {
    const picker = document.querySelector('.service-feed-picker[open]');
    if (picker && !picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown',event => {
    const picker = document.querySelector('.service-feed-picker[open]');
    if (picker && event.key === 'Escape') {
      picker.open = false;
      picker.querySelector('summary').focus();
    }
  });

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
  function togglePost(button, key) {
    keepFeedPosition();
    if (isGuest()) return openSheet('loginGuest');
    const id = button.dataset.k;
    const state = postState(id);
    state[key] = !state[key];
    button.setAttribute('aria-pressed',String(state[key]));
    if (key === 'saved') toast(state[key] ? 'Post saved.' : 'Post removed from saved.');
  }
  A.serviceFeedLike = button => togglePost(button,'liked');
  A.serviceFeedSave = button => togglePost(button,'saved');
  A.serviceFeedComment = button => button.closest('article').querySelector('input[name="comment"]').focus();
  A.serviceFeedShare = async button => {
    const url = new URL('../../3.5.0/', location.href);
    url.search = new URLSearchParams({app:'app30',jump:'discover',post:button.dataset.k});
    try {
      await navigator.clipboard.writeText(url.href);
      toast('Link copied.');
    } catch {
      toast('Could not copy the link. Try again.','err');
    }
  };

  document.addEventListener('input',event => {
    const composer = event.target.closest('.service-feed-composer');
    if (composer) postState(composer.dataset.post).draft = event.target.value;
  });
  document.addEventListener('submit',event => {
    if (!event.target.matches('.service-feed-composer')) return;
    event.preventDefault();
    const text = event.target.elements.comment.value.trim();
    if (!text) return;
    keepFeedPosition();
    if (isGuest()) return openSheet('loginGuest');
    const id = event.target.dataset.post;
    const state = postState(id);
    state.comments.push({name:C6().prof.name,text});
    state.draft = '';
    redraw(() => document.querySelector(`#feed-post-${id} input[name="comment"]`),current().offset);
  });

  window.__serviceFeedOpenPost = id => {
    if (!findPost(id)) return;
    const article = document.getElementById(`feed-post-${id}`);
    article?.scrollIntoView({block:'start'});
    keepFeedPosition();
  };

  A.serviceFeedMerchant = button => {
    keepFeedPosition();
    A.mxOpen({dataset:{id:button.dataset.k}});
  };
  A.serviceFeedDirections = () => A.mxDir();
  A.serviceFeedSeeAll = () => {
    const area = MX.feedArea(current().withoutLocation);
    MX.area = area.area;
    MX.flt = 'all';
    MX.sort = 'near';
    selectView('merchants','.mx-sort');
  };

  A.serviceFeedListing = button => {
    const post = findPost(button.dataset.k);
    if (!post || (current().mode === 'unavailable' && post === posts[0])) return;
    current().offset = document.querySelector('#mainScroll').scrollTop;
    if (post.merchant) A.serviceFeedMerchant(button);
    else if (post.service) A.openSvc({dataset:{id:post.service}});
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
      if (S.screen === 'discover' && view() === 'feed') {
        redraw(() => match('serviceFeedCategory', feed.category));
      }
    }, 500);
  };

  const state = window.__state;
  window.__state = () => ({...state(), serviceFeedContext:view() === 'feed' &&
    (S.screen === 'discover' || (['svc','exp','mer'].includes(S.screen) && S.hist.at(-1) === 'discover'))});
  window.__serviceFeedPreview = (mode = 'ready') => {
    clearTimeout(loadingTimer);
    const feed = current();
    feed.withoutLocation = mode === 'no-location';
    feed.mode = ['guest','no-location','merchant'].includes(mode) ? 'ready' : mode;
    feed.category = ({category:'pickleball', empty:'training', unavailable:'pickleball'})[mode] || 'all';
    if (['category','service','experience'].includes(mode)) feed.mode = 'ready';
    if (mode === 'service') feed.category = 'pickleball';
    if (mode === 'experience') feed.category = 'photography';
    feed.offset = 0;
    if (mode === 'guest') S.session = 'guest';
    else if (S.session === 'guest') S.session = 'user';
    S.discoverView = 'feed';
    S.htab = 'serviceFeed';
    S.hist = [];
    go('discover', {replace:true});
    if (mode === 'merchant') window.__serviceFeedOpenPost('px-kopi');
    if (mode === 'service' || mode === 'experience') {
      const post = posts.find(item => item.category === feed.category && item[mode]);
      A.serviceFeedListing(match('serviceFeedListing', post.listing.id));
    }
  };
})();
