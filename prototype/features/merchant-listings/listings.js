/* Shared by Discover and YouPage. Only the prototype session owns this data. */
(() => {
  const params = new URLSearchParams(location.search);
  if (!['3.4.0','3.5.0'].includes(prototypeRelease) || params.get('scenario') === 'feature-trip') return;
  const wallet = location.pathname.includes('/wallet2/');
  const session = () => window.parent.__merchantSession ||= {
    stores:new Map(), requests:new Map(), active:null, serial:1001
  };
  const record = p => ({
    id:p.id, name:p.name, address:p.full || p.addr || p.type, category:p.type, phone:p.phone, image:IMG[p.img], rate:p.cb || 0
  });
  const labels = {pending:'In review', approved:'Approved', changes:'Needs changes', declined:'Rejected',
    withdrawn:'Cancelled', revoked:'Access removed'};
  const button = (action,label,key='',style='ml-link') =>
    `<button type="button" class="${style}" data-act="merchantAction" data-op="${action}" data-key="${esc(key)}">${label}</button>`;
  const card = (item,subtitle,op,status) => {
    const image = item.image ? `<img src="${esc(item.image)}" alt="">` : `<i>${ic('store')}</i>`;
    const html = `${image}<span><b>${esc(item.name)}</b><small>${esc(subtitle)}</small></span>${status?`<em class="ml-badge ml-${status}">${status==='active'?'Active':labels[status]}</em>`:''}`;
    return op ? button(op,html+ic('chev'),item.id,'ml-item') : `<div class="ml-item">${html}</div>`;
  };
  const input = (key,title,type='text',attrs='',required=true) =>
    `<label>${title}<input name="${key}" type="${type}" value="${esc(flow.data[key] || '')}" ${required?'required':''} ${attrs}></label>`;
  const note = text => `<div class="ml-note">${text}</div>`;
  const line = (title,value) => `<div class="ml-line"><span>${title}</span><b>${esc(value)}</b></div>`;
  const primary = (op,title,key) => button(op,title,key,'btn btn-primary');
  const hubLink = () => primary('business','View my merchants');
  const myStores = () => {
    const list = [...session().stores.values()];
    if (wallet && isMerch()) {
      const shop = OWN_SHOP();
      list.unshift({id:'own',name:shop.name,image:HS_IMG[shop.img],address:shop.reg,role:'Owner'});
    }
    return session().previewLimit ? list.slice(0,session().previewLimit) : list;
  };
  const isManaged = item => item.id === 'px-noodle' || session().managed === item.id;
  const fetchPlaces = () => MX.feedMerchants().map(record);
  let flow;
  function open(item,mode) {
    const req = session().requests.get(item.id);
    const request = req && (mode==='status' || !['withdrawn','revoked'].includes(req.status)) ? req : null;
    const kind = request?.kind || 'Claim';
    flow = {item,kind,request,data:{...(kind==='Claim'?claimDefaults:{}),...request?.data},steps:[]};
    flow.page = mode || (request?'status':'details');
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
    if (!mine && isManaged(p)) return '';
    let label = 'Claim this business';
    let state = '';
    if (mine) {
      label = 'Manage merchant';
    } else if (pending) {
      label = 'View request';
      state = labels[req.status];
    }
    const content = `${storefront}<span>${label}${state ? `<small>${state}</small>` : ''}</span>${ic('chev')}`;
    return button('claim',content,p.id,'mx-ir ml-claim');
  }
  function hub() {
    const stores = myStores();
    const history = session().requests;
    const requests = [...history.values()].filter(r=>!['approved','revoked','withdrawn'].includes(r.status));
    if (!stores.some(x=>x.id===session().active)) session().active=stores[0]?.id;
    const rows = stores.map(store=>{
      const location = store.id==='own'?'Registered in '+store.address:store.address;
      return card(store,location,'select','active');
    }).join('');
    const title = `<div class="ml-head"><h2>My merchants</h2>${button('new',ic('plus')+' Add merchant')}</div>`;
    const actions = history.size ? `<div class="ml-head"><h3>Requests</h3>${button('history','History')}</div>` : '';
    const pending = requests.map(r=>card(r.item,r.kind+' · '+r.ref,'track',r.status)).join('');
    const empty = !stores.length && !requests.length;
    const body = empty ? `<div class="ml-empty"><div>${ic('store')}</div><h2>Add your first merchant</h2>
      <p>Register a new business or claim an unclaimed listing from Search.</p></div>${primary('new','Add merchant')}` :
      `${title}${rows || note('Approved merchants will appear here.')}${actions}${actions && (pending || '<small>No open requests.</small>')}`;
    return `<div class="ml-hub">${body}${empty && session().requests.size ? button('history','Request history'):''}</div>`;
  }

  function requestStatus(r) {
    const {item,kind,status,ref} = r;
    if (status==='pending' || status==='declined') {
      const pending=status==='pending';
      const message=pending
        ? 'We’ll notify you in the app and by email when the review is complete.'
        : 'We couldn’t verify this location. Check your business and contact details, then request another review.';
      return `<section class="ml-review-state" aria-labelledby="ml-review-title">
        <div class="ml-review-art" aria-hidden="true">
          ${ic('doc')}<span class="ml-review-badge ml-review-${status}">${ic(pending?'clock':'close')}</span>
        </div>
        <h1 id="ml-review-title">${kind} ${labels[status].toLowerCase()}</h1>
        <p>${message}</p>
        <div class="ml-review-card">${card(item,item.address)}${line('Reference',ref)}</div>
      </section>`;
    }
    const desc = {
      approved:'You can now manage this location in Business. The listing and its reviews stay together.',
      changes:kind==='Application'?'Please include the unit number in your business address.':'Please check your business registration number and contact details.',
      withdrawn:'We stopped reviewing your request. You can start a new one later.',
      revoked:'You no longer have access to this branch. Contact support if you believe this is a mistake.'
    };
    return `<div class="owner-status"><h1>${kind} ${labels[status].toLowerCase()}</h1><p>${desc[status]}</p></div>
      ${card(item,item.address)}${line('Reference',ref)}${line('Status',labels[status])}
      ${kind==='Claim'?'':line('Role',r.data.role || 'Owner')}
      ${status==='changes'?primary('revise','Update details'):''}
      ${status==='revoked'?button('help','Contact support'):''}`;
  }
  // Match the signed-in demo profile in forms/index.html.
  const claimDefaults = {cashback:'5',name:'Elsa Japasal',email:'elsa.j@gmail.com',cc:'MY',phone:'12-345 6789',account:'@elsaa'};
  const salesRanges = ['Choose a range','Below RM10k','RM10k – RM50k','RM50k – RM200k','Above RM200k'];
  function claimDetails(d) {
    const [iso,country,dial] = window.YA_PHONE.get(d.cc);
    const upload = d.qr
      ? `<div class="ml-note">${esc(d.qr)} · ${button('remove','Remove','qr')}</div>`
      : `<label class="ml-upload">Upload a photo of your DuitNow QR
          <small>JPG or PNG, up to 5 MB</small>
          <input type="file" accept="image/png,image/jpeg" aria-label="Upload DuitNow QR" required>
        </label>`;
    return `<h2>The business</h2>
      ${input('ssm','SSM number','text','inputmode="numeric" placeholder="202301012345"')}
      <div><b>DuitNow QR</b>${upload}</div>
      <div>${input('cashback','Cashback to offer (%)','text','inputmode="decimal"')}
      <small>Minimum 5%. We confirm the final rate when we approve.</small></div>
      <label>Monthly sales <small>Optional</small><select name="sales">
        ${salesRanges.map((label,i)=>`<option value="${i || ''}" ${Number(d.sales)===i?'selected':''}>${label}</option>`).join('')}
      </select></label>
      <h2>Contact</h2>
      ${input('name','Your name','text','autocomplete="name" minlength="2"')}
      <label>YouApp account<input value="${esc(d.account)}" readonly></label>
      ${input('email','Email','email','autocomplete="email"')}
      <div class="ml-contact-phone">
        <label for="mlNumber">Phone (WhatsApp)</label>
        <div class="ml-phone">
          <button type="button" data-act="merchantAction" data-op="country" aria-label="Country: ${esc(country)}, ${dial}. Change">
            ${window.YA_PHONE.flag(iso)}${dial}${ic('chev')}
          </button>
          <input type="tel" id="mlNumber" name="phone" autocomplete="tel-national" required value="${esc(d.phone)}">
        </div>
      </div>
      ${input('referrer','Elite who referred you <small>Optional</small>','text','placeholder="@handle"',false)}`;
  }

  function submissionDetails(item,kind,d) {
    const application=kind==='Application';
    const f=d.fields || {};
    const info=application ? {
      ssm:f.mSsm, cashback:item.rate, sales:d.salesLabel, name:f.cName, account:f.cAcc,
      email:f.cMail, phone:f.cPhone, referrer:f.cRef, qr:d.qr
    } : {...d,sales:salesRanges[d.sales]};
    const row=(label,value)=>value ? line(label,value) : '';
    return `<h2>The business</h2>
      ${application?line('Business name',item.name)+row('Category',d.category)+line('Business address',d.address)+line('City',d.city):''}
      ${row('SSM number',info.ssm)}${row('DuitNow QR',info.qr)}
      ${line('Cashback',info.cashback+'%')}${row('Monthly sales',info.sales)}
      <h2>Contact</h2>
      ${row('Your name',info.name)}${row('YouApp account',info.account)}
      ${row('Email',info.email)}${info.phone?line('Phone (WhatsApp)',window.YA_PHONE.get(info.cc)[2]+' '+info.phone):''}
      ${row('Referred by',info.referrer)}`;
  }

  // Business and Search run in separate frames. Only Search defines DEMO_OTP.
  const claimCode = wallet ? '123456' : DEMO_OTP;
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
          <template data-demo-input>Email OTP: ${claimCode}</template>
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
    const title = kind==='Application'?'Merchant application':'Claim merchant';
    const consent = text=>`<label class="ml-check"><input type="checkbox" name="consent" required ${d.consent?'checked':''}>${text}</label>`;
    let body='',cta='',second='';
    switch (page) {
      case 'notice':
        body='<h1>Notifications</h1>'+card(item,kind+' · '+labels[r.status]+' · Just now','track');
        break;
      case 'history':
        body = '<h1>Request history</h1>'+[...session().requests.values()].reverse().map(x=>card(x.item,x.ref+' · '+labels[x.status],'track')).join('');
        break;
      case 'details':
      case 'code':
        body=summary+claimDetails(d)+consent('<span>I agree to the <a href="https://youapp.ai/en-us/terms-of-service" target="_blank" rel="noopener">Merchant terms</a> and the <a href="https://youapp.ai/en-us/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>.</span>');
        if (page==='details') cta='Continue';
        break;
      case 'submitted':
        body='<h1>Submitted details</h1>'+summary+line('Reference',r.ref)+submissionDetails(item,kind,r.data);
        break;
      case 'review':
        body='<h1>Review request</h1>'+summary+submissionDetails(item,kind,d)+line('Verification','Email verified')+
          note('Track this request in Business → Merchant. Access starts after approval.');
        cta='Submit for review';break;
      case 'status':
        body=requestStatus(r);
        if (r.status==='declined') {
          second=primary('appeal','Request a review')+button('help','Contact support');
        } else {
          second=r.status==='pending'?primary('submitted','View submitted details'):hubLink();
          if (['pending','changes'].includes(r.status)) {
            second+=button('withdraw','Cancel request','','ml-link ml-cancel');
          }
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
    if (status!=='withdrawn' && request && !['changes','declined'].includes(request.status)) return open(item);
    const ref=request?.ref || 'CL-'+ session().serial++;
    // Persist the review summary only. One-time codes and consent stay in the form.
    const {otp,expires,resendAt,consent,...details}=data;
    const r = {kind,item,ref,status,data:details};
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
          field.closest('label, .ml-contact-phone').after(error);
          field.focus();
          fail(msg);
        };
        d.ssm=d.ssm.replace(/\s/g,'');
        d.cashback=d.cashback.trim().replace(',','.');
        d.referrer=d.referrer.trim();
        const [iso,country,dial] = window.YA_PHONE.get(d.cc);
        d.phone=d.phone.trim();
        if (d.phone.startsWith(dial)) d.phone=d.phone.slice(dial.length).trim();
        d.phone=d.phone.replace(/^0/,'');
        if (!/^\d{12}$/.test(d.ssm)) return invalid(fields.ssm,'Enter the 12-digit SSM number.');
        if (!d.qr) return invalid(e.target.querySelector('input[type=file]'),'Upload a photo of your DuitNow QR.');
        if (!/^\d+(\.\d{1,2})?$/.test(d.cashback) || +d.cashback<5 || +d.cashback>100) return invalid(fields.cashback,'Enter 5% to 100% with up to two decimal places.');
        if (d.name.trim().length<2) return invalid(fields.name,'Enter your full name.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) return invalid(fields.email,'Enter a valid email.');
        const national = d.phone.replace(/[\s-]/g,'');
        if (!/^\d+$/.test(national) || !window.YA_PHONE.ok(iso,national)) {
          return invalid(fields.phone,`Enter a valid phone number for ${country} (${dial}).`);
        }
        if (iso==='MY' && !/^1\d{8,9}$/.test(national)) return invalid(fields.phone,'Enter a Malaysian mobile number, like 12-345 6789.');
        if (d.referrer && !/^@?[a-z0-9._]{3,30}$/i.test(d.referrer)) return invalid(fields.referrer,'Enter a valid YouApp handle.');
        return startEmailVerification();
      }
      case 'code':
        if (Date.now()>=d.expires) return expireCode();
        if (d.otp!==claimCode) {
          e.target.elements.otp.value='';
          e.target.elements.otp.dispatchEvent(new Event('input',{bubbles:true}));
          e.target.elements.otp.focus();
          e.target.querySelector('.boxes').classList.add('err');
          return fail('Incorrect OTP Code. Please try again!');
        }
        d.otp='';
        flow.page='review';
        return render();
      case 'review':return submit('pending');
      case 'withdraw':return submit('withdrawn');
      case 'help':return next('sent');
    }
  });

  A.merchantAction = el => {
    const {op,key} = el.dataset;
    const db = session();
    switch(op){
      case 'country': {
        const offset=el.form.scrollTop;
        window.YA_PHONE.chooseCountry(flow.data.cc, cc => {
          flow.data.cc=cc;
          requestAnimationFrame(() => {
            const phone=document.getElementById('mlNumber');
            if (!phone) return;
            phone.form.scrollTop=offset;
            phone.focus();
          });
        });
        return;
      }
      case 'new':
        if(wallet && kgState()!=='ok'){ S.kgFor='merchant'; S.sheet='kycGate'; return render(); }
        return startAdd();
      case 'claim':{
        const place=MX.feedPlace(key);
        if(!place)return toast('This location is unavailable.');
        if(!db.stores.has(key) && isManaged(place))return;
        if(isGuest())return openSheet('loginGuest');
        if(db.stores.has(key)){db.active=key;return toBusiness()}
        if(kyc()!=='approved' && !db.requests.has(key))return A.kycGate({dataset:{from:'merchant'}});
        return open(record(place));
      }
      case 'track':return db.requests.has(key) ? open(db.requests.get(key).item,'status') : toBusiness();
      case 'business':return toBusiness();
      case 'select':
        if(!myStores().some(x=>x.id===key))return toast('This location is no longer available.');
        db.active=key;
        S.mdP='all';
        return go('merchantBranch');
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
      case 'remove':{
        const form=document.querySelector('#ownerForm');
        const offset=form.scrollTop;
        delete flow.data.qr;
        render();
        document.querySelector('#ownerForm').scrollTop=offset;
        return;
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
        return next('details');
      case 'submitted':
      case 'withdraw':case 'help':return next(op);
    }
  };
  V.listingClaim=screen;
  const oldBack=A.back;
  A.back=el=>{
    if(S.screen==='listingClaim'&&flow?.steps.length)return A.merchantAction({dataset:{op:'previous'}});
    oldBack(el);
  };
  function sampleClaim(db,item,status='pending',sample=false) {
    const data={...claimDefaults,ssm:'202301012345',qr:'duitnow-qr.png',method:'email'};
    db.requests.set(item.id,{kind:'Claim',item,ref:'CL-'+db.serial++,status,data,sample});
    db.latest=item.id;
  }
  const previewSize=()=>myStores().length + [...session().requests.values()].filter(r=>r.sample).length;
  function previewCount(count, mix='mixed') {
    const db=session();
    for (const [id,store] of db.stores) {
      if (store.sample) db.stores.delete(id);
    }
    for (const [id,request] of db.requests) {
      if (request.sample) db.requests.delete(id);
    }
    if (!db.requests.has(db.latest)) db.latest=[...db.requests.keys()].pop();
    db.previewMix=mix;
    // Never remove approved locations when previewing a smaller portfolio.
    const target=mix==='mixed' && count ? 1 : count;
    db.previewLimit=target;
    if (!count) return;
    const places=window.parent.document.getElementById('a30').contentWindow.YouAppListings.places();
    for (const item of places) {
      const shown=previewSize();
      if (shown>=count) break;
      if (isManaged(item) || db.stores.has(item.id) || db.requests.has(item.id)) continue;
      if (shown<target) db.stores.set(item.id,{...item,role:'Owner',sample:true,profile:shown});
      else sampleClaim(db,item,shown===1?'pending':'declined',true);
    }
  }
  function scenario(mode) {
    const db=session();
    if (mode==='expired' && flow?.page==='code') {
      return expireCode();
    }
    if (mode==='reset') {
      flow=null;
      delete window.parent.__merchantSession;
      return;
    }
    if (mode==='hub') {
      S.bizRole='merchant';
      return render();
    }
    if (mode==='multiple') {
      const places=window.parent.document.getElementById('a30').contentWindow.YouAppListings.places().filter(item=>!isManaged(item));
      previewCount(2,'active');
      if (![...db.requests.values()].some(r=>r.status==='pending')) {
        const branch=places.find(place=>!db.stores.has(place.id) && !db.requests.has(place.id));
        if (branch) sampleClaim(db,branch,'pending',true);
      }
      return toBusiness();
    }
    const item = S.screen==='listingClaim' ? flow?.request?.item : db.requests.get(db.latest)?.item;
    if(item)db.latest=item.id;
    if(!item || !db.requests.has(item.id))return toast('Open a request first.');
    const r=db.requests.get(item.id);
    if (mode==='notice')return open(item,'notice');
    if (!Object.hasOwn(labels,mode))return;
    r.status=mode;
    if (['approved','revoked'].includes(mode)) delete r.sample;
    if(r.status==='approved'){
      db.previewLimit=null;
      db.stores.set(item.id,{...item,role:'Owner'});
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
    previewCount, count:previewSize, mix:()=>session().previewMix || 'mixed',
    hasListings: () => myStores().length > 0 || session().requests.size > 0,
    view:id=>open(session().requests.get(id).item),
    add:startAdd,
    step:()=>S.screen==='listingClaim'?flow?.page:'',
    current:()=>S.screen==='listingClaim'?flow?.request:session().requests.get(session().latest),
    selected:()=>myStores().find(x=>x.id===session().active),
    apply({fields,name,address,city,rate,ref,category,salesLabel,qr},previous){
      const db=session();
      const item={id:previous?.item.id || 'new-'+db.serial++,name,address:address+', '+city,rate};
      const r={item,kind:'Application',status:'pending',ref:previous?.ref||ref,data:{role:'Owner',city,address,fields,category,salesLabel,qr}};
      db.requests.set(item.id,r);db.latest=item.id;
      return r;
    },
    reviewExample(item) {
      const db=session();
      db.stores.delete(item.id);
      sampleClaim(db,item);
      open(item,'status');
    },
    claim(id){A.merchantAction({dataset:{op:'claim',key:id}})},
    openPlace(id,preview){
      if (preview) session().managed=preview==='managed'?id:null;
      A.mxOpen({dataset:{id}});
    },
    search(){A.feedMerchants()},
    hubOpen(){S.bizRole='merchant';  render()}
  };
})();
