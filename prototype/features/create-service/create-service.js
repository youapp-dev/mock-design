(function () {
  const groups = {
    Sports: ['Pickleball', 'Personal Training', 'Other'],
    'Culinary Experiences': ['Coffee & Desserts Tours', 'Cooking & Dining', 'Tasting & Tours'],
    'Local Experiences': ['Photography', 'Guided', 'Cultural Activity', 'Education & Mentorship'],
  };
  const credentials = {
    awards: {label:'Award', singular:'award', add:'Add New Award'},
    certs: {label:'Certification', singular:'certificate', add:'Add New Certificate'},
  };
  const year = new Date().getFullYear();
  const years = Array.from({length:61}, (_, index) => year - index);
  const required = '<span class="cs-required" aria-hidden="true">*</span>';
  const error = message => message ? `<p class="cs-error" role="alert">${message}</p>` : '';
  const action = (label, name, icon, attrs = '', style = '') =>
    `<button type="button" class="cs-action ${style}" data-act="${name}" ${attrs}>${ic(icon)}${label}</button>`;
  const edit = (collection, index, label) => `<button type="button" class="iconbtn cs-edit" data-act="csEdit" data-k="${collection}" data-i="${index}" aria-label="Edit ${esc(label)}">${ic('edit')}</button>`;
  const heading = (label, hint, isRequired = false) => `<h2>${label} ${isRequired ? required : ''}</h2><p class="cs-hint">${hint}</p>`;
  const button = () => `<div class="cta cs-footer">${btn('Save','csSave')}</div>`;
  const screen = (title, body, footer = '', remove = '') =>
    `<div class="screen cs-screen">${statusBar()}${topBar(title, remove)}<main class="scroll pad16 cs-body">${body}</main>${footer}</div>`;
  const formErrors = draft => ({
    title: !draft.title.trim() && 'Please enter your title',
    since: draft.since && Number(draft.since) > year - 3 && 'A minimum of 3 years of experience is required',
    certs: !draft.certs.length && 'Please add at least 1 certification',
    services: !draft.services.length && 'Please add at least 1 service',
    locs: !draft.locs.length && 'Please tag at least 1 place',
  });

  function credentialRows(key) {
    const type = credentials[key];
    return S.csDraft[key].map((item,index) => `<div class="cs-row">${ic('file')}<div><b>${esc(item.t)}</b><p>${esc(item.d)}</p></div>${edit(key,index,item.t)}</div>`).join('') +
      action(type.add,'csEdit','plus',`data-k="${key}"`,'cs-outline');
  }

  function serviceRows(draft, editable) {
    return draft.services.map((item,index) => `<article class="cs-card"><div class="cs-row">${img(item.img,'')}<div><b>${esc(item.title)}</b>${fieldNoteEnabled && item.localTitle ? `<p dir="auto">${esc(item.localTitle)}</p>` : ''}<p>${rm(item.price)} / hour</p></div>${editable ? edit('services',index,item.title) : ''}</div><b>Description</b><p>${esc(item.desc)}</p>${fieldNoteEnabled && item.fieldNote ? `<b>Field note</b><p>${esc(item.fieldNote)}</p>` : ''}</article>`).join('');
  }

  V.csSetup = () => {
    const d = S.csDraft;
    if (!d) return screen('Create Service', action('Select Category','newSvc','chev'));
    const errors = S.csErrors ? formErrors(d) : {};
    const body = `<div class="cs-preview"><span>See how your profile will look</span><button class="link" data-act="csPreview">See Preview ${ic('chev')}</button></div>
      <div class="field"><label for="csHostTitle">Host Title ${required}</label><input class="input" id="csHostTitle" data-cs-field="title" maxlength="60" value="${esc(d.title)}" placeholder="Enter Host Title" aria-required="true">${error(errors.title)}</div>
      <div class="field"><label for="csYear">When did you start doing this?</label><p class="cs-hint">Requires a minimum of 3 years of experience</p><select class="input" id="csYear" data-cs-field="since"><option value="">Select Year</option>${years.map(y=>`<option ${String(y) === d.since ? 'selected' : ''}>${y}</option>`).join('')}</select>${error(errors.since)}</div>
      <section>${heading('Award','Showcase your recognitions to build customer trust.')}${credentialRows('awards')}</section>
      <section>${heading('Certification','Showcase your qualifications. You need at least one certification.',true)}${credentialRows('certs')}${error(errors.certs)}</section>
      <section>${heading('Services','Customise your service offerings and prices',true)}${serviceRows(d,true)}${action('Add Service','csEdit','plus','data-k="services"')}${error(errors.services)}</section>
      <section>${heading('Service Locations','Tag places where you offer this service',true)}
        ${d.locs.map((place,index)=>`<div class="cs-card cs-row">${img('map','')}<div><b>${esc(place[0])}</b><p>${esc(place[1])}</p></div>${edit('locs',index,place[0])}</div>`).join('')}
        ${action('Tag places','csEdit','pin','data-k="locs"')}${error(errors.locs)}</section>`;
    return screen(d.category,body,button(), d.id ? '<button class="link cs-delete" data-act="csAskDelete" data-k="listing">Delete</button>' : '');
  };

  V.csCredential = () => {
    const {key,index,value,showErrors} = S.csItem;
    const type = credentials[key];
    const body = `<div class="field"><label for="csCredentialTitle">${type.label} Title ${key === 'certs' ? required : ''}</label><input class="input" id="csCredentialTitle" data-cs-field="t" maxlength="80" value="${esc(value.t)}" placeholder="Enter ${type.label} Title">${error(showErrors && !value.t.trim() && `Please enter ${type.singular} title`)}</div>
      <div class="field"><label for="csCredentialDescription">${type.label} Description ${key === 'certs' ? required : ''}</label><textarea class="input" id="csCredentialDescription" data-cs-field="d" maxlength="240" placeholder="Enter ${type.label} Description">${esc(value.d)}</textarea>${error(showErrors && !value.d.trim() && `Please enter ${type.singular} description`)}</div>`;
    return screen(type.label,body,`<div class="cta cs-footer">${btn('Save','csCredentialSave')}</div>`, index >= 0 ? '<button class="link cs-delete" data-act="csAskDelete">Delete</button>' : '');
  };

  V.csPreview = () => {
    const d = S.csDraft;
    const profile = C6().prof;
    return screen('Preview', `<div class="cs-row">${img(profile.media[0]?.k || 'avatar','')}<div><h2>${esc(profile.name)}</h2><p>${esc(d.title || d.category)}${d.since ? ` · Since ${d.since}` : ''}</p></div></div>${serviceRows(d,false)}
      ${[...d.awards,...d.certs].map(item=>`<div class="cs-row">${ic('file')}<div><b>${esc(item.t)}</b><p>${esc(item.d)}</p></div></div>`).join('')}
      ${d.locs.map(place=>`<div class="cs-row">${ic('pin')}<div><b>${esc(place[0])}</b><p>${esc(place[1])}</p></div></div>`).join('')}`);
  };

  const serviceForm = V.hsvcform;
  V.hsvcform = () => {
    const html = serviceForm();
    return S.sfMode === 'category' ? html.replace('Create Service', S.csItem.index >= 0 ? 'Edit Service' : 'Add Service').replace(/>Create Service<\/button>/,'>Save</button>') : html;
  };

  const location = V.hmap;
  const servicePlaces = [['Semarang','No. 84, St Sompok Baru, Lamper Kidul, South Semarang District, Central Java'], ...PLACES];
  V.hmap = () => {
    if (S.mFor !== 'serviceCategory') return location();
    const query = (S.mq || '').trim().toLowerCase();
    const list = servicePlaces.filter(place => place.join(' ').toLowerCase().includes(query));
    const selected = servicePlaces.find(place => place[0] === S.mpick);
    return screen('Location',`<section>${heading('Can you point the exact location on the map?','Pin the precise spot so participants can easily find the service.')}
      <label class="search cs-search">${ic('search')}<input id="mq" data-model="mq" value="${esc(S.mq || '')}" placeholder="Search" aria-label="Search places"></label>
      <div class="mapbox cs-map">${img('map','Map')}<button class="iconbtn" data-act="mPick" data-n="Semarang" aria-label="Use simulated current location">${ic('locate7')}</button></div>
      ${selected && !query ? `<div class="cs-card cs-row">${ic('pin')}<div><b>${esc(selected[0])}</b><p>${esc(selected[1])}</p></div></div>` : ''}
      ${query || !selected ? list.map(place=>`<button class="radrow" data-act="mPick" data-n="${esc(place[0])}" aria-pressed="${S.mpick === place[0]}"><span><b>${esc(place[0])}</b><small>${esc(place[1])}</small></span><i class="${S.mpick === place[0] ? 'on' : ''}"></i></button>`).join('') || '<p role="status">No places found.</p>' : ''}</section>`,
      `<div class="cta cs-footer">${btn('Save','mSave',{disabled:!selected})}</div>`);
  };

  const overlays = overlayHTML;
  overlayHTML = () => {
    const html = overlays();
    if (S.sheet === 'csCategories') {
      const categories = Object.entries(groups).map(([group,names])=>`<section><h2>${esc(group)}</h2>${names.map(name=>action(esc(name),'csChoose','',`data-k="${esc(name)}"`)).join('')}</section>`).join('');
      return html + `<div class="scrim anim" data-act="closeSheet2"></div><div class="sheet anim cs-category-sheet" role="dialog" aria-labelledby="csCategoryTitle"><div class="grab" aria-hidden="true"></div><h2 id="csCategoryTitle" class="t-headline">Select Category</h2><div class="cs-categories">${categories}</div></div>`;
    }
    if (S.dialog === 'csDelete') {
      const label = S.csDeleteListing ? 'Service' : S.csItem.key === 'awards' ? 'Award' : 'Certificate';
      return html + modal7(`Delete ${label}?`,`Are you sure you want to delete this ${label.toLowerCase()}?`,[
        ['Cancel','csCancelDelete'],['Delete','csDelete','red'],
      ]);
    }
    return html;
  };

  const emptyDraft = category => ({category,title:'',since:'',awards:[],certs:[],services:[],locs:[]});
  function start() {
    S.csDraft = null;
    S.csErrors = false;
    openSheet('csCategories');
  }
  A.newSvc = start;
  A.newSvcInCat = start;
  A.csChoose = button => {
    S.csDraft = emptyDraft(button.dataset.k);
    go('csSetup');
  };
  A.csPreview = () => go('csPreview');
  A.csEdit = button => {
    const {k:key,i} = button.dataset;
    const index = i === undefined ? -1 : Number(i);
    const current = S.csDraft[key][index];
    S.csItem = {key,index,value:{...(current || {t:'',d:''})},showErrors:false};
    if (key === 'services') {
      S.sf = current ? {...current,price:String(current.price)} : {img:'',title:'',desc:'',mins:60,price:''};
      S.sfMode = 'category';
      go('hsvcform');
    } else if (key === 'locs') {
      S.mq = '';
      S.mpick = current?.[0] || 'Semarang';
      S.mFor = 'serviceCategory';
      go('hmap');
    } else go('csCredential');
  };

  function saveItem(item) {
    const {key,index} = S.csItem;
    const list = S.csDraft[key];
    if (index < 0) list.push(item);
    else list[index] = item;
    back();
  }
  A.csCredentialSave = () => {
    const {value} = S.csItem;
    const item = {t:value.t.trim(),d:value.d.trim()};
    if (!item.t || !item.d) {
      S.csItem.showErrors = true;
      render();
      return;
    }
    saveItem(item);
  };
  const saveService = A.sfSave;
  A.sfSave = button => {
    if (S.sfMode !== 'category') return saveService(button);
    const service = {...S.sf,title:S.sf.title.trim(),desc:S.sf.desc.trim(),...fieldNoteData(S.sf.fieldNote),...localTitleData(S.sf.localTitle),price:Number(S.sf.price)};
    if (!service.img || !service.title || !service.desc || !Number.isFinite(service.price) || service.price <= 0) {
      toast('Fill in the photo, title, description and valid price.','err');
      return;
    }
    saveItem(service);
  };
  const saveLocation = A.mSave;
  A.mSave = button => {
    if (S.mFor !== 'serviceCategory') return saveLocation(button);
    const place = servicePlaces.find(item=>item[0] === S.mpick);
    if (!place) return;
    if (S.csDraft.locs.some((item,index)=>index !== S.csItem.index && item[0] === place[0])) {
      toast('That location is already added.','err');
      return;
    }
    saveItem(place);
  };

  A.csSave = () => {
    const d = S.csDraft;
    if (Object.values(formErrors(d)).some(Boolean)) {
      const offset = document.querySelector('.cs-body').scrollTop;
      S.csErrors = true;
      render();
      document.querySelector('.cs-body').scrollTop = offset;
      document.querySelector('.cs-error')?.scrollIntoView({block:'nearest'});
      return;
    }
    if (scen.network === 'offline') {
      toast('No internet connection. Your changes are kept. Try again.','err');
      return;
    }
    const listings = H().listings;
    const first = d.services[0];
    const old = listings.findIndex(item=>item.id === d.id);
    const saved = {...first,id:d.id || 'CS'+nid(),createdAt:listings[old]?.createdAt || Date.now(),kind:'service',status:'review',cat:d.category,profile:structuredClone(d)};
    if (old >= 0) listings[old] = saved;
    else listings.unshift(saved);
    S.csDraft = null;
    back();
    if (S.screen !== '__back') toast('Service submitted for review.');
  };
  A.csAskDelete = button => {
    S.csDeleteListing = button.dataset.k === 'listing';
    S.dialog = 'csDelete';
    render();
  };
  A.csCancelDelete = () => { S.dialog = null; render(); };
  A.csDelete = () => {
    if (S.csDeleteListing) {
      const listings = H().listings;
      const index = listings.findIndex(item=>item.id === S.csDraft.id);
      if (index >= 0) listings.splice(index,1);
    } else {
      const {key,index} = S.csItem;
      S.csDraft[key].splice(index,1);
    }
    back();
  };

  const editService = A.editSvc;
  A.editSvc = button => {
    const listing = H().listings.find(item=>item.id === button.dataset.id);
    if (!listing?.profile) return editService(button);
    S.csDraft = {...structuredClone(listing.profile),id:listing.id};
    S.csErrors = false;
    go('csSetup');
  };
  const openListing = A.openListing;
  A.openListing = button => {
    if (H().listings.find(item=>item.id === button.dataset.id)?.profile) A.editSvc(button);
    else openListing(button);
  };

  appEntryRoutes.actNewSvc = (open, context) => {
    open('csSetup',context);
    S.hist = ['__back'];
    start();
  };
  appEntryRoutes.serviceListing = (open, context, id) => {
    open('csSetup',context);
    S.hist = ['__back'];
    A.editSvc({dataset:{id}});
    S.hist = ['__back'];
  };
  appEntryRoutes.hostActivityListing = (open, context, id) => {
    const activity = mineById(id);
    if (!activity) return open('actmine',context);
    S.actId = activity.id;
    open('actd',context);
  };
  window.__createServiceListings = () => [
    ...H().listings.filter(item=>item.profile),
    ...AV.mine.filter(item=>item.createdAt).map(item=>({...item,kind:'activity'})),
  ].sort((a,b)=>b.createdAt - a.createdAt).map(item=>({
    id:item.id,kind:item.kind,title:item.title,price:item.price,status:item.status,image:IMG[item.img],
  }));

  function update(event) {
    const key = event.target.dataset.csField;
    if (!key) return;
    const model = S.screen === 'csCredential' ? S.csItem.value : S.csDraft;
    model[key] = event.target.value;
  }
  document.addEventListener('input',update);
  document.addEventListener('change',update);
})();
