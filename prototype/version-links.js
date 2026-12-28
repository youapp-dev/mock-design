const renderPrototypeVersionLinks = (() => {
  const root = new URL('../', document.currentScript.src);
  const versions = {
    Current: [
      ['3.5.0 (Campaign)', '3.5.0/?scenario=campaign'],
      ['3.4.0', '3.4.0/'],
      ['3.4.0 (Animation)', '3.4.0/?scenario=animation'],
    ],
    History: [
      ['3.3.0 (App Store Adjustment)', '3.3.0/'],
      ['3.2.0', '3.2.0/'],
      ['Redesign Home', '3.2.0/?scenario=redesign-home'],
      ['Feature Trip', 'feature-trip/'],
    ],
    'Next Version': [
      ['3.5.0', '3.5.0/'],
      ['3.5.0 (Animation)', '3.5.0/?scenario=animation'],
      ['3.5.0 (changes)', '3.5.0-changes/'],
      ['Admin Panel', 'admin-panel/'],
    ],
    Backup: [
      ['3.5.0 (Jade Pass)', '3.5.0/?scenario=campaign-jade'],
      ['Jade Pass admin', 'admin-panel/?design=jade#campaigns'],
    ],
  };
  const groups = Object.entries(versions).map(([group, entries]) => [
    group, entries.map(([label, path]) => ({label, path, url: new URL(path, root)})),
  ]);

  return (shell = false) => {
    const page = new URL(shell || window === window.top ? location.href : document.referrer || location.href);
    const pagePath = page.pathname.replace(/(?:index\.html)?\/?$/, '/');
    const scenario = page.searchParams.get('scenario');
    const isSelected = ({url}) => url.pathname === pagePath &&
      (url.searchParams.get('design') === 'jade') === (page.searchParams.get('design') === 'jade') &&
      url.searchParams.get('scenario') === (scenario === 'campaign-douglas-ori' ? 'campaign' : scenario);
    const activeGroup = groups.find(([, entries]) => entries.some(isSelected))?.[0];
    const link = release =>
      `<a href="${shell ? release.path : release.url.pathname + release.url.search + release.url.hash}"${shell ? '' : ' target="_top"'}${isSelected(release) ? ' aria-current="page"' : ''}>${release.label}</a>`;

    return `<div class="${shell ? 'grp' : 'pgroup'} version-picker"><h2>Version</h2>
      <nav class="version-links" aria-label="Prototype version">
        ${groups.map(([group, releases]) => group === 'Current'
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
