function installPrototypeForms({win, activeRenderer, status}) {
  /* Embed Elite and Merchant registration in the shell. */
  const wvOv = document.getElementById('wvOv');
  const WV_TITLE = {elite:'Elite application', merchant:'Merchant application', 'merchant-add':'Merchant application'};
  let wvFrame = null, wvLast = null;
  function openForm(name, query='', previous=null){
    if (wvFrame) wvFrame.remove();
    wvFrame = document.createElement('iframe');
    wvFrame.dataset.webview = '1'; wvFrame.title = WV_TITLE[name];
    wvFrame.src = 'prototype/forms/index.html#' + name;
    if (name==='merchant' && win('a30').YouAppListings) {
      const frame = wvFrame;
      const listings = win('a30').YouAppListings;
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        const field = id => doc.getElementById(id);
        field('mName').value = (previous?.item.name || query || field('mName').value).trim();
        if (previous) {
          field('mAddr').value = previous.data.address;
          field('mCity').value = previous.data.city;
          field('mCb').value = previous.item.rate;
          for (const [id,value] of Object.entries(previous.data.fields || {})) field(id).value=value;
        }
        const form = field('m1');
        // The existing form supports both self-registration and Elite referrals.
        // Only self-registration adds a request to the signed-in user's list.
        const hint = doc.createElement('section');
        hint.className = 'listing-match';
        hint.hidden = true;
        form.prepend(hint);
        const normal = value => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
        const check = doc.createElement('input');
        check.type='checkbox';
        let matches = [];
        function duplicates(){
          const name=normal(field('mName').value);
          const addr=normal(field('mAddr').value);
          const existing = [...listings.places(), ...Array.from(window.__merchantSession?.requests.values() || [])
            .filter(r=>r.kind==='Application' && r.item.id!==previous?.item.id && r.status!=='withdrawn').map(r=>r.item)];
          matches=existing.filter(item=>name && normal(item.name)===name || addr.length>=5 && normal(item.address).startsWith(addr));
          hint.replaceChildren();
          hint.hidden=!matches.length;
          check.checked=false;
          if(!matches.length)return;
          const title=doc.createElement('b');
          title.textContent='Is this your business?';
          hint.append(title);
          for(const item of matches){
            const branch=doc.createElement('button');
            branch.type='button';
            branch.textContent=item.name+' \u00b7 '+item.address+' \u203a';
            branch.onclick=()=>{
              closeForm();
              if(item.id.startsWith('new-'))return win(activeRenderer()).YouAppListings.view(item.id);
              window.__findMerchant(item.id);
            };
            hint.append(branch);
          }
          const label=doc.createElement('label');
          label.append(check,' This is a different branch at a different address.');
          hint.append(label);
        }
        for (const id of ['mName','mAddr','mCity']) field(id).addEventListener('input',duplicates);
        duplicates();
        form.addEventListener('submit',event=>{
          if (!matches.length) return;
          const exact=matches.some(x=>normal(x.address).startsWith(normal(field('mAddr').value)));
          if (check.checked && !exact) return;
          event.preventDefault();event.stopImmediatePropagation();
          check.setCustomValidity(exact?'This location already exists. Open its listing.':'Confirm the branch or open the matching listing.');
          hint.scrollIntoView({block:'center'});check.reportValidity();check.setCustomValidity('');
        },true);
        const done = doc.createElement('button');
        done.type='button';done.className='btn primary';
        done.textContent='View my merchants';
        done.onclick=()=>{closeForm();window.__merchantBusiness()};
        field('m2').querySelector('.ref').after(done);
        new MutationObserver(()=>{
          if(frame!==wvFrame || field('m2').classList.contains('hide') || done.dataset.sent)return;
          done.dataset.sent='1';
          const rate=Number(field('mCb').value.trim());
          const ref=field('mRefNo').textContent;
          const fields = Object.fromEntries(Array.from(form.querySelectorAll('input[id],select[id]'))
            .filter(el=>['text','select-one','tel','email','number'].includes(el.type)).map(el=>[el.id,el.value]));
          const category=field('mCat').selectedOptions[0].textContent;
          const salesLabel=field('mSales').value ? field('mSales').selectedOptions[0].textContent : '';
          const qr=field('mQr').files[0]?.name;
          const request=listings.apply({fields,category,salesLabel,qr,name:field('mName').value.trim(),address:field('mAddr').value.trim(),city:field('mCity').value,rate,ref},previous);
          field('mRefNo').textContent=request.ref;
          win(activeRenderer()).__refresh();
          status();
        }).observe(field('m2'),{attributes:true,attributeFilter:['class']});
      },{once:true});
    }
    wvOv.appendChild(wvFrame);
    document.getElementById('wvTitle').textContent = WV_TITLE[name];
    wvLast = document.activeElement; wvOv.classList.add('on');
    setTimeout(() => document.getElementById('wvX').focus(), 340);
  }
  function closeForm(){
    wvOv.classList.remove('on');
    setTimeout(() => { if (wvFrame && !wvOv.classList.contains('on')) { wvFrame.remove(); wvFrame = null; } }, 360);
    try { win(activeRenderer()).__refresh(); } catch(e){}
    try { if (wvLast) wvLast.focus(); } catch(e){}
    status();
  }
  window.__openMerchantApplication = (query,previous) => openForm('merchant',query,previous);
  window.__yaFormClose = closeForm;
  window.__yaFormSubmitted = function(type){
    try {
      if (type === 'elite') win('w2').__set('sh', 'pending');
      if (type === 'merchant' && !win('a30').YouAppListings) win('w2').__set('mreq', 'pending');
      win('a30').__refresh();
    } catch(e){}
    status();
  };
  document.getElementById('wvX').addEventListener('click', closeForm);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wvOv.classList.contains('on')) closeForm(); });
  const FORM_CTA = [
    [/^(become (an )?elite|apply to become (an )?elite|apply as (an )?elite|contact support to become (an )?elite)$/, 'elite'],
    [/^become (a )?merchant$/, 'merchant'],
    [/^(let.?s )?add (a|another) merchant$/, 'merchant-add']
  ];
  function hookFrame(k){
    let d; try { d = win(k).document; } catch(e){ return; }
    if (!d || d.__yaFormHook) return; d.__yaFormHook = true;
    d.addEventListener('click', e => {
      const el = e.target.closest && e.target.closest('button,a,[role="button"],[onclick],[data-act],[data-go],[data-to],[data-nav],[data-a],.btn');
      if (!el || el.dataset.act === "merchantAction") return;
      const t = (el.innerText || el.textContent || '').replace(/[›→+✓]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
      for (const [re, name] of FORM_CTA) {
        if (re.test(t)) { e.preventDefault(); e.stopImmediatePropagation(); openForm(name); return; }
      }
    }, true);
  }
  return hookFrame;
}
