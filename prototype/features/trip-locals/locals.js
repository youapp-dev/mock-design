(() => {
  if (!tripLocalsEnabled || !window.TP) return;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '../features/trip-locals/locals.css?v=interests-search-first';
  document.head.append(css);

  // The Locals preview needs a bookable group activity for Lucas.
  const lucasMatch = SERVICES.find(service=>service.id==='s-sc2');
  if(lucasMatch){
    EXPERIENCES.push({...lucasMatch,id:'e-lc-pickleball',country:'MY',pax:8});
  }

  const people = [
    {id:'mei', name:'Mei', age:26, distance:0.8, gender:'Women', role:'Local', tags:['Coffee','Pickleball','Photography'], work:'UX designer', line:'Happy to show you the real Bangsar, kopi first.', ask:'Best kopi in Bangsar?', interests:'Coffee chats · Show people around'},
    {id:'aisha', name:'Aisha', age:24, distance:1.4, gender:'Women', role:'Local', tags:['Badminton','Coffee'], work:'Illustrator', line:'Always up for a game and good coffee.', ask:'Where to play badminton?', interests:'Sport · Coffee chats'},
    {id:'daniel', name:'Daniel', age:32, distance:1.9, gender:'Men', role:'Local', tags:['Running','Food'], work:'Engineer', line:'Exploring KL one food stop at a time.', ask:'Best local food?', interests:'Food · Sport'},
    {id:'grace', name:'Grace', age:27, distance:2.2, gender:'Women', role:'Host', tags:['Food','Culture'], work:'Local experience host', line:'Food walks through the best local spots.', host:'maulida', ask:'What should I eat in KL?', interests:'Food · Culture'},
    {id:'arjun', name:'Arjun', age:29, distance:1.1, gender:'Men', role:'Host', tags:['Food','Culture'], work:'Food tour host', line:'Let me show you my favourite stalls.', host:'ismaul', ask:'Street food near you?', interests:'Food · Culture'},
    {id:'ethan', name:'Ethan', age:28, distance:2.6, gender:'Men', role:'Local', tags:['Games','Football'], work:'Developer', line:'Football and games on weekends.', ask:'Your favourite team?', interests:'Sport · Make friends'},
    {id:'nadia', name:'Nadia', age:30, distance:3, gender:'Women', role:'Local', tags:['Art','Coffee'], work:'Artist', line:'Meet over coffee and art.', ask:'Favourite gallery?', interests:'Coffee chats · Art'},
    {id:'lucas', name:'Lucas', age:32, distance:3.4, gender:'Men', role:'Host', tags:['Pickleball','Drinks'], work:'Pickleball coach', line:'Come play pickleball with me.', host:'lucas', ask:'Pickleball for beginners?', interests:'Sport · Make friends'},
    {id:'priya', name:'Priya', age:29, distance:4, gender:'Women', role:'Host', tags:['Shopping','Culture'], work:'Shopping tour host', line:'Discover the little shops in KL.', host:'elsa', ask:'Local shopping spots?', interests:'Shopping · Culture'},
    {id:'sofia', name:'Sofia', age:27, distance:2.9, gender:'Women', role:'Traveller', tags:['Photography','Food'], work:'Photographer', line:'First time in KL. Show me around!', ask:'Where do locals eat?', interests:'Food · Show me around'},
    {id:'jia-hui', name:'Jia Hui', age:27, distance:4.2, gender:'Women', role:'Local', tags:['Books','Coffee'], work:'Editor', line:'Coffee and books are my thing.', ask:'A quiet café?', interests:'Coffee chats · Make friends'},
    {id:'linda', name:'Linda', age:38, distance:4.8, gender:'Women', role:'Local', tags:['Hiking','Photography'], work:'Designer', line:'Weekend hikes and city walks.', ask:'Favourite hiking spot?', interests:'Nature · Photos'},
  ];
  const interestList = text => text.split(',').map(tag=>tag.trim()).filter(Boolean);
  const interestKey = tag => tag.trim().toLowerCase().replace(/^(hike|hikes|trekking)$/,'hiking');
  const fields = {line:'One line', interests:'Into', ask:'Ask me about', work:'Work', about:'About', languages:'Speaks', mbti:'MBTI', name:'Name', education:'Education', city:'Home city'};
  const newCard = () => {
    const p = C6().prof;
    return {name:p.name, age:false, photo:IMG.avatar, photos:[], line:'', interests:p.passions.join(', '), ask:'',
      work:p.work??'Creative Art Director', workCompany:p.workCompany||'', about:p.bio, languages:p.langs.join(', '),
      mbti:p.mbti||'', education:p.education||'', degree:p.degree||'', city:p.city.city, cityCountry:p.city.country,
      reasons:[], hopes:'Both', identity:[]};
  };
  const profileAge = () => {
    const dob=C6().prof.dob;
    if(!dob)return '';
    const [year,month,day]=TP.TODAY.split('-').map(Number);
    const beforeBirthday=month<dob.m+1||(month===dob.m+1&&day<dob.d);
    return year-dob.y-Number(beforeBirthday);
  };
  const requests = [{id:'sofia',note:'First time in KL, where do locals actually eat?'},{id:'daniel',note:'Saw you’re into pickleball. Game on Sunday?'},{id:'nadia',note:'Coffee sometime?'}];
  const initial = () => ({card:newCard(), ready:false, step:1, location:'off', visible:true, plus:false, seen:[], passed:[], sent:{}, accepted:[], dismissed:[], blocked:[], person:'mei', list:false, query:'', filter:{radius:5,gender:'Everyone',role:'Both',reason:'',interest:'',age:'Any age',language:'',city:'Near me'}, note:'', venue:false, field:'', fieldBack:'', quiet:false, noMatches:false, noTrip:false, match:'mei'});
  let d = initial();
  const fullCard = () => ({...newCard(),photo:IMG.avatar,line:'Happy to meet locals and explore new places.',interests:'Coffee, Pickleball, Photography',ask:'Photography and local cafés',about:'Creative art director in Kuala Lumpur.',languages:'English, Bahasa',mbti:'ENTJ',reasons:['Coffee chats','Sport'],age:true});
  const person = id => people.find(p=>p.id===id) || people[0];
  const chosen = () => person(d.person);
  const likeKey = p => 'u-'+(p.host||'lc-'+p.id);
  const starred = p => !!D.likes[likeKey(p)];
  window.YouAppLocalsFollowing = () => people.filter(p => starred(p) && !d.blocked.includes(p.id))
    .map(p => ({...p, key: p.host || 'lc-'+p.id, av: photo(p), title: p.work}));
  const cityLabel = () => d.filter.city==='Near me' ? 'Bangsar, KL' : d.filter.city;
  const demoTripPeople = {Tokyo:['mei','sofia','daniel','grace'],Sapporo:['aisha','ethan','arjun'],Shizuoka:['nadia','linda','priya']};
  const languages = p => p.id==='sofia' ? ['English','Japanese'] : ['English','Bahasa'];
  const pendingRequests = () => requests.filter(r=>!d.accepted.includes(r.id)&&!d.dismissed.includes(r.id)&&!d.blocked.includes(r.id));
  for (const p of people) {
    if (p.host && HOSTS[p.host]) p.name = HOSTS[p.host].name;
  }
  const photo = p => p.host ? IMG[HOSTS[p.host]?.av] || IMG.avatar
    : p.id==='ethan' ? '' : '../features/trip-locals/photos/'+p.id+'.jpg';
  const avatar = (p,cls='') => photo(p) ? '<img class="lc-avatar '+cls+(d.card.photo?'':' lc-blur')+'" src="'+photo(p)+'" alt="">' : '<span class="lc-avatar lc-initial '+cls+'">'+esc(p.name[0])+'</span>';
  const act = (label,action,attrs='',cls='') => '<button type="button" class="'+cls+'" data-act="'+action+'" '+attrs+'>'+label+'</button>';
  const primary = (label,action,attrs='') => act(label,action,attrs,'btn btn-primary lc-primary');
  const secondary = (label,action,attrs='') => act(label,action,attrs,'btn btn-secondary lc-secondary');
  const chip = (label,action,key,selected) => act(esc(label),action,'data-k="'+esc(key)+'" aria-pressed="'+!!selected+'"','lc-chip'+(selected?' on':''));
  const text = (key,placeholder='',multiline=false) => multiline ? '<textarea data-lc-field="'+key+'" maxlength="'+(key==='line'?120:200)+'" placeholder="'+esc(placeholder)+'">'+esc(d.card[key]||'')+'</textarea>' : '<input data-lc-field="'+key+'" value="'+esc(d.card[key]||'')+'" placeholder="'+esc(placeholder)+'">';
  const count = () => [d.card.name,d.card.photo,d.card.city,d.card.work,d.card.interests,d.card.languages,d.card.mbti,d.card.about,d.card.line,d.card.ask,d.card.reasons.length,d.card.hopes].filter(Boolean).length;
  const trips = () => d.noTrip ? [] : d.filterPreview ? [{id:'tokyo',name:'Tokyo',date:'4–9 Jan'}]
    : TP.upcoming().flatMap(t=>TP.awayStops(t).map(s=>({id:s.city,name:TP.CITY[s.city]?.n||s.city,date:TP.fDay(s.date)})));
  const gate = () => !d.ready?'first':kyc()!=='approved'?'kyc':!d.visible?'hidden':d.location!=='on'&&d.filter.city==='Near me'?(d.location==='denied'?'denied':'location'):'';
  const tabIndex=key=>['trips','locals','board'].indexOf(key);
  const headers = active => {
    const tabs=[['trips','Trips'],['locals','Locals'],['board','Rank']].map(([key,label])=>
      act(label,'lcTab','data-k="'+key+'" role="tab" aria-selected="'+(key===active)+'"')).join('');
    const unread=pendingRequests().length;
    const inbox='<button class="iconbtn lc-inbox" data-act="lcChats" aria-label="Open Locals chat">'+ic('chat')+(unread?'<i>'+unread+'</i>':'')+'</button>';
    return `<div class="appbar tp-appbar lc-header">
      <button class="avatar" data-act="youpage" aria-label="Open YouPage"><img src="${IMG.avatar}" alt=""></button>
      <div class="htabs" role="tablist" aria-label="Trips tabs">
        <span class="lc-tab-indicator" aria-hidden="true" style="--lc-tab:${Math.max(0,tabIndex(active))}"></span>${tabs}
      </div><div class="lc-header-actions">${inbox}</div>
    </div>`;
  };
  const top = title => '<div class="topbar lc-top"><button class="iconbtn" data-act="lcBack" aria-label="Back">'+ic('back')+'</button><b>'+esc(title)+'</b><span></span></div>';
  const frame = (title,body,foot='') => '<div class="screen lc-screen">'+statusBar()+top(title)+'<div class="scroll lc-content">'+body+'</div>'+(foot?'<div class="lc-footer">'+foot+'</div>':'')+'</div>';
  const home = (body,foot='') => '<div class="screen tp-screen lc-screen">'+statusBar()+headers('locals')+'<div class="scroll lc-content">'+body+'</div>'+(foot?'<div class="lc-footer">'+foot+'</div>':'')+bottomNav('trips')+'</div>';
  const card = (title,body) => '<section class="lc-card"><h2>'+esc(title)+'</h2>'+body+'</section>';
  const profileBadge = p => p.role==='Host' ? hostCrown() : ic('verify');
  const profileMeta = (p, age) => [p.role==='Host'?'':p.role,age?p.age:'',p.distance+' km'].filter(Boolean).join(' &middot; ');
  const row = p => `<button class="lc-row" data-act="lcPerson" data-id="${p.id}">${avatar(p)}
    <span><b>${esc(p.name)} ${profileBadge(p)}</b><small>${profileMeta(p,d.card.age)}</small>
    <small>${p.tags.map(esc).join(' &middot; ')}</small></span>${ic('chev')}</button>`;
  function candidates() {
    let list=people.filter(p=>!d.blocked.includes(p.id));
    if(d.quiet)list=list.filter(p=>['mei','daniel','ethan'].includes(p.id));
    if(d.noMatches) return [];
    const f=d.filter;
    const q=d.query.toLowerCase().trim();
    const cityIds=f.city==='Near me' ? null : (demoTripPeople[f.city] || []);
    return list.filter(p=>{
      const gender=f.gender==='Everyone' || p.gender===f.gender ||
        (f.gender==='Others' && d.card.identity.length && ['ethan','nadia'].includes(p.id));
      const age=f.age==='Any age' || (d.card.age && (f.age==='18–29' ? p.age<30 : p.age>=30));
      const role=f.role==='Both' || p.role===f.role || (f.role==='Local' && p.role==='Host');
      const relevant=(!f.reason || p.interests.toLowerCase().includes(f.reason.toLowerCase())) &&
        (!f.interest || p.tags.some(t=>interestKey(t)===interestKey(f.interest)));
      const search=!q || [p.name,p.role,...p.tags].join(' ').toLowerCase().includes(q);
      return (cityIds ? cityIds.includes(p.id) : p.distance<=f.radius) && gender && age && role &&
        (!f.language || languages(p).includes(f.language)) && relevant && search;
    }).sort((a,b)=>a.distance-b.distance);
  }
  const picks = () => {
    const ownTags = d.card.interests.toLowerCase().split(',').map(t=>t.trim()).filter(Boolean);
    const score = p => p.tags.filter(t=>ownTags.includes(t.toLowerCase())).length +
      d.card.reasons.filter(r=>p.interests.includes(r)).length;
    const preferredRole={Locals:'Local',Travellers:'Traveller'}[d.card.hopes];
    const priority=p=>p.role===preferredRole?1:0;
    const available=candidates().sort((a,b)=>priority(b)-priority(a)||score(b)-score(a)||a.distance-b.distance);
    const locals=available.filter(p=>p.role!=='Host');
    return [...locals.slice(0,3),...available.filter(p=>p.role==='Host').slice(0,1),...locals.slice(3)];
  };
  const current = () => d.seen.length < 4 ? picks().find(p=>!d.sent[p.id]&&!d.seen.includes(p.id)&&!d.passed.includes(p.id)) : null;
  function gated(kind) {
    const content={
      first:['Meet locals and travellers','Near you, and wherever you travel. Make your card once, then see who’s around.','Make my card · 1 minute','lcStart'],
      kyc:['Get verified to see locals','Everyone here is ID-verified. Verify your identity to see your picks.','Verify me','lcVerify'],
      location:['Turn on location to see locals nearby','We use your rough area, never your exact spot.','Turn on location','lcLocation'],
      denied:['Location is off for YouApp','Turn it on in your phone settings to see locals nearby.','Open Settings','lcLocation'],
      hidden:['You’re hidden from Nearby','Show yourself in Nearby to see who’s around.','Show me in Nearby','lcVisible'],
    }[kind];
    return home('<div class="lc-preview" inert aria-hidden="true">'+people.slice(0,6).map(row).join('')+'</div><section class="lc-gate"><div class="lc-gate-icon">'+ic(kind==='kyc'?'verify':kind==='first'?'group':'pin')+'</div><h1>'+content[0]+'</h1><p>'+content[1]+'</p>'+(kind==='first'?'<ul><li>Only ID-verified people</li><li>See fields when you fill yours</li><li>Hide from Nearby any time</li></ul>':'')+primary(content[2],content[3])+(['location','denied'].includes(kind)&&trips().length?secondary('See locals in '+trips()[0].name,'lcTrip','data-k="'+esc(trips()[0].id)+'"'):'')+(kind==='hidden'?secondary('Keep me hidden','lcTab','data-k="trips"'):'')+'</section>');
  }
  const toolbar = (title, count) => {
    const directory = count !== undefined;
    const subtitle = cityLabel()+(directory ? ' · '+count+(d.filter.city==='Near me' ? ' within '+d.filter.radius+' km' : ' matches') : '');
    return '<div class="lc-heading"><div><div class="lc-heading-title"><h1>'+title+'</h1>'+
      (directory ? '<span class="lc-plus-label">Locals+</span>' : '')+'</div><small>'+esc(subtitle)+'</small></div>'+
      secondary(ic('sliders')+' Filter','lcFilter')+'</div>';
  };
  function empty() {return '<div class="lc-empty"><div class="lc-gate-icon">'+ic('search')+'</div><h2>No one matches all your filters</h2><p>Try a wider distance or fewer filters.</p>'+secondary('Within 25 km','lcWiden')+secondary('Clear all filters','lcReset')+'</div>';}
  const fieldBlock = (key,value) => '<div class="lc-detail-sec"><h3>'+fields[key]+'</h3>'+(d.card[key]?'<p>'+esc(value)+'</p>':'<div class="lc-locked"><span>'+ic('lock')+' Add your '+fields[key]+' to see theirs</span>'+act('Add','lcEdit','data-k="'+key+'"','lc-link')+'</div>')+'</div>';
  function profile(p) {
    const source=photo(p);
    const image=source
      ? '<img src="'+source+'" class="'+(d.card.photo?'':'lc-blur')+'" alt="">'
      : '<div class="lc-placeholder">'+esc(p.name[0])+'</div>';
    const host=p.role==='Host';
    const quote=d.card.line ? '<p class="lc-quote">&ldquo;'+esc(p.line)+'&rdquo;</p>' : fieldBlock('line',p.line);
    const meet=p.id==='mei' ? card('Mei’s meet',
      '<b>Pickleball, beginners welcome</b><p>9 AM at Bangsar Pickleball Club</p>'+secondary('Join','lcMeet')) : '';
    const trust='<div class="lc-trust"><span><b>14</b>people met</span><span><b>3</b>mutual friends</span><span><b>Mar 2025</b>joined</span></div>';
    const reasons=d.card.reasons.length ? '<p>'+esc(p.interests)+'</p>' : act('Add why you are here','lcWhy','','lc-link');
    const localDetails=trust+meet+card('Why you match','<p>You’re in the same area and may enjoy some of the same things.</p><p>'+esc(p.interests)+'</p>')+
      '<div class="lc-detail-sec"><h3>Here for</h3>'+reasons+'<h3>Hopes to meet</h3><p>Travellers</p></div>'+
      fieldBlock('interests',p.tags.join(', '))+fieldBlock('ask',p.ask)+fieldBlock('work',p.work)+
      fieldBlock('languages',languages(p).join(', '))+fieldBlock('about',p.line)+
      card('Regular at','<p>Check in at a place you visit to see where this person likes to go.</p>'+act('Find merchants','lcMerchant','','lc-link'))+
      card('Trips',!trips().length
        ? '<p>Add a trip of your own to see trips this person has shared. Start with the city you’ll visit and the dates you’ll be there.</p>'+secondary('Add your trip','lcAddTrip')
        : p.id==='mei'
          ? '<p>Mei is planning to visit <b>Tokyo</b> from <b>4 to 9 January</b>.</p>'
          : '<p>'+esc(p.name)+' hasn’t shared any upcoming trips.</p>');
    const hostDetails='<h2>Explore with '+esc(p.name)+'</h2><p>'+esc(p.work)+'</p><p>You might enjoy this if you like '+esc(p.tags[0].toLowerCase())+'.</p>';
    return `<article class="lc-profile">
      <div class="lc-hero">${image}<div class="lc-hero-caption">
        <h1>${esc(p.name)}${d.card.age?', '+p.age:''} ${profileBadge(p)}</h1>
        <p>${host?'':esc(p.role)+' &middot; '}${esc(cityLabel())} &middot; ${p.distance} km away</p></div></div>
      <div class="lc-profile-body">${quote}<div class="lc-tags"><span>ID verified</span>${host?'':'<span>'+esc(p.role)+'</span>'}${d.card.mbti?'<span>INFP</span>':''}</div>
        ${host?hostDetails:localDetails}
        ${S.screen==='lcDetail'?act('Followers · '+Number(starred(p)),'lcFollowers','data-id="'+p.id+'"','lc-link'):''}
        <div class="lc-profile-safety">
        ${secondary(ic('flag')+' Report','lcReport','data-id="'+p.id+'"')}
        ${secondary(ic('ublock')+' Block','lcBlockOpen','data-id="'+p.id+'"')}
      </div></div>
      </article>`;
  }
  function profileActions(p,daily) {
    const favorite=starred(p);
    const greeting=d.sent[p.id]?'Greeting sent':ic('chat')+' Say hi';
    return '<div class="lc-actions lc-profile-actions">'+act(ic(daily?'close':'back'),'lcPass','aria-label="'+(daily?'Pass':'Back')+'"','lc-icon-action lc-pass')+(p.role==='Host'?primary('See experience','lcHost','data-id="'+p.id+'"'):primary(greeting,'lcHi','data-id="'+p.id+'" '+(d.sent[p.id]?'disabled':'')))+
      act(ic('star'),'lcStar','data-id="'+p.id+'" aria-label="Favorite '+esc(p.name)+'" aria-pressed="'+favorite+'"','lc-icon-action lc-star'+(favorite?' on':''))+'</div>';
  }
  function dailyLimit() {
    const avatars = d.seen.map(id => {
      const pick = person(id);
      return avatar(pick,pick.role==='Host'?'lc-limit-host':'');
    }).join('');
    const benefits = ['More local picks a day, not just 3','Browse everyone nearby as a list','Browse locals in your trip cities early'];
    return home(`<section class="lc-limit">
      <div class="lc-limit-avatars" aria-hidden="true">${avatars}</div>
      <h1>That’s your ${d.seen.length} for today</h1>
      <p>New picks in <strong>14h 22m</strong>. You starred ${people.filter(starred).length} and said hi to ${Object.keys(d.sent).length}.</p>
      <div class="lc-limit-offer">
        <h2><span>Locals+</span> See more locals every day</h2>
        <ul>${benefits.map(benefit=>'<li>'+ic('check')+esc(benefit)+'</li>').join('')}</ul>
        ${primary('US$1 a month · billed US$12 a year','lcSubscribe')}
      </div>
      <div class="lc-limit-fill">${ic('group')}<span>Or fill in more of your card for better picks tomorrow</span>
        ${act('Fill','lcStart','aria-label="Fill in more of your card"','lc-link')}</div>
    </section>`);
  }
  function locals() {
    const blocked=gate(); if(blocked)return gated(blocked);
    if(d.plus){
      const list=candidates();
      return home('<input class="lc-search" data-lc-query placeholder="Search locals" value="'+esc(d.query)+'">'+toolbar('Locals nearby',list.length)+'<div class="lc-chips">'+['Everyone','Women','Men','Hosts'].map(k=>chip(k==='Everyone'?'All':k,'lcQuick',k,k==='Hosts'?d.filter.role==='Host':d.filter.role!=='Host'&&d.filter.gender===k)).join('')+'</div>'+(d.card.photo?'':'<div class="lc-banner"><b>Add a photo to see photos</b>'+act('Add','lcEdit','data-k="photo"','lc-link')+'</div>')+(d.filter.role==='Host'?'<aside class="lc-host-note">'+hostCrown()+'<div><h2>What’s a Host?</h2><p>YouApp-approved hosts run paid activities.</p></div></aside>':'')+(list.length?list.map(row).join(''):empty())+(d.quiet?card('Only '+list.length+' locals around here',secondary('Invite friends','lcInvite')+secondary('See Kuala Lumpur','lcWiden')):''));
    }
    const p=current();
    if(!p){
      if(d.seen.length < 4){
        const canReview=picks().some(p=>d.passed.includes(p.id)&&!d.sent[p.id]&&!d.seen.includes(p.id));
        return home(toolbar('Today’s picks')+(canReview
          ? card('You’ve reached the end of your picks','<p>You still have '+(4-d.seen.length)+' greetings left today.</p>'+secondary('Review passed profiles','lcReviewPassed'))
          : empty()));
      }
      return dailyLimit();
    }
    d.person=p.id;
    return home('<div class="lc-heading"><div><h1>'+(p.role==='Host'?'Today’s host':'Today’s picks')+'</h1><small>'+(4-d.seen.length)+' of 4 greetings left today</small></div>'+secondary(ic('sliders')+' Filter','lcFilter')+'</div><div class="lc-progress"><i style="width:'+d.seen.length*25+'%"></i></div>'+(count()<9?'<div class="lc-banner">Your card: '+count()+' of 12 '+act('Fill more','lcStart','','lc-link')+'</div>':'')+profile(p),profileActions(p,true));
  }
  const previousNav=A.nav;
  A.nav=el=>{
    if(el.dataset.to==='trips' && !isGuest()) TP.goTrips();
    else previousNav(el);
  };
  const originalTrips=V.trips;
  V.trips=()=> {
    if(TP.T.tab==='locals') return locals();
    const template=document.createElement('template'); template.innerHTML=originalTrips();
    template.content.querySelector('.tp-appbar')?.replaceWith((()=>{const el=document.createElement('template');el.innerHTML=headers(TP.T.tab);return el.content.firstElementChild;})());
    return template.innerHTML;
  };
  const originalTrip=V.trip;
  V.trip=()=>originalTrip().replace(/>Plans</g,'>Meet<').replace(/>Start a plan</g,'>Start a meet<').replace(/>Your plans</g,'>Your meets<');
  const meetCopy = html => html.replaceAll('Join plan','Join meet').replaceAll('plan chat','meet chat').replaceAll('Start a plan','Start a meet').replaceAll('Post plan','Post meet');
  for (const name of ['tpPlan','tpPlanChat','tpPlanNew']) {
    const view = V[name];
    V[name] = () => meetCopy(view());
  }
  const originalChat=V.chats;
  V.chats=()=> {
    const template=document.createElement('template'); template.innerHTML=originalChat();
    const sc=template.content.querySelector('.scroll');
    if(sc)sc.insertAdjacentHTML('afterbegin','<div class="lc-chat-entry">'+act('Said hi to you · '+pendingRequests().length+' '+ic('chev'),'lcInbox','','lc-link')+'</div>');
    return template.innerHTML;
  };
  const completionMeter = label => `<div class="lc-completion-meter"><b>${label}</b><progress max="12" value="${count()}" aria-label="Card completeness"></progress></div>`;
  const doneMark = () => '<span class="lc-setup-done" aria-label="Filled">'+ic('check')+'</span>';
  function reviewRow(key, label) {
    const value = d.card[key];
    const detail = key==='work' ? d.card.workCompany : key==='education' ? d.card.degree : '';
    const display = value && detail ? value+' · '+detail : value || 'Optional';
    return `<button class="lc-review-row" data-act="lcEdit" data-k="${key}">
      <span><small>${label}</small><b>${esc(display)}</b></span>
      ${value ? doneMark() : '<span class="lc-setup-add">Add</span>'}
    </button>`;
  }
  const reasonGroups = [
    ['Meet & eat', [['Food','&#x1F35C;'],['Coffee chats','&#x2615;'],['Nightlife','&#x1F303;'],['Make friends','&#x1F91D;']]],
    ['Work', [['Business','&#x1F4BC;'],['Co-founder','&#x1F680;'],['Remote work','&#x1F4BB;'],['Hiring','&#x1F4CB;']]],
    ['Do', [['Sport','&#x1F3D3;'],['Nature','&#x1F3D5;'],['Events','&#x1F3A4;'],['Photos','&#x1F4F7;'],['Shopping','&#x1F6CD;']]],
    ['Learn & live', [['Culture','&#x1F3DB;'],['Language exchange','&#x1F5E3;'],['Show me around','&#x1F9ED;'],['Moving here','&#x1F3E0;']]],
  ];
  function photoGrid() {
    const photos = [d.card.photo, ...d.card.photos].filter(Boolean);
    return `<div class="lc-photo-grid">${Array.from({length:6},(_,index)=>{
      const photo=photos[index];
      return photo ? `<div class="lc-photo-slot filled"><img src="${esc(photo)}" alt="Profile photo ${index+1}">${index===0?'<b>Main</b>':''}</div>`
        : act(ic('plus'),'lcPhoto','aria-label="Add photo '+(index+1)+'"','lc-photo-slot');
    }).join('')}</div><input type="file" accept="image/*" multiple data-lc-photos hidden>`;
  }
  V.lcCard=()=>{
    const header=`<div class="lc-setup-header">
      <button class="iconbtn" data-act="lcBack" aria-label="Back">${ic('back')}</button>
      <b>Step ${d.step} of 3</b><progress value="${d.step}" max="3" aria-label="Setup progress"></progress>
    </div>`;
    const review=`<h1>Your card, filled in</h1><p>From your YouApp profile. Check it and add what’s missing.</p>
      ${completionMeter(count()+' of 12 filled')}${reviewRow('name','Name')}
      <label class="lc-review-row lc-review-toggle"><span><small>Age</small><b>Show my age${profileAge() ? ' ('+profileAge()+')' : ''}</b><small>Turn off and you won’t see others’ ages either</small></span>
      <input type="checkbox" role="switch" data-lc-toggle="age" ${d.card.age?'checked':''}></label>
      <div class="lc-review-row"><span><small>Gender</small><b>Not shown on your card</b><small>Used for women-only meets and safety</small></span>${ic('lock')}</div>
      ${[['city','Home city'],['work','Work'],['interests','Interests'],['languages','Languages'],['mbti','MBTI'],['about','About'],['education','Education']].map(([key,label])=>reviewRow(key,label)).join('')}`;
    const hopes = {
      Locals: 'People who live here',
      Travellers: 'People visiting the area',
      Both: 'A mix of locals and travellers',
    };
    const why=`<h1>Why are you here?</h1><p>Pick up to 3. People see this first. You can change it per trip.</p>
      <div class="lc-reason-count">${d.card.reasons.length} of 3 selected</div>
      ${reasonGroups.map(([group,items])=>`<section class="lc-reason-group"><h2>${group}</h2><div class="lc-chips">
        ${items.map(([key,icon])=>{
          const selected=d.card.reasons.includes(key);
          return act('<span class="lc-reason-icon" aria-hidden="true">'+(selected?ic('check'):icon)+'</span>'+esc(key),'lcReason',
            'data-k="'+esc(key)+'" aria-pressed="'+selected+'"','lc-chip');
        }).join('')}
      </div></section>`).join('')}
      <h2 id="lcHopeTitle">Who do you hope to meet?</h2>
      <div class="lc-hope" role="group" aria-labelledby="lcHopeTitle">
        ${Object.entries(hopes).map(([key,description])=>act(key,'lcHope','data-k="'+key+'" aria-description="'+description+'" aria-pressed="'+(d.card.hopes===key)+'"','lc-hope-option')).join('')}
      </div>
      <h2 class="lc-into-heading">Into <span>type anything</span></h2>
      <div class="lc-chips lc-card-interests">
        ${interestList(d.card.interests).map(tag=>act(esc(tag),'lcInto','aria-label="Edit interests, '+esc(tag)+'"','lc-chip')).join('')}
        ${act(ic('plus')+' Add','lcInto','aria-label="Add an interest"','lc-chip lc-interest-add')}
      </div>`;
    const introduction=`<h1>Show who you are</h1><p>Real photos get far more hellos. Add one to see other people’s photos.</p>
      ${photoGrid()}<label class="lc-line-label">One line about you<span class="lc-line-input">
      ${text('line','Introduce yourself',true)}<small id="lcLineCount">${d.card.line.length} / 120</small></span></label>
      <button class="lc-linkedin" data-act="lcEdit" data-k="work"><b aria-hidden="true">in</b>
        <span><strong>Add work from LinkedIn</strong><small>Optional. You can edit before it shows.</small></span>${ic('chev')}</button>
      <label>Ask me about${text('ask','A topic to start a conversation')}</label><p class="lc-small">Only verified people can see you. Distance is approximate.</p>`;
    const action=d.step===3?'Share my card':d.step===1?'Looks good, next':'Next';
    return `<div class="screen lc-screen lc-setup">${statusBar()}${header}
      <div class="scroll lc-content">${[review,why,introduction][d.step-1]}</div><div class="lc-footer">${primary(action,'lcNext')}</div></div>`;
  };
  V.lcComplete=()=>{
    const rows = [
      ['reasons','Why you’re here','Picks are matched on this first','lcWhy'],
      ['photo','Photos','Add photos to see other people’s photos','lcEdit'],
      ['interests','Into','Shared interests move people up','lcEdit'],
      ['ask','Ask me about','Gives people an easy way to start','lcEdit'],
      ['work','Work','Matches you with people in your field','lcEdit'],
      ['about','About','Read other people’s About','lcEdit'],
    ];
    return frame('Your card',`<div class="lc-checklist"><div class="lc-picks-banner"><b>4</b><div><h1>4 picks a day, just for you</h1>
      <p>Every day we pick 3 locals and 1 host who fit you best. The more you fill in, the better the picks, and the more of them you can see.</p></div></div>
      ${completionMeter('Your card: '+count()+' of 12')}<h2>Fill these before you start</h2>
      ${rows.map(([key,label,description,action])=>`<div class="lc-review-row"><span><b>${label}</b><small>${description}</small></span>
        ${(key==='reasons'?d.card.reasons.length:d.card[key])?doneMark():act('Add',action,'data-k="'+key+'" aria-label="Add '+label+'"','lc-setup-add')}</div>`).join('')}</div>`,
      primary('I’ve filled what I can, next','lcFinish'));
  };
  V.lcLocation=()=>{
    const denied=d.location==='denied';
    const title=denied?'Location is off for YouApp':'Turn on location';
    const message=denied
      ? 'Allow location in your phone settings to see people nearby.'
      : 'Allow approximate location while using YouApp to see people nearby.';
    return frame('Location',`<section class="lc-location-intro" aria-labelledby="lcLocationTitle">
      <span class="mx-gpsi">${ic('pin')}</span><h1 id="lcLocationTitle">${title}</h1><p>${message}</p>
    </section>`,primary(denied?'Open settings':'Turn on location','lcEnable')+secondary('Not now','lcLocationLater'));
  };
  V.lcDetail=()=>frame('Local profile',profile(chosen()),profileActions(chosen(),false));
  V.lcFollowers=()=>{
    const p=chosen();
    return frame('Followers','<h1>'+esc(p.name)+'’s followers</h1>'+
      (starred(p)?'<div class="lc-row"><img class="lc-avatar" src="'+esc(IMG.avatar)+'" alt=""><b>'+esc(C6().prof.name||'Elsa Japasal')+'</b></div>'
        :'<p>No followers yet.</p>'));
  };
  const mbtiTypes=['ISTJ','ISFJ','INFJ','INTJ','ISTP','ISFP','INFP','INTP','ESTP','ESFP','ENFP','ENTP','ESTJ','ESFJ','ENFJ','ENTJ'];
  const editorLabels={name:'Display Name',about:'Bio',work:'Work',education:'Education',mbti:'MBTI'};
  const draftInput=(key,label,limit,multi=false)=>{
    const value=esc(d.editDraft[key]||'');
    return '<label>'+label+(multi?'<textarea data-lc-draft="'+key+'" maxlength="'+limit+'">'+value+'</textarea>'
      :'<input data-lc-draft="'+key+'" maxlength="'+limit+'" value="'+value+'">')+'</label>';
  };
  V.lcField=()=>{
    if(d.field==='photo')return frame('Photos',photoGrid(),primary('Done','lcBack'));
    const key=d.field;
    const title=editorLabels[key]||fields[key];
    const body={
      work:()=>draftInput('work','Role or profession',80)+draftInput('workCompany','Company (optional)',80),
      education:()=>draftInput('education','School or university',100)+draftInput('degree','Degree (optional)',100),
      mbti:()=>['',...mbtiTypes].map(value=>
        '<button class="radrow" data-act="lcMbtiPick" data-v="'+value+'" aria-pressed="'+(d.editDraft.mbti===value)+'"><span>'+
        (value||'Prefer not to say')+'</span><i class="'+(d.editDraft.mbti===value?'on':'')+'"></i></button>').join(''),
    }[key];
    const content=body?body():draftInput(key,title,key==='name'?30:key==='about'?300:key==='line'?120:200,key!=='name');
    return frame(title,content+(d.editError?'<p role="alert">'+esc(d.editError)+'</p>':''),primary('Save','lcSaveField'));
  };
  const saveCity=A.hcSave;
  A.hcSave=()=>{
    if(S.hc.from!=='locals')return saveCity();
    const {country,city}=S.hc;
    if(!city){ S.hc.err=true;render();return; }
    C6().prof.city={country,city};
    Object.assign(d.card,{city,cityCountry:country});
    S.hc.dirty=false;
    back();
  };
  const saveLanguages=A.pfLangSave;
  A.pfLangSave=()=>{
    if(!S.screen.startsWith('lc'))return saveLanguages();
    C6().prof.langs=[...S.pfLD];
    d.card.languages=S.pfLD.join(', ');
    closeSheet();
  };
  const savePassions=A.pfPasSave;
  A.pfPasSave=()=>{
    if(!S.screen.startsWith('lc'))return savePassions();
    C6().prof.passions=[...S.pfPD];
    d.card.interests=S.pfPD.join(', ');
    closeSheet();
  };
  const filterGroup = (title, contents, style='') => '<section class="lc-filter-group '+style+'"><h2>'+esc(title)+'</h2><div class="lc-chips">'+contents+'</div></section>';
  const filterScreen = (title,body,footer,reset=false) => `<div class="screen lc-screen lc-filter-screen">${statusBar()}
    <button class="lc-filter-dim" type="button" data-act="lcBack" aria-label="Close ${esc(title)}"></button>
    <section class="lc-filter-panel" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="grab" aria-hidden="true"></div>
      ${reset?'<header><h1>Filter locals</h1>'+act('Reset','lcReset','','lc-link')+'</header>':''}
      <div class="scroll lc-filter-body">${body}</div><footer>${footer}</footer>
    </section></div>`;
  const filterIntro = (title,subtitle) => '<header class="lc-filter-intro"><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></header>';
  const filterLock = (message,label,action) => '<div class="lc-locked">'+ic('lock')+
    '<span>'+esc(message)+'</span>'+act(label,action,'','lc-link')+'</div>';
  V.lcFilter=()=>{
    const f=d.filter;
    const options=(values,action,selected)=>values.map(k=>chip(k,action,k,k===selected)).join('');
    const cities=act(ic('pin')+' Near me','lcTrip','data-k="Near me" aria-pressed="'+(f.city==='Near me')+'"','lc-chip')+
      trips().map(t=>act(ic('plane')+' '+esc(t.name+' · '+t.date),'lcTrip','data-k="'+esc(t.id)+'" aria-pressed="'+(f.city===t.name)+'"','lc-chip')).join('')+
      act(ic('plus')+' Add a trip','lcFindTrip','','lc-chip lc-add-trip');
    const distance='<section class="lc-filter-group"><label class="lc-distance">Distance <b>Within <output id="lcDistanceValue">'+f.radius+
      '</output> km</b></label><input class="lc-distance-range" type="range" min="1" max="25" value="'+f.radius+'" data-lc-distance aria-label="Distance in kilometres"></section>';
    const interests=interestList(d.card.interests).slice(0,10);
    const speaks=d.card.languages.split(',').map(k=>k.trim()).filter(Boolean);
    const others=act((d.card.identity.length?'':ic('lock'))+' Others','lcGender',
      'data-k="Others" aria-pressed="'+(f.gender==='Others')+'"','lc-chip'+(f.gender==='Others'?' on':''));
    const body='<div class="lc-filter">'+
      filterGroup('Where',cities,'lc-filter-where')+distance+
      filterGroup('Show',options(['Everyone','Women','Men'],'lcGender',f.gender)+others+
        (d.card.identity.length?act('Edit identity','lcIdentityOpen','','lc-link'):''),'lc-filter-segment')+
      filterGroup('Hope to meet',[['Locals','Local'],['Travellers','Traveller'],['Both','Both']].map(([label,key])=>chip(label,'lcRole',key,f.role===key)).join(''),'lc-filter-segment')+
      filterGroup('Here for',d.card.reasons.length?options(d.card.reasons,'lcFilterReason',f.reason)+act('Edit','lcWhy','','lc-link'):filterLock('Add why you’re here to use this','Add','lcWhy'))+
      filterGroup('Into',interests.length?options(interests,'lcFilterInterest',f.interest)+act('Edit','lcInto','','lc-link'):filterLock('Add your interests to use this','Add','lcInto'))+
      filterGroup('Age',d.card.age?options(['Any age','18–29','30+'],'lcAge',f.age):filterLock('Show your own age to filter by age','Show','lcShowAge'))+
      filterGroup('Speaks',speaks.length?options(speaks,'lcLanguage',f.language):secondary('Add languages','lcEdit','data-k="languages"'))+'</div>';
    return filterScreen('Filter locals',body,primary('Show '+candidates().length+' locals','lcBack'),true);
  };
  const filterReasonGroups = [...reasonGroups.slice(0,2),['Do & learn',
    [...reasonGroups[2][1],...reasonGroups[3][1]].filter(([key])=>['Sport','Nature','Culture','Language exchange','Show me around'].includes(key))]];
  V.lcWhy=()=>filterScreen('Here for',filterIntro('Why are you here?','Pick up to 3. Then you can filter by it, and see other people’s.')+
    filterReasonGroups.map(([group,items])=>filterGroup(group,items.map(([key,icon])=>
      act(icon+' '+esc(key),'lcWhyPick','data-k="'+esc(key)+'" aria-pressed="'+d.whyDraft.includes(key)+'"','lc-chip')).join(''),'lc-editor-group')).join(''),
    primary('Save · '+d.whyDraft.length+' of 3','lcWhySave'));
  const localInterestSuggestions = ['Hiking','Hiking & camping','Hiking trips','Badminton','Language exchange','Running','Photography','Nightlife','Pickleball'];
  function editInterest(value){
    const key=interestKey(value);
    const existing=d.intoDraft.find(tag=>interestKey(tag)===key);
    if(!existing && d.intoDraft.length===10){toast('You can add up to 10 interests.');return;}
    const typing=Boolean(d.intoQuery);
    d.intoQuery='';
    toggle(d.intoDraft,existing||localInterestSuggestions.find(tag=>interestKey(tag)===key)||value.trim(),10);
    if(typing)document.querySelector('[data-lc-into]')?.focus();
  }
  function closeInterests(){
    back();
    if(S.screen==='lcCard')document.querySelector('.lc-interest-add')?.focus();
  }
  document.addEventListener('keydown',event=>{
    if(event.key!=='Enter' || event.isComposing || !event.target.matches?.('[data-lc-into]'))return;
    event.preventDefault();
    A.lcIntoAdd();
  });
  const interestQuery=()=>d.intoQuery.replaceAll(',',' ').trim();
  const isSelectedInterest=tag=>d.intoDraft.some(item=>interestKey(item)===interestKey(tag));
  function interestResults(query){
    if(!query)return '';
    const key=interestKey(query);
    const results=localInterestSuggestions.filter(tag=>!isSelectedInterest(tag) && interestKey(tag).includes(key));
    const rows=results.map(tag=>{
      const count=people.filter(p=>p.tags.some(t=>interestKey(t)===interestKey(tag))).length;
      return act('<b>'+esc(tag)+'</b><small>'+count+(count===1?' local':' locals')+'</small>','lcIntoToggle','data-k="'+esc(tag)+'"','lc-into-result');
    });
    if(isSelectedInterest(query))rows.unshift('<p class="lc-into-notice">Already selected</p>');
    return rows.length?'<div class="lc-into-results">'+rows.join('')+'</div>':'';
  }
  V.lcInto=()=>{
    const query=interestQuery();
    const popular=localInterestSuggestions.slice(3,8).filter(tag=>!isSelectedInterest(tag));
    const selected=d.intoDraft.map(tag=>act('<span>'+esc(tag)+'</span><span aria-hidden="true">&times;</span>',
      'lcIntoToggle','data-k="'+esc(tag)+'" aria-label="Remove '+esc(tag)+'" aria-pressed="true"','lc-chip')).join('');
    return filterScreen('Into',`<div class="lc-interests">
      ${filterIntro('Choose your interests',d.intoDraft.length===10
        ? 'You have 10 interests. Remove one to add another.'
        : 'Find and select what you’re into.')}
      <div class="lc-into-search">
        ${ic('search')}
        <input data-lc-into maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="Search or add an interest" aria-label="Search or add an interest" value="${esc(d.intoQuery)}">
        ${act('Add','lcIntoAdd',!query||isSelectedInterest(query)?'disabled':'','lc-into-add')}
      </div>
      <div data-lc-into-options>${interestResults(query)}</div>
      <h2 class="lc-into-count" role="status">Selected <span>(${d.intoDraft.length} of 10)</span></h2>
      ${selected?'<div class="lc-chips lc-into-selected">'+selected+'</div>':''}
      ${popular.length?filterGroup('Popular near you',popular.map(tag=>chip('+ '+tag,'lcIntoToggle',tag,false)).join(''),'lc-into-popular'):''}
    </div>`,
    primary(S.hist.at(-1)==='lcCard'?'Save':'Save and filter','lcIntoSave'));
  };
  const identitySheet=()=>`<div class="scrim" data-act="lcIdentityClose"></div><div class="sheet lc-payment-sheet lc-identity-sheet" role="dialog" aria-modal="true" aria-label="How do you identify?"><div class="grab"></div>${filterIntro('How do you identify?','Optional. Add yours to see and filter others who added theirs.')}<div class="lc-chips lc-identity-options">`+
    ['Gay','Lesbian','Bisexual','Transgender','Non-binary','Queer','Two-Spirit','Another identity'].map(k=>chip(k,'lcIdentityPick',k,d.identityDraft.includes(k))).join('')+
    '</div><div class="lc-identity-privacy">'+ic('lock')+'<div><b>Only seen by people who added theirs</b><small>It shows on your profile, but only to others who added theirs too. Everyone else never sees it. Remove it any time.</small></div></div><div class="lc-identity-actions">'+
    primary('Save and see others','lcIdentitySave')+act('Not now','lcIdentityClose','','lc-sheet-skip')+
    '<small>Not now keeps it off your profile. You just won’t be able to filter by Others.</small></div></div>';
  V.lcSubscribe=()=>frame('Locals+','<div class="lc-empty"><div class="lc-gate-icon">'+ic('star')+'</div><h1>See more locals every day</h1><p>Free: 3 locals + 1 host a day.</p></div>'+card('Yearly','<div class="lc-price">US$1 <small>/ month</small></div><p>US$12 billed once a year</p><ul><li>More local picks every day</li><li>Browse everyone nearby</li><li>See locals in trip cities early</li></ul>')+'<p class="lc-small">Store subscription renews yearly until cancelled. Browser demo simulates purchase.</p>',primary('Subscribe · US$12 a year','lcPurchase')+secondary('Restore purchase','lcRestore'));
  const localsPaymentMethods = {
    card:{icon:'card',label:'Credit or debit card',detail:'Saved to your app store account'},
    balance:{icon:'wallet',label:'Store balance',detail:'Use your app store balance'},
  };
  const checkoutPayment = () => localsPaymentMethods[d.paymentMethod || 'card'];
  const paymentLine = payment => `<span class="lc-payment-icon">${ic(payment.icon)}</span>
    <span class="lc-payment-label"><b>${payment.label}</b><small>${payment.detail}</small></span>`;
  const previousOverlay=overlayHTML;
  overlayHTML=()=>{
    const base=previousOverlay();
    if(S.sheet==='lcIdentity')return base+identitySheet();
    if(S.sheet!=='lcPayment')return base;
    return base+`<div class="scrim" data-act="lcClosePayment"></div>
      <div class="sheet lc-payment-sheet" role="dialog" aria-modal="true" aria-labelledby="lcPaymentTitle">
        <div class="grab" aria-hidden="true"></div>
        <div class="lc-payment-title"><h2 id="lcPaymentTitle">Payment method</h2>
          ${act(ic('close'),'lcClosePayment','aria-label="Close payment methods"','iconbtn')}</div>
        <p>Choose how to pay through your app store account.</p>
        ${Object.entries(localsPaymentMethods).map(([key,payment])=>act(paymentLine(payment)+
          '<span class="lc-payment-choice">'+(checkoutPayment()===payment?ic('check'):'')+'</span>',
          'lcPickPayment','data-k="'+key+'" aria-pressed="'+(checkoutPayment()===payment)+'"','lc-payment-row')).join('')}
      </div>`;
  };
  V.lcCheckout=()=>frame('Confirmation',`<div class="lc-checkout">
    <h1>Please check your order details below</h1>
    <p>You're subscribing to Locals+.</p>
    <div class="lc-order-card"><span class="lc-payment-icon">${ic('star')}</span>
      <span class="lc-payment-label"><b>Locals+ Yearly</b><small>12 months of Locals+</small></span><strong>US$12</strong>
    </div>
    <section><h2>Payment method</h2>
      ${act(paymentLine(checkoutPayment())+'<span class="lc-payment-change">Change '+ic('chev')+'</span>',
        'lcOpenPayment','aria-label="Change payment method"','lc-payment-row')}
    </section>
    <section><h2>Order summary</h2>
      <div class="lc-checkout-summary"><div><span>Locals+ Yearly</span><b>US$12</b></div>
      <div><span>Billing cycle</span><b>Yearly</b></div>
      <div><strong>Total today</strong><strong>US$12</strong></div></div>
    </section>
    <details class="lc-checkout-next" open><summary>What happens next</summary>
      <p>Locals+ starts right after payment. Your subscription renews yearly until you cancel in your store settings.</p>
    </details>
  </div>`, '<div class="lc-checkout-total"><span>Locals+ Yearly</span><b>US$12 / year</b></div>'+
    primary('Subscribe to Locals+','lcConfirmPurchase'));
  V.lcPurchasePending=()=>'<div class="screen lc-screen">'+statusBar()+
    '<div class="scroll lc-content"><div class="lc-empty" role="status"><h1>Confirming your subscription</h1><p>Please wait a moment.</p></div></div></div>';
  V.lcPurchaseDone=()=>frame('Subscription confirmed',
    '<div class="lc-empty"><div class="lc-gate-icon">'+ic('check')+'</div><h1>Locals+ is active</h1><p>You can now browse more locals and hosts.</p></div>',
    primary('Done','lcHome'));
  V.lcHi=()=>frame('Say hi to '+chosen().name,'<p>They see your card and note. Chat opens when they say hi back.</p><h2>Start with</h2><div class="lc-chips">'+chip(chosen().ask,'lcOpener',chosen().ask,false)+chip('Coffee sometime?','lcOpener','Coffee sometime?',false)+'</div><textarea id="lcNote" data-lc-note maxlength="200" placeholder="Write a short note">'+esc(d.note)+'</textarea><p class="lc-small" id="lcCount">'+d.note.length+' / 200</p>'+card('Suggest a place · optional','<label class="lc-toggle"><span><b>Kedai Kopi Lima</b><small>Café · 6% back</small></span><input type="checkbox" data-lc-toggle="venue" '+(d.venue?'checked':'')+'></label>'),primary('Send','lcSend',d.note.trim()?'':'disabled'));
  V.lcInbox=()=>kyc()!=='approved'
    ? frame('Inbox','<h1>Get verified to see greetings</h1><p>Locals requires a verified account.</p>',primary('Verify me','lcVerify'))
    : frame('Inbox','<div class="lc-heading"><h1>Said hi to you</h1>'+secondary('Chats','lcChats')+'</div>'+pendingRequests().map(r=>'<section class="lc-card"><div class="lc-greeting">'+avatar(person(r.id))+'<div><b>'+person(r.id).name+'</b><small>'+person(r.id).role+'</small></div></div><p>“'+esc(r.note)+'”</p><div class="lc-actions">'+secondary('Not now','lcDismiss','data-id="'+r.id+'"')+primary('Say hi back','lcAccept','data-id="'+r.id+'"')+'</div></section>').join('')+(!pendingRequests().length?'<p>No new greetings.</p>':'')+'<p class="lc-small">Only people you say hi back to can message you through Locals.</p>');
  V.lcMatch=()=>frame('You both said hi','<div class="lc-empty">'+avatar(person(d.match),'large')+'<h1>You and '+esc(person(d.match).name)+' said hi</h1><p>Chat is open. Pick a time and a place.</p></div>'+(d.sent[d.match]?.venue?card('Kedai Kopi Lima','<p>Café · 6% back when you pay with YouApp</p>'):'')+card('Meet in a public place','<p>Tell a friend where you’re going.</p>'),primary('Message '+esc(person(d.match).name),'lcMessage')+secondary('Keep exploring','lcHome'));
  const reportReasons=['Spam or fake profile','Harassment','Inappropriate content','Something else'];
  V.lcReport=()=>frame('Report profile',
    '<h1>Report '+esc(chosen().name)+'</h1><p>What would you like us to review?</p>'+
    reportReasons.map(reason=>act(esc(reason),'lcReportReason','data-v="'+esc(reason)+'" aria-pressed="'+(d.reportReason===reason)+'"','lc-chip')).join(' '),
    primary('Send report','lcReportSend',d.reportReason?'':'disabled'));
  V.lcBlockConfirm=()=>frame('Block profile',
    '<h1>Block '+esc(chosen().name)+'?</h1><p>You will no longer see this profile or receive greetings from them in Locals.</p>',
    act('Block','lcBlock','','btn btn-primary lc-primary lc-block-confirm')+secondary('Cancel','lcBack'));
  V.lcNoTrip=()=>filterScreen('See locals in another city',filterIntro('See locals in another city','Add a trip and you can see locals there before you land.')+
    '<div class="lc-filter-trip"><span>'+ic('plane')+'</span><div><b>No trips yet</b><small>Add where you’re going and when.</small></div></div>',
    primary('Add a trip','lcAddTrip')+act('Or keep using Near me.','lcKeepNearby','','lc-sheet-skip'));
  function homeOpen(){ TP.T.tab='locals';S.hist=['discover'];go('trips',{replace:true}); }
  appEntryRoutes.tripLocals = (open, context) => {
    open('trips', context);
    if (context?.localsPlusScenario) scenario(context.localsPlusScenario);
    else homeOpen();
  };
  function visit(name){go(name);}
  function advance(){const p=current();if(p)d.passed.push(p.id);homeOpen();}
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function passProfile(button){
    if(S.screen==='lcDetail'){back();return;}
    const card=document.querySelector('#phone .lc-profile');
    if(button.getAttribute('aria-disabled')==='true')return;
    if(!card||reducedMotion.matches){advance();return;}
    button.setAttribute('aria-disabled','true');
    card.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX(-22px)'}],
      {duration:140,easing:'ease-in',fill:'forwards'}).finished.then(()=>{
      if(!card.isConnected)return;
      advance();
      document.querySelector('#phone .lc-profile')?.animate(
        [{opacity:0,transform:'translateX(16px)'},{opacity:1,transform:'translateX(0)'}],
        {duration:180,easing:'ease-out'});
      document.querySelector('[data-act=lcPass]')?.focus({preventScroll:true});
    }).catch(()=>button.removeAttribute('aria-disabled'));
  }
  function toggle(list,key,max=Infinity){const i=list.indexOf(key);if(i>=0)list.splice(i,1);else if(list.length<max)list.push(key);render();}
  function updateChoice(el, update){
    const scroll=el.closest('.lc-content');
    const top=scroll?.scrollTop||0;
    const {act:action,k:key}=el.dataset;
    update();
    const choice=[...document.querySelectorAll('[data-act="'+action+'"]')].find(button=>button.dataset.k===key);
    const content=choice?.closest('.lc-content');
    if(content)content.scrollTop=top;
    choice?.focus({preventScroll:true});
  }
  function setFilter(key,value){d.filter[key]=value;render();}
  Object.assign(A,{
    lcTab:el=>{
      const from=tabIndex(TP.T.tab);
      const key=el.dataset.k;
      if(TP.T.tab===key)return;
      TP.T.tab=key;
      render();
      if(from>=0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        document.querySelector('.lc-tab-indicator')?.animate(
          [{transform:'translateX('+(from*100)+'%)'},{transform:'translateX('+(tabIndex(key)*100)+'%)'}],
          {duration:180,easing:'ease-out'});
      }
      document.querySelector('.lc-header [aria-selected=true]')?.focus({preventScroll:true});
    }, lcHome:homeOpen,
    lcBack:()=>{if(S.screen==='lcPurchaseDone'){homeOpen();return;}if(S.screen==='lcCard'&&d.step>1){d.step--;render();}else if(S.screen==='lcInto')closeInterests();else back();},
    lcStart:()=>{d.step=1;visit('lcCard');},lcNext:()=>{if(d.step<3){d.step++;render();}else visit('lcComplete');},
    lcFinish:()=>{d.ready=true;homeOpen();if(gate()==='location'||gate()==='denied')A.lcLocation();},
    lcVerify:()=>{S.gateFrom='locals';go('gate');},
    lcLocation:()=>visit('lcLocation'),
    lcLocationLater:()=>{
      back();
      document.querySelector('[data-act=lcLocation]')?.focus();
    },
    lcEnable:()=>{d.location='on';homeOpen();},lcVisible:()=>{d.visible=true;homeOpen();},
    lcReason:el=>{
      const key=el.dataset.k;
      if(d.card.reasons.length===3&&!d.card.reasons.includes(key)){
        toast('You can choose 3 reasons. Deselect one to choose another.');
        return;
      }
      updateChoice(el,()=>toggle(d.card.reasons,key,3));
    },
    lcHope:el=>updateChoice(el,()=>{d.card.hopes=el.dataset.k;render();}),
    lcEdit:el=>{
      const key=el.dataset.k;
      if(key==='city'){
        S.hc={country:d.card.cityCountry,city:d.card.city,err:false,dirty:false,from:'locals'};
        go('hcity');
        if(!S.hc.country)A.hcCountry();
      }else if(key==='languages'){
        S.pfLD=d.card.languages.split(',').map(value=>value.trim()).filter(Boolean);
        openSheet('pfLangs');
      }else if(key==='interests'){
        S.pfPD=d.card.interests.split(',').map(value=>value.trim()).filter(Boolean);
        openSheet('pfPassions');
      }else{
        d.field=key;
        d.editDraft={[key]:d.card[key]};
        if(key==='work')d.editDraft.workCompany=d.card.workCompany;
        if(key==='education')d.editDraft.degree=d.card.degree;
        d.editError='';
        visit('lcField');
      }
    },
    lcMbtiPick:el=>{d.editDraft.mbti=el.dataset.v;render();},
    lcSaveField:()=>{
      const edits=Object.fromEntries(Object.entries(d.editDraft).map(([key,value])=>[key,(value||'').trim()]));
      if(d.field==='name'&&!edits.name){d.editError='Please enter your display name.';render();return;}
      Object.assign(d.card,edits);
      const p=C6().prof;
      if(d.field==='about')p.bio=edits.about;
      else if(['name','work','education','mbti'].includes(d.field))Object.assign(p,edits);
      back();
    },lcPhoto:()=>document.querySelector('[data-lc-photos]')?.click(),lcShowAge:()=>{d.card.age=true;render();},
    lcPerson:el=>{d.person=el.dataset.id;visit('lcDetail');},lcPass:passProfile,
    lcFollowers:el=>{d.person=el.dataset.id;visit('lcFollowers');},
    lcReviewPassed:()=>{d.passed=[];homeOpen();},
    lcStar:el=>{
      const p=person(el.dataset.id);
      const scroll=document.querySelector('.lc-content')?.scrollTop||0;
      A.like({dataset:{id:likeKey(p)}});
      const content=document.querySelector('.lc-content');
      if(content)content.scrollTop=scroll;
      const selected=starred(p);
      const button=document.querySelector('[data-act=lcStar]');
      button?.focus({preventScroll:true});
      if(!reducedMotion.matches){
        button?.querySelector('svg')?.animate([
          {transform:'scale(.86)'},
          {transform:selected?'scale(1.22)':'scale(.94)',offset:.55},
          {transform:'scale(1)'}
        ],{duration:220,easing:'ease-out'});
      }
      toast(selected?'Added to Following':'Removed from Following');
    },
    lcHost:el=>{
      const p=person(el.dataset.id);
      const activity=EXPERIENCES.find(item=>item.host===p.host);
      if(activity)A.openExp({dataset:{id:activity.id}});
      else toast('No activities are available for this host yet.');
    },
    lcMeet:()=>TP.openLocalMeet({id:'lc-mei-pickleball',type:'sport',title:'Pickleball, beginners welcome',
      date:TP.addDays(TP.TODAY,2),time:'9 AM',place:'Bangsar Pickleball Club, Kuala Lumpur',dist:'0.8 km away',
      host:'lc-mei',going:['lc-mei','sara'],cap:4,about:'Casual pickleball in Bangsar. Beginners are welcome.'},
      {n:'Mei',ini:'M',col:'#6d46a8',v:true,about:'Local in Bangsar'}),
    lcMerchant:()=>A.mxOpen({dataset:{id:'px-kopi'}}),
    lcFilter:()=>visit('lcFilter'),
    lcWhy:()=>{d.whyDraft=[...d.card.reasons];visit('lcWhy');},
    lcWhyPick:el=>toggle(d.whyDraft,el.dataset.k,3),
    lcWhySave:()=>{
      d.card.reasons=d.whyDraft;
      if(!d.card.reasons.includes(d.filter.reason))d.filter.reason='';
      back();
    },
    lcInto:()=>{d.intoDraft=interestList(d.card.interests).slice(0,10);d.intoQuery='';visit('lcInto');},
    lcIntoToggle:el=>editInterest(el.dataset.k),
    lcIntoAdd:()=>{
      const query=interestQuery();
      if(query && !isSelectedInterest(query))editInterest(query);
    },
    lcIntoSave:()=>{
      d.card.interests=d.intoDraft.join(', ');
      if(!d.intoDraft.includes(d.filter.interest))d.filter.interest='';
      closeInterests();
    },
    lcAge:el=>setFilter('age',el.dataset.k),lcLanguage:el=>setFilter('language',d.filter.language===el.dataset.k?'':el.dataset.k),lcRole:el=>setFilter('role',el.dataset.k),
    lcGender:el=>{
      if(el.dataset.k==='Others'&&!d.card.identity.length)A.lcIdentityOpen();
      else setFilter('gender',el.dataset.k);
    },
    lcIdentityOpen:()=>{
      d.identityDraft=[...d.card.identity];
      openSheet('lcIdentity');
      document.querySelector('.lc-identity-sheet button')?.focus();
    },
    lcIdentityClose:()=>{
      closeSheet();
      document.querySelector('[data-act=lcGender][data-k=Others]')?.focus();
    },
    lcIdentityPick:el=>updateChoice(el,()=>toggle(d.identityDraft,el.dataset.k)),
    lcIdentitySave:()=>{
      d.card.identity=d.identityDraft;
      d.filter.gender=d.card.identity.length?'Others':'Everyone';
      A.lcIdentityClose();
    },
    lcFilterReason:el=>setFilter('reason',d.filter.reason===el.dataset.k?'':el.dataset.k),lcFilterInterest:el=>setFilter('interest',d.filter.interest===el.dataset.k?'':el.dataset.k),
    lcTrip:el=>{const trip=trips().find(t=>t.id===el.dataset.k);d.filter.city=trip?trip.name:'Near me';render();},
    lcReset:()=>{d.filter=initial().filter;d.query='';d.noMatches=false;render();},
    lcKeepNearby:()=>{
      d.filter.city='Near me';
      if(S.hist.at(-1)==='lcFilter')back();
      else homeOpen();
    },
    lcQuick:el=>{d.filter.gender=el.dataset.k==='Hosts'?'Everyone':el.dataset.k;d.filter.role=el.dataset.k==='Hosts'?'Host':'Both';render();},
    lcWiden:()=>{d.filter.radius=25;d.noMatches=false;d.quiet=false;render();},lcFindTrip:()=>{if(trips().length)A.tpNew();else visit('lcNoTrip');},lcAddTrip:()=>{d.noTrip=false;A.tpNew();},lcInvite:()=>parent.__bridge('a30','invite',{}),
    lcSubscribe:()=>visit('lcSubscribe'),
    lcPurchase:()=>{if(!d.plus)visit('lcCheckout');},
    lcOpenPayment:()=>{
      openSheet('lcPayment');
      document.querySelector('.lc-payment-sheet [aria-pressed=true]')?.focus();
    },
    lcClosePayment:()=>{
      closeSheet();
      document.querySelector('[data-act=lcOpenPayment]')?.focus();
    },
    lcPickPayment:el=>{
      d.paymentMethod=el.dataset.k;
      A.lcClosePayment();
    },
    lcConfirmPurchase:()=>{
      if(S.screen!=='lcCheckout'||d.plus)return;
      visit('lcPurchasePending');
      const purchaseState=d;
      setTimeout(()=>{
        if(d!==purchaseState||S.screen!=='lcPurchasePending')return;
        d.plus=true;
        go('lcPurchaseDone',{replace:true});
      },650);
    },
    lcRestore:()=>toast(d.plus?'Locals+ restored':'No active purchase found'),
    lcHi:el=>{d.person=el.dataset.id;d.note='';d.venue=false;visit('lcHi');},lcOpener:el=>{d.note=el.dataset.k;render();},
    lcSend:()=>{
      if(!d.note.trim()||d.sent[d.person])return;
      if(!d.plus&&d.seen.length>=4){homeOpen();toast('You’ve used all 4 greetings today.');return;}
      d.sent[d.person]={note:d.note,venue:d.venue};
      if(!d.plus)d.seen.push(d.person);
      homeOpen();toast('Greeting sent');
    },
    lcInbox:()=>visit('lcInbox'),lcChats:()=>go('chats'),lcDismiss:el=>{d.dismissed.push(el.dataset.id);render();},
    lcAccept:el=>{d.match=el.dataset.id;if(!d.accepted.includes(d.match))d.accepted.push(d.match);visit('lcMatch');},
    lcMessage:()=>{const p=person(d.match);IMG['lc-'+p.id]=photo(p)||IMG.avatar;openConvFor(p.name,'lc-'+p.id);const c=C6().convs.find(x=>x.name===p.name);if(c&&d.sent[p.id]?.venue&&!c.msgs.some(m=>m.text==='Kedai Kopi Lima · 6% back'))c.msgs.push({id:'lc-place-'+p.id,t:'text',text:'Kedai Kopi Lima · 6% back',me:true,at:'Today'});render();},
    lcReport:el=>{d.person=el.dataset.id;d.reportReason='';visit('lcReport');},
    lcReportReason:el=>{d.reportReason=el.dataset.v;render();},
    lcReportSend:()=>{if(d.reportReason){back();toast('Report submitted');}},
    lcBlockOpen:el=>{d.person=el.dataset.id;visit('lcBlockConfirm');},
    lcBlock:()=>{d.blocked.push(d.person);homeOpen();toast('User blocked');},
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.hasAttribute('data-lc-distance')){
      d.filter.radius=Number(el.value);
      document.getElementById('lcDistanceValue').textContent=el.value;
      document.querySelector('.lc-filter-panel footer [data-act=lcBack]').textContent='Show '+candidates().length+' locals';
      return;
    }
    if(el.hasAttribute('data-lc-into')){
      d.intoQuery=el.value;
      const query=interestQuery();
      const panel=el.closest('.lc-interests');
      panel.querySelector('.lc-into-add').disabled=!query || isSelectedInterest(query);
      panel.querySelector('[data-lc-into-options]').innerHTML=interestResults(query);
      return;
    }
    if(el.dataset.lcDraft){d.editDraft[el.dataset.lcDraft]=el.value;return;}
    if(el.dataset.lcField){
      d.card[el.dataset.lcField]=el.value;
      const lineCount=document.getElementById('lcLineCount');
      if(lineCount && el.dataset.lcField==='line')lineCount.textContent=el.value.length+' / 120';
      return;
    }
    if(el.dataset.lcNote!==undefined){d.note=el.value;document.getElementById('lcCount').textContent=d.note.length+' / 200';document.querySelector('[data-act=lcSend]').disabled=!d.note.trim();return;}
    if(el.dataset.lcQuery!==undefined){d.query=el.value;const pos=el.selectionStart;render();const input=document.querySelector('[data-lc-query]');input?.focus();input?.setSelectionRange(pos,pos);}
    if(el.dataset.lcToggle==='age')d.card.age=el.checked;
    if(el.dataset.lcToggle==='venue')d.venue=el.checked;
    if(el.dataset.lcToggle==='visible')d.visible=el.checked;
  });
  document.addEventListener('change',event=>{
    const input=event.target;
    if(input.dataset.lcPhotos===undefined) return;
    const photos=[d.card.photo,...d.card.photos].filter(Boolean);
    for(const file of [...input.files].filter(file=>file.type.startsWith('image/')).slice(0,6-photos.length)){
      photos.push(URL.createObjectURL(file));
    }
    d.card.photo=photos[0]||'';
    d.card.photos=photos.slice(1);
    render();
  });
  function scenario(key){
    if(key==='accepted'){
      const id=Object.keys(d.sent).filter(id=>!d.accepted.includes(id)).at(-1);
      if(id)A.lcAccept({dataset:{id}});
      return;
    }
    d=initial();
    if(key!=='first'){d.card=fullCard();d.ready=true;d.location='on';}
    scen.kyc=key==='kyc'||key==='first'?'none':'approved';
    if(key==='partial')d.card={...newCard(),interests:'',languages:'',about:'',reasons:['Coffee chats']};
    if(key==='limit')d.seen=picks().slice(0,4).map(p=>p.id);
    if(['plus','photo','empty','quiet'].includes(key))d.plus=true;
    if(key==='photo')d.card.photo='';
    if(key==='empty')d.noMatches=true;
    if(key==='quiet')d.quiet=true;
    if(key==='location')d.location='off';
    if(key==='denied')d.location='denied';
    if(key==='hidden')d.visible=false;
    if(key==='noTrip')d.noTrip=true;
    if(key==='filterUnlock'){
      d.filterPreview=true;
      Object.assign(d.card,{reasons:[],interests:'Fintech, Pickleball, Startups',age:false,languages:'English, Bahasa, 中文'});
    }
    homeOpen();
    if(key==='filterUnlock')visit('lcFilter');
    if(key==='inbox')visit('lcInbox');
    if(key==='noTrip')visit('lcNoTrip');
  }
  const previousRestart=restart;
  restart=function(){d=initial();previousRestart.apply(this,arguments);};
  window.__tripLocals={
    scenario,
    plusActive:()=>d.plus,
    pendingGreeting:()=>Object.keys(d.sent).some(id=>!d.accepted.includes(id)),
    visible:()=>S.screen.startsWith('lc')||TP.T.tab==='locals'&&['trips','gate'].includes(S.screen),
  };
  const previousRender=render;
  render=function(){previousRender.apply(this,arguments);parent.dispatchEvent(new Event('trip-locals-render'));};
  render();
})();
