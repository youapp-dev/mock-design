const stateNames = {
  backlog: 'To Do', unstarted: 'To Do', started: 'In Progress',
  completed: 'Done', cancelled: 'Cancelled',
};

function person(user) {
  return user?.display_name || [user?.first_name, user?.last_name].filter(Boolean).join(' ');
}

function workStatus(state) {
  if (/blocked/i.test(state?.name || '')) return 'Blocked';
  if (state?.group === 'started' && /review|qa|test/i.test(state.name)) return 'In Review';
  return stateNames[state?.group] || 'To Do';
}

function mapRelease(release, work, workspace, appOrigin) {
  const id = 'plane:release:' + release.id;
  const rows = [{
    id, kind: 'version', title: release.tag?.name || release.name, owner: person(release.lead),
    deadline: release.target_date?.slice(0, 10) || '',
    phase: release.status?.toLowerCase() === 'cancelled' ? 'Cancelled' : 'Planned',
  }];
  const groups = new Map();
  const workById = new Map(work.map(item => [item.id, item]));
  const group = (kind, key, title, parent) => {
    const groupId = id + ':' + kind + ':' + key;
    if (!groups.has(groupId)) groups.set(groupId, { id: groupId, kind, title, parent });
    return groupId;
  };
  for (const item of workById.values()) {
    const labels = (item.labels || []).map(label => label.name);
    const module = item.modules?.[0];
    const parentItem = workById.get(item.parent_id) || item.parent;
    const feature = group('feature', module?.id || 'unassigned', module?.name || 'Unassigned Feature', id);
    const story = group('story', (module?.id || 'unassigned') + ':' + (item.parent_id || 'unassigned'),
      parentItem?.name || 'Unassigned Story', feature);
    const track = labels.find(label => /^(FE|BE)$/i.test(label))?.toUpperCase() || '';
    const apiIdentifier = item.identifier;
    rows.push({
      id: id + ':work:' + item.id, kind: 'task', title: item.name, parent: story,
      key: typeof apiIdentifier === 'string' ? apiIdentifier : '',
      url: appOrigin + '/' + encodeURIComponent(workspace) + '/projects/' +
        encodeURIComponent(item.project_id) + '/issues/' + encodeURIComponent(item.id),
      owner: (item.assignees || []).map(person).filter(Boolean).join(', '),
      status: workStatus(item.state), track, platform: labels.filter(label => /^(ios|android|web)$/i.test(label)).join(' / '),
      blocker: labels.some(label => /^(blocker|release blocker|release-blocking)$/i.test(label)) ? 'Marked as a blocker in Plane' : '',
    });
  }
  return [...rows, ...groups.values()];
}

async function list(apiOrigin, resource, apiKey, expand) {
  const data = [];
  const cursors = new Set();
  const url = new URL(resource, apiOrigin);
  url.searchParams.set('paginate', 'cursor');
  url.searchParams.set('per_page', '100');
  if (expand) url.searchParams.set('expand', expand);
  while (true) {
    const response = await fetch(url, {
      headers: { 'X-Api-Key': apiKey, Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });
    if (!response.ok) throw Error('Plane API returned HTTP ' + response.status);
    const page = await response.json();
    if (!Array.isArray(page.data)) throw Error('Plane returned an invalid list');
    data.push(...page.data);
    if (!page.has_more) return data;
    if (!page.next_cursor || cursors.has(page.next_cursor)) throw Error('Plane pagination did not advance');
    cursors.add(page.next_cursor);
    url.searchParams.set('cursor', page.next_cursor);
  }
}

async function timelinePlane(response) {
  const {
    PLANE_API_KEY: apiKey, PLANE_WORKSPACE: workspace, PLANE_PROJECT_ID: project,
    PLANE_BASE_URL: instanceUrl,
  } = process.env;
  const json = (status, value) => response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
  }).end(JSON.stringify(value));
  if (!apiKey || !workspace) return json(503, { error: 'Set PLANE_API_KEY and PLANE_WORKSPACE on the preview server.' });
  const base = '/api/v2/workspaces/' + encodeURIComponent(workspace) + (project ? '/projects/' + encodeURIComponent(project) : '');
  try {
    const instance = instanceUrl ? new URL(instanceUrl) : null;
    if (instance && (instance.protocol !== 'https:' || instance.username || instance.password ||
        instance.pathname !== '/' || instance.search || instance.hash)) {
      return json(503, { error: 'PLANE_BASE_URL must be the HTTPS origin of the Plane instance.' });
    }
    const apiOrigin = instance?.origin || 'https://api.plane.so';
    const appOrigin = instance?.origin || 'https://app.plane.so';
    const releases = await list(apiOrigin, base + '/releases/', apiKey, 'lead,tag');
    const rows = [];
    for (const release of releases) {
      const resource = base + '/releases/' + encodeURIComponent(release.id) + '/work-items/';
      const work = await list(apiOrigin, resource, apiKey, 'state,parent,labels,assignees,modules');
      rows.push(...mapRelease(release, work, workspace, appOrigin));
    }
    return json(200, { rows });
  } catch (error) {
    return json(502, { error: error.message });
  }
}

module.exports = { timelinePlane };
