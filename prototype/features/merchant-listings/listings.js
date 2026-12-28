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
    waiting:'Awaiting owner', timeout:'No response', withdrawn:'Cancelled', revoked:'Access removed'};
  const button = (action,label,key='',style='ml-link') =>
    `<button type="button" class="${style}" data-act="merchantAction" data-op="${action}" data-key="${esc(key)}">${label}</button>`;
  const card = (item,subtitle,op,key=item.id,active=false) => {
    const image = item.image ? `<img src="${esc(item.image)}" alt="">` : `<i>${ic('store')}</i>`;
    const html = `${image}<span><b>${esc(item.name)}</b><small>${esc(subtitle)}</small></span>${active?'<em>Active</em>':''}`;
    return op ? button(op,html+ic('chev'),key,'ml-item') : `<div class="ml-item">${html}</div>`;
  };
  const input = (key,title,type='text',attrs='',required=true) =>
    `<label>${title}<input name="${key}" type="${type}" value="${esc(flow.data[key] || '')}" ${required?'required':''} ${attrs}></label>`;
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
    flow = {item,kind,request,data:{access:'Manager',...(kind==='Claim'?claimDefaults:{}),...request?.data},steps:[]};
    flow.page = mode || (request?'status':kind==='Access'?'access':'details');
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
    const picker = active ? card(active,active.role+' · Switch merchant','switch') : '';
    const switcher = S.merchantPicker ? `<div class="ml-shade" data-act="merchantAction" data-op="cancelSwitch"></div>
      <div class="ml-sheet" role="dialog" aria-modal="true" aria-label="Switch merchant">
        <div class="ml-head"><h2>Switch merchant</h2>${button('cancelSwitch','Done')}</div>${rows}${button('new',ic('plus')+' Add merchant','','btn btn-secondary')}
      </div>` : '';
    const empty = !stores.length && !requests.length;
    const body = empty ? `<div class="ml-empty"><div>${ic('store')}</div><h2>Add your first merchant</h2>
      <p>Register a new business or find your existing listing to request access.</p></div>${primary('new','Add merchant')}` :
      `${picker}${title}${rows || note('Approved merchants will appear here.')}${actions}${pending || '<small>No open requests.</small>'}`;
    return `<div class="ml-hub">${body}${empty && session().requests.size ? button('history','Request history'):''}</div>${switcher}`;
  }

  function requestStatus(r) {
    const {item,kind,status,ref} = r;
    if (kind==='Claim' && status==='pending') {
      return `<section class="ml-review-state">
        <div class="ml-review-symbol">${ic('clock')}</div>
        <h1>Claim in review</h1>
        <p>We’ll notify you in the app and by email when the review is complete.</p>
        <div class="ml-review-card">${card(item,item.address)}${line('Reference',ref)}</div>
      </section>`;
    }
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
      ${kind==='Claim'?'':line('Role',r.data.accessRole || r.data.role || 'Owner')}
      ${status==='changes'?primary('revise','Update details'):''}
      ${['declined','timeout'].includes(status)?primary('appeal','Request a review'):''}
      ${['declined','revoked'].includes(status)?button('help','Contact support'):''}`;
  }
  // Match the signed-in demo profile in forms/index.html.
  const claimDefaults = {cashback:'5',name:'Elsa Japasal',email:'elsa.j@gmail.com',phone:'12-345 6789',account:'@elsaa'};
  const salesRanges = ['Choose a range','Below RM10k','RM10k – RM50k','RM50k – RM200k','Above RM200k'];
  function claimDetails(d) {
    const upload = d.qr
      ? `<div class="ml-note">${esc(d.qr)} · ${button('remove','Remove','qr')}</div>`
      : `<label class="ml-upload">Upload a photo of your DuitNow QR
          <small>JPG or PNG, up to 5 MB</small>
          <input type="file" accept="image/png,image/jpeg" aria-label="Upload DuitNow QR">
        </label>`;
    return `<h2>The business</h2>
      ${input('ssm','SSM number <small>Optional</small>','text','inputmode="numeric" placeholder="202301012345"',false)}
      <div><b>DuitNow QR</b> <small>Optional</small>${upload}</div>
      <div>${input('cashback','Cashback to offer (%)','text','inputmode="decimal"')}
      <small>Minimum 5%. We confirm the final rate when we approve.</small></div>
      <label>Monthly sales <small>Optional</small><select name="sales">
        ${salesRanges.map((label,i)=>`<option value="${i || ''}" ${Number(d.sales)===i?'selected':''}>${label}</option>`).join('')}
      </select></label>
      <h2>Contact</h2>
      ${input('name','Your name','text','autocomplete="name" minlength="2"')}
      <label>YouApp account<input value="${esc(d.account)}" readonly></label>
      ${input('email','Email','email','autocomplete="email"')}
      <label>Phone (WhatsApp)<span class="ml-phone">+60<input type="tel" name="phone" autocomplete="tel-national" required value="${esc(d.phone)}"></span></label>
      ${input('referrer','Elite who referred you <small>Optional</small>','text','placeholder="@handle"',false)}`;
  }

  let resendTimer;
  function startEmailVerification() {
    const d=flow.data;
    d.method='email';
    d.otp='';
    d.expires=Date.now()+300000;
    d.resendAt=Date.now()+25000;
    next('code');
    document.querySelector('#ownerForm [name=otp]')?.focus({preventScroll:true});
  }

  function updateResend() {
    clearTimeout(resendTimer);
    const resend=document.querySelector('#ownerForm [data-op="resend"]');
    if (!resend || flow?.page!=='code') return;
    const timer=document.getElementById('otpTimer');
    const left=Math.max(0,Math.ceil((flow.data.resendAt-Date.now())/1000));
    resend.disabled=left>0;
    timer.hidden=!left;
    timer.textContent='00:'+String(left).padStart(2,'0');
    if (left) resendTimer=setTimeout(updateResend,1000);
  }

  function emailVerification(item,d) {
    queueMicrotask(updateResend);
    // The demo uses the branch contact, never the applicant's editable email.
    const email=item.id==='px-kopi'?'o•••@kopilima.example':'b•••@merchant.example';
    const keys=[['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ']];
    const digit=(n,letters)=>button('digit',`${n}<small>${letters || '&nbsp;'}</small>`,n,'key');
    return `<form id="ownerForm" class="ml-otp-dialog" role="dialog" aria-modal="true" aria-labelledby="ml-otp-title">
        <div class="otp-card">
          <h1 id="ml-otp-title">OTP Verification</h1>
          <p class="t-body-lg">We’ve sent a 6-digit OTP to your email<br><b>${email}</b></p>
          <label class="boxes" aria-label="Enter the 6-digit code">
            ${Array.from({length:6},(_,i)=>`<span aria-hidden="true" class="box ${i===d.otp.length?'cur':''}">${d.otp[i]||''}</span>`).join('')}
            <input name="otp" inputmode="none" autocomplete="one-time-code" aria-label="Verification code"
              maxlength="6" required value="${esc(d.otp)}">
          </label>
          <p class="err-text" role="alert" hidden></p>
          <div class="ml-resend">
            ${button('resend','Resend Again','','link')}
            <span id="otpTimer" class="t-caption">00:25</span>
            <p class="t-caption subtle">If you have not received the OTP, try checking your spam/junk folder</p>
          </div>
          ${button('previous','Cancel','','btn btn-secondary')}
          <template data-demo-input>Email OTP: ${DEMO_OTP}</template>
        </div>
        <div class="pad" role="group" aria-label="Number pad">
          ${keys.map(([n,letters])=>digit(n,letters)).join('')}
          <span></span>${digit('0','')}
          <button type="button" class="key ghost" data-act="merchantAction" data-op="digit" data-key="del" aria-label="Delete">${ic('del')}</button>
        </div>
      </form>`;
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
      case 'details':
      case 'code':
        body=summary+claimDetails(d)+consent('<span>I agree to the <a href="https://youapp.ai/en-us/terms-of-service" target="_blank" rel="noopener">Merchant terms</a> and the <a href="https://youapp.ai/en-us/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>.</span>');
        if (page==='details') cta='Continue';
        break;
      case 'access':
        body=summary+`<h1>Ask the current owner</h1><p>Choose the access you need for this branch.</p>
            ${radio('access','Manager','Manager','Manage the listing and reply to customers.')}
            ${radio('access','Owner','Owner','Request ownership transfer with additional verification.')}` +
          input('name','Full name','text','autocomplete="name" minlength="2" maxlength="80"')+
          input('email','Work email','email','autocomplete="email" placeholder="name@business.com"')+
          input('phone','Phone number','tel','autocomplete="tel" minlength="8" maxlength="24" pattern="[+0-9][0-9 \\-]{7,23}"');
        body+=input('message','Message to owner','text','maxlength="180"')+
          consent('Share my name, role and message with the current owner. I’m authorised to request access.');
        cta='Send request';break;
      case 'proof':
      case 'appeal':
        body=summary+`<h1>${page==='appeal'?'Request a review':'Show proof of management'}</h1>
          <p>Use a current business licence, registration record or lease showing this business name and branch address. Hide unrelated personal and payment details.</p>
          ${fieldFile('proof','Business document')}<small>Demo attachment · No files are sent.</small>`+
          (page==='appeal'?input('reason','What should we review?','text','maxlength="200"'):'');
        cta='Review request';break;
      case 'review':
        body='<h1>Review request</h1>'+summary+
          (kind==='Claim'
            ? (d.ssm?line('SSM number',d.ssm):'')+(d.qr?line('DuitNow QR',d.qr):'')+
              line('Cashback',d.cashback+'%')+(d.sales?line('Monthly sales',salesRanges[d.sales]):'')+
              line('Your name',d.name)+line('YouApp account',d.account)+line('Email',d.email)+line('Phone (WhatsApp)','+60 '+d.phone)+
              (d.referrer?line('Referred by',d.referrer):'')
            : line('Role',d.accessRole||d.role)+line('Full name',d.name)+line('Email',d.email)+line('Phone',d.phone))+line('Verification',d.method==='document'?'Document attached':'Email verified')+
          (d.reason?line('Additional details',d.reason):'')+
          (kind==='Claim' && d.consent?'':consent('I’m authorised to manage this branch and agree to the merchant terms.'))+
          note('Track this request in Business → Merchant. Access starts after approval.');
        cta='Submit for review';break;
      case 'status':
        body=requestStatus(r);
        second=hubLink();
        if (['pending','waiting','changes','timeout'].includes(r.status)) {
          second+=button('withdraw','Cancel request','','ml-link ml-cancel');
        }
        break;
      case 'withdraw':
        body=summary+'<h1>Cancel request?</h1><p>We’ll stop reviewing your request for this location. You can submit a new request later.</p>';
        cta='Cancel request';second=button('previous','Keep request');break;
      case 'help':
        body=summary+line('Reference',r.ref)+input('message','How can we help?')+note('Demo only. No message leaves this device.');
        cta='Send message';break;
      case 'sent':
        body='<h1>Message sent</h1>'+summary+line('Reference',r.ref);second=hubLink();break;
    }
    const chrome=`${statusBar()}${topBar(page==='history'?'Merchant requests':title).replace('data-act="back"','data-act="merchantAction" data-op="previous"')}`;
    if (page==='code') {
      return `<div class="screen ml-flow">
        <div class="ml-otp-background" inert aria-hidden="true">${chrome}<div class="scroll">${body}</div></div>
        <div class="scrim"></div>${emailVerification(item,d)}
      </div>`;
    }
    return `<div class="screen ml-flow">${chrome}
      <form id="ownerForm" class="scroll" autocomplete="off">${body}<div role="alert" hidden></div></form>
      ${cta || second?`<div class="ml-foot">${cta?`<button class="btn btn-primary" type="submit" form="ownerForm">${cta}</button>`:''}${second}</div>`:''}</div>`;
  }
  function expireCode() {
    flow.data.expires=flow.data.resendAt=0;
    updateResend();
    fail('This code has expired. Request a new code.');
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
    const role = kind==='Access'?data.access:'Owner';
    // Persist the review summary only. One-time codes and consent stay in the form.
    const {otp,expires,resendAt,consent,...details}=data;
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
    if (S.screen!=='listingClaim' || input.form?.id!=='ownerForm') return;
    input.form.querySelector('[role="alert"]').hidden=true;
    if (input.type==='file') {
      const file=input.files[0];
      if (!file) return;
      if (!['image/png','image/jpeg'].includes(file.type) || file.size>5*1024*1024) {
        input.value='';
        return fail('Choose a JPG or PNG up to 5 MB.');
      }
      flow.data.qr=file.name;
      const offset=input.form.scrollTop;
      render();
      document.querySelector('#ownerForm').scrollTop=offset;
      return;
    }
    if (input.name==='otp') {
      input.value=input.value.replace(/\D/g,'').slice(0,6);
      const digits=input.value.length;
      const boxes=input.closest('.boxes');
      boxes.classList.remove('err');
      boxes.querySelectorAll('.box').forEach((box,i)=>{
        box.classList.toggle('cur',i===digits);
        box.textContent=input.value[i] || '';
      });
      flow.data.otp=input.value;
      if (digits===6) input.form.requestSubmit();
      return;
    }
    if (!input.name) return;
    flow.data[input.name]=input.type==='checkbox'?input.checked:input.value;
  });
  document.addEventListener('submit',e=>{
    if (e.target.id!=='ownerForm' || S.screen!=='listingClaim') return;
    e.preventDefault();
    const d=flow.data;
    Object.assign(d,Object.fromEntries(new FormData(e.target)));
    if (e.target.elements.consent) d.consent=e.target.elements.consent.checked;
    if (scen.network==='offline') return fail('You’re offline. Reconnect and try again.');
    switch(flow.page){
      case 'details':{
        const fields=e.target.elements;
        const invalid=(field,msg)=>{
          const error=e.target.querySelector('[role="alert"]');
          field.closest('label').after(error);
          field.focus();
          fail(msg);
        };
        d.ssm=d.ssm.replace(/\s/g,'');
        d.cashback=d.cashback.trim().replace(',','.');
        d.referrer=d.referrer.trim();
        d.phone=d.phone.trim().replace(/^\+60\s*/, '').replace(/^0/,'');
        if (d.ssm && !/^\d{12}$/.test(d.ssm)) return invalid(fields.ssm,'Enter the 12-digit SSM number.');
        if (!/^\d+(\.\d{1,2})?$/.test(d.cashback) || +d.cashback<5 || +d.cashback>100) return invalid(fields.cashback,'Enter 5% to 100% with up to two decimal places.');
        if (d.name.trim().length<2) return invalid(fields.name,'Enter your full name.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) return invalid(fields.email,'Enter a valid email.');
        if (!/^1\d{8,9}$/.test(d.phone.replace(/[\s-]/g,''))) return invalid(fields.phone,'Enter a Malaysian mobile number, like 12-345 6789.');
        if (d.referrer && !/^@?[a-z0-9._]{3,30}$/i.test(d.referrer)) return invalid(fields.referrer,'Enter a valid YouApp handle.');
        return startEmailVerification();
      }
      case 'access':
        if (!d.name.trim() || d.phone.replace(/\D/g,'').length<8) return fail('Check your name and phone number.');
        return d.message.trim()?submit('waiting'):fail('Enter a message for the owner.');
      case 'code':
        if (Date.now()>=d.expires) return expireCode();
        if (d.otp!==DEMO_OTP) {
          e.target.elements.otp.value='';
          e.target.elements.otp.dispatchEvent(new Event('input',{bubbles:true}));
          e.target.elements.otp.focus();
          e.target.querySelector('.boxes').classList.add('err');
          return fail('Incorrect OTP Code. Please try again!');
        }
        d.otp='';
        flow.page='review';
        return render();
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
        if(flow.steps.length){
          if (flow.page==='code') {
            clearTimeout(resendTimer);
            delete flow.data.otp;
          }
          flow.page=flow.steps.pop();
          return render();
        }
        return back();
      case 'attach':case 'remove':{
        const offset=document.querySelector('#ownerForm').scrollTop;
        flow.data[key]=op==='attach';render();document.querySelector('#ownerForm').scrollTop=offset;return;
      }
      case 'digit':{
        const input=el.form.elements.otp;
        input.value=key==='del'?input.value.slice(0,-1):(input.value+key).slice(0,6);
        input.focus({preventScroll:true});
        input.dispatchEvent(new Event('input',{bubbles:true}));
        return;
      }
      case 'resend':
        if (flow.page!=='code' || Date.now()<flow.data.resendAt) return;
        if (scen.network==='offline') return fail('You’re offline. Reconnect and try again.');
        startEmailVerification();
        return toast('A new code was sent to your email.');
      case 'appeal':case 'revise':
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
      return expireCode();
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
      const data={...claimDefaults,method:'email'};
      db.requests.set(item.id,{kind:'Claim',item,ref:'CL-'+db.serial++,status:'pending',data});
      open(item,'status');
    },
    claim(id){A.merchantAction({dataset:{op:'claim',key:id}})},
    openPlace(id){A.mxOpen({dataset:{id}})},
    search(){A.feedMerchants()},
    hubOpen(){S.bizRole='merchant'; S.merchantPicker=false; render()}
  };
})();

