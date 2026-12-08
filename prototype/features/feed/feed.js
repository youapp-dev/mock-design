(function () {
  if (prototypeVersion !== '3.5.0') return;

  const categories = {all: 'Everything', pickleball: 'Pickleball', training: 'Personal Training', photography: 'Photography'};
  const posts = [
    {category:'pickleball', service:'s-pb1', location:'Kuala Lumpur', caption:'Get on court with a local coach and learn the basics of pickleball.', note:'Bring court shoes. The session starts with scoring and serving practice.'},
    {category:'merchants', merchant:'px-kopi', location:'Bangsar, Kuala Lumpur', caption:'Take a coffee break just off Jalan Telawi and watch the neighbourhood go by.', note:'Check the merchant page for opening hours before you visit.', related:['px-noodle','px-dimsum','px-bread']},
    {category:'training', service:'s-pt1', location:'Kuala Lumpur', caption:'Work on your fitness goals with a local personal trainer.', note:'Bring water and tell your trainer about any movements you want to adapt.'},
    {category:'photography', service:'s-photo', location:'Kuala Lumpur', caption:'Build your photography skills with a local photographer.', note:'A phone camera works too. Bring a few photos you would like to discuss.'},
    {category:'photography', experience:'e-art', location:'Kuala Lumpur', caption:'Explore Kuala Lumpur street art and find new angles with a local photographer.', note:'Wear comfortable shoes and bring a camera or phone for the walk.'},
    {category:'photography', experience:'e-sky', location:'Kuala Lumpur', caption:'Learn how to photograph the Kuala Lumpur skyline after dark.', note:'Bring a camera or phone with a night mode.'},
  ].map(post => ({...post, listing:post.merchant ? MX.feedPlace(post.merchant) : post.service ? svcById(post.service) : expById(post.experience)}));

  const engagement = {
    's-pb1': {likes:12, comments:[
      {name:'Jordan',text:'Is this suitable for a first-time player?'},
      {text:'Yes, we start with the basics.',host:true},
    ]},
    'px-kopi': {likes:248, comments:[
      {name:'Aina',text:'Is it quieter on weekday mornings?'},
      {text:'Yes, there are usually more tables before noon.',host:true},
      {name:'Jordan',text:'The iced coffee was my favourite.'},
      {name:'Mei',text:'Adding this to my Bangsar walk.'},
      {name:'Ravi',text:'Do you have outdoor seats?'},
      {text:'Yes, there are a few outside by the entrance.',host:true},
      {name:'Hafiz',text:'The toast goes really well with the coffee.'},
      {name:'Priya',text:'I stopped by after lunch last week. Lovely spot.'},
    ]},
    's-photo': {likes:67, comments:[
      {name:'Priya',text:'Can I join with just my phone camera?'},
      {text:'Yes. We can work on framing and light with any camera.',host:true},
      {name:'Mei',text:'Looking forward to trying this before my trip.'},
    ]},
    'e-art': {likes:3, comments:[]},
  };
  const countFormat = new Intl.NumberFormat('en');
  const countLabel = (action,count,noun) => `${action}, ${countFormat.format(count)} ${noun}${count === 1 ? '' : 's'}`;

  const current = () => S.serviceFeed ??= {category:'all', mode:'ready', audience:'all', posts:new Map(), offset:0};
  const followingByAccount = new Map();
  const pendingFollows = new Set();
  const validHost = id => Boolean(HOSTS[id]?.host && id !== 'elsa' &&
    !C6().blocked.some(person=>person.name === HOSTS[id].name || person.handle === HOSTS[id].handle) && !D.blocked[id]);
  function following() {
    const key = 'youapp-following-3.5.0:' + C6().prof.uname;
    if (!followingByAccount.has(key)) {
      let saved = [];
      try { const data = JSON.parse(localStorage.getItem(key)); if (Array.isArray(data)) saved = data; } catch {}
      followingByAccount.set(key,new Set(saved));
    }
    const ids = followingByAccount.get(key);
    const size = ids.size;
    for (const id of ids) if (!validHost(id)) ids.delete(id);
    if (size !== ids.size) try { localStorage.setItem(key,JSON.stringify([...ids])); } catch {}
    return {ids,key};
  }
  function followButton(id) {
    if (!validHost(id)) return '';
    const on = !isGuest() && following().ids.has(id);
    const pending = pendingFollows.has(id);
    return `<button type="button" class="service-feed-follow" data-act="serviceFeedFollow" data-k="${id}" aria-pressed="${on}" aria-label="${on ? 'Following' : 'Follow'} ${esc(HOSTS[id].name)}" ${pending ? 'disabled aria-busy="true"' : ''}>${pending ? 'Please wait' : on ? 'Following' : 'Follow'}</button>`;
  }
  window.__serviceFollowingCount = () => isGuest() ? 0 : following().ids.size;

  function postState(id) {
    const feed = current();
    if (!feed.posts.has(id)) {
      feed.posts.set(id,{liked:false,comments:[],draft:''});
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

  const sections = {feed:'Feed', locals:'Locals', merchants:'Merchants'};
  const viewIcons = {
    feed: sv6('<rect x="4" y="3.5" width="16" height="12" rx="2.5"/><path d="M6 19h12m-10 3h8"/>'),
    locals: SVG.group,
    merchants: sv6('<path d="M4 10v10h16V10M3 9l2.5-5h13L21 9v1a3 3 0 0 1-4.5 2.6A3 3 0 0 1 12 12.6a3 3 0 0 1-4.5 0A3 3 0 0 1 3 10V9Zm7 11v-5h4v5"/>'),
  };
  const viewIcon = key => `<span class="ico" aria-hidden="true">${viewIcons[key]}</span>`;
  const view = () => S.discoverView || 'feed';

  function header() {
    const active = view();
    return `<header class="appbar service-feed-header">
      ${active === 'merchants' && S.discoverFromAroundYou
        ? `<button type="button" class="iconbtn service-feed-back" data-act="serviceFeedBackToAroundYou" aria-label="Back">${ic('back')}</button>`
        : `<button type="button" class="avatar service-feed-profile" data-act="youpage" aria-label="YouProfile">
        ${isGuest() ? ic('person') : img(C6().prof.media[0]?.k || 'avatar')}
      </button>`}
      ${active === 'feed' ? `<details class="service-feed-audience">
        <summary class="service-feed-home" aria-label="Feed audience, current: ${current().audience === 'following' ? 'Following' : 'Everything'}">
          <img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp">${ic('chevdown')}
        </summary>
        <div class="service-feed-audience-options">${[['all','Everything','compass'],['following','Following','group']].map(([key,label,icon])=>
          `<button type="button" data-act="serviceFeedAudience" data-k="${key}" aria-pressed="${current().audience === key}">${ic(icon)}<span>${label}</span>${current().audience === key ? ic('check') : ''}</button>`).join('')}</div>
      </details>` : `<button type="button" class="service-feed-home" data-act="discoverHostsHome" aria-label="Discover Hosts">
        <img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp">
      </button>`}
      <details class="service-feed-picker">
        <summary aria-label="Change Discover view, current view: ${sections[active]}">${viewIcon(active)}<span>${sections[active]}</span></summary>
        <div class="service-feed-options" role="group" aria-label="Discover views">${Object.entries(sections).map(([id,label]) =>
          `<button type="button" data-act="serviceFeedTab" data-k="${id}" aria-label="${label}" aria-pressed="${id === active}">${viewIcon(id)}${id === active ? `<span>${label}</span>` : ''}</button>`).join('')}</div>
        <div class="service-feed-view-scrim" data-act="serviceFeedDismissPicker" aria-hidden="true"></div>
      </details>
    </header>`;
  }

  const postIconPaths = {
    like:'<path d="M20.84 4.89a5.5 5.5 0 0 0-7.78 0L12 5.95l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.5l8.84-8.83a5.5 5.5 0 0 0 0-7.78Z"/>',
    comment:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.7 8.7 0 0 1-3.5-.75L4 21l1.75-5a8.7 8.7 0 0 1-.75-3.5A8.5 8.5 0 0 1 13.5 4H14a7 7 0 0 1 7 7Z"/>',
    share:'<path d="M8.5 10.5 15.5 6m-7 7.5 7 4.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="4.5" r="2.5"/><circle cx="18" cy="19.5" r="2.5"/>',
    directions:'<path d="m4 10 15-6-6 15-2.2-6.8L4 10Z"/>',
  };
  const postIcon = name => `<svg class="service-feed-post-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${postIconPaths[name]}</svg>`;

  function postCard(post, detail = false) {
    const {listing, location, caption, note} = post;
    const host = post.merchant ? {name:listing.name,av:listing.img} : HOSTS[listing.host];
    const title = post.merchant ? listing.name : listing.title;
    const ownActivity = post.experience && listing.host === 'elsa' && !isGuest();
    const available = current().mode !== 'unavailable' || post !== posts[0];
    const id = listing.id;
    const interaction = postState(id);
    const sample = engagement[id];
    const comments = [...(sample?.comments || []), ...interaction.comments];
    const likes = (sample?.likes || 0) + Number(interaction.liked);
    return `<article class="service-feed-post" id="feed-post-${id}">
      <div class="service-feed-author">
        ${post.merchant ? `${img(host.av,'')}<div><strong>${esc(host.name)}</strong><span>${esc(location)}</span></div>` :
          `<button type="button" class="feed-host-link" data-act="serviceFeedHostService" data-k="${id}">
            ${img(host.av,'')}<span><strong>${esc(host.name)}</strong><small>${esc(location)}</small></span>
          </button>`}
        ${post.merchant ? '<span class="service-feed-merchant-label">Merchant</span>' : followButton(listing.host)}
      </div>
      ${img(listing.img, '', 'service-feed-photo')}
      <div class="service-feed-listing">
        <div class="service-feed-actions" role="group" aria-label="Post actions">
          <button type="button" class="iconbtn" data-act="serviceFeedLike" data-k="${id}" aria-label="${countLabel('Like',likes,'like')}" aria-pressed="${interaction.liked}">${postIcon('like')}<span class="service-feed-count" aria-hidden="true">${countFormat.format(likes)}</span></button>
          <button type="button" class="iconbtn" data-act="serviceFeedComment" data-k="${id}" aria-label="${countLabel('Comment',comments.length,'comment')}">${postIcon('comment')}<span class="service-feed-count" aria-hidden="true">${countFormat.format(comments.length)}</span></button>
          <button type="button" class="iconbtn" data-act="serviceFeedShare" data-k="${id}" aria-label="Share">${postIcon('share')}</button>
          ${post.merchant && listing.full ? `<button type="button" class="bookhost service-feed-primary-action" data-act="serviceFeedDirections" data-k="${id}">${postIcon('directions')}Directions</button>`
            : !post.merchant && available ? `<button type="button" class="bookhost service-feed-primary-action" data-act="serviceFeedBook" data-k="${id}">${ic('cal')}${ownActivity ? 'Manage' : 'Book Now'}</button>` : ''}
        </div>
        <div class="service-feed-story">
          <div class="service-feed-story-head">
            <div><p class="service-feed-topic">${post.merchant ? 'Merchant' : categories[post.category]}</p><h2>${esc(title)}</h2></div>
          </div>
          <p class="service-feed-byline">${esc(host.name)} &middot; ${esc(location)}</p>
          <p class="service-feed-caption"><strong>${esc(host.name)}</strong> ${esc(caption)}</p>
          <div class="service-feed-note-body">
            <strong>${post.merchant ? merchantHours(listing) : `${rm(listing.price)}${post.service ? '/hour' : '/person'}`}</strong>
            ${available ? `<button type="button" class="service-feed-link" data-act="serviceFeedListing" data-k="${id}" aria-label="View ${esc(title)}">${post.merchant ? 'View merchant' : post.service ? 'View service' : 'View experience'} ${ic('chev')}</button>` : '<span>Currently unavailable</span>'}
          </div>
          <details class="service-feed-note">
            <summary>Field note</summary>
            <p>${esc(note)}</p>
          </details>
          ${detail ? `<section class="service-feed-comments" aria-labelledby="feed-comments-title">
            <h2 id="feed-comments-title">Comments${comments.length ? ` (${comments.length})` : ''}</h2>
            ${comments.map(comment => `<div class="cm service-feed-comment-row">${img(comment.host ? host.av : comment.av || 'avatar', '', 'av36r')}<div><b>${esc(comment.host ? host.name : comment.name)}</b>${comment.host ? ' <span class="service-feed-host-label">Host</span>' : ''}<p>${esc(comment.text)}</p></div></div>`).join('') || '<p class="service-feed-comment-empty">Be the first to comment.</p>'}
            ${isGuest() ? '' : `<form class="cbar service-feed-composer" data-post="${id}">
              <input class="cinput" maxlength="240" name="comment" value="${esc(interaction.draft)}" placeholder="Write a comment..." aria-label="Comment for ${esc(host.name)}">
              <button type="submit" class="iconbtn" aria-label="Post comment">${ic('send')}</button>
            </form>`}
            ${isGuest() ? '<button type="button" class="service-feed-link" data-act="loginGuestSheet">Sign in to comment</button>' : ''}
          </section>` : ''}
        </div>
      </div>
      ${!detail && post.related ? relatedSection(post) : ''}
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
    return `<section class="service-feed-recommendations service-feed-related" aria-label="You might also like">
      <h3>You might also like</h3>${merchantCards(places,false,false)}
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
    const cards = visible.map(post=>postCard(post));
    cards.splice(Math.min(2,cards.length),0,aroundSection(visible));
    return cards.join('');
  }

  function feedSkeleton() {
    return `<div class="service-feed-skeleton" aria-hidden="true">
      <div class="service-feed-skeleton-heading"><div class="skel"></div><div class="skel"></div></div>
      <div class="service-feed-author">
        <div class="skel service-feed-skeleton-avatar"></div>
        <div class="service-feed-skeleton-author"><div class="skel"></div><div class="skel"></div></div>
        <div class="skel service-feed-skeleton-follow"></div>
      </div>
      <div class="skel service-feed-skeleton-photo"></div>
      <div class="service-feed-actions"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>
      <div class="service-feed-skeleton-heading"><div class="skel"></div><div class="skel"></div></div>
    </div>`;
  }

  function feedBody() {
    const {category,mode,audience} = current();
    const filtered = audience === 'following';
    const ids = filtered && !isGuest() ? following().ids : new Set();
    const visible = posts.filter(post => (!filtered || ids.has(post.listing.host)) && (category === 'all' || category === post.category));
    const title = filtered ? 'Following' : category === 'all' ? 'This week in the city' : categories[category];
    const followingEmpty = isGuest()
      ? '<h2>Sign in to see Following</h2><button data-act="loginGuestSheet">Sign in</button>'
      : ids.size ? '<h2>No posts here yet</h2><p>Posts from hosts you follow will appear here.</p><button data-act="serviceFeedAudience" data-k="all">See everything</button>'
      : '<h2>You aren&#39;t following any hosts yet</h2><button data-act="serviceFeedExploreHosts">Explore hosts</button>';
    const state = mode === 'loading'
      ? feedSkeleton()
      : mode === 'error'
        ? '<div class="service-feed-message" role="status"><h2>Feed couldn’t load</h2><p>Check your connection and try again.</p><button data-act="serviceFeedRetry">Retry</button></div>'
        : mode === 'empty'
          ? '<div class="service-feed-message" role="status"><h2>No posts in this category yet</h2><p>Explore another category to find local services and experiences.</p><button data-act="serviceFeedCategory" data-k="all">See everything</button></div>'
          : filtered ? visible.map(post=>postCard(post)).join('') || `<div class="service-feed-message" role="status">${followingEmpty}</div>` : feedPosts(visible);
    return `<div class="service-feed-categories" role="group" aria-label="Feed categories">${Object.entries(categories).map(([id, label]) => {
      const cover = posts.find(post => post.category === id);
      return `<button type="button" data-act="serviceFeedCategory" data-k="${id}" aria-pressed="${id === category}"><span>${cover ? img(cover.listing.img) : '<i>all</i>'}</span>${label}</button>`;
    }).join('')}</div>
    ${mode === 'loading' ? '' : `<div class="service-feed-intro${filtered ? ' service-feed-following-intro' : ''}"><h1>${title}</h1>${filtered && !isGuest() ? `<button type="button" class="iconbtn" data-act="serviceFeedManageFollowing" aria-label="Manage following">${ic('group')}</button>` : ''}${!filtered && category === 'all' ? '<p>Meet the people who live here and explore the services and experiences they offer.</p>' : ''}</div>`}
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
      if (scroll) scroll.scrollTop = current().offset;
    });
    return `<div class="screen service-feed">${statusBar()}${header()}
      <main class="scroll" id="mainScroll" aria-label="Feed" aria-busy="${current().mode === 'loading'}">${feedBody()}</main>
      ${bottomNav('discover')}</div>`;
  };

  function keepFeedPosition() {
    const scroll = document.querySelector('.service-feed #mainScroll');
    if (scroll && S.screen === 'discover') current().offset = scroll.scrollTop;
  }

  function selectView(key, focus, fromAroundYou = false) {
    keepFeedPosition();
    S.discoverView = key;
    S.discoverFromAroundYou = fromAroundYou;
    S.htab = key === 'feed' ? 'serviceFeed' : 'discover';
    if (key !== 'feed') S.seg = key;
    S.hist = [];
    go('discover', {replace:true});
    if (focus) document.querySelector(focus)?.focus({preventScroll:true});
  }

  function closeViewPicker(picker) {
    if (!picker) return;
    picker.open = false;
    picker.querySelector('summary').focus({preventScroll:true});
  }

  A.serviceFeedTab = button => {
    const key = button.dataset.k;
    if (!Object.hasOwn(sections,key)) return;
    if (view() === key) {
      closeViewPicker(button.closest('details'));
      return;
    }
    selectView(key,'.service-feed-picker summary');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector('#mainScroll')?.animate([
        {opacity:0,transform:'translateY(14px)'},
        {opacity:1,transform:'translateY(0)'},
      ],{duration:350,easing:'ease'});
    }
  };
  A.serviceFeedDismissPicker = button => closeViewPicker(button.closest('details'));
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
    S.discoverFromAroundYou = false;
    const result = openDiscover ? openDiscover(open,context) : open('discover',context);
    if (context?.welcome && S.followResume && !isGuest()) {
      const resume = S.followResume;
      S.followResume = null;
      if (resume.screen === 'profile') A.serviceFeedHost({dataset:{k:resume.id}});
      if (resume.screen === 'serviceFeedDetail') A.serviceFeedComment({dataset:{k:resume.post}});
    }
    return result;
  };

  document.addEventListener('toggle',event => {
    if (event.target.matches?.('.service-feed-picker[open]')) {
      event.target.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    }
  },true);
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      const audience = document.querySelector('.service-feed-audience[open]');
      if (audience) { audience.open = false; audience.querySelector('summary').focus(); }
    }
    if (event.key === 'Escape') closeViewPicker(document.querySelector('.service-feed-picker[open]'));
  });

  document.addEventListener('pointerdown',event => {
    const menu = document.querySelector('.service-feed-audience[open]');
    if (menu && !menu.contains(event.target)) menu.open = false;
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
  A.serviceFeedAudience = button => {
    const feed = current();
    feed.audience = button.dataset.k === 'following' ? 'following' : 'all';
    feed.category = 'all';
    feed.offset = 0;
    redraw(() => document.querySelector('.service-feed-audience summary'));
  };
  A.serviceFeedManageFollowing = () => {
    keepFeedPosition();
    S.followingQuery = '';
    go('feedFollowingList');
  };
  A.serviceFeedExploreHosts = () => {
    if (S.screen === 'feedFollowingList' && S.hist.at(-1) === '__back') {
      S.hist = [];
    }
    selectView('locals','.service-feed-picker summary');
  };
  A.serviceFeedHostService = button => {
    const post = findPost(button.dataset.k);
    if (!post || post.merchant) return;
    keepFeedPosition();
    const service = post.service ? post.listing : SERVICES.find(item=>item.host === post.listing.host);
    if (service) A.openSvc({dataset:{id:service.id}});
    else A.openExp({dataset:{id:post.experience}});
  };
  A.serviceFeedHost = button => {
    keepFeedPosition();
    A.openProfile({dataset:{h:button.dataset.k}});
  };

  const profile = V.profile;
  V.profile = () => {
    const id = S.prof;
    return profile(validHost(id) ? {
      active: !isGuest() && following().ids.has(id),
      pending: pendingFollows.has(id)
    } : null);
  };
  V.feedFollowingList = () => {
    const ids = isGuest() ? [] : [...following().ids];
    const query = (S.followingQuery || '').toLowerCase().trim();
    const rows = ids.filter(id=>!query || [HOSTS[id].name,HOSTS[id].handle].some(value=>value?.toLowerCase().includes(query))).map(id=>`<div class="feed-following-row"><button type="button" class="feed-following-host" data-act="serviceFeedHost" data-k="${id}">
      ${img(HOSTS[id].av,'')}<span><b>${esc(HOSTS[id].name)}</b><small>${esc(HOSTS[id].title)}</small></span>
    </button>${followButton(id)}</div>`).join('');
    return `<div class="screen">${statusBar()}${topBar('Following')}
      <main class="scroll feed-following-list">${ids.length ? `<label class="search">${ic('search')}<input type="search" id="followingQuery" aria-label="Search followed hosts" value="${esc(S.followingQuery || '')}" placeholder="Search hosts"></label>` : ''}
      ${rows || (ids.length ? '<div class="service-feed-message"><h2>No hosts found</h2></div>' : '<div class="service-feed-message"><h2>You aren&#39;t following any hosts yet</h2><button data-act="serviceFeedExploreHosts">Explore hosts</button></div>')}</main></div>`;
  };
  appEntryRoutes.feedFollowingList = (open,context) => {
    S.followingQuery = '';
    return open('feedFollowingList',context);
  };
  document.addEventListener('input',event => {
    if (event.target.id !== 'followingQuery') return;
    S.followingQuery = event.target.value;
    render();
    document.getElementById('followingQuery')?.focus();
  });

  A.serviceFeedFollow = button => {
    const id = button.dataset.k;
    if (!validHost(id) || pendingFollows.has(id)) return;
    keepFeedPosition();
    if (isGuest()) {
      S.followResume = {id,screen:S.screen,post:S.feedDetailId};
      return openSheet('loginGuest');
    }
    const {ids,key} = following();
    const offset = document.querySelector('.scroll')?.scrollTop || 0;
    const update = () => {
      if (S.screen === 'discover') redraw(() => match('serviceFeedFollow',id),offset);
      else {
        render();
        const scroll = document.querySelector('.scroll');
        if (scroll) scroll.scrollTop = offset;
      }
    };
    pendingFollows.add(id);
    update();
    setTimeout(() => {
      pendingFollows.delete(id);
      const failed = scen.network === 'offline' || current().followFailure;
      current().followFailure = false;
      if (!failed && validHost(id)) {
        if (ids.has(id)) ids.delete(id);
        else ids.add(id);
        try { localStorage.setItem(key,JSON.stringify([...ids])); } catch {}
      }
      if (document.querySelector(`[data-act="serviceFeedFollow"][data-k="${id}"]`)) update();
      if (failed) toast('Could not update Following. Try again.','err');
    },300);
  };
  A.serviceFeedLike = button => {
    keepFeedPosition();
    if (isGuest()) return openSheet('loginGuest');
    const id = button.dataset.k;
    const state = postState(id);
    state.liked = !state.liked;
    const count = (engagement[id]?.likes || 0) + Number(state.liked);
    button.setAttribute('aria-pressed',String(state.liked));
    button.querySelector('.service-feed-count').textContent = countFormat.format(count);
    button.setAttribute('aria-label',countLabel('Like',count,'like'));
  };
  V.serviceFeedDetail = () => {
    const post = findPost(S.feedDetailId);
    if (!post) return V.discover();
    return `<div class="screen service-feed service-feed-detail">${statusBar()}${topBar('Post')}
      <main class="scroll" id="mainScroll">${postCard(post,true)}</main></div>`;
  };
  A.serviceFeedComment = button => {
    if (S.screen === 'serviceFeedDetail') {
      document.querySelector('#feed-comments-title')?.scrollIntoView({block:'start'});
      return;
    }
    const post = findPost(button.dataset.k);
    if (!post) return;
    keepFeedPosition();
    S.feedDetailId = post.listing.id;
    go('serviceFeedDetail');
  };
  A.serviceFeedShare = button => {
    const post = findPost(button.dataset.k);
    if (!post) return;
    keepFeedPosition();
    const url = new URL('../../3.5.0/',location.href);
    url.search = new URLSearchParams({app:'app30',jump:'discover',post:post.listing.id});
    A.shareFeedPost({
      url:url.href,
      title:post.merchant ? post.listing.name : post.listing.title,

    });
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
    const profile = C6().prof;
    state.comments.push({name:profile.name,av:profile.media[0]?.k,text});
    state.draft = '';
    const offset = document.querySelector('#mainScroll').scrollTop;
    redraw(() => document.querySelector(`#feed-post-${id} input[name="comment"]`),offset);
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
    selectView('merchants','.service-feed-back',true);
  };

  A.serviceFeedBackToAroundYou = () => selectView('feed','[data-act="serviceFeedSeeAll"]');

  A.serviceFeedListing = button => {
    const post = findPost(button.dataset.k);
    if (!post || (current().mode === 'unavailable' && post === posts[0])) return;
    keepFeedPosition();
    if (post.merchant) A.serviceFeedMerchant(button);
    else if (post.service) A.openSvc({dataset:{id:post.service}});
    else A.openExp({dataset:{id:post.experience}});
  };
  A.serviceFeedBook = button => {
    const post = findPost(button.dataset.k);
    if (!post || post.merchant || (current().mode === 'unavailable' && post === posts[0])) return;
    keepFeedPosition();
    if (isGuest()) return openSheet('loginGuest');
    A.serviceFeedListing(button);
    const entry = document.querySelector('#phone .screen [data-act="reserve"], #phone .screen [data-act="actJoin"], #phone .screen [data-act="actManageOwn"]');
    if (entry) A[entry.dataset.act](entry);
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
  window.__state = () => ({...state(), feedShareOpen:S.sheet === 'share31' && Boolean(S.sh31?.post), serviceFeedContext:view() === 'feed' &&
    (['discover','serviceFeedDetail','feedFollowingList'].includes(S.screen) || (['svc','exp','mer'].includes(S.screen) && ['discover','serviceFeedDetail'].includes(S.hist.at(-1))))});
  window.__serviceFeedPreview = (mode = 'ready') => {
    clearTimeout(loadingTimer);
    const feed = current();
    feed.withoutLocation = mode === 'no-location';
    feed.audience = mode === 'following' ? 'following' : 'all';
    feed.followFailure = mode === 'follow-error';
    feed.mode = ['guest','no-location','merchant','post-detail','following','following-list','follow-error'].includes(mode) ? 'ready' : mode;
    feed.category = ({category:'pickleball', empty:'training', unavailable:'pickleball'})[mode] || 'all';
    if (['category','service','experience'].includes(mode)) feed.mode = 'ready';
    if (mode === 'service') feed.category = 'pickleball';
    if (mode === 'experience') feed.category = 'photography';
    feed.offset = 0;
    if (mode === 'guest') S.session = 'guest';
    else if (S.session === 'guest') S.session = 'user';
    S.discoverView = 'feed';
    S.discoverFromAroundYou = false;
    S.htab = 'serviceFeed';
    S.hist = [];
    go('discover', {replace:true});
    if (mode === 'following-list') { S.followingQuery = ''; go('feedFollowingList'); }
    if (mode === 'merchant') window.__serviceFeedOpenPost('px-kopi');
    if (mode === 'post-detail') A.serviceFeedComment({dataset:{k:'px-kopi'}});
    if (mode === 'service' || mode === 'experience') {
      const post = posts.find(item => item.category === feed.category && item[mode]);
      A.serviceFeedListing(match('serviceFeedListing', post.listing.id));
    }
  };
})();
