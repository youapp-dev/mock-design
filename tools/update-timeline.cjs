const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { timelinePlane } = require('./timeline-plane.cjs');

const file = path.join(__dirname, '../timeline/published.json');
const parentKind = { feature: 'version', story: 'feature', task: 'story' };
const fieldsByKind = {
  version: ['title', 'owner', 'phase', 'deploymentNote', 'active', 'deadline', 'eta', 'qaStart', 'qaEnd'],
  feature: ['title', 'parent', 'phase', 'deadline', 'eta', 'qaStart', 'qaEnd'],
  story: ['title', 'parent'],
  task: ['title', 'parent', 'track', 'platform', 'owner', 'status', 'blocker'],
};
const dateLabels = { deadline: 'Deploy Store', eta: 'Tech Complete', qaStart: 'QA & Bugfix Start', qaEnd: 'QA & Bugfix End' };
const phases = ['Planned', 'In Development', 'QA & Bugfix', 'Tech Ready', 'Deploy', 'Cancelled'];
const featurePhases = ['', 'Deploy'];
const statuses = ['To Do', 'In Progress', 'In Review', 'Blocked', 'Done', 'Deploy', 'Cancelled'];
const additions = { 'Add Version': 'version', 'Add Feature': 'feature', 'Add User Story': 'story', 'Add Work Item': 'task' };
const formatDate = value => value ? new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
}).format(new Date(value)) : '—';

function load() {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) :
    { rows: [], overrides: {}, hidden: [], history: [], synced: '' };
}

async function readPlane() {
  if (process.env.TIMELINE_ALLOW_PLANE_PUBLISH !== 'true') {
    throw Error('Enable the TIMELINE_ALLOW_PLANE_PUBLISH repository variable after checking Pages visibility.');
  }
  let status, body;
  await timelinePlane({
    writeHead(code) { status = code; return this; },
    end(data) { body = JSON.parse(data); },
  });
  if (status !== 200) throw Error(body?.error || 'Plane sync failed.');
  return body.rows;
}

function validate(kind, fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) throw Error('Enter a JSON object in Fields.');
  const normalized = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!fieldsByKind[kind].includes(key)) throw Error('Unsupported field: ' + key);
    if (key === 'active') {
      if (typeof value !== 'boolean') throw Error('Active must be true or false.');
      normalized.active = value ? 'active' : '';
      continue;
    }
    if (typeof value !== 'string') throw Error(key + ' must be text.');
    const text = value.trim();
    if (key === 'title' && !text) throw Error('Title is required.');
    if (key === 'phase' && !(kind === 'feature' ? featurePhases : phases).includes(text)) throw Error('Unknown phase.');
    if (key === 'status' && !statuses.includes(text)) throw Error('Unknown status.');
    if (key === 'track' && !['', 'FE', 'BE'].includes(text)) throw Error('Track must be FE, BE, or blank.');
    if (key in dateLabels && text && (!/^\d{4}-\d{2}-\d{2}$/.test(text) ||
        !Number.isFinite(Date.parse(text)) || new Date(text).toISOString().slice(0, 10) !== text)) {
      throw Error(key + ' must be a valid YYYY-MM-DD date or blank.');
    }
    normalized[key] = text;
  }
  return normalized;
}

function addModuleItems(state, version, items) {
  const feature = version.id + ':plane-items';
  const story = feature + ':stories';
  const rows = new Map(state.rows.map(row => [row.id, row]));
  const upsert = row => {
    const existing = rows.get(row.id);
    if (existing) {
      Object.assign(existing, row);
    } else {
      state.rows.push(row);
    }
  };
  if (!rows.has(feature)) upsert({ id: feature, kind: 'feature', title: 'Plane Work Items', parent: version.id });
  if (!rows.has(story)) upsert({ id: story, kind: 'story', title: 'Module Scope', parent: feature });
  for (const [key, title, status] of items) {
    upsert({ id: story + ':' + key, kind: 'task', title: title.trim(), parent: story, status, missingFromPlane: false });
  }
}

