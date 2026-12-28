/* Shared by Discover and YouPage. Only the prototype session owns this data. */
(() => {
  const params = new URLSearchParams(location.search);
  if (!['3.4.0','3.5.0'].includes(prototypeRelease) || params.get('scenario') === 'feature-trip') return;
  const wallet = location.pathname.includes('/wallet2/');
  const session = () => window.parent.__merchantSession ||= {
    stores:new Map(), requests:new Map(), active:null, serial:1001
  };
  const record = p => ({
    id:p.id, name:p.name, address:p.full || p.addr || p.type, image:IMG[p.img], rate:p.cb || 0
  });
  const labels = {pending:'In review', approved:'Approved', changes:'Needs changes', declined:'Declined',
    waiting:'Awaiting owner', timeout:'No response', withdrawn:'Withdrawn', revoked:'Access removed'};
  const button = (action,label,key='',style='ml-link') =>
    `<button type="button" class="${style}" data-act="merchantAction" data-op="${action}" data-key="${esc(key)}">${label}</button>`;
  const card = (item,subtitle,op,key=item.id,active=false) => {
    const image = item.image ? `<img src="${esc(item.image)}" alt="">` : `<i>${ic('store')}</i>`;
    const html = `${image}<span><b>${esc(item.name)}</b><small>${esc(subtitle)}</small></span>${active?'<em>Active</em>':''}`;
    return op ? button(op,html+ic('chev'),key,'ml-item') : `<div class="ml-item">${html}</div>`;
  };
  const input = (key,title,type='text',attrs='') =>
    `<label>${title}<input name="${key}" type="${type}" value="${esc(flow.data[key] || '')}" required ${attrs}></label>`;
  const radio = (key,value,title,desc) =>
    `<label class="ml-choice"><input type="radio" name="${key}" value="${value}" ${flow.data[key]===value?'checked':''} required>
      <span><b>${title}</b><small>${desc}</small></span></label>`;
  const note = text => `<div class="ml-note">${text}</div>`;
  const line = (title,value) => `<div class="ml-line"><span>${title}</span><b>${esc(value)}</b></div>`;
  const primary = (op,title,key) => button(op,title,key,'btn btn-primary');
  const fieldFile = (key,title) => flow.data[key]
    ? note(`${title} attached · ${button('remove','Remove',key)}`)
    : button('attach',ic('plus')+' Add sample '+title.toLowerCase(),key,'btn btn-secondary');
  const hubLink = () => primary('business','View my merchants');
  const myStores = () => {
    const list = [...session().stores.values()];
    if (wallet && isMerch()) {
      const shop = OWN_SHOP();
      list.unshift({id:'own',name:shop.name,image:HS_IMG[shop.img],address:shop.reg,role:'Owner'});
    }
    return list;
  };
  const isManaged = item => item.id === 'px-noodle' || session().managed === item.id;
  const fetchPlaces = () => MX.feedMerchants().map(record);
  let flow;
  function open(item,mode) {
    const req = session().requests.get(item.id);
    const request = req && (mode==='status' || !['withdrawn','revoked'].includes(req.status)) ? req : null;
    const kind = request?.kind || (isManaged(item)?'Access':'Claim');
    flow = {item,kind,request,data:{role:'Owner',access:'Manager',method:item.id==='px-kopi'?'email':'document',...request?.data},steps:[]};
    flow.page = mode || (request?'status':kind==='Access'?'access':'role');
    if(request)session().latest=item.id;
    if (S.screen==='listingClaim') render();
    else go('listingClaim');
  }
  function next(page) {
    if (page !== flow.page) flow.steps.push(flow.page);
    flow.page = page;
    render();
    document.querySelector('.ml-flow .scroll')?.scrollTo(0,0);
  }
  function toBusiness() {
    if (wallet) {
      S.bizRole='merchant';
      if (S.screen==='listingClaim') return back();
      render();
    } else window.parent.__bridge('a30','business',{merchant:true});
  }
  function startAdd(query='') {
    if (!wallet && isGuest()) return openSheet('loginGuest');
    if (!wallet && kyc()!=='approved') return A.kycGate({dataset:{from:'merchant'}});
    window.parent.__openMerchantApplication(query);
  }
  const storefront = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 11v9.5h16V11M2 8.5 4 3h16l2 5.5c.5 3-3.6 4.4-5 1.1-1.1 3.2-4.2 2.8-5 0-.9 2.8-4 3.2-5 0C5.6 12.9 1.5 11.5 2 8.5ZM10 20.5v-6h4v6M8.2 3 7 9.6M15.8 3 17 9.6"/>
  </svg>`;
  function businessRow(p) {
    const req = session().requests.get(p.id);
    const mine = session().stores.has(p.id);
    const pending = req && !['withdrawn','revoked'].includes(req.status);
    let label = 'Claim this business';
    let state = '';
    if (mine) {
      label = 'Manage merchant';
    } else if (pending) {
      label = 'View request';
      state = labels[req.status];
    } else if (isManaged(p)) {
      label = 'Request access';
      state = 'Already managed';
    }
    const content = `${storefront}<span>${label}${state ? `<small>${state}</small>` : ''}</span>${ic('chev')}`;
    return button('claim',content,p.id,'mx-ir ml-claim');
  }
  function hub() {
    const stores = myStores();
    const requests = [...session().requests.values()].filter(r=>!['approved','revoked','withdrawn'].includes(r.status));
    const active = stores.find(x=>x.id===session().active) || stores[0];
    if (active) session().active=active.id;
    const rows = stores.map(x=>card(x,x.role+' · '+x.address,'select',x.id,x===active)).join('');
    const title = `<div class="ml-head"><h2>My merchants${stores.length?' ('+stores.length+')':''}</h2>${button('new',ic('plus')+' Add merchant')}</div>`;
    const actions = `<div class="ml-head"><h3>Requests</h3>${button('history','History')}</div>`;
    const pending = requests.map(r=>card(r.item,r.kind+' · '+labels[r.status],'track')).join('');
    const find = button('find',ic('search')+' Find an existing merchant');
    const picker = active ? card(active,active.role+' · Switch merchant','switch') : '';
    const switcher = S.merchantPicker ? `<div class="ml-shade" data-act="merchantAction" data-op="cancelSwitch"></div>
      <div class="ml-sheet" role="dialog" aria-modal="true" aria-label="Switch merchant">
        <div class="ml-head"><h2>Switch merchant</h2>${button('cancelSwitch','Done')}</div>${rows}${button('new',ic('plus')+' Add merchant','','btn btn-secondary')}
      </div>` : '';
    const empty = !stores.length && !requests.length;
    const body = empty ? `<div class="ml-empty"><div>${ic('store')}</div><h2>Add your first merchant</h2>
      <p>Register a new business or find your existing listing to request access.</p></div>${primary('new','Add merchant')}` :
      `${picker}${title}${rows || note('Approved merchants will appear here.')}${actions}${pending || '<small>No open requests.</small>'}`;
    return `<div class="ml-hub">${body}${find}${empty && session().requests.size ? button('history','Request history'):''}</div>${switcher}`;
  }

  function requestStatus(r) {
    const {item,kind,status,ref} = r;
    const desc = {
      pending:'We’ll let you know in the app and by email when your review is complete.',
      waiting:'We asked the current owner for access. If they don’t respond in 3 days, you can request a manual review.',
      approved:'You can now manage this location in Business. The listing and its reviews stay together.',
      changes:r.data.transfer?'The owner agreed to your request. Confirm your ownership with a current business document before we transfer access.':kind==='Application'?'Please include the unit number in your business address.':'Please provide a current document that shows this branch’s name and full address.',
      declined:'We couldn’t confirm your authority to manage this location. You can ask for a manual review with more evidence.',
      timeout:'The owner hasn’t replied. You can ask YouApp to check your evidence.',
      withdrawn:'We stopped reviewing your request. You can start a new one later.',
      revoked:'You no longer have access to this branch. Contact support if you believe this is a mistake.'
    };
    return `<div class="owner-status"><h1>${kind} ${labels[status].toLowerCase()}</h1><p>${desc[status]}</p></div>
      ${card(item,item.address)}${line('Reference',ref)}${line('Status',labels[status])}
      ${line('Role',r.data.accessRole || r.data.role || 'Owner')}
      ${status==='changes'?primary('revise','Update details'):''}
      ${['declined','timeout'].includes(status)?primary('appeal','Request a review'):''}
      ${['pending','waiting','changes','timeout'].includes(status)?button('withdraw','Withdraw request'):''}
      ${['declined','revoked'].includes(status)?button('help','Contact support'):''}`;
  }
  function screen() {
    const {item,page,data:d,kind,request:r} = flow;
    const summary = card(item,item.address);
    const title = kind==='Access'?'Request access':kind==='Application'?'Merchant application':'Claim merchant';
    const consent = text=>`<label class="ml-check"><input type="checkbox" name="consent" required ${d.consent?'checked':''}>${text}</label>`;
    let body='',cta='',second='';
    switch (page) {
      case 'notice':
        body='<h1>Notifications</h1>'+card(item,kind+' · '+labels[r.status]+' · Just now','track');
        break;
      case 'ownerInbox':
        body=note('Preview · Current owner')+summary+`<h1>${esc(d.name)} requested access</h1>
          <p>${esc(d.message)}</p>`+line('Requested role',d.access)+
          note(d.access==='Manager'?'Managers can update this listing and reply to reviews. You keep ownership.':
          'YouApp will verify ownership before transferring this listing. Until then, your access stays active.');
        second=primary('allow',d.access==='Owner'?'Allow verification':'Approve access')+button('deny','Decline request');
        break;
      case 'history':
        body = '<h1>Request history</h1>'+[...session().requests.values()].reverse().map(x=>card(x.item,x.ref+' · '+labels[x.status],'track')).join('');
        break;
      case 'role':
      case 'access':
        body = summary + (page==='role'
          ? `<h1>Is this your location?</h1><p>Choose your role for this branch.</p>
            ${radio('role','Owner','Owner','I own this business.')}
            ${radio('role','Representative','Authorised representative','I have permission to act for the owner.')}`
          : `<h1>Ask the current owner</h1><p>Choose the access you need for this branch.</p>
            ${radio('access','Manager','Manager','Manage the listing and reply to customers.')}
            ${radio('access','Owner','Owner','Request ownership transfer with additional verification.')}`) +
          input('name','Full name','text','autocomplete="name" minlength="2" maxlength="80"')+
          input('email','Work email','email','autocomplete="email" placeholder="name@business.com"')+
          input('phone','Phone number','tel','autocomplete="tel" minlength="8" maxlength="24" pattern="[+0-9][0-9 \\-]{7,23}"');
        if (page==='access') body+=input('message','Message to owner','text','maxlength="180"')+
          consent('Share my name, role and message with the current owner. I’m authorised to request access.');
        cta=page==='role'?'Continue':'Send request';
        break;
      case 'agent':
        body=summary+'<h1>Proof of authority</h1><p>Provide a signed letter from the owner naming you, this branch and your permission to manage it.</p>'+fieldFile('agent','Letter of authority');
        cta='Continue';break;
      case 'method':
        body=summary+'<h1>Verify your connection</h1><p>Choose an available way to verify your access to this branch.</p>'+
          (item.id==='px-kopi'?radio('method','email','Email','o•••@kopilima.example')+radio('method','sms','Text message','+60 •• ••• 0182'):
          note('There’s no verified business contact for this branch. Please provide a document.'))+
          radio('method','document','Business document','Use a current licence, registration record or lease.');
        cta='Continue';break;
      case 'code':
        body=`<h1>Enter the code</h1><p>We sent a six-digit code to ${d.method==='sms'?'+60 •• ••• 0182':'o•••@kopilima.example'}.</p>
          ${input('otp','Verification code','text','inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code"')}
          <small>Demo code · 123456</small>${button('resend','Resend code')}`;
        cta='Verify code';second=button('evidence','Use a document instead');break;
      case 'proof':
      case 'appeal':
        body=summary+`<h1>${page==='appeal'?'Request a review':'Show proof of management'}</h1>
          <p>Use a current business licence, registration record or lease showing this business name and branch address. Hide unrelated personal and payment details.</p>
          ${fieldFile('proof','Business document')}<small>Demo attachment · No files are sent.</small>`+
          (page==='appeal'?input('reason','What should we review?','text','maxlength="200"'):'');
        cta='Review request';break;
      case 'review':
        body='<h1>Review request</h1>'+summary+line('Role',d.accessRole||d.role)+line('Full name',d.name)+line('Email',d.email)+line('Phone',d.phone)+
          (d.agent?line('Authorisation','Letter attached'):'')+line('Verification',d.method==='document'?'Document attached':d.method==='sms'?'SMS verified':'Email verified')+
          (d.reason?line('Additional details',d.reason):'')+
          consent('I’m authorised to manage this branch and agree to the merchant terms.')+
          note('Track this request in Business → Merchant. Access starts after approval.');
        cta='Submit for review';break;
      case 'status':
        body=requestStatus(r);
        second=hubLink();break;
      case 'withdraw':
        body=summary+'<h1>Withdraw request?</h1><p>We’ll stop reviewing this request. You can submit a new one later.</p>';
        cta='Withdraw request';second=button('previous','Keep request');break;
      case 'help':
        body=summary+line('Reference',r.ref)+input('message','How can we help?')+note('Demo only. No message leaves this device.');
        cta='Send message';break;
      case 'sent':
        body='<h1>Message sent</h1>'+summary+line('Reference',r.ref);second=hubLink();break;
    }
    return `<div class="screen ml-flow">${statusBar()}${topBar(page==='history'?'Merchant requests':title).replace('data-act="back"','data-act="merchantAction" data-op="previous"')}
      <form id="ownerForm" class="scroll" autocomplete="off">${body}<div role="alert" hidden></div></form>
      ${cta || second?`<div class="ml-foot">${cta?`<button class="btn btn-primary" type="submit" form="ownerForm">${cta}</button>`:''}${second}</div>`:''}</div>`;
  }
  function fail(msg) {
    const error = document.querySelector('#ownerForm [role="alert"]');
    error.textContent = msg;
    error.hidden = false;
    error.scrollIntoView({block:'nearest'});
  }
  function submit(status) {
    const {item,kind,data,request}=flow;
    if (scen.network==='offline') return fail('You’re offline. Reconnect and try again.');
    const existing = session().requests.get(item.id);
    const restarting = !request && existing && ['withdrawn','revoked'].includes(existing.status);
    if ((!restarting && existing!==(request ?? undefined)) || session().stores.has(item.id)) {
      return open(item);
    }
    if (status!=='withdrawn' && request && !['changes','declined','timeout'].includes(request.status)) return open(item);
    const ref=request?.ref || 'CL-'+ session().serial++;
    const role = kind==='Access'?data.access:data.role==='Owner'?'Owner':'Manager';
    // Persist the review summary only. One-time codes and consent stay in the form.
    const {otp,expires,consent,...details}=data;
    const r = {kind,item,ref,status,data:{...details,accessRole:role}};
    session().requests.set(item.id,r);
    session().latest=item.id;
    delete data.consent;
    delete data.otp;
    flow.request=r;
    flow.steps=[];
    flow.page='status';
    render();
  }
  // A renderer refresh (network or scenario change) must keep the form draft.
  document.addEventListener('input',e=>{
    const input=e.target;
    if (S.screen!=='listingClaim' || input.form?.id!=='ownerForm' || !input.name) return;
    flow.data[input.name]=input.type==='checkbox'?input.checked:input.value;
  });
  document.addEventListener('submit',e=>{
    if (e.target.id!=='ownerForm' || S.screen!=='listingClaim') return;
    e.preventDefault();
    const d=flow.data;
    Object.assign(d,Object.fromEntries(new FormData(e.target)));
    if (scen.network==='offline') return fail('You’re offline. Reconnect and try again.');
    switch(flow.page){
      case 'role': case 'access':
        if (!d.name.trim() || d.phone.replace(/\D/g,'').length<8) return fail('Check your name and phone number.');
        if (flow.page==='access') return d.message.trim()?submit('waiting'):fail('Enter a message for the owner.');
        d.method=flow.item.id==='px-kopi'?'email':'document';
        if (d.role==='Owner') delete d.agent;
        d.consent=false;
        return next(d.role==='Owner'?'method':'agent');
      case 'agent':return d.agent?next('method'):fail('Add your letter of authority.');
      case 'method':d.expires=Date.now()+300000;d.otp='';return next(d.method==='document'?'proof':'code');
      case 'code':if(Date.now()>d.expires)return fail('This code has expired. Request a new code.');return d.otp==='123456'?next('review'):fail('Incorrect code. Try again or request a new code.');
      case 'appeal':case 'proof':
        if (!d.proof) return fail('Attach a business document.');
        if (flow.page==='appeal'&&!d.reason.trim()) return fail('Explain what we should review.');
        d.method='document';return next('review');
      case 'review':return submit('pending');
      case 'withdraw':return submit('withdrawn');
      case 'help':return next('sent');
    }
  });

  A.merchantAction = el => {
    const {op,key} = el.dataset;
    const db = session();
    switch(op){
      case 'new':
        if(wallet && kgState()!=='ok'){ S.kgFor='merchant'; S.sheet='kycGate'; return render(); }
        S.merchantPicker=false;
        return startAdd();
      case 'claim':{
        if(isGuest())return openSheet('loginGuest');
        const place=MX.feedPlace(key);
        if(!place)return toast('This location is unavailable.');
        if(db.stores.has(key)){db.active=key;return toBusiness()}
        if(kyc()!=='approved' && !db.requests.has(key))return A.kycGate({dataset:{from:'merchant'}});
        return open(record(place));
      }
      case 'track':return db.requests.has(key) ? open(db.requests.get(key).item,'status') : toBusiness();
      case 'allow':case 'deny':
        if(flow.request.status!=='waiting')return open(flow.item);
        return scenario(op==='allow'?'approved':'declined');
      case 'business':return toBusiness();
      case 'find':return window.parent.__findMerchant();
      case 'switch':S.merchantPicker=true;
        render();
        document.querySelector('.ml-sheet button')?.focus({preventScroll:true});
        return;
      case 'cancelSwitch':S.merchantPicker=false;return render();
      case 'select':
        if(!myStores().some(x=>x.id===key))return toast('This location is no longer available.');
        db.active=key;S.merchantPicker=false;S.mdP='all';render();document.querySelector('#phone .scroll')?.scrollTo(0,0);return;
      case 'history':return open({id:'history'},'history');
      case 'previous':
        if(flow.page==='history')return back();
        if(flow.steps.length){flow.page=flow.steps.pop();return render()}
        return back();
      case 'attach':case 'remove':{
        const offset=document.querySelector('#ownerForm').scrollTop;
        Object.assign(flow.data,Object.fromEntries(new FormData(document.querySelector('#ownerForm'))));
        flow.data[key]=op==='attach';render();document.querySelector('#ownerForm').scrollTop=offset;return;
      }
      case 'resend':flow.data.expires=Date.now()+300000;flow.data.otp='';next('code');return toast('New code sent.');
      case 'appeal':case 'evidence':case 'revise':
        flow.data.consent=false;
        if(flow.kind==='Application')return window.parent.__openMerchantApplication('',flow.request);
        flow.data.proof=false;
        flow.data.method='document';
        return next(op==='appeal'?'appeal':'proof');
      case 'withdraw':case 'help':return next(op);
    }
  };
  V.listingClaim=screen;
  document.addEventListener('keydown',e=>{
    if (S.screen==='business' && S.merchantPicker && e.key==='Escape') {
      S.merchantPicker=false;
      render();
      document.querySelector('.ml-hub [data-op="switch"]')?.focus();
    }
  });
  const oldBack=A.back;
  A.back=el=>{
    if(S.screen==='listingClaim'&&flow?.steps.length)return A.merchantAction({dataset:{op:'previous'}});
    if(S.screen==='business'&&S.merchantPicker){S.merchantPicker=false;return render()}
    oldBack(el);
  };
  function scenario(mode) {
    const db=session();
    if (mode==='expired' && flow?.page==='code') {
      flow.data.expires=0;
      return fail('This code has expired. Request a new code.');
    }
    if (mode==='reset') {
      flow=null;
      delete window.parent.__merchantSession;
      if (wallet) S.merchantPicker=false;
      return;
    }
    if (mode==='hub') {
      S.bizRole='merchant';S.merchantPicker=false;
      return render();
    }
    if (mode==='multiple') {
      const places=window.parent.document.getElementById('a30').contentWindow.YouAppListings.places();
      for (const item of places) {
        if (db.stores.size>=2) break;
        if (!db.stores.has(item.id) && !db.requests.has(item.id)) db.stores.set(item.id,{...item,role:'Owner'});
      }
      return toBusiness();
    }
    const item = S.screen==='listingClaim' ? flow?.request?.item : db.requests.get(db.latest)?.item;
    if(item)db.latest=item.id;
    if(!item || !db.requests.has(item.id))return toast('Open a request first.');
    const r=db.requests.get(item.id);
    if (mode==='notice')return open(item,'notice');
    if (mode==='ownerInbox' && r.status==='waiting')return open(item,'ownerInbox');
    if (!Object.hasOwn(labels,mode))return;
    if(mode==='approved' && r.status==='waiting' && r.data.access==='Owner'){
      r.status='changes';r.data.role='Owner';r.data.transfer=true;
    }else{
      r.status=mode;
    }
    if(r.status==='approved'){
      db.stores.set(item.id,{...item,role:r.data.accessRole || 'Owner'});
      db.active ||= item.id;
    }
    if(mode==='revoked'){
      db.stores.delete(item.id);
      if(db.active===item.id)db.active=null;
    }
    open(item,'status');
  }
  if (wallet) window.__merchantTabActive = () => S.bizRole==='merchant';
  window.YouAppListings = {
    businessRow, hub, scenario, places:fetchPlaces,
    hasListings: () => myStores().length > 0 || session().requests.size > 0,
    view:id=>open(session().requests.get(id).item),
    add:startAdd,
    step:()=>S.screen==='listingClaim'?flow?.page:'',
    current:()=>S.screen==='listingClaim'?flow?.request:session().requests.get(session().latest),
    select:()=>myStores().find(x=>x.id===session().active)||myStores()[0],
    apply({fields,name,address,city,rate,ref},previous){
      const db=session();
      const item={id:previous?.item.id || 'new-'+db.serial++,name,address:address+', '+city,rate};
      const r={item,kind:'Application',status:'pending',ref:previous?.ref||ref,data:{role:'Owner',city,address,fields}};
      db.requests.set(item.id,r);db.latest=item.id;
      return r;
    },
    reviewExample(item) {
      const db=session();
      db.stores.delete(item.id);
      const data={role:'Owner',name:'Elsa Japasal',email:'elsa@example.com',phone:'+60123456789',method:'email'};
      db.requests.set(item.id,{kind:'Claim',item,ref:'CL-'+db.serial++,status:'pending',data});
      open(item,'status');
    },
    claim(id){A.merchantAction({dataset:{op:'claim',key:id}})},
    openPlace(id){A.mxOpen({dataset:{id}})},
    search(){A.feedMerchants()},
    hubOpen(){S.bizRole='merchant'; S.merchantPicker=false; render()}
  };
})();

