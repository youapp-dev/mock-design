const renderPrototypeVersionLinks = (() => {
  const root = new URL('../', document.currentScript.src);
  const currentVersion = '3.4.0';
  const versions = [
    ['Redesign Home', '3.2.0/?scenario=redesign-home'],
    ['3.2.0', '3.2.0/'],
    ['3.3.0', '3.3.0/'],
    [currentVersion, `${currentVersion}/`],
    ['3.5.0', '3.5.0/'],
    ['Feature Trip', 'feature-trip/'],
    ['Admin Panel', 'admin-panel/'],
  ];

  const groups = {Old: [], Current: [], Next: []};
  for (const [label, path] of versions) {
    const comparison = /^\d+\.\d+\.\d+$/.test(label)
      ? label.localeCompare(currentVersion, 'en', {numeric: true})
      : 1;
    const group = comparison < 0 ? 'Old' : comparison === 0 ? 'Current' : 'Next';
    groups[group].push({label, path, url: new URL(path, root)});
  }

  return (shell = false) => {
    const page = new URL(shell ? location.href : document.referrer || location.href);
    const pagePath = page.pathname.replace(/(?:index\.html)?\/?$/, '/');
    const isSelected = ({url}) => url.pathname === pagePath &&
      url.searchParams.get('scenario') === page.searchParams.get('scenario');
    const activeGroup = Object.keys(groups).find(group => groups[group].some(isSelected)) || 'Current';
    const link = (release, label = release.label, className = '') =>
      `<a${className ? ` class="${className}"` : ''} href="${shell ? release.path : release.url.pathname + release.url.search}"${shell ? '' : ' target="_top"'}${isSelected(release) ? ' aria-current="page"' : ''}>${label}</a>`;

    return `<div class="${shell ? 'grp' : 'pgroup'}"><h2>Version</h2>
      <nav class="version-links" aria-label="Prototype version">
        ${Object.entries(groups).map(([group, releases]) => group === 'Current'
          ? link(releases[0], `Current - ${currentVersion}`, 'version-current')
          : `
          <details${group === activeGroup ? ' open' : ''}>
            <summary>${group}</summary>
            <div class="version-options">
              ${releases.map(release => link(release)).join('')}
            </div>
          </details>`).join('')}
      </nav>
    </div>`;
  };
})();
