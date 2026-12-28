const renderPrototypeVersionLinks = (() => {
  const root = new URL('../', document.currentScript.src);
  const currentVersions = ['3.3.0', '3.4.0'];
  const versions = [
    ['Redesign Home', '3.2.0/?scenario=redesign-home'],
    ['3.2.0', '3.2.0/'],
    ['3.3.0 (App Store Adjustment)', '3.3.0/'],
    ['3.4.0', '3.4.0/'],
    ['3.4.0 (Animation)', '3.4.0/?scenario=animation'],
    ['3.5.0', '3.5.0/'],
    ['3.5.0 (Animation)', '3.5.0/?scenario=animation'],
    ['3.5.0 (changes)', '3.5.0-changes/'],
    ['Feature Trip', 'feature-trip/'],
    ['Admin Panel', 'admin-panel/'],
  ];

  const groups = {Old: [], Current: [], Next: []};
  for (const [label, path] of versions) {
    const version = /^(\d+\.\d+\.\d+)\/(?:\?scenario=animation)?$/.exec(path)?.[1];
    const group = currentVersions.includes(version) ? 'Current'
      : version && version.localeCompare(currentVersions[0], 'en', {numeric: true}) < 0 ? 'Old'
      : 'Next';
    groups[group].push({label, path, url: new URL(path, root)});
  }

  return (shell = false) => {
    const page = new URL(shell ? location.href : document.referrer || location.href);
    const pagePath = page.pathname.replace(/(?:index\.html)?\/?$/, '/');
    const isSelected = ({url}) => url.pathname === pagePath &&
      url.searchParams.get('scenario') === page.searchParams.get('scenario');
    const activeGroup = Object.keys(groups).find(group => groups[group].some(isSelected)) || 'Current';
    const link = release =>
      `<a href="${shell ? release.path : release.url.pathname + release.url.search}"${shell ? '' : ' target="_top"'}${isSelected(release) ? ' aria-current="page"' : ''}>${release.label}</a>`;

    return `<div class="${shell ? 'grp' : 'pgroup'} version-picker"><h2>Version</h2>
      <nav class="version-links" aria-label="Prototype version">
        ${Object.entries(groups).map(([group, releases]) => group === 'Current'
          ? `<div class="version-current" role="group" aria-label="Current"><span aria-hidden="true">Current</span>${releases.map(link).join('')}</div>`
          : `
          <details${group === activeGroup ? ' open' : ''}>
            <summary>${group}</summary>
            <div class="version-options">
              ${releases.map(link).join('')}
            </div>
          </details>`).join('')}
      </nav>
    </div>`;
  };
})();
