(() => {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const icon = name => `<img src="../design-system/assets/Icons/${name}.svg" alt="">`;
  const info = '<img src="assets/dashboard-info.svg" alt="">';
  const pageTitle = (title, subtitle = '') => `<header class="operations-header"><nav class="operations-breadcrumb" aria-label="Breadcrumb"><a href="#overview">Dashboard</a><span aria-hidden="true">/</span><span>${title}</span></nav><h2 class="operations-title">${title}</h2>${subtitle ? `<p class="operations-subtitle">${subtitle}</p>` : ''}</header>`;
  const filters = (placeholder, options) => `<div class="operation-tools"><input type="search" placeholder="${placeholder}" aria-label="${placeholder.replace('...','')}"><select aria-label="Filter by status"><option value="">Filter</option>${options.map(value => `<option>${value}</option>`).join('')}</select></div>`;
  const table = headers => `<div class="operation-table" tabindex="0"><table><thead><tr>${headers.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
  const pill = (value,tone) => `<span class="operation-pill" data-tone="${tone}">${escape(value)}</span>`;
  const action = (key, text, id, asset) => `<button type="button" data-action="${key}" data-id="${id}" aria-label="${text}" title="${text}">${icon(asset)}</button>`;
  const date = value => new Date(value).toLocaleString('en-US', {month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'});
  const empty = (length, text) => `<tr><td colspan="${length}">${text}</td></tr>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'operation-dialog';
  dialog.setAttribute('aria-labelledby','operation-dialog-title');
  dialog.innerHTML = '<h2 id="operation-dialog-title"></h2><p></p><form method="dialog"><button value="close">Close</button> <button value="confirm" hidden>Confirm</button></form>';
  document.querySelector('.workspace').append(dialog);
  function details(title, body, confirm) {
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = body;
    dialog.querySelector('[value=confirm]').hidden = !confirm;
    dialog.returnValue = 'close';
    dialog.onclose = () => { if (dialog.returnValue === 'confirm') confirm?.(); };
    dialog.showModal();
  }

  const broadcast = document.getElementById('admin-broadcast');
  broadcast.innerHTML = pageTitle('Broadcast Notification','Send push notifications to users') + `
    <div class="operations-grid">
      <section class="operation-panel"><h3>Send Broadcast</h3>
        <form class="operation-surface operation-form">
          <label>Notification Title <b>*</b><input name="title" placeholder="Enter notification title" maxlength="100" required><small data-count="title">0/100</small></label>
          <label>Notification Body <b>*</b><textarea name="body" placeholder="Enter notification message" maxlength="500" required></textarea><small data-count="body">0/500</small></label>
          <div><label for="broadcast-image">Image (Optional)</label><small>Recommended dimensions: 365 × 150 px</small><label class="file-drop" for="broadcast-image">${icon('image-fill')}<span>Click to upload image</span><small data-file-name>PNG, JPG — 365×150 px</small><input id="broadcast-image" name="image" type="file" accept="image/png,image/jpeg"></label></div>
          <label>Send to <b>*</b><select name="audience"><option>Everyone</option><option>Below minimum version</option></select><small>Select the audience that will receive this notification.</small></label>
          <label>Date and Send Time <b>*</b><input type="datetime-local" name="when" required></label>
          <button class="operation-submit" type="submit" disabled>Create Broadcast</button>
          <div role="status" data-broadcast-status hidden></div>
        </form>
      </section>
      <section class="operation-panel"><div class="operation-panel-heading"><h3>Broadcast Notification List ${info}</h3>${filters('Search broadcasts...', ['Scheduled','Close'])}</div>
        ${table(['No','Title','Body','Type','Cover Image','Scheduled Time','Created Time','Updated Time','Status','Actions'])}
      </section>
    </div>`;
  const broadcastForm = broadcast.querySelector('form');
  const broadcastRows = [
    ['testt','testtt','2026-10-12T12:55','2026-10-12T12:53','2026-10-12T12:57'],
    ['🌕 Happy Mid-Autumn Festival!','Exploring festive activities? Book a YouApp Host to join you this Mid-Autumn Festival.','2026-09-25T08:00','2026-09-24T15:28','2026-09-25T08:00'],
    ...['10:43','08:28','07:00'].map(time => ['🇲🇾 Happy 69th National Day!','Celebrating 69 years of unity, diversity and Malaysian spirit. Find experiences from our local hosts.','2026-08-31T'+time,'2026-08-29T12:35','2026-08-31T'+time]),
    ['Update Required','A new version of YouApp is available. Please update your app to continue.','2026-07-16T16:08','2026-07-16T16:08','2026-07-16T16:08'],
  ].map(([title,body,when,created,updated],i) => ({id:i+1,title,body,when,created,updated,status:'Close',audience:i===5?'below_version_minimum':'Everyone'}));
  let nextBroadcast = broadcastRows.length + 1;
  const broadcastSearch = broadcast.querySelector('input[type=search]');
  const broadcastFilter = broadcast.querySelector('[aria-label="Filter by status"]');
  const broadcastTable = broadcast.querySelector('tbody');
  function renderBroadcasts() {
    const query = broadcastSearch.value.trim().toLowerCase();
    const visible = broadcastRows.filter(row => (!broadcastFilter.value || row.status === broadcastFilter.value) &&
      [row.title,row.body,row.audience].some(value=>value.toLowerCase().includes(query)));
    broadcastTable.innerHTML = visible.map((row,i) => `<tr><td>${i+1}</td><td>${escape(row.title)}</td>
      <td>${escape(row.body.length > 62 ? row.body.slice(0,62)+'…' : row.body)}${row.body.length > 62 ? `<br><button type="button" data-action="view" data-id="${row.id}">View More</button>` : ''}</td>
      <td>${escape(row.audience)}</td><td>${escape(row.image || '–')}</td><td>${date(row.when)}</td><td>${date(row.created)}</td><td>${date(row.updated)}</td>
      <td>${pill(row.status,row.status==='Close'?'red':'blue')}</td><td>${action('view','View broadcast',row.id,'inbox')}${row.status==='Scheduled'?action('close','Cancel broadcast',row.id,'close-circle-fill'):''}</td></tr>`).join('') || empty(10,'No broadcasts match your filters.');
  }
  function updateBroadcastForm() {
    for (const key of ['title','body']) {
      const field = broadcastForm.elements[key];
      broadcastForm.querySelector(`[data-count="${key}"]`).textContent = `${field.value.length}/${field.maxLength}`;
    }
    broadcastForm.querySelector('[data-file-name]').textContent = broadcastForm.elements.image.files[0]?.name || 'PNG, JPG — 365×150 px';
    broadcastForm.querySelector('button').disabled = !broadcastForm.checkValidity() ||
      !broadcastForm.elements.title.value.trim() || !broadcastForm.elements.body.value.trim();
  }
  broadcastForm.addEventListener('input', updateBroadcastForm);
  broadcastForm.addEventListener('change', updateBroadcastForm);
  broadcastForm.addEventListener('submit', event => {
    event.preventDefault();
    if (broadcastForm.querySelector('button').disabled) return;
    const data = new FormData(broadcastForm);
    const now = new Date();
    broadcastRows.unshift({id:nextBroadcast++, title:data.get('title').trim(),body:data.get('body').trim(), when:data.get('when'),
      audience:data.get('audience'),image:data.get('image')?.name,created:now,updated:now,status:'Scheduled'});
    broadcastForm.reset();
    broadcastSearch.value = '';
    broadcastFilter.value = '';
    updateBroadcastForm();
    renderBroadcasts();
    const note = broadcast.querySelector('[data-broadcast-status]');
    note.hidden = false;
    note.textContent = 'Demo broadcast scheduled.';
  });
  broadcastSearch.addEventListener('input', renderBroadcasts);
  broadcastFilter.addEventListener('change', renderBroadcasts);
  broadcastTable.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    const row = broadcastRows.find(item => item.id === Number(button?.dataset.id));
    if (!row) return;
    if (button.dataset.action === 'close') {
      details('Cancel broadcast?', row.title, () => { row.status = 'Close'; row.updated = new Date(); renderBroadcasts(); });
    } else details(row.title, `${row.body}\n\n${row.audience} · ${date(row.when)} · ${row.status}`);
  });
  renderBroadcasts();

  const badge = document.getElementById('admin-badge-verification');
  const statuses = ['Pending','In Progress','Verified','Rejected'];
  const tones = {Pending:'amber','In Progress':'blue',Verified:'green',Rejected:'red',Approved:'green',Declined:'red'};
  const stats = [['Ready to Review',2,'Pending Verification'],['In progress',313,'In Progress Verification'],['Total Verified',1835,'Successfully verified'],['Total Rejected',930,'Total Rejected']];
  badge.innerHTML = pageTitle('Badge Verification') + `
    <div class="badge-summary">${stats.map(([title,total,subtitle],i)=>`<button class="badge-stat" type="button" data-badge-status="${statuses[i]}" aria-pressed="false"><span>${title}<strong>${total.toLocaleString('en-US')}</strong></span><small>${subtitle} ›</small></button>`).join('')}</div>
    <section class="operation-panel"><div class="operation-panel-heading"><h3>Badge Verifications ${info}</h3>${filters('Search verifications...', statuses)}</div>
      ${table(['User Name','Badge Type','Status','KYC Verify','Submitted At','Verified At','Verified By','Remark','Actions'])}
      <div class="operation-footer"><label>Show <select aria-label="Entries per page"><option>10</option><option>5</option></select> entries</label><span data-badge-summary></span>
      <div><button type="button" data-page="-1" aria-label="Previous page">‹</button> <span data-badge-page></span> <button type="button" data-page="1" aria-label="Next page">›</button></div></div>
    </section>`;
  const badgeRows = [
    ['Catherine Lee','Card ID','In Progress','Not Started','21 May 2024 05:14:21','30 November 2026 08:01:01'],
    ['Eric','Passport','Pending','Declined','16 February 2026 00:37:41','24 September 2026 09:09:51','TK Ong','No source image found for performing face match'],
    ['Zhafif +101','Drivers License','Verified','Approved','30 November 2026 05:32:58','30 November 2026 05:34:13'],
    ['Demo 321','Drivers License','Verified','Approved','30 November 2026 05:14:54','30 November 2026 05:16:49'],
    ['Nuu4','Card ID','Rejected','Manual Verification','26 November 2026 04:18:10','26 November 2026 04:19:36','','Low face match similarity'],
    ['YouApp HTML Test','–','In Progress','In Progress','25 November 2026 06:11:15','25 November 2026 06:19:02'],
    ['rama agus dwi putra','–','In Progress','Expired','18 November 2026 05:35:48','25 November 2026 05:36:03'],
    ['Bagaas youapp','Drivers License','Verified','Approved','25 November 2026 04:33:29','25 November 2026 04:35:31'],
    ['Dion+50','Card ID','Verified','Manual Verification','25 November 2026 03:56:04','25 November 2026 04:00:28','Super Admin'],
    ['Bagas+10 cihuy asoy sekali cbr','Drivers License','Verified','Approved','24 November 2026 09:07:34','24 November 2026 09:09:59'],
  ].map(([name,type,status,kyc,submitted,verified,operator,remark],id)=>({id,name,type,status,kyc,submitted,verified,operator,remark}));
  const startingCounts = statuses.map(status => badgeRows.filter(row => row.status === status).length);
  const badgeSearch = badge.querySelector('input[type=search]');
  const badgeFilter = badge.querySelector('[aria-label="Filter by status"]');
  const pageSize = badge.querySelector('[aria-label="Entries per page"]');
  const badgeTable = badge.querySelector('tbody');
  let pageNumber = 0;
  function renderBadges() {
    const query = badgeSearch.value.trim().toLowerCase();
    const visible = badgeRows.filter(row => (!badgeFilter.value || row.status === badgeFilter.value) &&
      [row.name,row.type,row.kyc].some(value=>value.toLowerCase().includes(query)));
    const size = Number(pageSize.value);
    const pages = Math.max(1,Math.ceil(visible.length / size));
    pageNumber = Math.min(Math.max(0,pageNumber),pages-1);
    const start = pageNumber * size;
    badgeTable.innerHTML = visible.slice(start,start+size).map(row => `<tr>
      <td><span class="ops-avatar">${escape(row.name.split(' ').slice(0,2).map(part=>part[0]).join('').toUpperCase())}</span>${escape(row.name)}</td>
      <td>${escape(row.type)}</td><td>${pill(row.status,tones[row.status])}</td><td>${pill(row.kyc,tones[row.kyc])}</td>
      <td>${escape(row.submitted)}</td><td>${escape(row.verified)}</td><td>${escape(row.operator || '–')}</td><td>${escape(row.remark || '–')}</td>
      <td>${action('view','View verification',row.id,'info-circle')}${row.status!=='Verified'?action('approve','Approve verification',row.id,'check-circle-fill'):''}
      ${['Pending','In Progress'].includes(row.status)?action('reject','Reject verification',row.id,'close-circle-fill'):''}</td></tr>`).join('') || empty(9,'No verifications match your filters.');
    badge.querySelector('[data-badge-summary]').textContent = visible.length ? `Showing ${start+1} to ${Math.min(start+size,visible.length)} of ${visible.length} demo entries` : 'Showing 0 entries';
    badge.querySelector('[data-badge-page]').textContent = `Page ${pageNumber+1} of ${pages}`;
    badge.querySelector('[data-page="-1"]').disabled = pageNumber === 0;
    badge.querySelector('[data-page="1"]').disabled = pageNumber === pages-1;
    badge.querySelectorAll('[data-badge-status]').forEach((button, i) => {
      const status = button.dataset.badgeStatus;
      const count = stats[i][1] + badgeRows.filter(row => row.status === status).length - startingCounts[i];
      button.querySelector('strong').textContent = count.toLocaleString('en-US');
      button.setAttribute('aria-pressed',String(status===badgeFilter.value));
    });
  }
  function resetBadgePage() { pageNumber=0; renderBadges(); }
  badgeSearch.addEventListener('input', resetBadgePage);
  badgeFilter.addEventListener('change', resetBadgePage);
  pageSize.addEventListener('change', resetBadgePage);
  badge.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.page) { pageNumber += Number(button.dataset.page); renderBadges(); }
    if (button.dataset.badgeStatus) {
      badgeFilter.value = badgeFilter.value === button.dataset.badgeStatus ? '' : button.dataset.badgeStatus;
      resetBadgePage();
    }
    const row = badgeRows.find(item => item.id === Number(button.dataset.id));
    if (!row) return;
    if (button.dataset.action === 'view') details(row.name,`${row.type} · ${row.status}\nKYC: ${row.kyc}\n${row.remark || ''}`);
    else {
      const approve = button.dataset.action === 'approve';
      details(approve ? 'Approve verification?' : 'Reject verification?', row.name, () => {
        row.status = approve ? 'Verified' : 'Rejected';
        row.kyc = approve ? 'Approved' : 'Declined';
        row.operator = 'dwinigga';
        row.verified = date(new Date());
        renderBadges();
      });
    }
  });
  renderBadges();
})();