async function update() {
  const {
    TIMELINE_OPERATION: operation, TIMELINE_TARGET: targetInput, TIMELINE_FIELDS: input,
    TIMELINE_REASON: reasonInput, TIMELINE_ACTOR: actor,
  } = process.env;
  const state = load();
  if (operation === 'Sync Plane') {
    const incoming = await readPlane();
    const ids = new Set(incoming.map(row => row.id));
    state.rows = [...incoming, ...state.rows.filter(row => !ids.has(row.id))
      .map(row => row.local ? row : { ...row, missingFromPlane: true })];
    state.synced = new Date().toISOString();
  } else if (operation === 'Import Plane Summary') {
    const entries = JSON.parse(input || '[]');
    if (!Array.isArray(entries) || !entries.length || entries.some(entry =>
      !entry || !/^\d+\.\d+\.\d+$/.test(entry.version) || !Number.isSafeInteger(entry.done) ||
      !Number.isSafeInteger(entry.total) || entry.done < 0 || entry.done > entry.total)) {
      throw Error('Use an array of version, done, and total values.');
    }
    if (new Set(entries.map(entry => entry.version)).size !== entries.length) throw Error('Version numbers must be unique.');
    for (const entry of entries) {
      if (entry.items === undefined) continue;
      if (!Array.isArray(entry.items) || entry.items.some(item => !Array.isArray(item) || item.length !== 3 ||
          !/^[a-f0-9]{20}$/.test(item[0]) || typeof item[1] !== 'string' || !item[1].trim() || !statuses.includes(item[2]))) {
        throw Error('Work items must contain a stable ID, title, and valid status.');
      }
      if (new Set(entry.items.map(item => item[0])).size !== entry.items.length ||
          entry.items.filter(([, , status]) => status === 'Done' || status === 'Deploy').length !== entry.done ||
          entry.items.filter(item => item[2] !== 'Cancelled').length !== entry.total) {
        throw Error('Work item counts must match the version summary.');
      }
    }
    entries.sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }));
    for (const entry of entries) {
      const existing = state.rows.find(row => row.kind === 'version' && !state.hidden.includes(row.id) &&
        (state.overrides[row.id]?.title || row.title) === entry.version);
      const id = 'plane:module-summary:' + entry.version;
      if (!existing && state.rows.some(row => row.id === id)) continue;
      const row = existing || { id, kind: 'version', title: entry.version, local: true };
      row.planeProgress = { done: entry.done, total: entry.total };
      if (!existing) state.rows.push(row);
      if (entry.items) addModuleItems(state, row, entry.items);
    }
    state.synced = new Date().toISOString();
  } else if (operation !== 'Verify Setup') {
    const target = targetInput?.trim();
    const reason = reasonInput?.trim() || '';
    const rows = new Map(state.rows.map(row => [row.id, { ...row, ...state.overrides[row.id] }]));
    const hidden = new Set(state.hidden);
    const visible = row => Boolean(row && !hidden.has(row.id) && (!row.parent || visible(rows.get(row.parent))));
    const lookup = id => visible(rows.get(id)) ? rows.get(id) : undefined;
    const versionOf = row => row?.kind === 'version' ? row.id : row?.parent ? versionOf(lookup(row.parent)) : '';
    const row = lookup(target);
    const kind = additions[operation] || row?.kind;
    if (!kind) throw Error('Use the row ID shown on the published board.');
    const history = (title, detail, versions) => state.history.unshift({
      title, detail, versions: [...new Set(versions.filter(Boolean))], reason,
      actor: actor || 'GitHub', at: new Date().toISOString(),
    });
    if (operation === 'Remove Row') {
      const hide = id => {
        state.hidden.push(id);
        for (const child of rows.values()) if (child.parent === id) hide(child.id);
      };
      hide(row.id);
      history('Removed ' + row.title, row.title, [versionOf(row)]);
    } else {
      const payload = input?.trim() ? JSON.parse(input) : {};
      const base = row && state.rows.find(item => item.id === row.id);
      let fields;
      if (operation === 'Follow Plane') {
        if (!Array.isArray(payload) || !payload.length || payload.some(key =>
          typeof key !== 'string' || !Object.hasOwn(state.overrides[row.id] || {}, key))) {
          throw Error('Use a JSON array of currently overridden field names.');
        }
        fields = Object.fromEntries(payload.map(key => [key, base[key] || '']));
      } else {
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw Error('Enter a JSON object in Fields.');
        const formFields = { ...payload };
        const {
          TIMELINE_TITLE: title, TIMELINE_PROGRESS: progress, TIMELINE_ACTIVE: active,
          TIMELINE_DEPLOY_STORE: deployStore, TIMELINE_TECH_COMPLETE: techComplete,
        } = process.env;
        if (title?.trim()) formFields.title = title;
        if (progress && progress !== 'Keep current') formFields[kind === 'task' ? 'status' : 'phase'] = progress;
        if (active && active !== 'Keep current') formFields.active = active === 'Active';
        if (deployStore?.trim()) formFields.deadline = deployStore;
        if (techComplete?.trim()) formFields.eta = techComplete;
        fields = validate(kind, formFields);
      }
      if (additions[operation]) {
        if (!fields.title) throw Error('Provide a title in Fields.');
        const parent = kind === 'version' ? undefined : lookup(target);
        if (kind !== 'version' && parent?.kind !== parentKind[kind]) throw Error('Enter the parent row ID.');
        const defaults = kind === 'version' ? { phase: 'Planned' } : kind === 'task' ? { status: 'To Do' } : {};
        const added = { ...defaults, ...fields, id: 'local:' + randomUUID(), kind, local: true, ...(parent && { parent: parent.id }) };
        if (added.phase === 'Tech Ready') throw Error('Add and complete work items before marking Tech Ready.');
        if (added.qaStart && added.qaEnd && added.qaStart > added.qaEnd) throw Error('QA end must be on or after QA start.');
        state.rows.push(added);
        history('Added ' + added.title, added.title, [kind === 'version' ? added.id : versionOf(parent)]);
      } else {
        if (!['Edit Row', 'Follow Plane'].includes(operation)) throw Error('Unsupported operation.');
        const after = { ...row, ...fields };
        if (parentKind[kind] && lookup(after.parent)?.kind !== parentKind[kind]) throw Error('Invalid parent row ID.');
        if (after.qaStart && after.qaEnd && after.qaStart > after.qaEnd) throw Error('QA end must be on or after QA start.');
        if (after.phase === 'Tech Ready' && row.phase !== 'Tech Ready') {
          const tasks = Array.from(rows.values()).filter(item =>
            visible(item) && item.kind === 'task' && versionOf(item) === row.id && item.status !== 'Cancelled');
          if (!tasks.length || tasks.some(item => item.status !== 'Done')) throw Error('Complete all active work items before marking Tech Ready.');
        }
        const changed = Object.keys(fields).filter(key => (row[key] || '') !== fields[key]);
        if (changed.some(key => key in dateLabels) && !reason) throw Error('A reason is required to change an existing schedule.');
        if (base.local) Object.assign(base, fields);
        else {
          const overrides = state.overrides[row.id] ||= {};
          if (operation === 'Follow Plane') for (const key of Object.keys(fields)) delete overrides[key];
          else for (const key of changed) overrides[key] = fields[key];
        }
        const display = (key, value) => key in dateLabels ? formatDate(value) : key === 'parent' ?
          lookup(value)?.title || '—' : key === 'active' ? value ? 'Active' : 'Inactive' : value || '—';
        if (changed.length || operation === 'Follow Plane') {
          history('Updated ' + row.title, changed.map(key => (dateLabels[key] || key) + ': ' +
            display(key, row[key]) + ' → ' + display(key, fields[key])).join(' · ') ||
            'Following Plane for ' + Object.keys(fields).join(', '), [versionOf(row), versionOf(after)]);
        }
      }
    }
  }
  fs.writeFileSync(file, JSON.stringify(state, null, 2) + '\n');
}

update().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
