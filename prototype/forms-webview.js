function installPrototypeForms({win, activeRenderer, status, discover}) {
  /* Embed Elite and Merchant registration in the shell. */
  const wvOv = document.getElementById('wvOv');
  const WV_TITLE = {elite:'Elite application', merchant:'Merchant application', 'merchant-add':'Merchant application'};
  const close = document.getElementById('wvX');
  const styles = document.createElement('link');
  styles.rel = 'stylesheet';
  styles.href = 'prototype/forms-webview.css';
  document.head.append(styles);
  const errorPage = document.createElement('section');
  errorPage.className = 'wv-error';
  errorPage.hidden = true;
  errorPage.innerHTML = `
    <div class="wv-error-message" role="alert">
      <img src="prototype/web-app-unavailable.png" width="256" height="195" alt="">
      <h1>Temporarily unavailable</h1>
      <p>The page isn’t responding right now.<br>Please try again in a moment.</p>
    </div>
    <button type="button"><img src="design-system/assets/Icons/refresh.svg" alt="" width="20" height="20">Try again</button>`;
  wvOv.append(errorPage);
  const retry = errorPage.querySelector('button');
  let wvFrame = null, wvLast = null, loadTimer;

  const result = document.createElement('section');
  result.id = 'webErrorScreen';
  result.hidden = true;
  wvOv.append(result);
  let reconnect;

  function showError(state, details, action) {
    discardFrame();
    if (!wvOv.classList.contains('on')) wvLast = document.activeElement;
    errorPage.hidden = true;
    result.hidden = false;
    wvOv.classList.add('on');
    wvOv.setAttribute('aria-labelledby', 'recoveryTitle');
    renderErrorScreen(result, state, details, action);
    status();
  }

  function discardFrame() {
    reconnect = null;
    clearTimeout(loadTimer);
    wvFrame?.remove();
    wvFrame = null;
  }

  function openForm(name, query='', previous=null, simulateFailure=false){
    discardFrame();
    if (!wvOv.classList.contains('on')) wvLast = document.activeElement;
    result.hidden = true;
    result.querySelector("dialog")?.close();
    result.onclick = null;
    wvOv.setAttribute('aria-labelledby', 'wvTitle');
    document.getElementById('wvTitle').textContent = WV_TITLE[name];
    errorPage.hidden = true;
    wvOv.classList.add('on');
    close.focus({preventScroll:true});
    status();

    function unavailable(state = navigator.onLine ? 'server' : 'offline') {
      if (window.renderErrorScreen) {
        const retryForm = () => openForm(name, query, previous);
        showError(state, {}, action => {
          if (state === 'missing') return action === 'primary' ? discover() : closeForm();
          if (action === 'secondary') return showErrorHelp(result);
          retryForm();
        });
        if (state === 'offline') reconnect = retryForm;
        return;
      }
      discardFrame();
      const statusBar = win('w2').document.querySelector('.sb');
      if (statusBar && !errorPage.querySelector('.sb')) {
        const bar = statusBar.cloneNode(true);
        bar.setAttribute('aria-hidden', 'true');
        errorPage.prepend(bar);
      }
      retry.onclick = () => openForm(name, query, previous);
      errorPage.hidden = false;
      retry.focus({preventScroll:true});
    }
    if (simulateFailure) return unavailable(simulateFailure);
    if (!navigator.onLine && window.renderErrorScreen) return unavailable('offline');

    wvFrame = document.createElement('iframe');
    wvFrame.dataset.webview = '1'; wvFrame.title = WV_TITLE[name];
    const frame = wvFrame;
    // Keep the shell's loading screen over failed navigations and provider error pages.
    frame.style.visibility = 'hidden';
    frame.addEventListener('load', () => {
      if (frame !== wvFrame || !wvOv.classList.contains('on')) return;
      const doc = frame.contentDocument;
      const formId = name === 'elite' ? 'e1' : 'm1';
      const code = doc?.defaultView?.performance.getEntriesByType('navigation')[0]?.responseStatus;
      if (code === 404 || code === 410) return unavailable('missing');
      if (code >= 400 || !doc?.querySelector(`html.wv form#${formId}`)) {
        unavailable();
        return;
      }
      clearTimeout(loadTimer);
      frame.style.removeProperty('visibility');
    });
    frame.addEventListener('error', () => {
      if (frame === wvFrame && wvOv.classList.contains('on')) unavailable();
    });
    loadTimer = setTimeout(unavailable, window.renderErrorScreen ? 30000 : 15000);
    wvFrame.src = 'prototype/forms/index.html#' + name;
    if (name==='merchant' && win('a30').YouAppListings) {
      const listings = win('a30').YouAppListings;
      frame.addEventListener('load', () => {
        if (frame !== wvFrame) return;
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
  }
  function closeForm(){
    clearTimeout(loadTimer);
    reconnect = null;
    retry.onclick = null;
    result.querySelector("dialog")?.close();
    result.onclick = null;
    wvOv.classList.remove('on');
    setTimeout(() => {
      if (wvOv.classList.contains('on')) return;
      discardFrame();
      errorPage.hidden = true;
      result.hidden = true;
    }, 360);
    if (wvFrame && !wvFrame.style.visibility) {
      try { win(activeRenderer()).__refresh(); } catch(e){}
    } else discardFrame();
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
  window.addEventListener('online', () => reconnect?.());
  close.addEventListener('click', closeForm);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !wvOv.classList.contains('on')) return;
    const help = result.querySelector('dialog[open]');
    if (help) help.close();
    else closeForm();
  });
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
  return {hookFrame, showError, previewError: (state='server') => openForm('elite', '', null, state)};
}
