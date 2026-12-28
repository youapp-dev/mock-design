(() => {
  if (prototypeRelease !== '3.5.0' || !tripsTabEnabled) return;

  const options = ['interests', 'ideas', 'match'];
  const interests = [
    {name:'Pickleball', cover:'../features/feed/photos/pb1.webp', people:['lucas','emma']},
    {name:'Photography', cover:'../features/feed/photos/svc1.webp', people:['aisyah','ismail']},
    {name:'Local food', cover:'../features/feed/photos/mx_cafe.webp', people:['ismaul','emma']},
  ];
  const ideas = [
    {id:'pickleball', person:'lucas', title:'Anyone up for pickleball?', when:'Saturday · Bangsar', interest:'pickleball'},
    {id:'photo', person:'aisyah', title:'Coffee and a photo walk?', when:'Sunday · KL city centre', interest:'a photo walk'},
    {id:'food', person:'ismaul', title:'Let’s explore a new food spot', when:'This weekend · Petaling Jaya', interest:'trying local food'},
  ];
  const matches = [
    {person:'aisyah', city:'Kuala Lumpur', interests:['Photography', 'Café hopping', 'Exploring KL'], opener:'Want to go on a photo walk sometime?'},
    {person:'lucas', city:'Petaling Jaya', interests:['Pickleball', 'Hiking', 'English'], opener:'Do you know a good pickleball court nearby?'},
    {person:'emma', city:'Kuala Lumpur', interests:['Local food', 'Art', 'English'], opener:'Any favourite local food spots in KL?'},
  ];

  function state() {
    return S.nearbyPeople ||= {option:'interests', index:0, sent:{}, ideas:[], draft:null};
  }
  const firstName = id => HOSTS[id].name.split(' ')[0];
  const avatar = (id, className = '') => img(HOSTS[id].av, '', className);
  const area = () => '<div class="nearby-area">' + ic('pin') + ' Kuala Lumpur</div>';
  const primary = (label, act, attributes = '') => `<button type="button" class="btn btn-primary" data-act="${act}" ${attributes}>${label}</button>`;
  const secondary = (label, act, attributes = '') => `<button type="button" class="btn btn-secondary" data-act="${act}" ${attributes}>${label}</button>`;

  function tabs(active) {
    return `<div class="feed-search-tabs nearby-search-tabs" role="group" aria-label="Search discovery">
      <button type="button" data-act="nearbyExplore" aria-pressed="${active === 'explore'}">Explore</button>
      <button type="button" data-act="nearbyPeople" aria-pressed="${active === 'nearby'}">Nearby</button>
    </div>`;
  }

  function person(id, interest) {
    const sent = state().sent[id];
    return `<button type="button" class="nearby-person" data-act="nearbyHello" data-person="${id}" data-context="${esc(interest)}" data-sent="${Boolean(sent)}" aria-label="${sent ? 'Message sent to' : 'Say hi to'} ${esc(HOSTS[id].name)}">
      ${avatar(id, 'nearby-avatar')}<span><strong>${esc(firstName(id))}</strong><small>${ic(sent ? 'check' : 'chat')}${sent ? 'Sent' : 'Say Hi'}</small></span>
    </button>`;
  }

  function interestsView() {
    return `<h1>Find your kind of people</h1><p>Locals who share your interests.</p>
      ${interests.map(interest => `<section class="nearby-interest">
        <div class="nearby-interest-head"><img src="${interest.cover}" alt=""><div><h2>${esc(interest.name)}</h2><small>Shared interest</small></div></div>
        <div class="nearby-people-grid">${interest.people.map(id => person(id, interest.name.toLowerCase())).join('')}</div>
      </section>`).join('')}`;
  }

  function ideasView() {
    return `<h1>Anyone up for…?</h1><p>Find someone to do something with.</p>
      ${primary(ic('plus') + 'Share an idea', 'nearbyCreate')}
      ${[...state().ideas, ...ideas].map(idea => `<article class="nearby-idea">
        <div class="nearby-idea-person">${idea.person ? avatar(idea.person, 'nearby-avatar') : img(C6().prof.media[0]?.k || 'avatar', '', 'nearby-avatar')}
          <div><strong>${idea.person ? esc(firstName(idea.person)) : 'You'}</strong><small>Local idea</small></div></div>
        <h2>${esc(idea.title)}</h2><p>${esc(idea.when)}</p>
        ${idea.person ? secondary(state().sent[idea.person] ? 'Message sent' : 'I’m interested', 'nearbyHello', `data-person="${idea.person}" data-context="${esc(idea.interest)}" data-sent="${Boolean(state().sent[idea.person])}"`) : ''}
      </article>`).join('')}`;
  }

  function matchView() {
    const match = matches[state().index];
    return `<h1>People you might vibe with</h1><p>Discover what you have in common.</p>
      <article class="nearby-match">
        ${avatar(match.person, 'nearby-match-avatar')}
        <h2>${esc(HOSTS[match.person].name)}</h2><p>${esc(match.city)}</p>
        <div class="nearby-shared"><h3>You both enjoy</h3>${match.interests.map(interest => `<div>${ic('check')}${esc(interest)}</div>`).join('')}</div>
        <div class="nearby-starter"><small>Conversation starter</small><p>“${esc(match.opener)}”</p></div>
        <div class="nearby-match-actions">${secondary('Next', 'nearbyNext')}${primary(state().sent[match.person] ? 'Message sent' : 'Say Hi', 'nearbyHello', `data-person="${match.person}" data-context="${esc(match.interests[0].toLowerCase())}" data-opener="${esc(match.opener)}" data-sent="${Boolean(state().sent[match.person])}"`)}</div>
      </article>`;
  }

  const views = {interests:interestsView, ideas:ideasView, match:matchView};
  V.nearbyPeople = () => `<div class="screen nearby-people-screen">
    ${statusBar()}
    ${window.__feedSearchExploreHeader()}
    ${tabs('nearby')}
    <main class="scroll nearby-content">${area()}${views[state().option]()}</main>
    ${bottomNav('search')}
  </div>`;

  A.nearbyPeople = () => {
    if (S.screen !== 'nearbyPeople') go('nearbyPeople');
  };
  A.nearbyExplore = () => {
    if (S.screen === 'feedSearchExplore') return;
    if (S.hist.at(-1) === 'feedSearchExplore') back();
    else go('feedSearchExplore', {replace:true});
  };
  A.nearbyNext = () => {
    state().index = (state().index + 1) % matches.length;
    render();
    document.querySelector('[data-act="nearbyNext"]')?.focus({preventScroll:true});
  };

  function openComposer(draft) {
    if (isGuest()) return A.loginGuestSheet();
    state().draft = draft;
    go('nearbyComposer');
  }
  A.nearbyHello = button => {
    const {person, context, opener} = button.dataset;
    if (!HOSTS[person]) return;
    if (state().sent[person]) return toast('You’ve already sent a message.');
    openComposer({person, context, text:opener ? `Hi ${firstName(person)}! ${opener}` : `Hi ${firstName(person)}! I’m also interested in ${context}.`});
  };
  A.nearbyCreate = () => openComposer({text:''});
  V.nearbyComposer = () => {
    const draft = state().draft;
    const idea = !draft.person;
    const title = idea ? 'Share an idea' : `Say hi to ${firstName(draft.person)}`;
    return `<div class="screen nearby-people-screen">${statusBar()}${topBar(title)}
      <main class="scroll nearby-content nearby-compose">
        ${idea ? '<h1>What are you up for?</h1><p>Invite other locals around Kuala Lumpur.</p>' : `<div class="nearby-idea-person">${avatar(draft.person, 'nearby-avatar')}<strong>${esc(HOSTS[draft.person].name)}</strong></div><p>Start with what you have in common.</p>`}
        <label for="nearbyDraft">${idea ? 'Your idea' : 'Introduction'}</label>
        <textarea id="nearbyDraft" rows="4" maxlength="300" placeholder="${idea ? 'Anyone up for…?' : 'Say something friendly'}">${esc(draft.text)}</textarea>
      </main><div class="cta">${primary(idea ? 'Post idea' : 'Send message', 'nearbySubmit')}</div>
    </div>`;
  };
  document.addEventListener('input', event => {
    if (event.target.id === 'nearbyDraft' && state().draft) state().draft.text = event.target.value;
  });
  A.nearbySubmit = () => {
    const draft = state().draft;
    if (!draft?.text.trim()) return toast('Enter a message first.', 'err');
    if (scen.network === 'offline') return toast('No internet connection. Try again.', 'err');
    if (draft.person) state().sent[draft.person] = true;
    else state().ideas.unshift({title:draft.text.trim(),when:'Kuala Lumpur',person:null});
    back();
    toast(draft.person ? 'Message sent' : 'Idea posted');
    state().draft = null;
  };
  window.YouAppNearby = {
    tabs,
    active: () => ['nearbyPeople','nearbyComposer'].includes(S.screen),
    selected: () => state().option,
    preview(option) {
      if (!options.includes(option)) return;
      if (!['nearbyPeople','nearbyComposer','feedSearchExplore'].includes(S.screen)) window.__serviceFeedPreview('search-entry');
      if (S.screen === 'nearbyComposer') back();
      state().option = option;
      if (S.screen === 'nearbyPeople') render();
      else A.nearbyPeople();
    },
  };
})();
