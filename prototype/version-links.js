const renderPrototypeVersionLinks = (() => {
  const root = new URL('../', document.currentScript.src);
  const current = new URL(document.referrer || location.href);
  const currentPath = current.pathname.replace(/(?:index\.html)?\/?$/, '/');
  const versions = [
    ['Redesign Home', '3.2.0/?scenario=redesign-home'],
    ['3.2.0', '3.2.0/'],
    ['3.3.0', '3.3.0/'],
    ['3.4.0', '3.4.0/'],
    ['3.5.0', '3.5.0/'],
    ['Feature Trip', 'feature-trip/'],
    ['Admin Panel', 'admin-panel/'],
  ];

  return () => `<div class="pgroup"><h2>Version</h2>
    <nav class="version-links" aria-label="Prototype version">
      ${versions.map(([label, path]) => {
        const url = new URL(path, root);
        const selected = url.pathname === currentPath && url.searchParams.get('scenario') === current.searchParams.get('scenario');
        return `<a href="${url.pathname}${url.search}" target="_top"${selected ? ' aria-current="page"' : ''}>${label}</a>`;
      }).join('')}
    </nav>
  </div>`;
})();
