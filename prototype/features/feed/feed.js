(function () {
  if (!discoverFeedEnabled) return;

  const categories = {
    all:'Everything',
    nearby:'Nearby',
    pickleball:'Pickleball',
    'local-flavours':'The Best In Local Flavours',
    'local-culture':'Local Culture And History',
    photography:'Photography Experiences',
    'other-sports':'Other Sports'
  };
  const hostShortcuts = {
    openHset:[ic('sliders'),'Host Settings'],
    feedCreateService:[ic('plus'),'Create Service'],
    feedCreateExperience:[ic('activityPlus'),'Create Experience'],
    // Match the storefront icon in the Business role picker.
    feedMerchants:[`<span class="ico" aria-hidden="true">${sv6(
      '<path d="M4 9l1.5-4.5h13L20 9"/>' +
      '<path d="M4 9h16v1.5a2.7 2.7 0 01-5.3 0 2.7 2.7 0 01-5.4 0 2.7 2.7 0 01-5.3 0z"/>' +
      '<path d="M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20"/>'
    )}</span>`,'Merchants'],
    applyHost:[ic('userShield'),'Apply as Host'],
    actManage:[ic('activityPlus'),'Create Activity'],
    menuManageExp:[ic('partyPopper'),'Manage Activities']
  };
  const twoLineCaptions = {
    'local-flavours':['The Best In','Local Flavours'],
    'local-culture':['Local Culture','And History'],
    photography:['Photography','Experiences']
  };
  const generalNearbyPhotos = {
    'nearby-general':'general-intersection.jpg',
    'nearby-general-2':'general-park.jpg',
    'nearby-general-3':'general-shopfronts.jpg'
  };
  const nearbyRegions = {
    johor:['Johor','Johor Bahru'],
    kedah:['Kedah','Alor Setar'],
    kelantan:['Kelantan','Kota Bharu'],
    melaka:['Melaka','Malacca City'],
    'negeri-sembilan':['Negeri Sembilan','Seremban'],
    pahang:['Pahang','Kuantan'],
    penang:['Penang','George Town','Pulau Pinang'],
    perak:['Perak','Ipoh'],
    perlis:['Perlis','Kangar'],
    sabah:['Sabah','Kota Kinabalu'],
    sarawak:['Sarawak','Kuching'],
    selangor:['Selangor','Shah Alam','Petaling Jaya'],
    terengganu:['Terengganu','Kuala Terengganu'],
    'kuala-lumpur':['Kuala Lumpur','Kuala Lumpur'],
    labuan:['Labuan','Labuan'],
    putrajaya:['Putrajaya','Putrajaya']
  };
  for (const [,city] of Object.values(nearbyRegions)) {
    if (!CITIES.Malaysia.includes(city)) CITIES.Malaysia.push(city);
  }

  function nearbyRegion() {
    const feed = current();
    if (feed.withoutLocation || userCountry() !== 'MY') return;
    if (feed.previewRegion) return feed.previewRegion;
    if (MX.gpsOff) return;
    const {country,city} = C6().prof.city;
    if (country !== 'Malaysia') return;
    return Object.keys(nearbyRegions).find(key => nearbyRegions[key].includes(city));
  }
  const posts = [
    {category:'pickleball', service:'s-pb1', photos:['pb2','pb3'], location:'Kuala Lumpur', caption:'Get on court with a local coach and learn the basics of pickleball.', note:'Bring court shoes. The session starts with scoring and serving practice.'},
    {category:'local-culture', experience:'e-art', location:'Kuala Lumpur', caption:'Explore Kuala Lumpur street art and find new angles with a local photographer.', note:'Wear comfortable shoes and bring a camera or phone for the walk.'},
    {category:'local-flavours', merchant:'px-kopi', location:'Bangsar, Kuala Lumpur', caption:'Take a coffee break just off Jalan Telawi and watch the neighbourhood go by.', note:'Check the merchant page for opening hours before you visit.', related:['px-noodle','px-dimsum','px-bread']},
    {category:'other-sports', service:'s-pt1', location:'Kuala Lumpur', caption:'Work on your fitness goals with a local personal trainer.', note:'Bring water and tell your trainer about any movements you want to adapt.'},
    {category:'local-culture', experience:'e-batu', location:'Kuala Lumpur', caption:'Walk through Kuala Lumpur’s heritage streets and hear the stories behind the district.', note:'Wear comfortable walking shoes and bring water.'},
    {category:'photography', service:'s-photo', location:'Malaysia', caption:'Build your photography skills with a local photographer.', note:'A phone camera works too. Bring a few photos you would like to discuss.'},
    {category:'photography', experience:'e-sky', location:'Kuala Lumpur', caption:'Learn how to photograph the Kuala Lumpur skyline after dark.', note:'Bring a camera or phone with a night mode.'},
  ].map(post => ({...post, listing:post.merchant ? MX.feedPlace(post.merchant) : post.service ? svcById(post.service) : expById(post.experience)}));
  const matchesCategory = (post, category) => category === 'all' || category === post.category ||
    (category === 'photography' && post.experience === 'e-art');
  const guideRecommendations = {
    's-pb1':['s-pb2','s-pb3','s-sc1'],
    's-pt1':['s-pb1','s-sc1','s-pb2'],
    's-photo':['e-art','e-sky'],
    'e-art':['e-pet','e-batu','e-kl'],
    'e-sky':['s-photo','e-art'],
  };
  const feedPhotoKeys = new Set([
    'pb1','pb2','pb3','sc1','pt1','svc1','act1','act3','act4','act5','act6','mx_cafe',
  ]);
  const feedPhotoSource = key => feedPhotoKeys.has(key) ? `../features/feed/photos/${key}.webp` : IMG[key];

  function feedPhoto(key, className = '') {
    if (!feedPhotoKeys.has(key)) return img(key, '', className);
    return `<img src="../features/feed/photos/${key}.webp" alt="" class="${className}" loading="lazy" decoding="async">`;
  }

  function photoKeys(post) {
    const {img:cover,gal} = post.listing;
    return [...new Set([cover,...(post.photos || gal || [])].filter(Boolean))];
  }

  function postPhotos(post) {
    const {id} = post.listing;
    const photos = photoKeys(post);
    const slides = photos.map((key,index) => `<button type="button" class="service-feed-photo-open" data-act="serviceFeedOpenPhoto" data-k="${id}" data-i="${index}" aria-label="Expand photo ${index+1} of ${photos.length}">${feedPhoto(key,'service-feed-photo')}</button>`).join('');
    if (photos.length < 2) return slides;
    const active = Math.min(postState(id).photo || 0,photos.length-1);
    if (active) queueMicrotask(() => {
      const track = document.getElementById(`feed-photos-${id}`);
      if (track) track.scrollLeft = active * track.clientWidth;
    });
    return `<div class="service-feed-gallery" role="group" aria-label="Post photos">
      <div class="service-feed-photo-count" aria-live="polite">${active+1} / ${photos.length}</div>
      <div class="service-feed-photo-track" id="feed-photos-${id}" data-post="${id}" tabindex="0" aria-label="Swipe or use arrow keys to browse photos">
        ${slides}
      </div>
      <div class="service-feed-photo-dots">${photos.map((_,index)=>`<button type="button" data-act="serviceFeedPhoto" data-k="${id}" data-i="${index}" aria-label="Show photo ${index+1}" aria-pressed="${index===active}"></button>`).join('')}</div>
    </div>`;
  }

  document.addEventListener('scroll', event => {
    const track = event.target;
    if (S.screen === 'profile' && track.matches?.('.other-profile-scroll')) {
      S.profileFeedOffset = track.scrollTop;
      const navigation = track.querySelector('.other-profile-navigation');
      const collapseAt = track.querySelector('.phero').offsetHeight - parseFloat(getComputedStyle(navigation).top);
      track.classList.toggle('is-collapsed', track.scrollTop >= collapseAt - 1);
    }
    if (!track.matches?.('.service-feed-photo-track') || !track.clientWidth) return;
    const index = Math.min(track.children.length-1,Math.round(track.scrollLeft / track.clientWidth));
    const state = postState(track.dataset.post);
    if ((state.photo || 0) === index) return;
    state.photo = index;
    const gallery = track.parentElement;
    gallery.querySelector('.service-feed-photo-count').textContent = `${index+1} / ${track.children.length}`;
    gallery.querySelectorAll('.service-feed-photo-dots button').forEach((dot,i)=>dot.setAttribute('aria-pressed',i===index));
  },true);

  A.serviceFeedPhoto = button => {
    const track = document.getElementById(`feed-photos-${button.dataset.k}`);
    if (track) track.scrollLeft = Number(button.dataset.i) * track.clientWidth;
  };

  A.serviceFeedOpenPhoto = button => {
    keepFeedPosition();
    S.feedViewer = {id:button.dataset.k,index:Number(button.dataset.i)};
    postState(S.feedViewer.id).photo = S.feedViewer.index;
    go('serviceFeedViewer');
  };
  V.serviceFeedViewer = () => {
    const {id,index} = S.feedViewer;
    const photos = photoKeys(findPost(id));
    return `<div class="screen service-feed-viewer">${statusBar()}${topBar(`${index+1} / ${photos.length}`)}
      <div class="service-feed-viewer-image">${feedPhoto(photos[index])}
      ${photos.length > 1 ? `<div class="service-feed-viewer-nav">
        <button type="button" class="iconbtn" data-act="serviceFeedViewerStep" data-step="-1" aria-label="Previous photo" ${index === 0 ? 'disabled' : ''}>${ic('chev')}</button>
        <button type="button" class="iconbtn" data-act="serviceFeedViewerStep" data-step="1" aria-label="Next photo" ${index === photos.length-1 ? 'disabled' : ''}>${ic('chev')}</button>
      </div>` : ''}</div>
      ${photos.length > 1 ? `<div class="service-feed-viewer-dots" role="group" aria-label="Photos">${photos.map((_,i) =>
        `<button type="button" data-act="serviceFeedViewerStep" data-step="${i-index}" aria-label="Show photo ${i+1}" aria-pressed="${i===index}"></button>`).join('')}</div>` : ''}
      </div>`;
  };
  A.serviceFeedViewerStep = button => {
    const viewer = S.feedViewer;
    const last = photoKeys(findPost(viewer.id)).length - 1;
    const next = Math.max(0,Math.min(last,viewer.index + Number(button.dataset.step)));
    if (next === viewer.index) return;
    viewer.index = next;
    postState(viewer.id).photo = viewer.index;
    render();
    if (button instanceof HTMLElement) {
      const selector = button.closest('.service-feed-viewer-dots') ? '.service-feed-viewer-dots [aria-pressed="true"]'
        : `.service-feed-viewer-nav [data-step="${button.dataset.step}"]:not(:disabled), .service-feed-viewer-dots [aria-pressed="true"]`;
      document.querySelector(selector)?.focus({preventScroll:true});
    }
  };

  let viewerTouch;
  document.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    viewerTouch = event.target.matches('.service-feed-viewer-image img') && event.touches.length === 1 ? touch : null;
  }, {passive:true});
  document.addEventListener('touchend', event => {
    const start = viewerTouch;
    viewerTouch = null;
    if (!start || S.screen !== 'serviceFeedViewer') return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
      A.serviceFeedViewerStep({dataset:{step:dx < 0 ? 1 : -1}});
    }
  }, {passive:true});

  const commentPeople = {
    Jordan:{name:'Jordan', handle:'@jordan', av:'ca1', age:29, verified:true},
    Aina:{name:'Aina', handle:'@aina', av:'ca3', age:27, verified:true},
    Mei:{name:'Mei', handle:'@mei', av:'mx_w3', age:26, verified:false},
    Ravi:{name:'Ravi', handle:'@ravi', av:'mx_m1', age:27, verified:false},
    Hafiz:{name:'Hafiz', handle:'@hafiz', av:'mx_m2', age:31, verified:false},
    Priya:{name:'Priya', handle:'@priya', av:'mx_w2', age:29, verified:false},
  };
  for (const person of Object.values(commentPeople)) {
    HOSTS[person.handle.slice(1)] = {...person, host:false, title:'YouApp member'};
  }

  const engagement = {
    's-pb1': {likes:12, comments:[
      {name:'Jordan',verified:true,text:'Is this suitable for a first-time player?'},
      {text:'Yes, we start with the basics.',host:true,parent:'sample-0'},
    ]},
    'px-kopi': {likes:248, comments:[
      {name:'Aina',verified:true,text:'Is it quieter on weekday mornings?'},
      {text:'Yes, there are usually more tables before noon.',host:true,parent:'sample-0'},
      {name:'Jordan',verified:true,text:'The iced coffee was my favourite.'},
      {name:'Mei',text:'Adding this to my Bangsar walk.'},
      {name:'Ravi',text:'Do you have outdoor seats?'},
      {text:'Yes, there are a few outside by the entrance.',host:true,parent:'sample-4'},
      {name:'Hafiz',text:'The toast goes really well with the coffee.'},
      {name:'Priya',text:'I stopped by after lunch last week. Lovely spot.'},
    ]},
    's-photo': {likes:67, comments:[
      {name:'Priya',text:'Can I join with just my phone camera?'},
      {text:'Yes. We can work on framing and light with any camera.',host:true,parent:'sample-0'},
      {name:'Mei',text:'Looking forward to trying this before my trip.'},
    ]},
    'e-art': {likes:3, comments:[]},
  };
  const countFormat = new Intl.NumberFormat('en');
  const commentPreviewLimit = 3;
  const countLabel = (action,count,noun) => `${action}, ${countFormat.format(count)} ${noun}${count === 1 ? '' : 's'}`;
  const sampleCommentStart = Date.now();
  const commentDateFormat = new Intl.DateTimeFormat('en', {dateStyle:'medium',timeStyle:'short'});

  function commentTime(createdAt) {
    const minutes = Math.max(0, Math.floor((Date.now() - createdAt) / 60000));
    const label = minutes < 1 ? 'Now' : minutes < 60 ? `${minutes}m` :
      minutes < 1440 ? `${Math.floor(minutes / 60)}h` : `${Math.floor(minutes / 1440)}d`;
    const date = new Date(createdAt);
    return `<time datetime="${date.toISOString()}" title="${esc(commentDateFormat.format(date))}">${label}</time>`;
  }

  const current = () => S.serviceFeed ??= {category:'all', mode:'ready', audience:'all', posts:new Map(), offset:0};
  const followingByAccount = new Map();
  const pendingFollows = new Set();
  const validHost = id => Boolean(HOSTS[id]?.host && id !== 'elsa' &&
    !C6().blocked.some(person=>person.name === HOSTS[id].name || person.handle === HOSTS[id].handle) && !D.blocked[id]);
  function following() {
    const key = `youapp-following-${prototypeVersion}:` + C6().prof.uname;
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
  window.__serviceFollowedHosts = () => isGuest() ? [] : [...following().ids];

  const savedByAccount = new Map();
  function savedPosts() {
    const key = `youapp-saved-posts-${prototypeVersion}:` + C6().prof.uname;
    if (!savedByAccount.has(key)) {
      let saved = [];
      try { const data = JSON.parse(localStorage.getItem(key)); if (Array.isArray(data)) saved = data; } catch {}
      savedByAccount.set(key,new Set(saved));
    }
    return {ids:savedByAccount.get(key),key};
  }

  function postState(id) {
    const feed = current();
    if (!feed.posts.has(id)) {
      feed.posts.set(id,{liked:false,comments:[],draft:''});
    }
    return feed.posts.get(id);
  }
  const searchExplorePosts = tripsTabEnabled ? [
    ...posts,
    ...[
      {service:'s-pb2', category:'pickleball', location:'Kuala Lumpur'},
      {merchant:'px-noodle', category:'local-flavours', location:'Bangsar, Kuala Lumpur'},
      {experience:'e-pet', category:'local-culture', location:'Kuala Lumpur'},
      {service:'s-pb3', category:'pickleball', location:'Kuala Lumpur'},
      {merchant:'px-dimsum', category:'local-flavours', location:'Bangsar Baru, Kuala Lumpur'},
      {experience:'e-kl', category:'local-culture', location:'Kuala Lumpur'},
      {service:'s-sc1', category:'pickleball', location:'Kuala Lumpur'},
      {merchant:'px-bread', category:'local-flavours', location:'Bangsar, Kuala Lumpur'},
      {service:'s-cd1', category:'local-flavours', location:'Kuala Lumpur'},
      {merchant:'px-boba', category:'local-flavours', location:'Bangsar, Kuala Lumpur'},
      {experience:'e-boro', category:'local-culture', location:'Yogyakarta'},
      {service:'s-sc2', category:'pickleball', location:'Kuala Lumpur'},
      {experience:'e-jkt', category:'local-culture', location:'Jakarta'},
    ].map(post => ({...post, listing:post.merchant ? MX.feedPlace(post.merchant)
      : post.service ? svcById(post.service) : expById(post.experience)})),
  ] : posts;
  const findPost = id => searchExplorePosts.find(post => post.listing.id === id);

  function exploreRecommendations(post) {
    const relatedIds = new Set([...(guideRecommendations[post.listing.id] || []), ...(post.related || [])]);
    const city = post.location.split(',').at(-1).trim();
    const ranked = searchExplorePosts.filter(candidate => candidate !== post).map(candidate => ({
      candidate,
      score: relatedIds.has(candidate.listing.id) ? 3
        : candidate.category === post.category ? 2
        : candidate.merchant && candidate.location.endsWith(city) ? 1 : 0,
    })).filter(entry => entry.score).sort((a,b) => b.score - a.score);
    const nearbyMerchants = ranked.filter(({candidate,score}) => candidate.merchant && score === 1).slice(0,2);
    return [...ranked.filter(entry => entry.score > 1).slice(0, 6 - nearbyMerchants.length), ...nearbyMerchants]
      .map(entry => entry.candidate);
  }
  let loadingTimer;
  const match = (name, value) => document.querySelector(`.service-feed [data-act="${name}"][data-k="${value}"]`);
  const redraw = (selector, offset = 0) => {
    render();
    const scroll = document.querySelector('.service-feed #mainScroll');
    if (scroll) scroll.scrollTop = offset;
    selector?.()?.focus({preventScroll:true});
  };

  const viewIcons = {
    feed: sv6('<rect x="4" y="3.5" width="16" height="12" rx="2.5"/><path d="M6 19h12m-10 3h8"/>'),
    locals: SVG.group,
  };
  const viewIcon = key => `<span class="ico" aria-hidden="true">${viewIcons[key]}</span>`;
  const view = () => S.discoverView || 'feed';

  function hostMenuItems() {
    const actions = view() === 'feed'
      ? ['openHset','feedCreateService','feedCreateExperience']
      : ['openHset','actManage','menuManageExp'];
    if (view() === 'feed' && !tripsTabEnabled) actions.push('feedMerchants');
    if (view() !== 'feed' && !isHost()) actions.unshift('applyHost');
    return actions.map(action => {
      const [icon,label] = hostShortcuts[action];
      return `<button type="button" data-act="serviceFeedHostShortcut" data-k="${action}">${icon}<span>${label}</span></button>`;
    }).join('');
  }

  function header() {
    const active = view();
    if (active === 'merchants' && S.discoverFromAroundYou) return `<header class="appbar service-feed-header service-feed-around-header">
      <button type="button" class="iconbtn service-feed-back" data-act="serviceFeedBackToAroundYou" aria-label="Back">${ic('back')}</button>
      <h1>Around you</h1>
    </header>`;
    const viewSwitch = active === 'feed' ? '' : `<button type="button" data-act="serviceFeedSwitchView">${viewIcon('feed')}<span>Feed</span></button>`;
    const headerSearch = !tripsTabEnabled && active === 'feed' && (uses330Baseline || prototypeVersion === '3.5.0');
    return `<header class="appbar service-feed-header${headerSearch ? ' service-feed-header-with-search' : ''}">
      <button type="button" class="avatar service-feed-profile" data-act="youpage" aria-label="YouProfile">
        ${isGuest() ? ic('person') : img(C6().prof.media[0]?.k || 'avatar')}
      </button>
      ${active === 'feed' ? `<details class="service-feed-audience">
        <summary class="service-feed-home" aria-label="Feed options">
          <img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp">${ic('chevdown')}
        </summary>
        <div class="service-feed-audience-options">${[['all','Everything','compass'],['following','Following','group']].map(([key,label,icon])=>
          `<button type="button" data-act="serviceFeedAudience" data-k="${key}" aria-pressed="${current().audience === key}">${ic(icon)}<span>${label}</span>${current().audience === key ? ic('check') : ''}</button>`).join('')}
          <button type="button" data-act="serviceFeedAudience" data-k="saved" aria-pressed="${current().audience === 'saved'}">${postIcon('save')}<span>Saved</span>${current().audience === 'saved' ? ic('check') : ''}</button></div>
      </details>` : active === 'locals' ? `<div class="service-feed-home"><img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp"></div>` : `<button type="button" class="service-feed-home" data-act="discoverHostsHome" aria-label="Discover Hosts">
        <img class="service-feed-brand" src="../../design-system/assets/Logos/youapp-horizontal-gradient-mark-ink.svg" alt="YouApp">
      </button>`}
      ${headerSearch ? `<div class="service-feed-header-actions"><button type="button" class="iconbtn service-feed-header-search" data-act="feedSearch" data-k="header" aria-label="Search merchants, services, and activities">${ic('search')}</button>` : ''}
      <details class="service-feed-audience service-feed-host-actions">
        <summary class="iconbtn" aria-label="Discover shortcuts">${ic('dots')}</summary>
        <div class="service-feed-audience-options">
          ${viewSwitch}
          ${hostMenuItems()}
        </div>
      </details>
      ${headerSearch ? '</div>' : ''}
    </header>`;
  }

  const postIconPaths = {
    like:'<path d="M20.84 4.89a5.5 5.5 0 0 0-7.78 0L12 5.95l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.5l8.84-8.83a5.5 5.5 0 0 0 0-7.78Z"/>',
    comment:'<path d="M12 3a9 9 0 1 0 4.2 17l4.8 1-1-4.8A9 9 0 0 0 12 3Z"/>',
    share:'<path d="m3 10 18-7-7 18-3.5-7.5L3 10Zm7.5 3.5L21 3"/>',
    directions:'<path d="m12 2 10 10-10 10L2 12 12 2Z"/><path d="M9 16v-5h6m-2-2 2 2-2 2"/>',
    save:'<path d="M6 4h12v16l-6-4-6 4z"/>',
  };
  const postIcon = name => `<svg class="service-feed-post-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${postIconPaths[name]}</svg>`;
  const ownsFeedListing = post => S.session === 'user' && !post.merchant && post.listing.host === 'elsa';

  function postCard(post, detail = false) {
    const {listing, location, caption, note} = post;
    const host = post.merchant ? {name:listing.name,av:listing.img} : HOSTS[listing.host];
    const title = post.merchant ? listing.name : listing.title;
    const available = current().mode !== 'unavailable' || post !== posts[0];
    const id = listing.id;
    const modernFeed = prototypeRelease === '3.5.0';
    const ownListing = modernFeed && ownsFeedListing(post);
    const bookingLabel = ownListing ? (post.service ? 'Manage Service' : 'Manage Activity') :
      modernFeed && post.experience ? 'Request to Join' : 'Book Now';
    const bookingClass = modernFeed ? 'service-feed-book' : 'service-feed-book-now';
    const saveButton = `<button type="button" class="iconbtn service-feed-post-save" data-act="serviceFeedSave" data-k="${id}" aria-label="Save post" aria-pressed="${!isGuest() && savedPosts().ids.has(id)}">${postIcon('save')}</button>`;
    const interaction = postState(id);
    const sample = engagement[id];
    const comments = [
      ...(sample?.comments || []).map((comment,index) => ({
        ...comment,id:`sample-${index}`,createdAt:sampleCommentStart - (75 - index * 5) * 60000,
      })),
      ...interaction.comments,
    ];
    const likes = (sample?.likes || 0) + Number(interaction.liked);
    const saveInHeader = prototypeVersion === '3.3.0';
    const showBooking = saveInHeader || prototypeVersion === '3.4.0';
    const ownActivity = !isGuest() && post.experience && listing.host === 'elsa';
    const bookable = !post.merchant && (ownListing ||
      (available && !listing.full && (modernFeed || (showBooking && !ownActivity))));
    return `<article class="service-feed-post" id="feed-post-${id}">
      <div class="service-feed-author">
        <button type="button" class="feed-host-avatar" data-act="${post.merchant ? 'serviceFeedMerchant' : 'serviceFeedHostService'}" data-k="${id}" aria-label="Open ${esc(host.name)} details">${img(host.av,'')}</button>
        <div><button type="button" class="feed-host-name" data-act="${post.merchant ? 'serviceFeedMerchant' : 'serviceFeedHostService'}" data-k="${id}"><strong>${esc(host.name)}</strong>${identityBadges(host.host, '')}</button>
          <button type="button" class="feed-host-location" data-act="serviceFeedLocation" data-k="${id}" aria-label="Browse merchants in ${esc(location)}">${esc(location)}</button></div>
        ${post.merchant ? `<button type="button" class="service-feed-post-directions" data-act="serviceFeedDirections" data-k="${id}" aria-label="Directions to ${esc(title)}">${postIcon('directions')}Directions</button>` : followButton(listing.host)}
        ${saveInHeader ? saveButton : ''}
        ${ownListing ? '' : `<button type="button" class="iconbtn service-feed-post-options" data-act="serviceFeedReportMenu" data-k="${id}" aria-label="Post options" aria-haspopup="dialog" aria-expanded="false">${ic('dots')}</button>`}
      </div>
      ${postPhotos(post)}
      <div class="service-feed-listing">
        <div class="service-feed-actions" role="group" aria-label="Post actions">
          <button type="button" class="iconbtn" data-act="serviceFeedLike" data-k="${id}" aria-label="${countLabel('Like',likes,'like')}" aria-pressed="${interaction.liked}">${postIcon('like')}<span class="service-feed-count" aria-hidden="true">${countFormat.format(likes)}</span></button>
          <button type="button" class="iconbtn" data-act="serviceFeedComment" data-k="${id}" aria-label="${countLabel('Comment',comments.length,'comment')}">${postIcon('comment')}<span class="service-feed-count" aria-hidden="true">${countFormat.format(comments.length)}</span></button>
          <button type="button" class="iconbtn" data-act="serviceFeedShare" data-k="${id}" aria-label="Share">${postIcon('share')}</button>
          ${saveInHeader ? '' : saveButton}
        </div>
        <div class="service-feed-story">
          <div class="service-feed-story-head">
            <div>${post.merchant ? `<div class="service-feed-merchant-title"><h2><button type="button" class="service-feed-merchant-name" data-act="serviceFeedListing" data-k="${id}">${esc(title)} ${ic('chev')}</button></h2><span class="service-feed-merchant-label">Merchant</span></div>`
              : `<p class="service-feed-topic">${post.experience ? 'Activity &middot; ' : ''}${categories[post.category]}</p><h2>${esc(title)}</h2>`}
              ${listing.localTitle ? `<p class="service-feed-local-title" dir="auto">${esc(listing.localTitle)}</p>` : ''}</div>
            ${bookable ? `<button type="button" class="${bookingClass}" data-act="serviceFeedBook" data-k="${id}">${ic('cal')}${bookingLabel}</button>` : ''}
          </div>
          <p class="service-feed-byline">${esc(host.name)} &middot; ${esc(location)}</p>
          ${caption ? `<p class="service-feed-caption"><strong>${esc(host.name)}</strong> ${esc(caption)}</p>` : ''}
          ${post.merchant ? `<div class="service-feed-note-body">
            <strong>${merchantHours(listing)}</strong>
          </div>` : available ? '' : '<p>Currently unavailable</p>'}
          <details class="service-feed-note">
            <summary>Field note</summary>
            <p>${esc(note)}</p>
          </details>
          ${commentSection(post, host, comments, interaction, detail)}
          ${!post.merchant && available ? guideSection(id, host.name, categories[post.category], Boolean(post.experience)) : ''}
        </div>
      </div>
      ${!detail && post.related ? relatedSection(post) : ''}
    </article>`;
  }

  function commentSection(post, host, comments, interaction, detail) {
    const id = post.listing.id;
    const ordered = comments.filter(comment => !comment.parent).flatMap(comment =>
      [comment, ...comments.filter(reply => reply.parent === comment.id)]);
    const preview = ordered.slice(0, commentPreviewLimit);
    const latest = interaction.comments.findLast(comment => !comment.parent);
    if (latest && !preview.includes(latest)) preview[commentPreviewLimit - 1] = latest;
    const rows = (detail ? ordered : preview).map(comment => {
      const name = comment.host ? host.name : comment.name;
      const person = commentPeople[comment.name];
      const username = comment.host ? host.handle : comment.handle || person?.handle;
      const photo = comment.host ? host.av : comment.av || person?.av || 'avatar';
      const own = comment.id.startsWith('local-');
      const merchant = comment.host && post.merchant;
      const action = own ? 'youpage' : merchant ? 'serviceFeedMerchant' : 'serviceFeedHost';
      const profileKey = comment.host ? post.listing.host : person?.handle.slice(1);
      const profileLink = `data-act="${action}" data-k="${esc(merchant ? id : profileKey || '')}" aria-label="Open ${esc(name)}${merchant ? ' merchant details' : ' profile'}"`;
      return `<div class="service-feed-comment-row${detail && comment.parent ? ' service-feed-reply-row' : ''}" id="feed-comment-${id}-${comment.id}" tabindex="-1">
        <button type="button" class="service-feed-comment-avatar" ${profileLink}>${img(photo, '', 'av36r')}</button>
        <div><p><button type="button" class="service-feed-comment-name" ${profileLink}>${esc(name)}</button> ${identityBadges(comment.host || HOSTS[profileKey]?.host, (comment.verified ? vbadge() : '') + (comment.host ? hostCrown() : ''))}
          ${comment.mention ? `<span class="service-feed-mention">${esc(comment.mention)}</span> ` : ''}${esc(comment.text)}</p>
          <div class="service-feed-comment-meta">
            ${commentTime(comment.createdAt)}
            ${detail ? `<button type="button" data-act="serviceFeedReply" data-k="${id}" data-parent="${comment.parent || comment.id}" data-handle="${esc(username || '@' + name.toLowerCase().replace(/\s+/g,'.'))}" data-nested="${Boolean(comment.parent)}" aria-label="Reply to ${esc(name)}">Reply</button>
              <button type="button" data-act="serviceFeedReportMenu" data-k="${id}" data-comment="${comment.id}" aria-label="Comment options for ${esc(name)}" aria-haspopup="dialog" aria-expanded="false">${ic('dots')}</button>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');
    const reply = detail ? interaction.reply : null;
    const draft = reply ? reply.draft : interaction.draft;
    const total = countFormat.format(comments.length);
    return `<section class="service-feed-comments" ${detail ? `aria-labelledby="feed-comments-${id}"` : 'aria-label="Comments"'}>
      ${detail ? `<h2 id="feed-comments-${id}" tabindex="-1">Comments${comments.length ? ` (${total})` : ''}</h2>` : ''}
      ${rows || (detail ? '<p class="service-feed-comment-empty">Be the first to comment.</p>' : '')}
      ${!detail && comments.length > commentPreviewLimit ? `<button type="button" class="service-feed-link" data-act="serviceFeedShowAllComments" data-k="${id}">View all ${total} comments ${ic('chev')}</button>` : ''}
      ${isGuest() ? '<button type="button" class="service-feed-link" data-act="loginGuestSheet">Sign in to comment</button>' : `
        ${reply ? `<div class="service-feed-reply-context"><span>Replying to ${esc(reply.handle)}</span><button type="button" class="service-feed-link" data-act="serviceFeedCancelReply" data-k="${id}">Cancel</button></div>` : ''}
        <form class="cbar service-feed-composer" data-post="${id}">
          ${img(C6().prof.media[0]?.k || 'avatar', '', 'av36r')}
          <input class="cinput" maxlength="240" name="comment" value="${esc(draft)}" placeholder="${reply ? 'Write a reply…' : 'Add a comment…'}" aria-label="${reply ? `Reply to ${esc(reply.handle)}` : `Comment for ${esc(host.name)}`}">
          <button type="submit" class="service-feed-link" ${draft.trim() ? '' : 'disabled'}>Post</button>
        </form>`}
    </section>`;
  }

  const merchantHours = place => place.open ? `Open until ${esc(place.close)}` : `Closed &middot; opens ${esc(place.opens || 'later')}`;

  function guideSection(id, hostName, category, isActivity) {
    const cards = (guideRecommendations[id] || []).map(id => {
      const service = svcById(id);
      const listing = service || expById(id);
      return `<button type="button" class="service-feed-place" data-act="serviceFeedGuideRecommendation" data-k="${id}">
        ${feedPhoto(listing.img)}<strong>${esc(listing.short || listing.title)}</strong>
        <span>${esc(HOSTS[listing.host].name)} &middot; ${esc(listing.cat)}</span>
      </button>`;
    }).join('');
    return `<section class="service-feed-guide" aria-label="Host guide">
      <button type="button" class="service-feed-link service-feed-guide-link" data-act="serviceFeedListing" data-k="${id}">${isActivity ? `Explore with ${esc(hostName.split(' ')[0])}` : `Let ${esc(hostName)} guide you`} ${ic('chev')}</button>
      ${cards ? `<h3>If this moves you <span>&middot; more in ${esc(category)}</span></h3><div class="service-feed-card-grid">${cards}</div>` : ''}
    </section>`;
  }

  function merchantCards(places, nearby, hours) {
    return `<div class="service-feed-card-grid">${places.map(place=>`<button type="button" data-act="serviceFeedMerchant" data-k="${place.id}" class="service-feed-place">
      ${feedPhoto(place.img)}<strong>${esc(place.name)}</strong>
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
    const earlier = new Set(visible.flatMap(post=>[post.merchant,...(post.related || [])]));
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
    const firstMerchant = visible.slice(0,3).findIndex(post=>post.merchant);
    const sectionIndex = Math.min(firstMerchant === 2 ? 3 : 2,visible.length);
    const cards = visible.map(post=>postCard(post));
    cards.splice(sectionIndex,0,aroundSection(visible.slice(0,sectionIndex)));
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

  function nearbyEmpty(region, general) {
    const title = region ? 'No posts nearby yet' : 'Nearby needs a location';
    const description = region
      ? general ? 'Explore posts from other areas while we wait for new ones nearby.'
        : `Explore posts from other areas while we wait for new ones in ${nearbyRegions[region][0]}.`
      : 'We couldn’t determine your area. You can still browse posts from all locations.';
    return `<div class="service-feed-message service-feed-nearby-empty" role="status">
      <div class="service-feed-nearby-art${region ? '' : ' is-unavailable'}" aria-hidden="true"><span></span></div>
      <h2>${title}</h2><p>${description}</p>
    </div>`;
  }

  function nearbyFallback(region, general) {
    const preview = posts.slice(0, 2);
    return `${nearbyEmpty(region, general)}
      <section class="service-feed-nearby-fallback" aria-labelledby="feed-other-areas">
        <div class="service-feed-section-head">
          <h2 id="feed-other-areas">Explore other areas</h2>
          <button type="button" class="service-feed-link" data-act="serviceFeedCategory" data-k="all" aria-label="See all posts">See all</button>
        </div>
        ${preview.map(post => postCard(post)).join('')}
      </section>`;
  }

  const searchTabs = [
    {label:'Merchants', sample:'Kopi', items:MX.feedMerchants},
    {label:'Services', sample:'Pickleball', items:() => SERVICES, card:item => svcCard(item, {grid:true})},
    {label:'Activities', sample:'Walk', items:() => EXPERIENCES, card:item => expCard(item, {grid:true,free:true})},
  ];
  const searchRetryButton = '<button class="btn btn-secondary btn-sm" data-act="feedSearchRetry">Retry</button>';
  const searchName = item => item.name || item.title;
  const usesHostSearch = () => prototypeVersion === '3.4.0' && S.feedSearch.tab !== 0;
  const searchPlaceholder = tab => usesHostSearch() ? `Search by host or ${tab === 1 ? 'service' : 'activity'}` : 'Search ' + searchTabs[tab].label.toLowerCase();

  function hostSearchResults(query, tab) {
    const isService = tab === 1;
    const country = userCountry();
    const groups = new Map();
    const catalog = [...searchTabs[tab].items()].sort((a,b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    for (const listing of catalog) {
      const host = HOSTS[listing.host];
      if (!host || ![listing.title, host.name, host.handle].some(value => value?.toLowerCase().includes(query))) continue;
      const listingCountry = isService ? host.country : listing.country;
      const key = `${listingCountry}-${listing.host}`;
      if (groups.has(key)) continue;
      const otherActivities = isService ? [] : catalog.filter(item => item.host === listing.host && item.country === listing.country && item.id !== listing.id);
      groups.set(key, {key, country:listingCountry, host, id:listing.host, listings:[listing,...otherActivities]});
    }
    if (!groups.size) return stateBlock('search',`No ${isService ? 'service' : 'activity'} hosts found`, `Try another host name, username, or ${isService ? 'service' : 'activity'}.`);
    const hosts = [...groups.values()];
    const expanded = S.feedSearch.expandedHosts || {};
    const activityRow = activity => `<button type="button" class="feed-activity-listing" data-act="openExp" data-id="${esc(activity.id)}">
      ${feedPhoto(activity.img)}<span><strong>${esc(activity.title)}</strong><small>${activity.full ? 'Fully booked' : 'Free · owner approves'}</small></span></button>`;
    const hostCard = ({key, country, host, id, listings}) => `<article class="feed-activity-host${isService ? ' feed-service-host' : ''}">
      <button type="button" class="feed-activity-host-profile" ${isService ? `data-act="openSvc" data-id="${esc(listings[0].id)}"` : `data-act="openProfile" data-h="${esc(id)}"`}>
        ${img(host.av,'')}<span><strong>${esc(host.name)} ${identityBadges(host.host, '')}</strong><small>${esc(host.handle)}</small></span>
        <small class="feed-activity-country">${esc(COUNTRY[country] || country)}</small>
      </button>
      ${isService ? '' : `<div class="feed-activity-list">${(expanded[key] ? listings : listings.slice(0,1)).map(activityRow).join('')}</div>`}
      ${listings.length > 1 ? `<button type="button" class="feed-activity-toggle" data-act="feedSearchHostListings" data-k="${esc(key)}" aria-expanded="${Boolean(expanded[key])}">${expanded[key] ? 'Show less' : 'See all ' + listings.length + ' experiences'}</button>` : ''}
    </article>`;
    const section = (key, title, items, note = '') => {
      const all = S.feedSearch.expandedRegion === key;
      const limit = isService ? 5 : 3;
      return `<section class="feed-activity-host-section"><div class="feed-activity-section-head">
        <h2>${esc(title)} (${items.length})</h2>
        ${items.length > limit ? `<button type="button" class="link" data-act="feedSearchHostRegion" data-k="${key}" aria-expanded="${all}">${all ? 'Show less' : 'See All'}</button>` : ''}
        </div>${note ? `<p>${note}</p>` : ''}
        <div class="feed-activity-host-results">${(all ? items : items.slice(0,limit)).map(hostCard).join('')}</div></section>`;
    };
    const local = hosts.filter(host => host.country === country);
    const worldwide = hosts.filter(host => host.country !== country);
    return section('local', 'Hosts in ' + (COUNTRY[country] || country), local) +
      (worldwide.length ? section('world', 'More Hosts Worldwide', worldwide, 'Booking is currently available only for hosts in your own country.') : '');
  }

  function defaultSearchResults(source, tab) {
    const limit = 5;
    if (tab !== 0) {
      const results = [...source.items()]
        .sort((a,b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
        .slice(0, limit);
      return {heading:'Latest ' + source.label.toLowerCase(), results};
    }
    const area = MX.feedArea(current().withoutLocation);
    const local = area.list.map(item => ({...item, m:area.nearby ? item.m : null}));
    const localIds = new Set(local.map(item => item.id));
    const fallback = source.items().filter(item => !localIds.has(item.id)).map(item => ({...item,m:null}));
    const country = userCountry();
    const results = [
      ...local,
      ...fallback.filter(item => item.country === country),
      ...fallback.filter(item => item.country !== country),
    ].slice(0, limit);
    return {heading:area.nearby && local.length >= limit ? 'Nearby merchants' : 'Suggested merchants', results};
  }

  const supportsMerchantListings = (prototypeRelease === '3.4.0' && !featureTrip) || prototypeRelease === '3.5.0';
  const listingAccess = () => supportsMerchantListings && S.feedSearch.tab === 0;
  const ownerEntry = () => `<button type="button" class="merchant-owner-entry" data-act="merchantOwner">${ic('plus')} Add or claim a listing</button>`;
  const ownerListings = () => MX.feedMerchants();
  const requested = item => S.merchantRequests?.includes(item.id);
  function listingRow(item, select) {
    const name = `<span><b>${esc(item.name)}</b><small>${esc(item.full || item.addr || item.type)}</small></span>`;
    const label = requested(item) ? 'In review' : 'Claim';
    return select ? `<button class="owner-listing" data-act="claimListing" data-k="${esc(item.id)}">
      ${img(item.img,'')}${name}<strong>${label}</strong></button>`
      : `<div class="owner-listing">${img(item.img,'')}${name}</div>`;
  }
  function ownerResults() {
    const q = S.ownerQuery.trim().toLowerCase();
    const matches = ownerListings().filter(item => [item.name,item.full,item.addr].some(s => s?.toLowerCase().includes(q)));
    return matches.length ? matches.map(item => listingRow(item,true)).join('') :
      '<p class="owner-empty">No matching listings. Check the name or add your business below.</p>';
  }
  A.merchantOwner = () => {
    if (isGuest()) return A.loginGuestSheet();
    S.feedSearch.offset = document.getElementById('feedMatches').scrollTop;
    S.ownerQuery = S.feedSearch.query;
    go('merchantOwner');
  };
  V.merchantOwner = () => `<div class="screen merchant-owner">${statusBar()}${topBar('Add or claim a listing')}
    <div class="scroll"><h1>Find your business</h1><p>Search by name or address to claim an existing listing.</p>
    <label class="feed-search-field">${ic('search')}<input type="search" id="ownerQuery" aria-label="Business name or address" placeholder="Business name or address" value="${esc(S.ownerQuery)}"></label>
    <div id="ownerMatches" aria-live="polite">${ownerResults()}</div></div>
    <div class="owner-footer"><p>Can’t find your business?</p>
      <button type="button" class="btn btn-primary" data-act="addOwnBusiness">Add my business</button></div></div>`;
  document.addEventListener('input', e => {
    if (S.screen !== 'merchantOwner' || e.target.id !== 'ownerQuery') return;
    S.ownerQuery = e.target.value;
    document.getElementById('ownerMatches').innerHTML = ownerResults();
  });
  A.addOwnBusiness = () => window.parent.__openMerchantApplication();
  if (weeklyReview) window.__previewListingReview = () => {
    const listing = ownerListings()[0];
    if (!listing || S.screen !== 'merchantOwner') return;
    if (!requested(listing)) (S.merchantRequests ||= []).push(listing.id);
    S.ownerListing = listing;
    go('listingClaim');
  };
  A.claimListing = el => {
    S.ownerListing = ownerListings().find(item => item.id === el.dataset.k);
    if (S.ownerListing) go('listingClaim');
  };
  V.listingClaim = () => {
    const item = S.ownerListing;
    const pending = requested(item);
    return `<div class="screen merchant-owner">${statusBar()}${topBar(pending ? 'Claim status' : 'Claim this listing')}
      <div class="scroll">${listingRow(item,false)}
      ${pending ? `<div class="owner-status" role="status">${ic('check')}<h1>Claim in review</h1>
        <p>We’ll email you when we’ve checked your connection to this business. The listing stays unchanged during review.</p></div>` :
      `<form id="ownerForm"><h1>Verify your connection</h1><p>We’ll use your work email to confirm that you can manage this business.</p>
      <label class="owner-email">Work email<input class="input" type="email" autocomplete="email" placeholder="name@business.com" required></label>
      <label class="owner-declare"><input type="checkbox" required> I own this business or have permission to manage its listing.</label>
      <p role="alert" hidden>You're offline. Reconnect and submit again.</p></form>`}</div>
      <div class="owner-footer">${pending ? '<button class="btn btn-primary" data-act="ownerDone">Done</button>' :
      '<button class="btn btn-primary" type="submit" form="ownerForm">Submit for review</button>'}</div></div>`;
  };
  document.addEventListener('submit', e => {
    if (S.screen !== 'listingClaim' || e.target.id !== 'ownerForm') return;
    e.preventDefault();
    if (scen.network === 'offline') { e.target.querySelector('[role="alert"]').hidden = false; return; }
    if (!requested(S.ownerListing)) (S.merchantRequests ||= []).push(S.ownerListing.id);
    render();
  });
  A.ownerDone = () => {
    if (S.hist.at(-1) === 'merchantOwner') S.hist.pop();
    back();
  };

  function searchResults() {
    const {tab, query, mode} = S.feedSearch;
    const source = searchTabs[tab];
    const q = query.trim().toLowerCase();
    if (mode === 'offline' || (q && scen.network === 'offline')) return stateBlock('warn','You&rsquo;re offline','Check your connection and try again.',
      searchRetryButton);
    if (mode === 'error') return stateBlock('warn','Search didn&rsquo;t load','Try searching again.',searchRetryButton);
    if (mode === 'loading') return `<div data-motion-loading>${stateBlock('search','Searching&hellip;','')}</div>`;
    if (usesHostSearch()) return hostSearchResults(q, tab);
    if (!q) {
      const {heading, results} = defaultSearchResults(source, tab);
      return renderSearchCards(source, results, heading);
    }
    const rank = item => {
      const name = searchName(item).toLowerCase();
      return name === q ? 0 : name.startsWith(q) ? 1 : 2;
    };
    const results = source.items().filter(item => searchName(item).toLowerCase().includes(q))
      .sort((a,b) => rank(a) - rank(b));
    if (!results.length) return (listingAccess() ? `<div class="merchant-owner-line">${ownerEntry()}</div>` : '') +
      stateBlock('search','No '+source.label.toLowerCase()+' found','Try a shorter name or switch tabs.');
    const label = results.length + (results.length === 1 ? ' result' : ' results');
    return renderSearchCards(source, tab === 0 ? results.map(item => ({...item,m:null})) : results, label);
  }

  function renderSearchCards(source, results, label) {
    const cards = source.card
      ? `<div class="feed-search-card-grid">${results.map(source.card).join('')}</div>`
      : MX.feedSearchCards(results);
    const title = `<h2 class="feed-search-count">${label}</h2>`;
    return listingAccess() ? `<div class="merchant-owner-line">${title}${ownerEntry()}</div>${cards}` : title + cards;
  }

  function openFeedSearch(entry) {
    if (tripsTabEnabled && entry === 'nav' && S.screen !== 'feedSearch') {
      if (S.screen !== 'feedSearchExplore') {
        keepFeedPosition();
        go('feedSearchExplore');
      }
      return;
    }
    if (S.screen === 'feedSearch') {
      document.getElementById('feedQuery')?.focus();
      return;
    }
    keepFeedPosition();
    const railOffset = document.querySelector('.service-feed-categories')?.scrollLeft || 0;
    S.feedSearch = {tab:0, query:'', mode:'', offset:0, railOffset, entry};
    go('feedSearch');
    document.getElementById('feedQuery')?.focus();
  }
  A.feedSearch = el => openFeedSearch(el.dataset.k);
  const searchExploreHeader = () => `<header class="feed-search-head feed-search-explore-head">
      <button type="button" class="iconbtn feed-search-profile" data-act="youpage" aria-label="Open YouPage">
        ${isGuest() ? ic('person') : img(C6().prof.media[0]?.k || 'avatar')}
      </button>
      <button type="button" class="feed-search-field" data-act="feedSearch" data-k="explore">
        ${ic('search')}<span>Search merchants, services, activities</span>
      </button>
      <button type="button" class="iconbtn" data-act="feedSearchSaved" aria-label="Saved posts">${postIcon('save')}</button>
    </header>`;
  window.__feedSearchExploreHeader = searchExploreHeader;
  V.feedSearchExplore = () => `<div class="screen feed-search-explore">${statusBar()}
    ${searchExploreHeader()}
    ${window.YouAppNearby?.tabs('explore') || ''}
    <main class="scroll" aria-label="Explore posts">
      <div class="feed-search-explore-grid">
        ${searchExplorePosts.map(post => {
          const listing = post.listing;
          const title = listing.title || listing.name;
          const host = HOSTS[listing.host];
          const likes = (engagement[listing.id]?.likes || 0) + Number(postState(listing.id).liked);
          return `<article class="feed-search-explore-card">
            <button type="button" data-act="serviceFeedOpenSharedPost" data-k="${esc(listing.id)}">
              ${feedPhoto(listing.img)}
              <span class="feed-search-explore-copy"><strong>${esc(title)}</strong></span>
            </button>
              <span class="feed-search-explore-meta">
                <span>${host ? img(host.av) : ''}${esc(host?.name || listing.type || 'Merchant')}</span>
                <button type="button" data-act="serviceFeedLike" data-k="${esc(listing.id)}"
                  aria-label="${countLabel('Like',likes,'like')}" aria-pressed="${postState(listing.id).liked}">
                  ${postIcon('like')}<span class="service-feed-count" aria-hidden="true">${countFormat.format(likes)}</span>
                </button>
              </span>
          </article>`;
        }).join('')}
      </div>
    </main>
    ${bottomNav('search')}
  </div>`;
  A.feedSearchSaved = () => isGuest() ? A.loginGuestSheet() : go('feedSearchSaved');
  V.feedSearchSaved = () => {
    const saved = [...savedPosts().ids].reverse().map(findPost).filter(Boolean);
    return `<div class="screen service-feed">${statusBar()}${topBar('Saved')}
      <main class="scroll" id="mainScroll">${saved.length ? saved.map(post => postCard(post)).join('')
        : '<div class="service-feed-message"><h2>No saved items yet</h2><p>Save a service, activity, or place to find it here later.</p></div>'}</main>
      ${bottomNav('search')}
    </div>`;
  };
  A.feedSearchBack = () => {
    const {railOffset, entry} = S.feedSearch;
    back();
    const rail = document.querySelector('.service-feed-categories');
    if (rail) rail.scrollLeft = railOffset;
    const trigger = entry === 'menu' ? '.service-feed-host-actions summary'
      : entry === 'header' ? '.service-feed-header-search'
      : entry === 'explore' ? '.feed-search-explore-head [data-act="feedSearch"]'
      : entry === 'nav' ? '.bnav [data-act="feedSearch"]' : '.service-feed-categories [data-act="feedSearch"]';
    document.querySelector(trigger)?.focus({preventScroll:true});
  };

  window.__feedSearchPreview = (tab, mode) => {
    if (S.screen !== 'feedSearch' || !searchTabs[tab]) return;
    const country = userCountry();
    const worldwide = mode === 'worldwide';
    const local = mode === 'local-hosts';
    const hostSample = (worldwide || local) && searchTabs[tab].items().find(item => ((tab === 1 ? HOSTS[item.host]?.country : item.country) !== country) === worldwide);
    const query = hostSample?.title || (mode === 'start' ? '' : mode === 'empty' ? 'zzz' : searchTabs[tab].sample);
    const session = S.feedSearch = {...S.feedSearch, tab, query, mode, offset:0, expandedHosts:{}, expandedRegion:null};
    render();
    if (mode === 'loading') setTimeout(() => {
      if (S.feedSearch === session && session.mode === 'loading') {
        session.mode = '';
        if (S.screen === 'feedSearch') refreshFeedSearch();
      }
    }, 2500);
  };
  V.feedSearch = () => {
    const {tab,query,offset} = S.feedSearch;
    const placeholder = searchPlaceholder(tab);
    if (offset) queueMicrotask(() => {
      const list = document.getElementById('feedMatches');
      if (list) list.scrollTop = offset;
    });
    return `<div class="screen feed-search${usesHostSearch() ? ' has-activity-hosts' : ''}">${statusBar()}
      <header class="feed-search-head${tripsTabEnabled ? ' feed-search-head-compact' : ''}">
        <button class="iconbtn" data-act="feedSearchBack" aria-label="Back">${ic('back')}</button>
        <div class="feed-search-field">${ic('search')}
          <input type="search" id="feedQuery" aria-label="${placeholder}" placeholder="${placeholder}" value="${esc(query)}" autocomplete="off">
          <button class="iconbtn" data-act="feedSearchClear" aria-label="Clear search" ${query ? '' : 'hidden'}>${ic('xcircle')}</button>
        </div>
      </header>
      <div class="feed-search-tabs" role="tablist" aria-label="Search categories">
        ${searchTabs.map(({label},i) => `<button role="tab" id="feedTab${i}" data-act="feedSearchTab" data-i="${i}" aria-controls="feedMatches" aria-selected="${i===tab}" tabindex="${i===tab ? 0 : -1}">${label}</button>`).join('')}
      </div>
      <main class="scroll" id="feedMatches" role="tabpanel" aria-labelledby="feedTab${tab}" aria-live="polite">${searchResults()}</main>
      ${tripsTabEnabled ? bottomNav('search') : ''}
    </div>`;
  };
  function refreshFeedSearch() {
    const field = document.getElementById('feedQuery');
    const list = document.getElementById('feedMatches');
    const {tab} = S.feedSearch;
    S.feedSearch.offset = 0;
    S.feedSearch.expandedHosts = {};
    S.feedSearch.expandedRegion = null;
    field.closest('.feed-search').classList.toggle('has-activity-hosts', usesHostSearch());
    field.placeholder = searchPlaceholder(tab);
    field.setAttribute('aria-label',field.placeholder);
    document.querySelector('[data-act="feedSearchClear"]').hidden = !field.value;
    list.setAttribute('aria-labelledby','feedTab'+tab);
    const results = searchResults();
    if (window.YouAppMotion) window.YouAppMotion.replaceResults(list, results, document.activeElement?.matches('[data-act="feedSearchTab"]'));
    else list.innerHTML = results;
    list.scrollTop = 0;
  }
  document.addEventListener('input', event => {
    if (event.target.id !== 'feedQuery') return;
    S.feedSearch.query = event.target.value;
    A.feedSearchRetry();
  });
  A.feedSearchRetry = () => {
    S.feedSearch.mode = '';
    refreshFeedSearch();
  };
  A.feedSearchClear = () => {
    const field = document.getElementById('feedQuery');
    S.feedSearch.query = field.value = '';
    A.feedSearchRetry();
    field.focus();
  };
  A.feedSearchTab = button => {
    if (S.feedSearch.tab === Number(button.dataset.i)) return;
    S.feedSearch.tab = Number(button.dataset.i);
    for (const option of button.parentElement.children) {
      option.setAttribute('aria-selected',String(option === button));
      option.tabIndex = option === button ? 0 : -1;
    }
    A.feedSearchRetry();
  };
  function toggleActivityHostResults(button, update) {
    update();
    const {act,k} = button.dataset;
    const results = document.getElementById('feedMatches');
    const offset = results.scrollTop;
    results.innerHTML = searchResults();
    results.scrollTop = offset;
    results.querySelector(`[data-act="${act}"][data-k="${k}"]`)?.focus({preventScroll:true});
  }
  A.feedSearchHostListings = button => toggleActivityHostResults(button, () => {
    const expanded = S.feedSearch.expandedHosts ||= {};
    expanded[button.dataset.k] = !expanded[button.dataset.k];
  });
  A.feedSearchHostRegion = button => toggleActivityHostResults(button, () => {
    const key = button.dataset.k;
    S.feedSearch.expandedRegion = S.feedSearch.expandedRegion === key ? null : key;
  });
  document.addEventListener('keydown', event => {
    if (!event.target.matches?.('[data-act="feedSearchTab"]')) return;
    const step = {ArrowLeft:-1, ArrowRight:1}[event.key];
    if (!step) return;
    event.preventDefault();
    const index = (S.feedSearch.tab + step + searchTabs.length) % searchTabs.length;
    const next = document.getElementById('feedTab'+index);
    next.focus();
    A.feedSearchTab(next);
  });
  document.addEventListener('click', event => {
    if (S.screen !== 'feedSearch' || !event.target.closest('#feedMatches :is(.card,.mx-rm,.feed-activity-listing,.feed-activity-host-profile)')) return;
    S.feedSearch.offset = document.getElementById('feedMatches').scrollTop;
  }, true);

  function feedBody() {
    const {category,mode,audience,generalNearby} = current();
    const filtered = audience === 'following';
    const saved = audience === 'saved';
    const ids = filtered && !isGuest() ? following().ids : new Set();
    const region = nearbyRegion();
    const area = category === 'nearby' && region === 'kuala-lumpur' ? MX.feedArea(false) : null;
    const nearbyMerchants = new Set(area?.nearby ? area.list.map(place=>place.id) : []);
    const candidates = saved ? isGuest() ? [] : [...savedPosts().ids].reverse().map(findPost).filter(Boolean) : posts;
    const visible = candidates.filter(post => (!filtered || ids.has(post.listing.host)) &&
      (matchesCategory(post, category) || nearbyMerchants.has(post.merchant)));
    const title = saved ? 'Saved' : filtered ? 'Following' : category === 'all' ? 'This week in the city' : category === 'nearby' && region && !generalNearby ? `Nearby · ${nearbyRegions[region][0]}` : categories[category];
    const peopleArt = badge => `<div class="service-feed-people-art" aria-hidden="true">${groupEmptyArt()}<span>${badge}</span></div>`;
    const bookmarkArt = `<div class="service-feed-bookmark-art" aria-hidden="true"><span class="service-feed-bookmark-cover"></span><span class="service-feed-bookmark-ribbon"></span></div>`;
    const guestEmpty = (title,art) => `${art}<h2>${title}</h2><button data-act="loginGuestSheet">Sign in</button>`;
    const followingEmpty = isGuest()
      ? guestEmpty('Sign in to see Following',peopleArt(ic('lock')))
      : ids.size ? `${peopleArt(ic('heart'))}<h2>No posts here yet</h2><p>Posts from hosts you follow will appear here.</p><button data-act="serviceFeedAudience" data-k="all">See everything</button>`
      : `${peopleArt(ic('heart'))}<h2>You aren&#39;t following any hosts yet</h2><button data-act="serviceFeedExploreHosts">Explore hosts</button>`;
    const savedEmpty = isGuest() ? guestEmpty('Sign in to see your saved items',bookmarkArt)
      : savedPosts().ids.size ? `${bookmarkArt}<h2>No saved items in this category</h2><button data-act="serviceFeedCategory" data-k="all">See all saved items</button>`
        : `${bookmarkArt}<h2>No saved items yet</h2><p>Save a service, activity, or place to find it here later.</p><button data-act="serviceFeedAudience" data-k="all">Explore Feed</button>`;
    const state = mode === 'loading'
      ? feedSkeleton()
      : mode === 'error'
        ? '<div class="service-feed-message" role="status"><h2>Feed couldn’t load</h2><p>Check your connection and try again.</p><button data-act="serviceFeedRetry">Retry</button></div>'
        : mode === 'empty'
          ? '<div class="service-feed-message" role="status"><h2>No posts in this category yet</h2><p>Explore another category to find local services and experiences.</p><button data-act="serviceFeedCategory" data-k="all">See everything</button></div>'
          : isGuest() && (saved || filtered)
            ? `<div class="service-feed-message" role="status">${saved ? savedEmpty : followingEmpty}</div>`
          : filtered || saved
            ? visible.map(post=>postCard(post)).join('') || `<div class="service-feed-message" role="status">${saved ? savedEmpty : followingEmpty}</div>`
            : category === 'nearby' && !visible.length
              ? nearbyFallback(region, generalNearby)
              : feedPosts(visible);
    return `<div class="service-feed-categories" role="group" aria-label="Feed categories">${Object.entries(categories).map(([id, label]) => {
      const landmark = region && !generalNearby && id === 'nearby';
      const cover = id === 'all' ? `<span class="service-feed-all-art" aria-hidden="true"><span>${ic('star')}</span></span>` : id === 'nearby'
        ? generalNearby ? `<img src="../features/feed/nearby/${generalNearby}" alt="">`
          : landmark ? `<img src="../features/feed/nearby/${region}.webp?v=landmark" alt="">` : ic('pin')
        : `<img src="../features/feed/categories/${id}.webp" alt="">`;
      const lines = twoLineCaptions[id];
      const caption = `<small>${lines ? lines.join('<br>') : label}</small>`;
      return `<button type="button" data-act="serviceFeedCategory" data-k="${id}" aria-pressed="${id === category}" aria-label="${landmark ? `Nearby in ${nearbyRegions[region][0]}` : label}"><span>${cover}</span>${caption}</button>`;
    }).join('')}${tripsTabEnabled ? '' : `<button type="button" data-act="feedSearch" data-k="bubble" aria-label="Let’s explore. Search merchants, services, and activities"><span>${ic('search')}</span><small>Let’s explore</small></button>`}</div>
    ${mode === 'loading' ? '' : `<div class="service-feed-intro${filtered || saved ? ' service-feed-following-intro' : ''}"><h1>${title}</h1>${filtered && !isGuest() ? `<button type="button" class="iconbtn" data-act="serviceFeedManageFollowing" aria-label="Manage following">${ic('chev')}</button>` : ''}${!filtered && !saved && category === 'all' ? '<p>Meet the people who live here and explore the services and experiences they offer.</p>' : ''}</div>`}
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

  function selectView(key, focus, fromAroundYou = false, preserveHistory = false) {
    keepFeedPosition();
    S.discoverView = key;
    S.discoverFromAroundYou = fromAroundYou;
    S.htab = key === 'feed' ? 'serviceFeed' : 'discover';
    if (key !== 'feed') S.seg = key;
    if (!preserveHistory) S.hist = [];
    go('discover', {replace:!preserveHistory});
    if (focus) document.querySelector(focus)?.focus({preventScroll:true});
  }

  A.serviceFeedSwitchView = () => {
    selectView('feed','.service-feed-host-actions summary');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelector('#mainScroll')?.animate([
        {opacity:0,transform:'translateY(14px)'},
        {opacity:1,transform:'translateY(0)'},
      ],{duration:350,easing:'ease'});
    }
  };
  A.discoverHostsHome = () => selectView('locals','.service-feed-home');
  if (localsActionsEnabled) A.findHosts = () => selectView('locals', '.service-feed-home', false, true);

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

  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      const menus = document.querySelectorAll('.service-feed-audience[open]');
      for (const menu of menus) { menu.open = false; menu.querySelector('summary').focus(); }
    }
  });

  document.addEventListener('pointerdown',event => {
    for (const menu of document.querySelectorAll('.service-feed-audience[open]')) {
      if (!menu.contains(event.target)) menu.open = false;
    }
  });

  A.serviceFeedHostShortcut = button => {
    const action = button.dataset.k;
    if (!Object.hasOwn(hostShortcuts, action)) return;
    button.closest('details').open = false;
    keepFeedPosition();
    if (action !== 'feedMerchants' && isGuest()) return openSheet('loginGuest');
    A[action]();
  };
  A.feedCreateService = () => isHost() ? A.newSvc() : A.applyHost();
  A.feedCreateExperience = () => A.actManage();
  A.feedMerchants = () => openFeedSearch('menu');

  A.serviceFeedCategory = button => {
    const category = button.dataset.k;
    if (!Object.hasOwn(categories, category)) return;
    const rail = document.querySelector('.service-feed-categories');
    const offset = rail?.scrollLeft || 0;
    const feed = current();
    if (feed.category !== category && feed.mode === 'empty') feed.mode = 'ready';
    feed.category = category;
    feed.offset = 0;
    const active = () => match('serviceFeedCategory', category);
    redraw(active);
    const updatedRail = document.querySelector('.service-feed-categories');
    if (updatedRail) updatedRail.scrollLeft = offset;
  };
  A.serviceFeedAudience = button => {
    const feed = current();
    feed.audience = ['following','saved'].includes(button.dataset.k) ? button.dataset.k : 'all';
    feed.mode = 'ready';
    feed.category = 'all';
    feed.offset = 0;
    redraw(() => document.querySelector('.service-feed-audience summary'));
  };
  A.serviceFeedManageFollowing = () => {
    keepFeedPosition();
    A.pplOpen();
  };
  A.serviceFeedExploreHosts = () => {
    if (S.screen === 'feedFollowingList' && S.hist.at(-1) === '__back') {
      S.hist = [];
    }
    selectView('locals','.service-feed-host-actions summary');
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
    const showDiscoverPosts = prototypeVersion === '3.4.0' && S.profTab === 'feed';
    const discoverPosts = showDiscoverPosts
      ? posts.filter(post => !post.merchant && post.listing.host === id).map(post => postCard(post)).join('')
      : null;
    if (prototypeVersion === '3.4.0' && S.profileFeedOffset) {
      queueMicrotask(() => {
        const scroll = document.querySelector('.other-profile-scroll');
        if (scroll) scroll.scrollTop = S.profileFeedOffset;
      });
    }
    return profile(validHost(id) ? {
      active: !isGuest() && following().ids.has(id),
      pending: pendingFollows.has(id)
    } : null, discoverPosts);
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
      const willFollow = !ids.has(id);
      const updated = !failed && validHost(id);
      if (updated) {
        D.profileLikedAt ??= {};
        if (!willFollow) {
          ids.delete(id);
          delete D.profileLikedAt[id];
        } else {
          ids.add(id);
          D.profileLikedAt[id] = Date.now();
        }
        try { localStorage.setItem(key,JSON.stringify([...ids])); } catch {}
      }
      if (document.querySelector(`[data-act="serviceFeedFollow"][data-k="${id}"]`)) update();
      if (failed) toast('Could not update Following. Try again.','err');
      else if (updated) toast(`${willFollow ? 'Following' : 'Unfollowed'} ${HOSTS[id].name}`);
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
  A.serviceFeedSave = button => {
    keepFeedPosition();
    if (isGuest()) return openSheet('loginGuest');
    const id = button.dataset.k;
    const {ids,key} = savedPosts();
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    try { localStorage.setItem(key,JSON.stringify([...ids])); } catch {}
    if (S.screen === 'feedSearchSaved') {
      render();
      return;
    }
    if (S.screen === 'discover' && current().audience === 'saved') {
      const offset = document.querySelector('#mainScroll').scrollTop;
      render();
      document.querySelector('#mainScroll').scrollTop = offset;
    } else button.setAttribute('aria-pressed',String(ids.has(id)));
  };
  V.serviceFeedDetail = () => {
    const post = findPost(S.feedDetailId);
    if (!post) return V.discover();
    const related = tripsTabEnabled && S.hist.includes('feedSearchExplore') ? exploreRecommendations(post) : [];
    return `<div class="screen service-feed service-feed-detail">${statusBar()}${topBar('Post')}
      <main class="scroll" id="mainScroll">${postCard(post,true)}
        ${related.length ? `<section class="feed-explore-related" aria-label="Related posts">
          <h2>Related posts</h2>${related.map(candidate => postCard(candidate)).join('')}
        </section>` : ''}
      </main></div>`;
  };
  A.serviceFeedComment = button => {
    if (S.screen === 'serviceFeedDetail' && button.dataset.k === S.feedDetailId) {
      if (isGuest()) return A.loginGuestSheet();
      const input = document.querySelector('.service-feed-detail .service-feed-composer input[name="comment"]');
      input?.focus({preventScroll:true});
      input?.scrollIntoView({block:'nearest'});
      return;
    }
    const post = findPost(button.dataset.k);
    if (!post) return;
    keepFeedPosition();
    S.feedDetailId = post.listing.id;
    go('serviceFeedDetail');
  };
  A.serviceFeedShowAllComments = button => {
    A.serviceFeedComment(button);
    const heading = document.querySelector('.service-feed-detail .service-feed-comments h2');
    heading?.scrollIntoView({block:'start'});
    heading?.focus({preventScroll:true});
  };
  function updateCommentForm(id, offset) {
    redraw(() => document.querySelector(`#feed-post-${id} input[name="comment"]`),offset);
    document.activeElement?.scrollIntoView({block:'nearest'});
    keepFeedPosition();
  }
  A.serviceFeedReply = button => {
    if (isGuest()) return openSheet('loginGuest');
    const {k:id,parent,handle,nested} = button.dataset;
    const state = postState(id);
    state.reply = {parent,handle,mention:nested === 'true' ? handle : '',draft:state.reply?.draft || ''};
    updateCommentForm(id,document.querySelector('#mainScroll').scrollTop);
  };
  A.serviceFeedCancelReply = button => {
    const id = button.dataset.k;
    postState(id).reply = null;
    updateCommentForm(id,document.querySelector('#mainScroll').scrollTop);
  };
  A.serviceFeedReportMenu = button => {
    const {k:postId,comment:commentId} = button.dataset;
    const post = findPost(postId);
    if (!post || (commentId ? S.screen !== 'serviceFeedDetail' : prototypeRelease === '3.5.0' && ownsFeedListing(post))) return;
    if (button.getAttribute('aria-expanded') === 'true') {
      document.querySelector('.service-feed-report-popover:popover-open')?.hidePopover();
      return;
    }
    const kind = commentId ? 'comment' : 'post';
    const popover = document.createElement('div');
    popover.className = 'service-feed-report-popover';
    popover.setAttribute('popover','auto');
    popover.setAttribute('role','dialog');
    popover.setAttribute('aria-label',kind === 'comment' ? 'Comment options' : 'Post options');
    popover.innerHTML = `<button type="button" class="service-feed-report-action">${ic('flag')}Report</button>`;
    const scroll = button.closest('#mainScroll');
    scroll.append(popover);

    function position() {
      const anchor = button.getBoundingClientRect();
      const viewport = scroll.getBoundingClientRect();
      if (anchor.bottom < viewport.top || anchor.top > viewport.bottom) {
        popover.hidePopover();
        return;
      }
      const gap = 4;
      const edge = 8;
      const below = innerHeight - anchor.bottom - gap - edge;
      const above = anchor.top - gap - edge;
      const opensAbove = popover.scrollHeight > below && above > below;
      popover.style.maxHeight = `${Math.max(0, opensAbove ? above : below)}px`;
      popover.style.left = `${Math.max(edge, Math.min(anchor.right - popover.offsetWidth, innerWidth - popover.offsetWidth - edge))}px`;
      popover.style.top = `${opensAbove ? anchor.top - gap - popover.offsetHeight : anchor.bottom + gap}px`;
    }

    popover.addEventListener('toggle', event => {
      if (event.newState !== 'closed') return;
      button.setAttribute('aria-expanded','false');
      scroll.removeEventListener('scroll',position);
      popover.remove();
    });
    popover.querySelector('button').addEventListener('click', () => {
      if (isGuest()) {
        popover.hidePopover();
        keepFeedPosition();
        S.feedReportTarget = {postId,commentId};
        openSheet('loginGuest');
        return;
      }
      const reasons = ['Inappropriate content','Spam or misleading content','Scam or fraud','Harassment or hate','Something else'];
      popover.setAttribute('aria-label',`Report ${kind}`);
      popover.innerHTML = `<form>
        <fieldset><legend>Report ${kind}</legend>
          ${reasons.map(reason => `<label><input type="radio" name="reason" value="${esc(reason)}" required>${esc(reason)}</label>`).join('')}
        </fieldset>
        <button type="submit" class="service-feed-report-send" disabled>Send report</button>
        <p class="service-feed-report-error" role="alert" hidden></p>
      </form>`;
      position();
      popover.querySelector('input').focus({preventScroll:true});
    });
    popover.addEventListener('change', event => {
      event.target.form.querySelector('[type=submit]').disabled = false;
    });
    popover.addEventListener('submit', event => {
      event.preventDefault();
      if (scen.network === 'offline') {
        const error = popover.querySelector('.service-feed-report-error');
        error.hidden = false;
        error.textContent = 'Could not send report. Check your connection and try again.';
        position();
        error.scrollIntoView({block:'nearest'});
        return;
      }
      popover.hidePopover();
      button.focus({preventScroll:true});
      toast('Report has been sent.');
    });
    button.setAttribute('aria-expanded','true');
    button.focus({preventScroll:true});
    popover.showPopover({source:button});
    position();
    scroll.addEventListener('scroll',position,{passive:true});
    popover.querySelector('button').focus({preventScroll:true});
  };
  A.serviceFeedShare = button => {
    const post = findPost(button.dataset.k);
    if (!post) return;
    keepFeedPosition();
    const url = new URL(`../../${prototypeRelease}/`,location.href);
    url.search = new URLSearchParams({app:'app30',jump:'discover',post:post.listing.id});
    A.shareFeedPost({
      id:post.listing.id,
      url:url.href,
      title:post.merchant ? post.listing.name : post.listing.title,
      host:post.merchant ? '' : HOSTS[post.listing.host]?.name,
      location:post.location,
      caption:post.caption,
      image:feedPhotoSource(photoKeys(post)[0])
    });
  };

  window.__feedChatCard = message => {
    let id = message.feedPostId;
    if (!id && message.t === 'text') {
      const link = message.text?.trim().split(/\s+/).at(-1);
      try {
        const url = new URL(link);
        if ((url.origin === location.origin || url.hostname === 'youapp-dev.github.io') &&
            /\/3\.[345]\.0\/$/.test(url.pathname) && url.searchParams.get('jump') === 'discover') id = url.searchParams.get('post');
      } catch {}
    }
    const post = findPost(id);
    if (!post) return '';
    const {listing} = post;
    const title = post.merchant ? listing.name : listing.title;
    const kind = post.merchant ? 'Merchant' : post.experience ? 'Activity' : 'Service';
    return `<button type="button" class="feed-chat-card" data-act="serviceFeedOpenSharedPost" data-k="${esc(id)}">
      ${feedPhoto(listing.img)}<span class="feed-chat-card-copy"><small>${kind} &middot; YouApp Feed</small><b>${esc(title)}</b>
      <span>View post ${ic('chev')}</span></span></button>`;
  };
  A.serviceFeedOpenSharedPost = button => {
    const id = button.dataset.k;
    if (!findPost(id)) return;
    S.feedDetailId = id;
    go('serviceFeedDetail');
  };

  document.addEventListener('input',event => {
    const composer = event.target.closest('.service-feed-composer');
    if (!composer) return;
    const state = postState(composer.dataset.post);
    const draft = S.screen === 'serviceFeedDetail' && state.reply ? state.reply : state;
    draft.draft = event.target.value;
    composer.querySelector('[type="submit"]').disabled = !draft.draft.trim();
  });
  document.addEventListener('submit',event => {
    if (!event.target.matches('.service-feed-composer')) return;
    event.preventDefault();
    const text = event.target.elements.comment.value.trim();
    if (!text) return;
    if (isGuest()) return openSheet('loginGuest');
    if (scen.network === 'offline') return toast('Could not post. Check your connection and try again.','err');
    const id = event.target.dataset.post;
    const state = postState(id);
    const profile = C6().prof;
    const reply = S.screen === 'serviceFeedDetail' ? state.reply : null;
    const comment = {id:`local-${state.comments.length}`,name:profile.name,handle:`@${profile.uname.replace(/^@/,'')}`,av:profile.media[0]?.k,verified:kyc()==='approved',text,createdAt:Date.now()};
    if (reply) {
      Object.assign(comment,{parent:reply.parent,mention:reply.mention});
      state.reply = null;
    } else state.draft = '';
    state.comments.push(comment);
    redraw(() => document.getElementById(`feed-comment-${id}-${comment.id}`),
      document.querySelector('#mainScroll').scrollTop);
    document.getElementById(`feed-comment-${id}-${comment.id}`)?.scrollIntoView({block:'nearest'});
    keepFeedPosition();
    toast(reply ? 'Reply posted' : 'Comment posted');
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
  function openAroundYou(recentPreview = null, query = '', areaOverride) {
    MX.aroundQuery = query;
    MX.aroundWider = false;
    MX.aroundRecentPreview = recentPreview;
    MX.aroundSearching = recentPreview !== null || Boolean(query);
    const area = MX.feedArea(current().withoutLocation);
    MX.area = areaOverride || area.area;
    MX.flt = 'all';
    MX.sort = areaOverride === 'malaysia' ? 'top' : 'near';
    selectView('merchants','.service-feed-back',true);
  }
  A.serviceFeedSeeAll = () => openAroundYou();
  A.serviceFeedLocation = button => {
    const post = findPost(button.dataset.k);
    if (!post) return;
    const area = MX.feedLocationArea(post.location);
    S.feedLocationReturn = {screen:S.screen,hist:[...S.hist],area:MX.area};
    openAroundYou(null,'',area);
  };

  A.serviceFeedBackToAroundYou = () => {
    if (MX.aroundSearching) return A.mxAroundCancel();
    const origin = S.feedLocationReturn;
    if (origin) {
      S.feedLocationReturn = null;
      MX.area = origin.area;
      selectView('feed');
      if (origin.screen === 'serviceFeedDetail') {
        S.hist = origin.hist;
        go(origin.screen,{replace:true});
      }
      return;
    }
    selectView('feed','[data-act="serviceFeedSeeAll"]');
  };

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
    if (!post || post.merchant) return;
    keepFeedPosition();
    if (prototypeRelease === '3.5.0' && ownsFeedListing(post)) {
      if (post.experience) return A.actManageOwn({dataset:{id:post.experience}});
      const service = H().listings.find(listing => listing.svcId === post.service);
      return service ? A.editSvc({dataset:{id:service.id}}) : A.openHset();
    }
    if (post.listing.full) return;
    if (current().mode === 'unavailable' && post === posts[0]) return;
    if (isGuest()) return openSheet('loginGuest');
    A.serviceFeedListing(button);
    if (S.screen !== 'svc' && S.screen !== 'exp') return;
    const reserve = document.querySelector('.screen .cta [data-act="reserve"], .screen .cta [data-act="actJoin"]');
    if (reserve && !reserve.disabled && reserve.getAttribute('aria-disabled') !== 'true') reserve.click();
  };
  A.serviceFeedGuideRecommendation = button => {
    const id = button.dataset.k;
    keepFeedPosition();
    if (svcById(id)) A.openSvc({dataset:{id}});
    else if (expById(id)) A.openExp({dataset:{id}});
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
  window.__state = () => ({...state(), feedShareOpen:S.sheet === 'share31' && Boolean(S.sh31?.post), serviceFeedContext:
    (view() === 'merchants' && S.screen === 'discover') || (view() === 'feed' &&
    (['discover','serviceFeedDetail','feedFollowingList'].includes(S.screen) || (['svc','exp','mer'].includes(S.screen) && ['discover','serviceFeedDetail'].includes(S.hist.at(-1)))))});
  window.__serviceFeedPreview = (mode = 'ready') => {
    clearTimeout(loadingTimer);
    const feed = current();
    const requestedRegion = mode.startsWith('nearby:') ? mode.slice(7) : '';
    feed.previewRegion = Object.hasOwn(nearbyRegions, requestedRegion) ? requestedRegion : null;
    feed.generalNearby = Object.hasOwn(generalNearbyPhotos, mode) ? generalNearbyPhotos[mode] : null;
    feed.withoutLocation = mode === 'no-location';
    feed.audience = mode === 'saved-posts' ? 'saved' : mode === 'following' ? 'following' : 'all';
    feed.followFailure = mode === 'follow-error';
    feed.mode = ['guest','no-location','merchant','local-title','post-detail','following','following-list','saved-posts','follow-error'].includes(mode) ? 'ready' : mode;
    feed.category = ({category:'pickleball','multi-photo':'pickleball','activity-post':'local-culture',empty:'other-sports',unavailable:'pickleball'})[mode] || 'all';
    if (feed.previewRegion || feed.generalNearby) { feed.category = 'nearby'; feed.mode = 'ready'; }
    if (['category','service','experience','multi-photo','activity-post'].includes(mode)) feed.mode = 'ready';
    if (mode === 'search-entry') feed.mode = 'ready';
    if (mode === 'multi-photo') postState('s-pb1').photo = 0;
    if (mode === 'service') feed.category = 'pickleball';
    if (mode === 'experience') feed.category = 'photography';
    feed.offset = 0;
    if (mode === 'guest') S.session = 'guest';
    else S.session = 'user';
    S.discoverView = 'feed';
    S.discoverFromAroundYou = false;
    S.htab = 'serviceFeed';
    S.hist = [];
    go('discover', {replace:true});
    if (mode === 'search-entry') {
      if (tripsTabEnabled) { openFeedSearch('nav'); return; }
      const rail = document.querySelector('.service-feed-categories');
      rail.scrollLeft = rail.scrollWidth;
      return;
    }
    if (mode === 'around-recent-empty' || mode === 'around-recent-has') {
      openAroundYou(mode === 'around-recent-has' ? ['Kedai Kopi Lima','Dim Sum'] : []);
    }
    if (mode === 'around-outside-name' || mode === 'around-wider-search') {
      MX.area = 'near';
      MX.km = 1;
      openAroundYou([], mode === 'around-outside-name' ? 'Lane Studio Salon' : 'salon');
    }
    if (mode === 'following-list') { S.followingQuery = ''; go('feedFollowingList'); }
    if (mode === 'merchant') window.__serviceFeedOpenPost('px-kopi');
    if (mode === 'local-title') window.__serviceFeedOpenPost('e-art');
    if (mode === 'post-detail') A.serviceFeedComment({dataset:{k:'px-kopi'}});
    if (mode === 'service' || mode === 'experience') {
      const post = posts.find(item => matchesCategory(item, feed.category) && item[mode]);
      A.serviceFeedListing(match('serviceFeedListing', post.listing.id));
    }
  };
})();
