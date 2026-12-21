// First-service application. Approved hosts keep the separate service editor.
(() => {
  if ((prototypeParams.get('release') || prototypeVersion) !== '3.5.0') return;

  const names = ['About you','Availability','Category','Host profile','Service','Credentials','Location'];
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const languages = ['Bahasa Melayu','Bahasa Indonesia','中文 (简体)'];
  const photos = ['act5','exp3','act3','act4','act6','svc2','gal1','exp1','svc3'];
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
  function screen(n,title,body,footer,prev='back') {
    const progress = n ? `<div class="ha-progress" role="progressbar" aria-label="Step" aria-valuemin="1" aria-valuemax="7" aria-valuenow="${n}">${names.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>` : '';
    return `<div class="screen ha">${statusBar()}
      <header><button class="iconbtn" data-act="${prev}" aria-label="Back">${ic('back')}</button><b>${title}</b>${n?link('haExit','Save & exit'):''}</header>${progress}
      <main class="scroll">${body}</main>
      <div class="cta">${n && S.screen==='hstep' && H().svc==='draft'?`<small>${ic('check')} Saved</small>`:''}${footer}</div></div>`;
  }

  function about(f) {
    const value=f.bio[f.lang];
    return hero('act1',img('hostbig')+'Elsa Japasal')+`<h1>Introduce yourself</h1>
      <p>Tell guests what they can learn from you.</p>
      <div class="ha-tabs">${Object.keys(f.bio).map(l=>link('hLang',l,`data-l="${l}" aria-pressed="${l===f.lang}"`)).join('')}
      ${languages.some(l=>!(l in f.bio))?add('haLanguage','Language'):''}</div>
      <textarea class="input" aria-label="${f.lang} bio" id="hBio" data-model="hBio" maxlength="500" placeholder="Write your introduction">${esc(value)}</textarea>
      ${line(`<small>${f.lang==='English'?'Minimum 30 characters':'Optional translation'}</small>`,`<small id="hBioN">${value.length}/500</small>`)}
      <details><summary>${ic('person')} Preview profile ${ic('chev')}</summary>${profile()}<p id="hBioPrev">${esc(f.bio.English||'Your intro shows here.')}</p></details>`;
  }
  function availability(f) {
    return '<h1>Weekly hours</h1><p>Set time windows of at least 2 hours. Times are shown in Kuala Lumpur time.</p>'+
      DAYS7.map((d,i)=>{
        const on=!!f.hours[d].length;
        return `<div class="ha-day"><button data-act="haDay" data-d="${d}"><b>${days[i]}</b><span>${on?slots(d):'Closed'}</span></button>
          <button class="ha-switch" role="switch" aria-label="${days[i]}" aria-checked="${on}" data-act="haToggle" data-d="${d}"><i></i></button></div>`;
      }).join('')+add('haChooseDay','Add time window');
  }
  function category(f) {
    const covers=['mer3','act4','act5'];
    return '<h1>What will you host?</h1>'+Object.keys(HCATS).map((c,i)=>
      `<button class="ha-hero ha-cat" data-act="hCat" data-c="${c}" aria-pressed="${c===f.cat}">${img(covers[i])}<b>${c}${ic(c===f.cat?'check':'chev')}</b></button>`).join('')+
      (f.cat?`<h3>${f.cat}</h3>${HCATS[f.cat].map(s=>`<button class="ha-choice" data-act="hSub" data-s="${s}" aria-pressed="${s===f.sub}">${s}${s===f.sub?ic('check'):''}</button>`).join('')}`:'');
  }
  function experience(f) {
    return '<h1>Your experience</h1>'+input('hTitle','Host title',f.title,40,'Photography guide')+
      `<h3>When did you start?</h3><button class="ha-year" data-act="hSince">${f.since||'Select year'}${ic('cal')}</button>
      <p>Guests will see your title and years of experience.</p>
      <section><h3>Guest preview</h3>${img(f.services[0]?.img||'act5')}${profile()}
      <b>${esc(f.title||'Your host title')}</b>${f.since?`<small>Since ${f.since} · ${2026-f.since} years of experience</small>`:''}</section>`;
  }
  function services(f) {
    return '<h1>Your services</h1>'+f.services.map((s,i)=>hero(s.img,esc(s.title))+
      line(`<b>${s.mins} minutes</b>`,link('haEditService','Edit',`data-i="${i}"`)+link('hRmSvc','Remove',`data-i="${i}"`))+
      `<p>${esc(s.desc)}</p>`+line('Price per hour',RM(s.price))+line('You earn per hour',RM(earn(s.price)))).join('')+
      (!f.services.length?'<p>Add a photo, describe your service and set your hourly rate.</p>':'')+add('haService','Add service');
  }
  function credentials(f) {
    return '<h1>Your credentials</h1><p>Add at least one award and one certificate.</p>'+['awards','certs'].map(k=>{
      const t=k==='awards'?'award':'certificate';
      return `<h3>${k==='awards'?'Awards':'Certificates'}</h3>`+f[k].map((item,i)=>row(k==='awards'?'star':'file',item.t,item.d,link('haAward','Edit',`data-k="${k}" data-i="${i}"`))).join('')+add('haAward','Add '+t,`data-k="${k}"`);
    }).join('');
  }
  function locations(f) {
    const place=f.locs[0];
    return '<h1>Meeting point</h1>'+(place?hero(place[0]==='KLCC Park'?'act1':f.services[0]?.img,esc(place[0])):'')+
      '<p>Choose where you’ll meet your guests.</p>'+f.locs.map(([t,d],i)=>row('pin',t,d,link('hRmLoc',ic('close'),`data-i="${i}" aria-label="Remove ${esc(t)}"`))).join('')+
      add('hAddLoc','Add location')+(place?`<section><h3>Guest preview</h3><b>Meet at ${esc(place[0])}</b>${DAYS7.filter(d=>f.hours[d].length).map(d=>`<small>${d} · ${slots(d)}</small>`).join('')}</section>`:'');
  }
  const steps=[about,availability,category,experience,services,credentials,locations];
  V.hstep=()=>{
    const n=S.hs||1;
    return screen(n,names[n-1],steps[n-1](H().f),btn(S.haReview?'Return to review':n===7?'Review listing':'Next','hNext',{disabled:!stepValid(n)}),'hStepBack');
  };
  const originalForm=V.hsvcform, originalMap=V.hmap;
  V.hsvcform=()=>{
    if(S.sfMode!=='step') return originalForm();
    const s=S.sf;
    if(S.haPrice){
      const price=Number(s.price), total=Math.round(price*100*s.mins/60)/100;
      const valid=/^\d+(\.\d{1,2})?$/.test(s.price) && price>0 && Number.isFinite(total);
      const body=`<h1>Set your rate</h1><div class="ha-profile ha-service-thumb">${img(s.img)}<div><b>${esc(s.title)}</b><small>${friendlyDuration(s.mins)}</small></div></div>
        <h3>Duration</h3><div class="ha-options">${[60,90,120].map(m=>`<button data-act="sfMins" data-m="${m}" aria-pressed="${s.mins===m}">${m} min</button>`).join('')}</div>
        <label>Rate per guest, per hour (RM)<input class="input" inputmode="decimal" id="sfP" data-model="sfP" maxlength="10" value="${esc(s.price)}"></label>
        ${valid?`<small>You earn ${RM(earn(price))} per hour after the 30% fee.</small>
        <section aria-live="polite"><h3>Example · ${s.mins}-minute booking</h3>
        ${line('Guest pays',RM(total))}${line('YouApp fee · 30%','− '+RM(total-earn(total)))}${line('<b>You earn</b>',`<b>${RM(earn(total))}</b>`)}</section>`:'<p>Enter a positive hourly rate with up to two decimal places.</p>'}`;
      return screen(5,'Pricing',body,btn('Save service','haSaveService',{disabled:!valid}),'haDetails');
    }
    return screen(5,'Create service',`<button class="ha-photo" data-act="sfPhoto">${s.img?img(s.img)+'<span>Change photo</span>':ic('camera')+' Add photo'}</button>`+
      input('sfT','Service title',s.title,60,'Name your service')+input('sfLocalTitle','Local language title · Optional',s.localTitle,60,'Add a translated title')+
      input('sfD','Description',s.desc,200,'What will guests do?',true)+input('sfNote','Field note · Optional',s.fieldNote,300,'What should guests bring?'),
      btn('Continue to pricing','haPricing',{disabled:!s.img||!s.title.trim()||!s.desc.trim()}),'haCloseService');
  };
  const friendlyDuration=m=>m===120?'2 hours':m===60?'1 hour':'90 minutes';
  V.haGallery=()=>screen(5,'Add photo',`<h1>Service photo</h1>${hero(S.haPhoto,'')}
    <div class="ha-tabs"><b>Photo gallery</b>${link('haCamera','Camera')}</div>
    <div class="ha-grid">${photos.map((k,i)=>`<button aria-label="Photo ${i+1}" aria-pressed="${S.haPhoto===k}" data-act="haPick" data-m="${k}">${img(k)}</button>`).join('')}</div>`,btn('Use photo','haUsePhoto'));
  V.hmap=()=>{
    if(S.mFor!=='step') return originalMap();
    const places=PLACES.filter(p=>p.join(' ').toLowerCase().includes(S.mq.trim().toLowerCase()));
    return screen(7,'Select location',`<input class="input" id="mq" data-model="mq" aria-label="Search locations" value="${esc(S.mq)}" placeholder="Search">
      <div class="ha-map"><img src="../features/host-application/meeting-point.svg" alt=""><small>${esc(S.mpick||"Select a location")} · Simulated map</small></div>
      ${places.map(([t,d])=>`<button class="ha-choice" data-act="mPick" data-n="${esc(t)}" aria-pressed="${S.mpick===t}"><span>${esc(t)}<small>${esc(d)}</small></span>${S.mpick===t?ic('check'):''}</button>`).join('')||'<p>No places found. Try KLCC.</p>'}`,
      btn('Save location','mSave',{disabled:!places.some(([name])=>name===S.mpick)}));
  };
  V.hreview=()=>{
    const f=H().f, edit=n=>link('hEditStep','Edit',`data-n="${n}" aria-label="Edit ${names[n-1]}"`);
    const body=f.services.map((s,i)=>hero(s.img,esc(s.title))+(i?'':profile())+
      line(`<b>${RM(s.price)} / hour · ${s.mins} min</b>`,edit(5))+`<p>${esc(s.desc)}</p>`).join('')+
      row('cal','Weekly hours',DAYS7.filter(d=>f.hours[d].length).map(d=>d+' '+slots(d).replaceAll('\n','\n        ')).join('\n'),edit(2))+
      f.locs.map(([t,d])=>row('pin',t,d,edit(7))).join('')+row('person',f.title,'Since '+f.since,edit(4))+
      row('file',f.cat,f.sub,edit(3))+row('star','Credentials',[...f.awards,...f.certs].map(a=>a.t+' · '+a.d).join(', '),edit(6))+
      row('person','About the host',f.bio.English,edit(1));
    return screen(0,'Listing Review',body,btn('Submit for review','hSubmitListing',{disabled:!steps.every((_,i)=>stepValid(i+1))}));
  };

  const oldOverlay=overlayHTML;
  overlayHTML=()=>{
    if(S.screen!=='hstep'||!S.sheet?.startsWith('ha')) return oldOverlay();
    const f=H().f, d=S.hday, title=days[DAYS7.indexOf(d)];
    let body='';
    if(S.sheet==='haLanguage') body='<h2>Add a language</h2>'+languages.filter(l=>!(l in f.bio)).map(l=>link('haSelectLanguage',l+(l===S.haLanguage?' ✓':''),`data-l="${l}"`)).join('')+btn('Add '+S.haLanguage,'haConfirmLanguage');
    if(S.sheet==='haChooseDay') body='<h2>Choose a day</h2>'+days.map((day,i)=>link('haDay',day,`data-d="${DAYS7[i]}"`)).join('');
    if(S.sheet==='haHours'){
      const {a,b,err}=S.tp;
      const choices=(value,start)=>Array.from({length:17},(_,i)=>i+6).filter(t=>start?t<=20:t>=(a??6)+2)
        .map(t=>`<option value="${t}" ${value===t?'selected':''}>${hh(t)}</option>`).join('');
      body=`<h2>${title}</h2>${f.hours[d].map(([x,y],i)=>line(hh(x)+' – '+hh(y),link('hRmTime','Remove',`data-i="${i}"`))).join('')}
        <p>Choose a window of at least 2 hours.</p><div class="ha-options">
        <label>Start time<select data-ha-time="a">${choices(a,true)}</select></label>
        <label>End time<select data-ha-time="b">${choices(b,false)}</select></label></div>
        ${line('Available',`<b>${b-a} hours</b>`)}${err?`<p role="alert">${esc(err)}</p>`:''}${btn('Save time','hTimeSave')}`;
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
  const originalNext=A.hNext, originalPhoto=A.sfPhoto, originalSubmit=A.hSubmitListing;
  function openService(index){
    S.sfMode='step';
    S.haServiceIndex=index;
    S.sf=index>=0?{...H().f.services[index]}:{img:'',title:'',desc:'',price:'',mins:60};
    S.haPrice=false;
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
      Object.assign(S,{mq:draft.query,mpick:draft.place,mFor:'step'});
      go('hmap');
    } else {
      Object.assign(S,{sfMode:'step',sf:draft.service,haServiceIndex:draft.index,haPrice:draft.price,haPhoto:draft.photo});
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
        screen:S.screen, service:S.sf, index:S.haServiceIndex, price:S.haPrice,
        photo:S.haPhoto, query:S.mq, place:S.mpick
      };
      S.haReview=false;
      toHostTab();
    },
    hStepLeave:()=>A.haExit(),
    haLanguage:()=>{ S.haLanguage=languages.find(l=>!(l in H().f.bio)); openSheet('haLanguage'); },
    haSelectLanguage:el=>{ S.haLanguage=el.dataset.l; render(); },
    haConfirmLanguage:()=>A.hLangAdd({dataset:{l:S.haLanguage}}),
    haChooseDay:()=>openSheet('haChooseDay'),
    haDay:el=>{ S.hday=el.dataset.d; S.tp={a:10,b:12,err:''}; openSheet('haHours'); },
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
    haUsePhoto:()=>{ S.sf.img=S.haPhoto; back(); },
    haPricing:el=>{
      if(el.hasAttribute('aria-disabled')) return toast('Add a photo, title and description.','err');
      S.haPrice=true; render();
    },
    haDetails:()=>{ S.haPrice=false; render(); },
    haCloseService:()=>back(),
    haSaveService:el=>{
      if(el.hasAttribute('aria-disabled')) return;
      const list=H().f.services;
      list[S.haServiceIndex>=0?S.haServiceIndex:list.length]={...S.sf,price:Number(S.sf.price)};
      S.haPrice=false; back();
    },
    hEditStep:el=>{ S.haReview=true; S.hs=Number(el.dataset.n); back(); },
    hStepBack:()=>{
      if(S.haReview && stepValid(S.hs)){ S.haReview=false; S.hs=7; go('hreview'); }
      else if(S.hs>1){ S.haReview=false; S.hs--; render(); }
      else { S.dialog='leaveStep'; render(); }
    },
    hNext:el=>{
      if(!S.haReview||!stepValid(S.hs)||scen.network==='offline') return originalNext(el);
      S.haReview=false; S.hs=7; go('hreview');
    },
    hSubmitListing:el=>{
      if(!steps.every((_,i)=>stepValid(i+1))) return toast('Complete all required sections first.','err');
      if(scen.network==='offline') return toast('You’re offline. Try again when connected.','err');
      originalSubmit(el);
    }
  });
})();
