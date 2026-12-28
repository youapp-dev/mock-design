(() => {
const root=document.getElementById('admin-campaigns');
const zone=root.attachShadow({mode:'open'});
zone.innerHTML='<link rel="stylesheet" href="campaign.css"><div data-style="modern" id="host"></div>';
const host=zone.getElementById('host');
const C=window.Campaign350;
const douglas=C.design==='douglas';
const {defaults,originalTerms,esc}=C;
let {prefs,records,drafts}=C.read();
let theme='cny';
const active=()=>prefs[theme]||drafts[theme]||defaults('cny');
const sv=k=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="${({left:'M19 12H5m6-6-6 6 6 6',right:'M5 12h14m-6-6 6 6-6 6',reset:'M3 5v6h6M4 10a8.5 8.5 0 1 1 1 7',expand:'M4 10V4h6M4 4l6 6m10 4v6h-6m6 0-6-6',full:'M5 3h14v18H5zM9 7h6m-6 5h6m-6 5h3',ok:'M4 12l5 5L20 6',file:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4',clock:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M12 7v5l3 2'})[k]}"/></svg>`;
const copy=x=>structuredClone(x);
function plain(h){let el=document.createElement('div');el.innerHTML=h;for(let br of el.querySelectorAll('br'))br.replaceWith('\n');for(let node of el.querySelectorAll('th,td'))node.append('   ');for(let node of el.querySelectorAll('p,h3,li,tr'))node.append('\n\n');return el.textContent.trim().replace(/\n{3,}/g,'\n\n')}
const termsCopy=plain(originalTerms);
const action=(key,text,cl='')=>`<button type="button" data-act="${key}" class="abtn ${cl}">${text}</button>`;
const mainBtn=(key,t)=>action(key,t,'main350');
const linkBtn=(key,t)=>`<button data-act="${key}" class="actionlink">${t}</button>`;
const money=v=>'RM'+Number(v).toLocaleString('en-MY');
const fmt=x=>x?new Date(x+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
const tag=(label,ok=false)=>`<span class="tag350 ${ok?'':'draft350'}">${label}</span>`;
const heading=(a,b='')=>`<div class="pheading"><h5>${a}</h5>${b}</div>`;
const dataLine=(l,b)=>`<div class="readRow"><span>${l}</span><b>${esc(b)}</b></div>`;
const tiles=items=>`<div class="tiles350">${items.map(([k,v])=>`<div class="paper"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
const entries=(c=active())=>[...(records[theme]||[]),...(!['cny','ram'].includes(theme)?[]:[['Mei Wong','YA-10275','16:42','Verified','Discover'],['Ken Lim','YA-10264','16:08','Pending','You page'],['Aisha Tan','YA-10146','15:35','Verified','Discover']].map(([name,id,h,kyc,source])=>({name,id,kyc,source,time:(theme==='cny'?'28 Jan 2027':'24 Feb 2027')+', '+h,version:'1.0',terms:originalTerms,campaign:defaults(theme).title})))];
function makeDesk(host,key,cfg,person=0){
 const desk=document.createElement('div');desk.className='desk';host.replaceChildren(desk);
 desk.config=cfg||copy(key==='draft'&&drafts[theme]?drafts[theme]:active());desk.person=person;
 if(!cfg&&key==='invalid')desk.config.end=desk.config.start.slice(0,4)+'-01-01';
 if(!cfg&&key==='missing')desk.config.termsHTML='';
 if(key==='blank'&&!cfg)blankDesk(desk);
 drawDesk(desk,key)
}
function blankDesk(d){d.config={...defaults('cny'),title:'',start:'',end:'',min:'',prize:'',termsHTML:''}}
function drawDesk(a,k){
 const v=a.config,org=defaults(v.type),list=entries(),live=['people','record','empty','live'].includes(k),setup=['blank','details','invalid'].includes(k),legal=['legal','missing'].includes(k),review=['review','confirm','draft'].includes(k);
 a.dataset.state=k;
 a.dataset.season=v.type;
 const val=n=>esc(v[n]),fld=(n,t,ph='',typ='text',max=55)=>`<label>${t}<input type="${typ}" name="${n}" maxlength="${max}" value="${val(n)}" placeholder="${ph}" ${typ==='number'?'min="1" step="1"':''} class="${k==='invalid'&&n==='end'?'badfield':''}"></label>`;
 const area=(n,t,content,limit)=>`<label>${t}<textarea class="${n==='terms'?'termsEdit':''} ${k==='missing'&&n==='terms'?'badfield':''}" name="${n}" maxlength="${limit}" placeholder="Enter ${t.toLowerCase()}">${esc(content)}</textarea></label>`;
 const checkbox=(n,label,on)=>`<label class="check350"><input type="checkbox" name="${n}" ${on?'checked':''}>${label}</label>`;
 const duo=(a,b)=>`<div class="pair350">${a}${b}</div>`;
 const err=t=>`<p class="alert350">${t}</p>`;
 const nav=(back,next,cap)=>`<div class="tfoot">${action(back,back==='index'?'Cancel':'← Back')}${action('save','Save draft')}${mainBtn(next,cap+' →')}</div>`;
 let preview='',body='',title=({index:'Campaigns',appearance:'Campaign appearance',popup:'Homepage pop-up',landing:'Campaign landing page',draft:'Campaign draft',live:v.title,people:'Participants',empty:'Participants',record:'Consent details'})[k]||(setup?'Create campaign':legal?'Terms & conditions':'Review campaign');
 const columns=(content,key,caption,footer)=>{preview=key;return `<div class="columns"><div class="paper fields350">${content}</div><div class="miniphone"><strong>${caption}</strong><div class="smallphone"></div></div></div>${footer}`};
 let side=k==='index'?mainBtn('blank','+ Create campaign'):live?(C.schedule(v).status==='soon'?tag('Scheduled'):tag('Opt-in open',true)):tag(k==='blank'?'New':'Draft');
 const meta=k==='index'?(douglas?'YouApp 3.5.0 · Festival campaigns':'Jade Pass · Backup'):setup?'Campaign settings   /   Malaysia time':(v.title||'Campaign')+'   ·   '+theme.toUpperCase();
 if(k==='index'){
 const items=Object.keys({...prefs,...drafts});
 body=tiles([['Campaigns',items.length],['Open for opt-in',Object.values(prefs).filter(c=>C.schedule(c).status==='open').length],['Registrations',6+Object.values(records).flat().length]])+`<div class="paper">${heading('All campaigns','<small>Malaysia time</small>')}<table class="tbl"><thead><tr><th>Campaign</th><th>Campaign dates</th><th>Prize pool</th><th>Status</th><th></th></tr></thead><tbody>${items.map(t=>{const cfg=prefs[t]||drafts[t]||defaults(t);return `<tr><td>${esc(cfg.title)}<span class="fn">${t.toUpperCase()}</span></td><td>${fmt(cfg.start)} – ${fmt(cfg.end)}</td><td>${money(cfg.prize)}</td><td>${prefs[t] ? (C.schedule(cfg).status==='soon' ? tag('Scheduled') : tag('Open',true)) : tag('Draft')}</td><td>${linkBtn('go-'+t,prefs[t]?'Manage':'Edit draft')} ${prefs[t]&&drafts[t]?linkBtn('edit-'+t,'Resume draft'):''}</td></tr>`}).join('')}</tbody></table></div><div class="paper space">${heading('Recent activity')}<div class="logRow"><span class="iconplate">${sv('file')}</span><strong>${esc(v.title)} · ${prefs[theme]?'Published':'Draft saved'}</strong><small>Florence</small></div><div class="logRow"><span class="iconplate">${sv('ok')}</span><strong>Campaign terms · v${val('version')}</strong><small>English</small></div></div>`
 }
 if(setup){
  body=columns(heading('Campaign details','<small>English</small>')+fld('title','Campaign name','Enter campaign name','text',26)+duo(fld('start','Start date','','date'),fld('end','End date','','date'))+(k==='invalid'?err('The end date must be after the start date.'):'')+duo(fld('prize','Prize pool (RM)','0','number'),fld('min','Minimum prize (RM)','0','number'))+
  `<div class="section350">${heading('Registration window')}${checkbox('immediate','Open opt-in when published',v.immediate)}<div class="pair350">${v.immediate?'<label>Opens<div class="fake">On publication</div></label>':fld('open','Opens','','date')}${fld('close','Closes · optional','','date')}</div><p class="helpTop">If left blank, opt-in closes when the campaign ends.</p></div>`,'guide','Campaign preview',nav('index','appearance','Appearance'))
 }
 if(k==='appearance'){
 body=columns(heading('Festival artwork','<small>Original illustrations</small>')+`<label>Illustration set<select name="type"><option value="cny" ${v.type==='cny'?'selected':''}>Chinese New Year</option><option value="ram" ${v.type==='ram'?'selected':''}>Ramadan</option></select></label><div class="festival-art">${douglas?'':C.artwork(v.type)}<div><b>${douglas?'Douglas Original':'Jade Pass · Backup'}</b><small>${douglas?'Original festival illustrations':v.type==='cny'?'CNY red & gold':'Ramadan jade & gold'}</small></div></div><div class="dress"><div><strong>${org.title}</strong><small>${douglas?'DuitNow scan and market stalls':v.type==='cny'?'Pavilion, lanterns & gold rays':'Mosque, crescent & gold rays'}</small></div><span class="badgeEnd">SVG</span></div><div class="section350">${heading('Campaign banner')}${fld('banner','Banner headline','Share up to '+money(v.prize),'text',48)}${checkbox('discover','Discover homepage',!v.noDiscover)}${checkbox('wallet','You page · Below wallet balance',!v.noWallet)}<div class="hint350">The banner shows the campaign dates and current opt-in status.</div></div>`,v.noDiscover?'wallet':'discover','Banner preview',nav('details','popup','Homepage pop-up'))
 }
 if(k==='popup'){
 body=columns(heading('Discover homepage')+checkbox('popupOn','Show the campaign pop-up',!v.disabled)+fld('popup','Headline','Campaign headline','text',38)+fld('cta','Button label','See how it works','text',26)+`<label>Frequency<select name="frequency">${['Opening, day one, then weekly','Opening and day one','Once at opening'].map(t=>`<option ${t===v.frequency?'selected':''}>${t}</option>`).join('')}</select></label><div class="section350">${dataLine('Audience','Users who haven’t opted in')}${dataLine('Destination','Campaign landing page')}${dataLine('Early spending',v.type==='cny'?'Personalized amount':'Not applicable')}</div>`,'popup','Homepage preview',nav('appearance','landing','Landing page'))
 }
 if(k==='landing'){
 body=columns(heading('Hero content')+fld('hero','Title','Page title','text',70)+area('desc','Description',v.desc,150)+`<div class="section350">${heading('Page sections','<small>Festival layout</small>')}${['Prize pool & minimum prize',...(v.type==='cny'?['Early spending']:[]),'How to take part','Multipliers & prize calculator','Eligible payments & exclusions','FAQs & full terms'].map(l=>`<div class="sectionHead">${sv('ok')}${l}</div>`).join('')}</div>`,'guide','Landing page preview',nav('popup','legal','Terms & conditions'))
 }
 if(legal){
 body=columns(heading('User agreement','<small>English</small>')+duo(fld('version','Terms version','1.0','text',12),'<label>Scope<div class="fake">Both festivals</div></label>')+area('terms','Campaign terms',plain(v.termsHTML),40000)+(k==='missing'?err('Add the terms before reviewing this campaign.'):'')+area('agree','Checkbox label',v.agree,150),'opt','Opt-in sheet',nav('landing','review','Review campaign'))
 }

 if(review||k==='live'){
 const content=(k==='draft'||k==='live'?`<div class="status350">${sv('ok')}${live?(C.schedule(v).status==='soon'?'Campaign published. Opt-in opens on '+fmt(v.open)+'.':'Campaign published. Opt-in is open.'):'Draft saved. Visible to admins only.'}</div>`:'')+heading('Campaign overview',!live?linkBtn('details','Edit details'):'')+dataLine('Campaign',v.title)+dataLine('Dates',fmt(v.start)+' – '+fmt(v.end))+dataLine('Prize pool',money(v.prize))+dataLine('Minimum prize',money(v.min))+dataLine('Opt-in opens',v.immediate?'On publication':fmt(v.open))+dataLine('Homepage pop-up',v.disabled?'Off':'On')+dataLine('Terms','English · v'+v.version)+(!live?'<div class="hint350">Users must scroll through the terms and tick the agreement before they can opt in.</div>':dataLine('Participants',list.length));
 const footer=live?`<div class="tfoot">${action('index','Campaigns')}${action('details','Edit campaign')}${mainBtn('people','View participants →')}</div>`:k==='draft'?`<div class="tfoot">${action('index','Campaigns')}${mainBtn('review','Review campaign →')}</div>`:`<div class="tfoot">${action('legal','← Back to terms')}${action('save','Save draft')}${mainBtn('confirm','Publish campaign')}</div>`;
 body=columns(content,live?'discover':k==='draft'?'wallet':'guide','App preview',footer)
 }
 if(k==='people'||k==='empty'){
 const rows=list.map((r,i)=>`<tr ${k==='empty'?'hidden':''}><td>${esc(r.name)}<span class="fn">${r.id}</span></td><td>${esc(r.time)}</td><td>${tag(r.kyc,r.kyc==='Verified')}</td><td>v${esc(r.version)}</td><td>${linkBtn('user-'+i,'View →')}</td></tr>`).join('');
 body=tiles([['Opt-ins',list.length],['Verified',list.filter(r=>r.kyc==='Verified').length],['Verification pending',list.filter(r=>r.kyc==='Pending').length]])+`<div class="paper listCard"><div class="snip"><input name="q" type="search" style="width:285px;margin:0" placeholder="Search name or user ID" aria-label="Search participants" value="${k==='empty'?'YA-00000':''}"><span class="muted">Malaysia time</span></div><table class="tbl"><thead><tr><th>Participant</th><th>Opted in</th><th>Identity</th><th>Terms</th><th>Record</th></tr></thead><tbody>${rows}</tbody></table><div class="empty350" ${k==='empty'||!list.length?'':'hidden'}>${sv('file')}<b>No matching participants</b>Try another name or user ID.<br><br>${action('people','Clear search')}</div></div><div class="tfoot">${action('live','← Campaign overview')}</div>`
 }
 if(k==='record'){
 const r=list[a.person]||list[0];body=`<div class="paper">${heading(esc(r.name),tag('Opted in',true))}<div class="statline">${[['User ID',r.id],['Opted in · MYT',r.time],['Source',r.source]].map(([l,t])=>`<div><span class="muted">${l}</span><b>${esc(t)}</b></div>`).join('')}</div><div class="summary">${esc(r.campaign)} &nbsp; · &nbsp; Identity ${r.kyc.toLowerCase()}</div></div><div class="paper space">${heading('Accepted terms',tag('English · v'+esc(r.version)))}<div class="snap" tabindex="0">${r.terms}</div><div class="miniLog">Read-only copy &nbsp; · &nbsp; ${r.id} / ${theme.toUpperCase()}</div></div><div class="tfoot">${action('people','← Participants')}</div>`
 }
 const modal=`<div class="shadeModal"><div class="paper"><div class="sym">${sv('file')}</div><h4>Publish this campaign?</h4><p>${val('title')} will open for opt-in ${v.immediate?'on publication':'on '+fmt(v.open)}. Each registration will keep a copy of the accepted terms.</p>${dataLine('Campaign starts',fmt(v.start))}${dataLine('Terms version','v'+v.version+' · English')}<div class="endBtns">${action('review','Cancel')}${mainBtn('publish','Publish campaign')}</div></div></div>`;
 a.innerHTML=`<div class="aBody" ${k==='confirm'?'inert':''}><div class="heading350"><div><h4 class="deskTitle">${esc(setup&&prefs[theme]?'Edit campaign':title)}</h4><p>${esc(meta)}</p></div>${side}</div><div class="work">${body}</div></div>${k==='confirm'?modal:''}`;
 a.preview=preview;
 if(preview) {
   const picker=document.createElement('select');
   picker.setAttribute('aria-label','App preview');
   const options={popup:'Homepage pop-up',discover:'Discover banner',wallet:'Wallet banner',guide:'Campaign guide',opt:'Terms & consent',accepted:'Joined',leaderboard:'Leaderboard',spending:'My spending',friends:'Friends',shops:'10× shops',results:'Results',prize:'Minimum prize',participate:'How to take part',multiplier:'Multipliers',calc:'Prize calculator',eligible:'Eligibility',faq:'FAQs',footer:'End of guide',terms:'Full terms',read:'End of terms',tick:'Selected agreement',retry:'Retry opt-in',new:'New user',newopt:'New user terms',kyc:'Verification',ended:'Registration closed',location:'Location off',scan:'Scan',pay:'Pay merchant',upload:'Upload receipt',rush:'Final 72 hours',checking:'Review period',noprize:'No prize'};
   for(const [key,label] of Object.entries(options))picker.add(new Option(label,key));
   picker.value=preview;
   picker.onchange=()=>{a.preview=picker.value;previewDesk(a)};
   a.querySelector('.miniphone strong').replaceWith(picker);
   previewDesk(a);
 }
}
function previewDesk(a){
 const s=a.querySelector('.smallphone');if(!s)return;let v={...a.config};if(!v.title)v.title='Campaign name';
 if(!v.termsHTML)v.termsHTML='<p>Your terms will appear here.</p>';
 C.frame(s,{...v,view:a.preview,preview:true})
}
function deskAct(a,k){
 const v=a.config;
 if(k.startsWith('go-')||k.startsWith('edit-')){
   theme=k.slice(k.indexOf('-')+1);
   const edit=k.startsWith('edit-')||!prefs[theme];
   a.config=copy(edit?drafts[theme]:prefs[theme]);
   drawDesk(a,edit?'details':'live');return
 }
 if(k.startsWith('user-')){a.person=Number(k.slice(5));drawDesk(a,'record');return}
 if(k==='blank'){theme='fest-'+Date.now().toString(36);blankDesk(a)}
 if(k==='index'){theme=C.read().selected;a.config=copy(active())}
 const error=(n,msg)=>{const el=a.querySelector('[name='+n+']');if(el){el.setCustomValidity(msg);el.reportValidity()}else throw new Error(msg)};
 if(['appearance','save','review','confirm','publish'].includes(k)){
  if(!v.title.trim()){if(!a.querySelector('[name=title]'))drawDesk(a,'details');error('title','Enter a campaign name.');return}
  if(k!=='save'){
   if(!v.start||!v.end||v.end<=v.start){drawDesk(a,'invalid');return}
   if(!v.prize||!v.min||+v.prize<=0||+v.min<=0||+v.min>+v.prize){drawDesk(a,'details');error('min','Enter positive amounts. The minimum cannot exceed the pool.');return}
   if(!v.immediate&&(!v.open||v.open>v.end)){drawDesk(a,'details');error('open','Set an opening date within the campaign window or earlier.');return}
   if(v.close&&(v.close>v.end||(!v.immediate&&v.close<v.open))){drawDesk(a,'details');error('close','Check the opt-in window.');return}
  }
 }
 if(['review','confirm','publish'].includes(k)){
  if(!plain(v.termsHTML)){drawDesk(a,'missing');return}
  if(!v.version.trim()||!v.agree.trim()){drawDesk(a,'legal');error(v.version.trim()?'agree':'version','Complete this field.');return}
 }
 if(k==='save'){
   C.update(data=>{data.drafts[theme]=copy(v)});
   drafts=C.read().drafts;k='draft'
 }
 if(k==='publish'){
   C.update(data=>{data.prefs[theme]=copy(v);delete data.drafts[theme];data.selected=theme});
   ({prefs,drafts}=C.read());k='live'
 }
 drawDesk(a,k)
}
zone.addEventListener('input',e=>{
 const f=e.target,a=f.closest('.desk');if(!a||!f.name)return;
 if(f.name==='q'){const q=f.value.toLowerCase().trim();let n=0;a.querySelectorAll('tbody tr').forEach(tr=>{const td=tr.cells[0];tr.hidden=!td.textContent.toLowerCase().includes(q);if(!tr.hidden)n++});a.querySelector('.empty350').hidden=!!n;return}
 const v=a.config;f.setCustomValidity('');f.classList.remove('badfield');a.querySelector('.alert350')?.remove();
 if(f.name==='type'){const t=f.value;v.type=t;drawDesk(a,'appearance');return}
 if(f.name==='terms'){v.termsHTML=f.value.trim()===termsCopy?originalTerms:esc(f.value.trim()).replaceAll('\n','<br>')}
 else if(f.name==='popupOn')v.disabled=!f.checked;
 else if(f.name==='wallet')v.noWallet=!f.checked;
 else if(f.name==='discover')v.noDiscover=!f.checked;
 else if(f.name==='immediate'){v.immediate=f.checked;drawDesk(a,'details');return}
 else v[f.name]=f.value;
 clearTimeout(a.pending);a.pending=setTimeout(()=>{if(a.isConnected)previewDesk(a)},240)
});
zone.addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]');
 if(!btn)return;
 const desk=btn.closest('.desk');
 deskAct(desk,btn.dataset.act);
 if(desk.getBoundingClientRect().top<0)desk.scrollIntoView({block:'start'});
});
window.addEventListener('storage',event=>{
 if(event.key!==C.key)return;
 ({prefs,drafts,records}=C.read());
 const desk=host.querySelector('.desk');
 if(!event.newValue){theme='cny';makeDesk(host,'index');return}
 if(['index','people','live'].includes(desk.dataset.state))drawDesk(desk,desk.dataset.state);
});
makeDesk(host,'index');
})();
