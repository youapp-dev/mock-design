// First-service application. Approved hosts keep the separate service editor.
(() => {
  if ((prototypeParams.get('release') || prototypeVersion) !== '3.5.0') return;

  const names = ['About you','Availability','Category','Service','Host details'];
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const languages = ['Bahasa Melayu','Bahasa Indonesia','中文 (简体)'];
  const photos = ['act5','exp3','act3','act4','act6','svc2','gal1','exp1','svc3'];
  const categoryCovers = ['mer3','cd2','act3'];
  const link = (act, text, data='') => `<button class="ha-link" data-act="${act}" ${data}>${text}</button>`;
  const add = (act, text, data='') => link(act, ic('plus')+text, data);
  const line = (a,b) => `<div class="ha-line"><span>${a}</span>${b}</div>`;
  const hero = (key,title) => `<div class="ha-hero">${img(key)}<b>${title}</b></div>`;
  const row = (icon,title,detail,action) => `<div class="ha-row"><i>${ic(icon)}</i><div><b>${esc(title)}</b><small>${esc(detail)}</small></div>${action}</div>`;
  const input = (id,label,value,max,placeholder='',multi=false) => {
    const attrs = `class="input" id="${id}" data-model="${id}" maxlength="${max}" placeholder="${esc(placeholder)}"`;
    return `<label>${label}${multi?`<textarea ${attrs}>${esc(value||'')}</textarea>`:`<input ${attrs} value="${esc(value||'')}">`}</label>`;
  };
  const profile = () => `<div class="ha-profile">${img('hostbig')}<div><b>Elsa Japasal</b><small>Kuala Lumpur, Malaysia</small></div>${identityBadges(isHost(),vbadge())}</div>`;
  const slots = d => H().f.hours[d].map(([a,b])=>hh(a).replace(/^0/,'')+' – '+hh(b).replace(/^0/,'')).join('\n');
  function nextWindow(list, after=10) {
    const freeStarts=Array.from({length:15},(_,i)=>i+6).filter(t=>!overlapAny(list,t,t+2));
    const a=freeStarts.find(t=>t>=after) ?? freeStarts[0] ?? 10;
    return {a,b:a+2,err:''};
  }
  function screen(n,title,body,footer,prev='back') {
    const progress = n ? `<div class="ha-progress" role="progressbar" aria-label="Step" aria-valuemin="1" aria-valuemax="${names.length}" aria-valuenow="${n}">${names.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>` : '';
    return `<div class="screen ha">${statusBar()}
      <header><button class="iconbtn" data-act="${prev}" aria-label="Back">${ic('back')}</button><b>${title}</b>${n?link('haExit','Save & exit'):''}</header>${progress}
      <main class="scroll">${body}</main>
      <div class="cta">${footer}</div></div>`;
  }

  function about(f) {
    const value=f.bio[f.lang]||'';
    return `<div class="ha-about"><small class="ha-step-label">Step 1 of ${names.length}</small>
      <h1>Introduce yourself</h1>
      <p>Tell guests who you are, what you do and what they can learn from you.</p>
      <div class="ha-live-profile" aria-label="Profile preview">${profile()}<p id="hBioPrev">${esc(value||'Your intro shows here.')}</p></div>
      <div class="ha-bio-heading"><b>Your introduction</b>${languages.some(l=>!(l in f.bio))?add('haLanguage','Add language'):''}</div>
      <div class="ha-tabs" aria-label="Introduction languages">${Object.keys(f.bio).map(l=>link('hLang',l,`data-l="${l}" aria-pressed="${l===f.lang}"`)).join('')}</div>
      <textarea class="input" aria-label="${f.lang} bio" aria-describedby="haBioHint" id="hBio" data-model="hBio" maxlength="500" placeholder="Share your experience, interests and what makes your sessions special.">${esc(value)}</textarea>
      <div class="ha-bio-meta"><small id="haBioHint">${f.lang==='English'?'Required · Minimum 30 characters':stepValid(1)?'Optional translation':'English introduction required to continue'}</small><small id="hBioN">${value.length}/500</small></div></div>`;
  }
  document.addEventListener('input',e=>{
    if(e.target.id!=='hBio') return;
    const preview=document.querySelector('.ha-live-profile #hBioPrev');
    if(preview) preview.textContent=e.target.value||'Your intro shows here.';
  });
  function availability(f) {
    return '<h1>Weekly hours</h1><p>Tap a day to add or edit its hours. Each time window must be at least 2 hours (Kuala Lumpur time).</p>'+
      DAYS7.map((d,i)=>{
        const on=!!f.hours[d].length;
        return `<div class="ha-day"><button data-act="haDay" data-d="${d}" aria-label="Edit ${days[i]} hours"><b>${days[i]}</b><span>${on?slots(d):'Closed'}</span>${ic('chev')}</button>
          <button class="ha-switch" role="switch" aria-label="${days[i]}" aria-checked="${on}" data-act="haToggle" data-d="${d}"><i></i></button></div>`;
      }).join('');
  }
  function category(f) {
    return `<div class="ha-category"><h1>What will you host?</h1><p>Choose the category and specialty that best match your service.</p>
      <h3>Category</h3><div class="ha-category-grid" role="group" aria-label="Category">${Object.keys(HCATS).map((c,i)=>
        `<button class="ha-category-card" data-act="hCat" data-c="${c}" aria-pressed="${c===f.cat}">${img(categoryCovers[i])}<span>${c}</span>${c===f.cat?`<i>${ic('check')}</i>`:''}</button>`).join('')}</div>
      ${f.cat?`<h3>Specialty</h3><div class="ha-specialties" role="group" aria-label="${f.cat} specialties">${HCATS[f.cat].map(s=>
        `<button class="ha-specialty" data-act="hSub" data-s="${s}" aria-pressed="${s===f.sub}"><span>${esc(s)}</span><i>${s===f.sub?ic('check'):''}</i></button>`).join('')}</div>`:''}</div>`;
  }
  function experience(f) {
    return '<h2>Your experience</h2>'+input('hTitle','Host title',f.title,40,'Photography guide')+
      `<h3>When did you start?</h3><button class="ha-year" data-act="hSince">${f.since||'Select year'}${ic('cal')}</button>
      <p>Guests will see your title and years of experience.</p>`;
  }
  function services(f) {
    if(!f.services.length){
      const cover=categoryCovers[Object.keys(HCATS).indexOf(f.cat)];
      return `<div class="ha-service-empty"><h1>Add your first service</h1><p>Tell guests what you offer and set your hourly rate.</p>
        <div class="ha-service-category">${img(cover||'act5')}<div><small>${esc(f.cat||'Category')}</small><b>${esc(f.sub||'Your service')}</b></div></div>
        <div class="ha-service-setup"><h3>What you’ll add</h3>
          ${row('camera','Service photo','Show what guests can expect.','')}
          ${row('file','Service details','Give your service a title and description.','')}
          ${row('wallet','Hourly rate','Choose your price per guest.','')}
        </div></div>`;
    }
    return '<h1>Your services</h1>'+f.services.map((s,i)=>hero(s.img,esc(s.title))+
      line(`<b>${RM(s.price)} / hour</b>`,link('haEditService','Edit',`data-i="${i}"`)+link('hRmSvc','Remove',`data-i="${i}"`))+
      `<p>${esc(s.desc)}</p>`+line('You earn per hour',RM(earn(s.price)))).join('')+add('haService','Add service');
  }
  function credentials(f) {
    return '<h2>Credentials</h2><p>Add at least one award and one certificate.</p>'+['awards','certs'].map(k=>{
      const t=k==='awards'?'award':'certificate';
      return `<h3>${k==='awards'?'Awards':'Certificates'}</h3>`+f[k].map((item,i)=>row(k==='awards'?'star':'file',item.t,item.d,link('haAward','Edit',`data-k="${k}" data-i="${i}"`))).join('')+add('haAward','Add '+t,`data-k="${k}"`);
    }).join('');
  }
  function locations(f) {
    return '<h2>Meeting point</h2>'+
      '<p>Choose where you’ll meet your guests.</p>'+f.locs.map(([t,d],i)=>row('pin',t,d,link('hRmLoc',ic('close'),`data-i="${i}" aria-label="Remove ${esc(t)}"`))).join('')+
      add('hAddLoc','Add location');
  }
  function hostDetails(f) {
    return `<div class="ha-combined"><h1>Complete your host details</h1><p>Add your experience, credentials and meeting point to complete your listing.</p>
      <div class="ha-detail-section" id="haExperience">${experience(f)}</div>
      <div class="ha-detail-section" id="haCredentials">${credentials(f)}</div>
      <div class="ha-detail-section" id="haMeeting">${locations(f)}</div></div>`;
  }
  const steps=[about,availability,category,services,hostDetails];
  const validStep=n=>n===4?stepValid(5):n===5?[4,6,7].every(stepValid):stepValid(n);
  const validListing=()=>steps.every((_,i)=>validStep(i+1));
  const normalizeStep=n=>Math.max(1,Math.min(n||1,stepValid(5)?5:4));
  V.hstep=()=>{
    const n=S.hs=normalizeStep(S.hs);
    const footer=n===4&&!validStep(n)?btn('Add service','haService'):btn(S.haReview?'Return to review':n===5?'Review listing':'Next','hNext',{disabled:!validStep(n)});
    return screen(n,names[n-1],steps[n-1](H().f),footer,'hStepBack');
  };
  // Keep the forms at the user's current section across input and sheet renders.
  const renderApplication=render;
  render=()=>{
    const previous=document.querySelector('.ha-combined')?.closest('main');
    if(previous) S.haDetailsScroll=previous.scrollTop;
    const previousService=document.querySelector('.ha-service-form')?.closest('main');
    if(previousService) S.haServiceScroll=previousService.scrollTop;
    renderApplication();
    const current=document.querySelector('.ha-combined')?.closest('main');
    if(current){
      const section=S.haSection&&document.getElementById(S.haSection);
      if(section){ section.scrollIntoView({block:'start'}); S.haSection=null; }
      else current.scrollTop=S.haDetailsScroll||0;
    }
    const currentService=document.querySelector('.ha-service-form')?.closest('main');
    if(currentService) currentService.scrollTop=S.haServiceScroll||0;
  };
  const originalHostTab=V.hosttab;
  V.hosttab=()=>originalHostTab().replace(/Draft · step (\d+) of 7/g,(_,n)=>`Draft · step ${normalizeStep(Number(n))} of ${names.length}`);
  META.hstep={...META.hstep,name:'Create your first Service (5 steps)',rules:['Draft saved at every step','Weekly hours: windows of at least 2 hours, no overlaps','Add a service before completing credentials, meeting point and experience','Ends in Listing Review, then Submit']};
  const originalForm=V.hsvcform, originalMap=V.hmap;
  const validRate=s=>/^\d+(\.\d{1,2})?$/.test(s.price) && Number(s.price)>0 && Number.isFinite(Number(s.price));
  const validService=s=>!!s.img&&!!s.title.trim()&&!!s.desc.trim()&&validRate(s);
  V.hsvcform=()=>{
    if(S.sfMode!=='step') return originalForm();
    const s=S.sf, price=Number(s.price);
    return screen(4,S.haServiceIndex>=0?'Edit service':'Create service',`<div class="ha-service-form"><button class="ha-photo" data-act="sfPhoto">${s.img?img(s.img)+'<span>Change photo</span>':ic('camera')+' Add photo'}</button>`+
      input('sfT','Service title',s.title,60,'Name your service')+input('sfLocalTitle','Local language title · Optional',s.localTitle,60,'Add a translated title')+
      input('sfD','Description',s.desc,200,'What will guests do?',true)+input('sfNote','Field note · Optional',s.fieldNote,300,'What should guests bring?')+
      `<div class="ha-service-rate"><h2>Pricing</h2><label>Rate per guest, per hour (RM)<input class="input" inputmode="decimal" id="sfP" data-model="sfP" maxlength="10" placeholder="0.00" value="${esc(s.price)}"></label>
        ${validRate(s)?`<section aria-live="polite"><h3>Hourly earnings</h3>
        ${line('Guest pays',RM(price))}${line('YouApp fee · 30%','− '+RM(price-earn(price)))}${line('<b>You earn per hour</b>',`<b>${RM(earn(price))}</b>`)}</section>`:'<small>Enter a positive hourly rate with up to two decimal places.</small>'}</div></div>`,
      btn('Save service','haSaveService',{disabled:!validService(s)}),'haCloseService');
  };
  V.haGallery=()=>screen(4,'Add photo',`<h1>Service photo</h1>${hero(S.haPhoto,'')}
    <div class="ha-tabs"><b>Photo gallery</b>${link('haCamera','Camera')}</div>
    <div class="ha-grid">${photos.map((k,i)=>`<button aria-label="Photo ${i+1}" aria-pressed="${S.haPhoto===k}" data-act="haPick" data-m="${k}">${img(k)}</button>`).join('')}</div>`,btn('Use photo','haUsePhoto'),'haBackToService');
  V.hmap=()=>{
    if(S.mFor!=='step') return originalMap();
    const places=PLACES.filter(p=>p.join(' ').toLowerCase().includes(S.mq.trim().toLowerCase()));
    return screen(5,'Select location',`<input class="input" id="mq" data-model="mq" aria-label="Search locations" value="${esc(S.mq)}" placeholder="Search">
      <div class="ha-map"><img src="../features/host-application/meeting-point.svg" alt=""><small>${esc(S.mpick||"Select a location")} · Simulated map</small></div>
      ${places.map(([t,d])=>`<button class="ha-choice" data-act="mPick" data-n="${esc(t)}" aria-pressed="${S.mpick===t}"><span>${esc(t)}<small>${esc(d)}</small></span>${S.mpick===t?ic('check'):''}</button>`).join('')||'<p>No places found. Try KLCC.</p>'}`,
      btn('Save location','mSave',{disabled:!places.some(([name])=>name===S.mpick)}),'haBackToDetails');
  };
  V.hreview=()=>{
    const f=H().f, edit=(n,label=names[n-1],section='')=>link('hEditStep','Edit',`data-n="${n}" data-section="${section}" aria-label="Edit ${label}"`);
    const body=f.services.map((s,i)=>hero(s.img,esc(s.title))+(i?'':profile())+
      line(`<b>${RM(s.price)} / hour</b>`,edit(4))+`<p>${esc(s.desc)}</p>`).join('')+
      row('cal','Weekly hours',DAYS7.filter(d=>f.hours[d].length).map(d=>d+' '+slots(d).replaceAll('\n','\n        ')).join('\n'),edit(2))+
      f.locs.map(([t,d])=>row('pin',t,d,edit(5,'Meeting point','haMeeting'))).join('')+row('person',f.title,'Since '+f.since,edit(5,'Your experience','haExperience'))+
      row('file',f.cat,f.sub,edit(3))+row('star','Credentials',[...f.awards,...f.certs].map(a=>a.t+' · '+a.d).join(', '),edit(5,'Credentials','haCredentials'))+
      row('person','About the host',f.bio.English,edit(1));
    return screen(0,'Listing Review',body,btn('Submit for review','hSubmitListing',{disabled:!validListing()}));
  };

  const oldOverlay=overlayHTML;
  overlayHTML=()=>{
    if(S.screen!=='hstep'||!S.sheet?.startsWith('ha')) return oldOverlay();
    const f=H().f, d=S.hday, title=days[DAYS7.indexOf(d)];
    let body='';
    if(S.sheet==='haLanguage') body='<h2>Add a language</h2>'+languages.filter(l=>!(l in f.bio)).map(l=>link('haSelectLanguage',l+(l===S.haLanguage?' ✓':''),`data-l="${l}"`)).join('')+btn('Add '+S.haLanguage,'haConfirmLanguage');
    if(S.sheet==='haHours'){
      const {a,b,err}=S.tp;
      const hasHours=f.hours[d].length>0;
      const adding=!hasHours||S.haAddingHours;
      const choices=(value,start)=>Array.from({length:17},(_,i)=>i+6).filter(t=>start?t<=20:t>=(a??6)+2)
        .map(t=>`<option value="${t}" ${value===t?'selected':''}>${hh(t)}</option>`).join('');
      body=`<div class="ha-hours-header"><button class="iconbtn" data-act="haHoursBack" aria-label="${hasHours&&adding?'Back to available hours':'Back to weekly hours'}">${ic('back')}</button><h2>${title}</h2><span aria-hidden="true"></span></div>
        <p>Available hours</p><div class="ha-hours-list">${f.hours[d].map(([x,y],i)=>line(hh(x)+' – '+hh(y),link('hRmTime','Remove',`data-i="${i}"`))).join('')||'<small>No time windows yet</small>'}</div>`;
      if(adding) body+=`<p class="ha-hours-hint">Add a time window of at least 2 hours.</p><div class="ha-options">
        <label>Start time<select data-ha-time="a">${choices(a,true)}</select></label>
        <label>End time<select data-ha-time="b">${choices(b,false)}</select></label></div>
        ${line('Duration',`<b>${b-a} hours</b>`)}${err?`<p role="alert">${esc(err)}</p>`:''}${btn('Add time window','haAddWindow')}`;
      else body+=`<div class="ha-add-another">${add('haAnotherTime','Add another time')}</div>${btn('Done','closeSheet2')}`;
    }
    if(S.sheet==='haAward'){
      const type=S.awk==='awards'?'award':'certificate',editing=S.haIndex>=0;
      body=`<h2>${editing?'Edit':type==='award'?'Add an':'Add a'} ${type}</h2>`+
        input('awT',type==='award'?'Award name':'Certificate name',S.aw.t,80)+input('awD','Short description',S.aw.d,120)+
        (editing?link('haDeleteAward','Remove '+type):'')+btn('Save '+type,'haSaveAward',{disabled:!S.aw.t.trim()});
    }
    return `<div class="scrim" data-act="closeSheet2"></div><div class="sheet ha-sheet" role="dialog" aria-label="Host setup"><div class="grab"></div>${body}</div>`;
  };
  document.addEventListener('change',e=>{
    const key=e.target.dataset.haTime;
    if(!key) return;
    S.tp[key]=Number(e.target.value);
    S.tp.b=Math.max(S.tp.a+2,S.tp.b);
    S.tp.err='';
    render();
  });
  const originalPhoto=A.sfPhoto, originalSubmit=A.hSubmitListing, originalLocationSave=A.mSave;
  function openService(index){
    S.sfMode='step';
    S.haServiceIndex=index;
    S.sf=index>=0?{...H().f.services[index]}:{img:'',title:'',desc:'',price:'',mins:60};
    S.haServiceScroll=0;
    go('hsvcform');
  }
  const start=A.becomeHost;
  A.becomeHost=()=>{
    start();
    if(S.screen!=='hstep') return;
    const draft=H().resume;
    if(!draft) return;
    delete H().resume;
    if(draft.screen==='hmap'){
      Object.assign(S,{hs:5,mq:draft.query,mpick:draft.place,mFor:'step'});
      go('hmap');
    } else {
      Object.assign(S,{hs:4,sfMode:'step',sf:draft.service,haServiceIndex:draft.index,haServiceScroll:draft.serviceScroll||0,haPhoto:draft.photo});
      go('hsvcform');
      if(draft.screen==='haGallery') go('haGallery');
    }
  };
  Object.assign(A,{
    haExit:()=>{
      const h=H();
      h.svc='draft';
      h.draftStep=S.hs||1;
      h.resume=S.screen==='hstep'?null:{
        screen:S.screen, service:S.sf, index:S.haServiceIndex, serviceScroll:document.querySelector('.ha-service-form')?.closest('main').scrollTop??S.haServiceScroll,
        photo:S.haPhoto, query:S.mq, place:S.mpick
      };
      S.haReview=false;
      toHostTab();
    },
    hStepLeave:()=>A.haExit(),
    haLanguage:()=>{ S.haLanguage=languages.find(l=>!(l in H().f.bio)); openSheet('haLanguage'); },
    haSelectLanguage:el=>{ S.haLanguage=el.dataset.l; render(); },
    haConfirmLanguage:()=>A.hLangAdd({dataset:{l:S.haLanguage}}),
    haDay:el=>{ S.hday=el.dataset.d; S.haAddingHours=false; S.tp=nextWindow(H().f.hours[S.hday]); openSheet('haHours'); },
    haAnotherTime:()=>{
      S.haAddingHours=true;
      render();
    },
    haHoursBack:()=>{
      if(S.haAddingHours&&H().f.hours[S.hday].length){ S.haAddingHours=false; S.tp=nextWindow(H().f.hours[S.hday]); render(); }
      else closeSheet();
    },
    haAddWindow:()=>{
      const {a,b}=S.tp, f=H().f, list=f.hours[S.hday];
      if(b-a<2) S.tp.err='A time window must be at least 2 hours.';
      else if(overlapAny(list,a,b)) S.tp.err='Chosen time slot overlaps with existing time slot.';
      else {
        list.push([a,b]);
        list.sort((x,y)=>x[0]-y[0]);
        if(f.paused) delete f.paused[S.hday];
        S.tp=nextWindow(list,b);
        S.haAddingHours=false;
      }
      render();
    },
    haToggle:el=>{
      const hours=H().f.hours,d=el.dataset.d;
      if(hours[d].length){ H().f.paused??={}; H().f.paused[d]=hours[d]; hours[d]=[]; }
      else if(H().f.paused?.[d]){ hours[d]=H().f.paused[d]; delete H().f.paused[d]; }
      else return A.haDay(el);
      render();
    },
    haAward:el=>{
      S.awk=el.dataset.k;
      S.haIndex=Number(el.dataset.i??-1);
      S.aw=S.haIndex<0?{t:'',d:''}:{...H().f[S.awk][S.haIndex]};
      openSheet('haAward');
    },
    haSaveAward:()=>{
      if(!S.aw.t.trim()) return;
      const list=H().f[S.awk];
      list[S.haIndex>=0?S.haIndex:list.length]={...S.aw};
      closeSheet();
    },
    haDeleteAward:()=>{ H().f[S.awk].splice(S.haIndex,1); closeSheet(); },
    haService:()=>openService(-1),
    haEditService:el=>openService(Number(el.dataset.i)),
    sfPhoto:el=>{
      if(S.sfMode!=='step') return originalPhoto(el);
      S.haPhoto=S.sf.img||photos[0];
      go('haGallery');
    },
    haCamera:()=>toast('Camera is simulated. Select a gallery photo.'),
    haPick:el=>{ S.haPhoto=el.dataset.m; render(); },
    haBackToService:()=>backTo('hsvcform','hsvcform'),
    haUsePhoto:()=>{ S.sf.img=S.haPhoto; A.haBackToService(); },
    haCloseService:()=>{ S.hs=4; backTo('hstep','hstep'); },
    haSaveService:el=>{
      if(!validService(S.sf)) return;
      const list=H().f.services;
      list[S.haServiceIndex>=0?S.haServiceIndex:list.length]={...S.sf,price:Number(S.sf.price)};
      A.haCloseService();
    },
    haBackToDetails:()=>{ S.hs=5; S.haSection='haMeeting'; backTo('hstep','hstep'); },
    mSave:el=>{
      if(S.mFor==='step'&&S.screen==='hmap'){
        S.haSection='haMeeting';
        if(S.hist.at(-1)!=='hstep') S.hist.push('hstep');
      }
      originalLocationSave(el);
    },
    hEditStep:el=>{ S.haReview=true; S.hs=Number(el.dataset.n); S.haSection=el.dataset.section||null; S.haDetailsScroll=0; back(); },
    hStepBack:()=>{
      if(S.haReview && validStep(S.hs)){ S.haReview=false; S.hs=5; go('hreview'); }
      else if(S.hs>1){ S.haReview=false; S.hs--; render(); }
      else { S.dialog='leaveStep'; render(); }
    },
    hNext:el=>{
      const n=S.hs, h=H();
      if(!validStep(n)) return toast(['Write at least 30 characters in English.','Add at least one time window.','Pick a category and a subcategory.','Add at least one service.','Complete your credentials, meeting point and experience.'][n-1],'err');
      if(scen.network==='offline') return toast('No internet connection. Your answers are kept, try again.','err');
      h.draftStep=Math.max(normalizeStep(h.draftStep),Math.min(5,n+1));
      if(h.svc==='none') h.svc='draft';
      if(S.haReview||n===5){ S.haReview=false; S.hs=5; go('hreview'); return; }
      S.hs=n+1; S.haDetailsScroll=0; render();
    },
    hSubmitListing:el=>{
      if(!validListing()) return toast('Complete all required sections first.','err');
      if(scen.network==='offline') return toast('You’re offline. Try again when connected.','err');
      originalSubmit(el);
      H().draftStep=5;
    }
  });
})();
