(() => {
  const $ = id => document.getElementById(id);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const storageKey = 'youapp-tech-timeline-v1';
  const publishedData = $('published-data');
  const hosting = Boolean(publishedData);
  const initial = () => ({ rows: timelineSamples, overrides: {}, hidden: [], history: [], mode: 'demo', synced: '', actor: 'Tech Lead' });
  let state = initial();
  if (!hosting) {
    try { state = JSON.parse(localStorage.getItem(storageKey)) || state; } catch {}
  }
  const sampleActivity = new Map(timelineSamples.filter(row => row.kind === 'version').map(row => [row.id, row.active]));
  const statuses = ['To Do', 'In Progress', 'In Review', 'Blocked', 'Done', 'Deploy', 'Cancelled'];
  const phases = ['Planned', 'In Development', 'QA & Bugfix', 'Tech Ready', 'Deploy', 'Cancelled'];
  const kinds = { version: 'Version', feature: 'Feature', story: 'User Story', task: 'Work Item' };
  const schedules = { eta: 'Tech Complete', qaStart: 'QA & Bugfix Start', qaEnd: 'QA & Bugfix End', deadline: 'Deploy Store' };
  const children = { version: 'feature', feature: 'story', story: 'task' };
  const expanded = new Set();
  const currentRelease = '3.4.0';
  const releaseOrder = new Intl.Collator('en', { numeric: true });
  const releaseGroup = version => {
    const order = releaseOrder.compare(version.title.trim(), currentRelease);
    return order < 0 ? 'History' : order > 0 ? 'Next Version' : '';
  };
  let selected = '';
  let versionOpen = true;
  let view = 'Scope';
  let track = '';
  let versionFilter = 'all';
  let calendarFilter = 'all';
  let calendarDate = null;
  let focusTimeline = false;
  let edit = null;
  let syncing = false;
  let failSample = false;
  let sourceError = '';
  let message = '';
  const canEdit = () => !hosting && $('role').value === 'Tech Lead';
  let indexedState;
  let visibleRows;
  let visibleIndex;
  function all() {
    if (indexedState === state) return visibleRows;
    const hidden = new Set(state.hidden);
    const rows = state.rows.map(row => ({ active: sampleActivity.get(row.id) || '', ...row, ...state.overrides[row.id] }));
    const index = new Map(rows.map(row => [row.id, row]));
    const visible = row => !hidden.has(row.id) && (!row.parent || (index.has(row.parent) && visible(index.get(row.parent))));
    visibleRows = rows.filter(visible);
    visibleIndex = new Map(visibleRows.map(row => [row.id, row]));
    indexedState = state;
    return visibleRows;
  }
  function by(id) {
    all();
    return visibleIndex.get(id);
  }
  const under = (kind, parent) => all().filter(row => row.kind === kind && row.parent === parent);
  const versionOf = row => {
    while (row?.parent) row = by(row.parent);
    return row?.kind === 'version' ? row.id : '';
  };
  const items = version => all().filter(row => row.kind === 'task' && versionOf(row) === version);
  const isComplete = row => row.status === 'Done' || row.status === 'Deploy';
  const isBlocker = row => !isComplete(row) && row.status !== 'Cancelled' && (row.status === 'Blocked' || Boolean(row.blocker));
  const name = row => row.kind === 'version' ? row.title : kinds[row.kind];
  const day = value => value ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z')) : '—';
  const milestoneDay = value => value ? day(value) : 'TBD';
  const qaWindow = row => row.qaStart === row.qaEnd ? milestoneDay(row.qaStart) :
    row.qaStart || row.qaEnd ? milestoneDay(row.qaStart) + ' – ' + milestoneDay(row.qaEnd) : 'TBD';
  const scheduleColumns = row => [
    ['Tech Complete', milestoneDay(row.eta), ''],
    ['QA & Bugfix', qaWindow(row), ''],
    ['Deploy Store', milestoneDay(row.deadline), 'deploy-date'],
  ];
  const deltaDays = (a, b) => a && b ? Math.round((Date.parse(a) - Date.parse(b)) / 86400000) : 0;
  const stamp = value => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(value)) + ' WIB';
  const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  function save(next) {
    localStorage.setItem(storageKey, JSON.stringify(next));
    state = next;
  }
  function button(label, action, id = '', style = '') {
    return '<button type="button" class="' + style + '" data-action="' + action + '" data-id="' + escape(id) + '">' + escape(label) + '</button>';
  }
  function summary(version) {
    const active = items(version.id).filter(row => row.status !== 'Cancelled');
    const done = active.filter(row => row.status === 'Done').length;
    const complete = active.filter(isComplete).length;
    const blocked = active.filter(isBlocker).length;
    const slip = deltaDays(version.qaEnd > version.eta ? version.qaEnd : version.eta, version.deadline);
    const ready = version.phase === 'Tech Ready' && active.length > 0 && done === active.length;
    const health = version.phase === 'Cancelled' ? 'Cancelled' : blocked ? 'Blocked' : ready ? 'Tech Ready' :
      slip > 0 ? 'At Risk' : !active.length || !version.deadline || !version.eta || !version.qaEnd ? 'Unconfirmed' : 'On Track';
    const imported = !active.length && version.planeProgress;
    return { done, complete: imported ? imported.done : complete, blocked, active: imported ? imported.total : active.length, slip, health, imported };
  }
  function pill(label) {
    const tone = ['Blocked', 'At Risk'].includes(label) ? 'risk' : ['Tech Ready', 'Done', 'On Track'].includes(label) ? 'good' : 'neutral';
    return '<span class="pill ' + tone + '">' + escape(label) + '</span>';
  }
  function blockerButton(id, label, count) {
    const noun = count === 1 ? 'blocker' : 'blockers';
    const description = count ? 'View ' + count + ' ' + noun : 'View blocker reason';
    return '<button type="button" class="blocker-button" data-action="blockers" data-id="' + escape(id) +
      '" aria-haspopup="dialog" aria-label="' + description + ' for ' + escape(label) + '">' +
      pill('Blocked') + (count ? '<small>' + count + ' ' + noun + '</small>' : '') + '</button>';
  }
  function progress(data) {
    return data.active ? '<div class="progress"><progress value="' + data.complete + '" max="' + data.active + '" aria-label="Work items complete"></progress><span>' + data.complete + '/' + data.active + '</span></div>' +
      (data.imported && !hosting ? '<small>Plane module</small>' : '') : '<span class="muted">No Scope</span>';
  }
  function render() {
    const isCalendar = location.hash === '#calendar';
    $('board-view').hidden = isCalendar;
    $('calendar-view').hidden = !isCalendar;
    $(isCalendar ? 'board-link' : 'calendar-link').removeAttribute('aria-current');
    $(isCalendar ? 'calendar-link' : 'board-link').setAttribute('aria-current', 'page');
    if (isCalendar) {
      renderCalendar();
      return;
    }
    $('versions').setAttribute('aria-busy', 'false');
    const versions = under('version', undefined).filter(row => versionFilter === 'all' || row.active === 'active');
    if (!versions.some(row => row.id === selected)) {
      const current = versions.find(row => row.title.trim() === currentRelease);
      selected = current?.id || versions[0]?.id || '';
      versionOpen = Boolean(current);
    }
    const version = by(selected);
    const pending = syncing ? '<button class="primary" disabled>Syncing…</button>' : button('Sync Plane', 'sync', '', 'primary');
    $('top-actions').innerHTML = canEdit() ? button('Sync Settings', 'settings') + pending : '';
    $('sync').hidden = Boolean(hosting && !sourceError);
    $('sync').innerHTML = hosting ? escape(sourceError) :
      '<span class="sync-dot ' + (sourceError ? 'failed' : '') + '"></span><strong>' +
      (state.mode === 'live' ? 'Plane connection' : 'Sample workspace') + '</strong><span>' +
      escape(sourceError || message || (state.synced ? 'Last synced ' + stamp(state.synced) : 'Ready to sync')) + '</span>';
    $('versions-actions').innerHTML = '<div class="actions"><label class="filter">Show <select id="version-filter">' +
      '<option value="all"' + (versionFilter === 'all' ? ' selected' : '') + '>All Versions</option>' +
      '<option value="active"' + (versionFilter === 'active' ? ' selected' : '') + '>Active Only</option></select></label>' +
      (canEdit() ? button('+ Add Version', 'new', 'version') : '') + '</div>';
    function versionRow(row) {
      const data = summary(row);
      const checked = under('feature', row.id).filter(feature => feature.previewChecked).length;
      const current = versionOpen && row.id === selected;
      return '<div class="version-row ' + (current ? 'selected' : '') + '">' +
        '<button class="version-link" data-action="select" data-id="' + escape(row.id) + '" aria-expanded="' + current + '"' +
        (current ? ' aria-controls="detail"' : '') + '><strong><span aria-hidden="true" class="version-chevron"></span>' + escape(row.title) + '</strong>' +
        (hosting ? (row.active === 'active' ? '<small>Active</small>' : '') : '<small>' + escape(row.owner || 'Unassigned') + (row.active === 'active' ? ' · Active' : '') + '</small>') +
        (row.phase === 'Deploy' ? pill(row.phase) : '') + '</button>' +
        '<div data-label="Health">' + (data.health === 'Blocked' ? blockerButton(row.id, row.title, data.blocked) : pill(data.health)) + '</div><div data-label="Progress">' +
        (checked && !data.active ? '<span class="muted">Work items TBD</span>' : progress(data)) +
        (checked ? '<small>' + checked + ' features previewed</small>' : '') +
        '</div>' + scheduleColumns(row).map(([label, date, style]) => '<div class="' + style + '" data-label="' + escape(label) + '">' +
          escape(date) + '</div>').join('') + '</div>' +
        (current ? '<section id="detail" aria-label="' + escape(row.title) + ' scope and schedule">' + detail(row) + '</section>' : '');
    }
    const groups = { History: [], 'Next Version': [] };
    const current = [];
    for (const row of versions) {
      const group = releaseGroup(row);
      (group ? groups[group] : current).push(row);
    }
    const headings = '<div class="version-row headings"><span>Version</span><span>Health</span><span>Progress</span><span>Tech Complete</span><span>QA &amp; Bugfix</span><span class="deploy-date">Deploy Store</span></div>';
    const versionTable = rows => '<div class="table">' + headings + rows.map(versionRow).join('') + '</div>';
    const folded = Object.entries(groups).map(([label, rows]) => {
      if (!rows.length) return '';
      rows.sort((a, b) => releaseOrder.compare(a.title, b.title) * (label === 'History' ? -1 : 1));
      const key = 'versions:' + label;
      const open = expanded.has(key);
      return '<details class="release-group" data-group="' + key + '"' + (open ? ' open' : '') + '>' +
        '<summary><span class="version-chevron" aria-hidden="true"></span>' + label + '<small>' + rows.length + (rows.length === 1 ? ' version' : ' versions') + '</small></summary>' +
        versionTable(rows) + '</details>';
    }).join('');
    const empty = versionFilter === 'active' ? 'No active versions. Switch to All Versions to see the full list.' :
      hosting ? 'No versions published yet.' : 'No versions yet. Add a version or sync from Plane.';
    $('versions').innerHTML = versions.length
      ? folded + (current.length ? versionTable(current) : '')
      : '<p class="empty">' + empty + '</p>';
    $('scenarios').innerHTML = state.mode === 'demo' && version && versionOpen && canEdit() ? '<details><summary>Prototype Scenarios</summary><div class="actions">' +
      button('Simulate Plane Update', 'simulate') + button('Fail Next Sync', 'fail') + button('Reset Sample Board', 'reset') + '</div></details>' : '';
  }
  function renderCalendar() {
    const allVersions = under('version', undefined);
    if (!calendarDate) calendarDate = new Date((by(selected)?.eta || today()).slice(0, 7) + '-01T00:00:00Z');
    const versions = allVersions.filter(row => calendarFilter === 'all' || row.active === 'active');
    const palette = new Map(allVersions.map((row, index) => [row.id, index % 8]));
    const month = calendarDate.toISOString().slice(0, 7);
    const monthTitle = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(calendarDate);
    const year = calendarDate.getUTCFullYear();
    const monthIndex = calendarDate.getUTCMonth();
    const offset = (calendarDate.getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const now = today();
    const names = { ...schedules, qaStart: 'QA & Bugfix Starts', qaEnd: 'QA & Bugfix Ends' };
    const cells = Array.from({ length: Math.ceil((offset + days) / 7) * 7 }, (_, index) => {
      const number = index - offset + 1;
      if (number < 1 || number > days) return '<div class="calendar-padding" aria-hidden="true"></div>';
      const date = month + '-' + String(number).padStart(2, '0');
      const events = versions.flatMap(row => {
        const milestones = Object.keys(names).filter(key => row[key] === date)
          .map(key => ({ row, label: names[key], isRange: false }));
        if (row.qaStart && row.qaEnd && date > row.qaStart && date < row.qaEnd) {
          milestones.push({ row, label: 'QA & Bugfix', isRange: true });
        }
        return milestones;
      });
      return '<section class="calendar-day ' + (events.length ? 'has-events' : '') + '" aria-label="' + day(date) +
        '"><span class="calendar-day-label"' + (date === now ? ' aria-current="date"' : '') + '><span class="day-number">' + number +
        '</span><span class="day-full">' + escape(weekdays[index % 7]) + ', ' + day(date) + '</span></span>' +
        events.map(({ row, label, isRange }) => '<button type="button" class="calendar-event color-' + palette.get(row.id) +
          (label === schedules.deadline ? ' calendar-deploy' : '') +
          (isRange ? ' range' : '') + '" data-action="calendar-event" data-id="' + escape(row.id) + '"><strong>' +
          escape(row.title) + '</strong><span>' + escape(label) + '</span></button>').join('') + '</section>';
    }).join('');
    const hasEvents = cells.includes('has-events');
    $('calendar-view').innerHTML = '<div class="intro"><div><h1 id="calendar-title">Release Calendar</h1>' +
      '<p>Deploy Store dates, forecasts, and QA windows across versions.</p></div></div>' +
      '<div class="calendar-toolbar"><h2 aria-live="polite">' + monthTitle + '</h2><div class="actions">' +
      '<label class="filter">Show <select id="calendar-filter"><option value="all"' + (calendarFilter === 'all' ? ' selected' : '') +
      '>All Versions</option><option value="active"' + (calendarFilter === 'active' ? ' selected' : '') +
      '>Active Only</option></select></label>' + button('Today', 'calendar-today') +
      '<button type="button" data-action="calendar-prev" aria-label="Previous month">‹</button>' +
      '<button type="button" data-action="calendar-next" aria-label="Next month">›</button></div></div>' +
      '<ul class="calendar-legend" aria-label="Version colors">' + versions.map(row => '<li class="color-' + palette.get(row.id) +
        '"><span></span>' + escape(row.title) + (row.active === 'active' ? ' · Active' : '') + '</li>').join('') +
      '</ul>' + (!hasEvents ? '<p class="empty">No scheduled milestones for ' + monthTitle + '.</p>' : '') +
      '<div class="calendar-grid"><div class="calendar-weekdays" aria-hidden="true">' + weekdays.map(label => '<span>' + label + '</span>').join('') +
      '</div>' + cells + '</div>';
  }
  function detail(version) {
    const data = summary(version);
    const phase = version.phase === 'Tech Ready' && data.health !== 'Tech Ready' ? 'Readiness needs review' :
      version.phase || (data.imported && !hosting ? 'Plane module summary' : 'Phase unconfirmed');
    const tabs = ['Scope', 'Timeline', 'Kanban', 'History'].map(label =>
      '<button type="button" data-action="view" data-id="' + label + '" aria-pressed="' + (view === label) + '">' + label + '</button>').join('');
    const content = { Scope: scope, Timeline: timeline, Kanban: kanban, History: history }[view](version);
    const previewNote = version.previewDate ? '<p class="preview-note">Preview links checked on ' + escape(day(version.previewDate)) +
      '. Engineering progress counts work items marked Done or Deploy.</p>' : '';
    const deploymentNote = phase === 'Deploy' && version.deploymentNote ? ' · ' + escape(version.deploymentNote) : '';
    return '<div class="section-head detail-head"><div><h2>' + escape(version.title) + '</h2><p>' + escape(phase) + deploymentNote + (data.slip > 0 ? ' · Forecast ends ' + data.slip + (data.slip === 1 ? ' day' : ' days') + ' after Deploy Store' : '') +
      '</p></div>' + (canEdit() ? button('Edit Version', 'edit', version.id) : '') + '</div>' +
      '<nav class="tabs" aria-label="Version views">' + tabs + '</nav>' + (view === 'Scope' ? previewNote : '') + content;
  }
  function editRow(row) {
    return canEdit() ? button('Edit', 'edit', row.id, 'quiet') : '';
  }
  function source(row) {
    if (row.local) return 'Manual';
    const label = row.missingFromPlane ? 'Missing from latest Plane sync' : 'Plane';
    if (!Object.keys(state.overrides[row.id] || {}).length) return label;
    const fields = Object.keys(state.overrides[row.id]).map(key => schedules[key] || ({ parent:'Scope' })[key] || key);
    return label + ' · Manual ' + fields.join(', ');
  }
  function addChild(row) {
    return canEdit() ? button('+ Add ' + kinds[children[row.kind]], 'child', row.id, 'quiet') : '';
  }
  function taskRow(row) {
    const link = /^https?:\/\//i.test(row.url || '') ? ' <a href="' + escape(row.url) + '" target="_blank" rel="noopener noreferrer">Open in Plane ↗</a>' : '';
    return '<article class="task-row"><div><small>' + escape([row.key, row.track, row.platform].filter(Boolean).join(' · ')) + '</small><strong>' + escape(row.title) + '</strong>' +
      (!hosting ? '<small>' + escape(source(row)) + link + '</small>' : '') + (row.blocker ? '<small class="blocker">' + escape(row.blocker) + '</small>' : '') +
      '</div>' + (!hosting ? '<span>' + escape(row.owner || 'Unassigned') + '</span>' : '') +
      (row.status === 'Blocked' ? blockerButton(row.id, row.title) : pill(row.status)) + editRow(row) + '</article>';
  }
  function filters() {
    return '<label class="filter">Track <select id="track">' + ['','FE','BE','Unassigned'].map(option =>
      '<option value="' + option + '"' + (track === option ? ' selected' : '') + '>' + (option || 'All Tracks') + '</option>').join('') + '</select></label>';
  }
  const matches = row => !track || (row.track || 'Unassigned') === track;
  function storyRow(story) {
    const tasks = under('task', story.id);
    const empty = tasks.length ? 'No matching work items.' : 'Engineering work items pending confirmation.';
    return '<div class="story"><div class="story-head"><strong>' + escape(story.title) + '</strong><div class="actions">' +
      editRow(story) + addChild(story) + '</div></div>' +
      (tasks.filter(matches).map(taskRow).join('') || '<p class="empty">' + empty + '</p>') + '</div>';
  }
  function scope(version) {
    const features = under('feature', version.id);
    const weekly = features.filter(row => row.weeklyFocus);
    const ordered = weekly.length ? [...weekly, ...features.filter(row => !row.weeklyFocus)] : features;
    return '<div class="view-actions">' + filters() + addChild(version) + '</div>' +
      (features.length ? ordered.map((feature, index) =>
        (weekly.length && index === 0 ? '<h3 class="scope-group">This week in ' + escape(version.title) + ' (' + weekly.length + ')</h3>' : '') +
        (weekly.length && index === weekly.length ? '<h3 class="scope-group">Other features</h3>' : '') +
        '<details class="feature" data-group="' + escape(feature.id) + '"' + (expanded.has(feature.id) ? ' open' : '') +
        '><summary><span class="feature-name"><strong>' + escape(hosting && feature.title === 'Plane Work Items' && feature.id.endsWith(':plane-items') ? 'Work Items' : feature.title) +
        '</strong><small>' + under('story', feature.id).length + (under('story', feature.id).length === 1 ? ' story' : ' stories') +
        (feature.pendingImplementation ? ' &middot; Pending implementation' : feature.previewChecked ? ' &middot; Preview checked' : '') + '</small>' +
        (feature.phase === 'Deploy' ? pill(feature.phase) : '') + '</span>' +
        scheduleColumns(feature).map(([label, date, style]) => '<span class="feature-date ' + style + '"><small>' + escape(label) + '</small><span>' + escape(date) + '</span></span>').join('') +
        previewLinks(feature) + '</summary><div class="group-actions">' + editRow(feature) + addChild(feature) + '</div>' +
        (under('story', feature.id).map(storyRow).join('') ||
          '<p class="empty">No stories yet.</p>') + '</details>').join('') : '<p class="empty">' +
          (version.planeProgress ? 'No work item details yet.' : 'No features yet.') + '</p>');
  }
  function previewLinks(feature) {
    const links = (feature.previews || []).filter(item =>
      ['3.3.0', '3.4.0', '3.5.0', '3.5.0-changes', 'feature-trip'].includes(item.version) &&
      /^[a-z0-9-]+$/.test(item.feature || item.demo) && (!item.scenario || /^[a-z0-9-]+$/.test(item.scenario)));
    if (!links.length) return '';
    return '<span class="feature-previews">' + links.map(item => {
      const query = new URLSearchParams(item.feature ? {feature:item.feature} : {demo:item.demo});
      if (item.scenario) query.set('scenario', item.scenario);
      return '<a href="../' + item.version + '/?' + escape(query.toString()) + '" target="_blank" rel="noopener">' +
        escape(item.label) + ' <span aria-hidden="true">↗</span></a>';
    }).join('') + '</span>';
  }
  function kanban(version) {
    const work = items(version.id);
    const tasks = work.filter(matches);
    const baseLanes = statuses.filter(status => status !== 'Deploy');
    const lanes = version.phase === 'Deploy' || work.some(row => row.status === 'Deploy') ? ['Deploy', ...baseLanes] : baseLanes;
    return '<div class="view-actions">' + filters() + '</div><div class="kanban">' + lanes.map(status => {
      const list = tasks.filter(row => row.status === status);
      return '<section class="lane"><h3>' + status + ' <span>' + list.length + '</span></h3>' + (list.map(taskRow).join('') || '<p class="empty">No items</p>') + '</section>';
    }).join('') + '</div>';
  }
  function timeline(version) {
    return '<ol class="milestones">' + scheduleColumns(version).map(([label, date, style]) =>
      '<li class="' + style + '"><div><strong>' + escape(label) + '</strong><span>' + escape(date) + '</span></div></li>').join('') + '</ol>' +
      (!hosting ? '<p class="empty">' + escape(source(version)) + '</p>' : '');
  }
  function history(version) {
    const entries = state.history.filter(entry => entry.versions.includes(version.id));
    return entries.length ? '<ol class="history">' + entries.map(entry => '<li><strong>' + escape(entry.title) + '</strong><small>' +
      escape(entry.actor) + ' · ' + stamp(entry.at) + '</small><p>' +
      escape(entry.detail.replace(/(^| · )Engineering Deadline: /g, '$1' + schedules.deadline + ': ')) + '</p>' +
      (entry.reason ? '<p class="reason">' + escape(entry.reason) + '</p>' : '') + '</li>').join('') + '</ol>' : '<p class="empty">No changes recorded for this version.</p>';
  }
  const textField = (key, label, value, type = 'text', required = false) => '<label>' + label + '<input type="' + type + '" name="' + key + '" value="' + escape(value) + '"' + (required ? ' required' : '') + '></label>';
  const choice = (key, label, value, options) => '<label>' + label + '<select name="' + key + '">' + options.map(option => {
    const [id, title] = Array.isArray(option) ? option : [option, option];
    return '<option value="' + escape(id) + '"' + (value === id ? ' selected' : '') + '>' + escape(title) + '</option>';
  }).join('') + '</select></label>';
  function openEditor(kind, row, parent) {
    const value = row || { kind, parent };
    edit = { kind, row };
    let fields = textField('title', kind === 'version' ? 'Version Number' : 'Title', value.title, 'text', true);
    if (kind !== 'version') {
      const parentKind = Object.keys(children).find(key => children[key] === kind);
      const options = all().filter(item => item.kind === parentKind);
      const breadcrumb = item => item.parent && by(item.parent) ? breadcrumb(by(item.parent)) + ' / ' + item.title : item.title;
      fields += choice('parent', kinds[parentKind], value.parent, options.map(item => [item.id, breadcrumb(item)]));
    }
    if (kind === 'version') {
      fields += textField('owner', 'Release Owner', value.owner) + choice('phase', 'Phase', value.phase, phases) +
        textField('deploymentNote', 'Deployment Note', value.deploymentNote) +
        '<label class="check"><input type="checkbox" name="active" value="active"' + (value.active === 'active' ? ' checked' : '') + '> Active Version</label>';
    }
    if (kind === 'feature') {
      fields += choice('phase', 'Release Status', value.phase || '', [['', 'Unspecified'], 'Deploy']);
    }
    if (kind === 'version' || kind === 'feature') {
      fields += '<div class="date-grid">' + Object.entries(schedules).map(([key, label]) => textField(key, label, value[key], 'date')).join('') + '</div>' +
        '<div id="date-changes" hidden><p id="date-preview"></p><label>Reason for Schedule Change<textarea name="reason" rows="2"></textarea></label></div>';
    }
    if (kind === 'task') {
      fields += textField('owner', 'Assignee', value.owner) + choice('track', 'Track', value.track, [['', 'Unassigned'], 'FE', 'BE']) +
        textField('platform', 'Platform', value.platform) + choice('status', 'Status', value.status, statuses) +
        textField('blocker', 'Blocker and Next Action', value.blocker);
    }
    const overrides = Object.keys(state.overrides[row?.id] || {});
    if (overrides.length) fields += '<fieldset><legend>Follow Plane Again</legend>' + overrides.map(key =>
      '<label class="check"><input type="checkbox" name="follow" value="' + escape(key) + '"> ' + escape(schedules[key] || ({ parent: 'Scope', title: 'Title', owner: 'Owner', phase: 'Phase', deploymentNote: 'Deployment Note', status: 'Status', active: 'Active Version' })[key] || key) + '</label>').join('') + '</fieldset>';
    if (row) fields += button('Remove ' + kinds[kind], 'remove', row.id, 'danger-button');
    showEditor((row ? 'Edit ' : 'Add ') + kinds[kind], fields);
  }
  function showEditor(title, fields) {
    $('fields').innerHTML = '<h2 id="dialog-title">' + title + '</h2>' + fields;
    $('error').textContent = '';
    $('editor').showModal();
  }
  function dateChanges(values) {
    if (!edit?.row || !['version', 'feature'].includes(edit.kind)) return [];
    return Object.keys(schedules).filter(key => (edit.row[key] || '') !== (values[key] || ''));
  }
  function readForm() {
    const data = new FormData($('form'));
    const values = Object.fromEntries([...data].filter(([key]) => key !== 'follow').map(([key, value]) => [key, value.trim()]));
    const base = state.rows.find(row => row.id === edit?.row?.id);
    if (edit?.kind === 'version' && !values.active) values.active = '';
    for (const key of data.getAll('follow')) values[key] = base?.[key] ?? (key === 'active' ? sampleActivity.get(base?.id) || '' : '');
    return values;
  }
  $('form').addEventListener('input', () => {
    if (!$('date-changes')) return;
    const values = readForm();
    const changes = dateChanges(values);
    $('date-changes').hidden = !changes.length;
    $('date-preview').textContent = changes.map(key => schedules[key] + ': ' + day(edit.row[key]) + ' → ' + day(values[key])).join(' · ');
    const slip = deltaDays(values.qaEnd > values.eta ? values.qaEnd : values.eta, values.deadline);
    if (changes.length && slip > 0) $('date-preview').textContent += ' · Forecast exceeds the Deploy Store date by ' + slip + (slip === 1 ? ' day.' : ' days.');
    $('form').elements.reason.required = Boolean(changes.length);
  });
  function record(next, title, detailText, versions, reason = '') {
    next.history.unshift({ title, detail: detailText, versions: [...new Set(versions.filter(Boolean))], reason, actor: next.actor, at: new Date().toISOString() });
  }
  function saveRow(values) {
    const { kind, row } = edit;
    const { reason, ...fields } = values;
    if (!fields.title) throw Error('Enter a title.');
    if (kind === 'version' || kind === 'feature') {
      const changes = dateChanges(values);
      if (changes.length && !reason) throw Error('Enter a reason for changing the schedule.');
      if (fields.qaStart && fields.qaEnd && fields.qaStart > fields.qaEnd) throw Error('QA end must be on or after QA start.');
    }
    if (kind === 'version') {
      const progress = row && summary(row);
      if (fields.phase === 'Tech Ready' && row?.phase !== 'Tech Ready' &&
          (!progress || progress.imported || progress.active === 0 || progress.done !== progress.active)) {
        throw Error('Complete all active work items before marking Tech Ready.');
      }
    }
    const next = structuredClone(state);
    const id = row?.id || 'local:' + crypto.randomUUID();
    const base = next.rows.find(item => item.id === id);
    if (row?.local) Object.assign(base, fields);
    else if (row) {
      const overrides = { ...next.overrides[id] };
      const follow = new FormData($('form')).getAll('follow');
      for (const [key, value] of Object.entries(fields)) {
        if (follow.includes(key)) delete overrides[key];
        else if (value !== (row[key] || '')) overrides[key] = value;
      }
      next.overrides[id] = overrides;
    } else next.rows.push({ id, kind, local: true, ...fields });
    const changed = Object.keys(fields).filter(key => (row?.[key] || '') !== fields[key]);
    const nextVersion = kind === 'version' ? id : versionOf(by(fields.parent));
    const diff = changed.map(key => {
      const label = schedules[key] || ({ title:'Title', owner:'Owner', parent:'Scope', phase:'Phase', deploymentNote:'Deployment Note', active:'Active Version', status:'Status', blocker:'Blocker', track:'Track', platform:'Platform' })[key] || key;
      const format = value => key in schedules ? day(value) : key === 'parent' ? (by(value)?.title || '—') : key === 'active' ? (value ? 'Active' : 'Inactive') : value || '—';
      return label + ': ' + format(row?.[key]) + ' → ' + format(fields[key]);
    });
    if (!row || diff.length) record(next, (row ? 'Updated ' : 'Added ') + name({ kind, title: fields.title }),
      row ? diff.join(' · ') : fields.title, [versionOf(row), nextVersion], reason);
    save(next);
    selected = nextVersion || selected;
    if (nextVersion) expanded.add('versions:' + releaseGroup(by(nextVersion)));
    versionOpen = Boolean(selected);
    if (kind === 'version' && fields.active !== 'active') versionFilter = 'all';
    if (kind === 'story') expanded.add(fields.parent);
    if (kind === 'task') expanded.add(by(fields.parent)?.parent);
  }
  $('form').addEventListener('submit', event => {
    event.preventDefault();
    if (!canEdit() || !edit) return;
    try {
      const values = readForm();
      if (edit.kind === 'settings') {
        const endpoint = values.endpoint ? new URL(values.endpoint, location.href) : null;
        if (values.mode === 'live' && (!endpoint || endpoint.origin !== location.origin)) throw Error('Enter a same-origin Plane feed URL.');
        if (values.mode !== state.mode && !confirm('Switch data sources? The current board and its local edits will be replaced.')) return;
        const next = values.mode === state.mode ? { ...state } : initial();
        if (values.mode === 'live' && state.mode !== 'live') next.rows = [];
        save({ ...next, ...values, actor: values.actor || 'Tech Lead' });
        sourceError = '';
        message = '';
      } else saveRow(values);
      $('editor').close();
      render();
    } catch (error) { $('error').textContent = error.message; }
  });
  $('cancel').addEventListener('click', () => $('editor').close());
  $('role').addEventListener('change', render);
  window.addEventListener('hashchange', () => {
    render();
    if (focusTimeline) $('detail')?.querySelector('[data-id="Timeline"]')?.focus();
    focusTimeline = false;
  });
  document.addEventListener('toggle', event => {
    const id = event.target.dataset?.group;
    if (id && event.target.isConnected) {
      if (event.target.open) expanded.add(id);
      else expanded.delete(id);
    }
  }, true);
  document.addEventListener('change', event => {
    if (event.target.id === 'calendar-filter') {
      calendarFilter = event.target.value;
      renderCalendar();
      $('calendar-filter').focus();
      return;
    }
    if (event.target.id === 'version-filter') {
      versionFilter = event.target.value;
      if (versionFilter === 'active') {
        for (const row of under('version', undefined)) {
          if (row.active === 'active') expanded.add('versions:' + releaseGroup(row));
        }
      }
      render();
      $('version-filter').focus();
      return;
    }
    if (event.target.id !== 'track') return;
    track = event.target.value;
    render();
    $('track')?.focus();
  });
  function merge(rows, dataset) {
    const kindsById = new Map();
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || !row.id.startsWith(dataset + ':') || kindsById.has(row.id) ||
          !Object.hasOwn(kinds, row.kind) || typeof row.title !== 'string' || !row.title.trim()) throw Error('The Plane feed contains invalid or duplicate rows.');
      for (const key of Object.keys(schedules)) {
        if (row[key] && (!/^\d{4}-\d{2}-\d{2}$/.test(row[key]) || !Number.isFinite(Date.parse(row[key])))) throw Error('The Plane feed contains an invalid date.');
      }
      kindsById.set(row.id, row.kind);
    }
    for (const row of rows) {
      if (row.kind === 'version' ? row.parent !== undefined : children[kindsById.get(row.parent)] !== row.kind) throw Error('The Plane feed contains an invalid hierarchy.');
      if (row.kind === 'task' && !statuses.includes(row.status)) throw Error('The Plane feed contains an unsupported status.');
    }
    const next = structuredClone(state);
    const incoming = new Set(rows.map(row => row.id));
    const missing = next.rows.filter(row => !incoming.has(row.id))
      .map(row => row.local ? row : { ...row, missingFromPlane: true });
    next.rows = [...rows.map(row => ({ ...row, local: false })), ...missing];
    next.synced = new Date().toISOString();
    save(next);
  }
  async function sync(simulate = false) {
    if (syncing || !canEdit()) return;
    syncing = true;
    sourceError = '';
    message = '';
    render();
    try {
      if (state.mode === 'demo') {
        if (failSample) {
          failSample = false;
          throw Error('Sample sync failed. Showing the last saved data. Select Sync Plane to retry.');
        }
        const updated = simulate || state.sampleUpdated;
        merge(timelineSamples.map(row => updated && row.key === 'FE-143' ?
          { ...row, status: 'Done', owner: 'Android team' } : row), 'demo');
        if (updated) save({ ...state, sampleUpdated: true });
        message = 'Sample sync complete · ' + stamp(state.synced);
      } else {
        const response = await fetch(state.endpoint, { cache: 'no-store', signal: AbortSignal.timeout(60000), mode: 'same-origin' });
        if (!response.ok) throw Error('Plane feed returned HTTP ' + response.status + '. Showing the last saved data.');
        const payload = await response.json();
        if (!Array.isArray(payload.rows)) throw Error('Plane feed data is unavailable. Showing the last saved data.');
        merge(payload.rows, 'plane');
      }
    } catch (error) { sourceError = error.message; }
    finally { syncing = false; render(); }
  }
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    if (!target) {
      event.target.closest('.version-row')?.querySelector('.version-link')?.click();
      return;
    }
    const { action, id } = target.dataset;
    if (action === 'calendar-event') {
      selected = id;
      expanded.add('versions:' + releaseGroup(by(id)));
      versionOpen = true;
      versionFilter = 'all';
      view = 'Timeline';
      focusTimeline = true;
      location.hash = 'board';
      return;
    }
    if (['calendar-prev', 'calendar-next', 'calendar-today'].includes(action)) {
      if (action === 'calendar-today') calendarDate = new Date(today().slice(0, 7) + '-01T00:00:00Z');
      else calendarDate.setUTCMonth(calendarDate.getUTCMonth() + (action === 'calendar-prev' ? -1 : 1));
      renderCalendar();
      $('calendar-view').querySelector('[data-action="' + action + '"]').focus();
      return;
    }
    if (action === 'blockers') {
      const row = by(id);
      if (!row) return;
      const blockers = (row.kind === 'version' ? items(id) : [row]).filter(isBlocker);
      $('blockers-title').textContent = row.kind === 'version' ? 'Blockers · ' + row.title : 'Blocker Details';
      $('blocker-list').innerHTML = blockers.map(item => {
        const story = by(item.parent);
        const feature = by(story?.parent);
        return '<li><strong>' + escape(item.title) + '</strong><small>' +
          escape([item.key, item.track, feature?.title, story?.title].filter(Boolean).join(' · ')) +
          '</small><p>' + escape(item.blocker || 'No blocker reason recorded.') + '</p>' +
          (!hosting ? '<small>Assignee: ' + escape(item.owner || 'Unassigned') + '</small>' : '') + '</li>';
      }).join('');
      $('blockers').showModal();
      return;
    }
    if (action === 'select' || action === 'view') {
      if (action === 'select') {
        versionOpen = selected !== id || !versionOpen;
        selected = id;
        expanded.add('versions:' + releaseGroup(by(id)));
        view = 'Scope';
      } else view = id;
      render();
      Array.from(document.querySelectorAll('[data-action="' + action + '"]')).find(node => node.dataset.id === id)?.focus();
      return;
    }
    if (!canEdit() || (syncing && ['settings', 'reset'].includes(action))) return;
    const row = by(id);
    if (action === 'new') openEditor(id);
    if (action === 'child' && row) openEditor(children[row.kind], null, row.id);
    if (action === 'edit' && row) openEditor(row.kind, row);
    if (action === 'sync') sync();
    if (action === 'simulate') sync(true);
    if (action === 'fail') { failSample = true; sync(); }
    if (action === 'settings') {
      edit = { kind: 'settings' };
      showEditor('Sync Settings', choice('mode', 'Data Source', state.mode, [['demo','Sample Workspace'], ['live','Live Plane Feed']]) +
        textField('endpoint', 'Same-Origin Feed URL', state.endpoint || './api/plane') + textField('actor', 'History Display Name', state.actor));
    }
    if (action === 'reset' && confirm('Reset the sample board and discard its local changes?')) {
      save(initial());
      selected = '';
      versionOpen = true;
      message = '';
      sourceError = '';
      expanded.clear();
      render();
    }
    if (action === 'remove' && row) {
      const descendants = item => [item.id, ...all().filter(child => child.parent === item.id).flatMap(descendants)];
      const affected = descendants(row);
      if (!confirm('Remove “' + row.title + '” and its ' + (affected.length - 1) + ' child rows from this board?')) return;
      try {
        const next = structuredClone(state);
        next.hidden.push(...affected);
        record(next, 'Removed ' + kinds[row.kind], row.title, [versionOf(row)]);
        save(next);
        $('editor').close();
        render();
      } catch (error) { $('error').textContent = error.message; }
    }
  });
  expanded.add('demo:feed');
  expanded.add('demo:swap');
  function start() {
    if (hosting) {
      document.body.classList.add('published');
      $('preview-role').hidden = true;
      state = { ...initial(), rows: [], mode: 'published' };
      try {
        state = { ...state, ...JSON.parse(publishedData.textContent), mode: 'published' };
      } catch {
        sourceError = 'Could not load the published board.';
      }
    }
    render();
  }
  if (document.hidden) start();
  else requestAnimationFrame(() => requestAnimationFrame(start));
  setInterval(() => {
    if (state.mode === 'live' && !document.hidden && !$('editor').open && !$('blockers').open) sync();
  }, 300000);
})();
