(() => {
  const release = (id, title, owner, deadline, eta, qaStart, qaEnd, phase) =>
    ({ id, kind: 'version', title, owner, deadline, eta, qaStart, qaEnd, phase,
      active: ['In Development', 'QA & Bugfix'].includes(phase) ? 'active' : '' });
  const group = (id, kind, title, parent) => ({ id, kind, title, parent });
  const task = (id, title, parent, track, platform, owner, status, blocker = '') =>
    ({ id, kind: 'task', title, parent, track, platform, owner, status, blocker, key: id });
  const sample = [
    release('r35', '3.5.0', 'Engineering Lead', '2026-12-21', '2026-12-16', '2026-12-17', '2026-12-22', 'QA & Bugfix'),
    release('r36', '3.6.0', 'Mobile Lead', '2027-01-15', '2027-01-11', '2027-01-12', '2027-01-14', 'In Development'),
    release('r34', '3.4.0', 'Engineering Lead', '2026-12-04', '2026-11-30', '2026-12-01', '2026-12-03', 'Tech Ready'),
    group('feed', 'feature', 'Feed Improvements', 'r35'),
    group('feed-story', 'story', 'Browse and refresh the feed', 'feed'),
    task('FE-142', 'Implement feed refresh', 'feed-story', 'FE', 'iOS', 'Mobile team', 'Done'),
    task('FE-143', 'Restore feed scroll position', 'feed-story', 'FE', 'Android', 'Mobile team', 'In Progress'),
    task('BE-087', 'Return stable feed pagination', 'feed-story', 'BE', '', 'API team', 'Done'),
    group('swap', 'feature', 'Swap', 'r35'),
    group('swap-story', 'story', 'Review and confirm a swap', 'swap'),
    task('FE-156', 'Show quote expiry state', 'swap-story', 'FE', 'iOS / Android', 'Mobile team', 'In Review'),
    task('BE-093', 'Refresh expired quotes', 'swap-story', 'BE', '', 'API team', 'Blocked', 'API team to verify quote expiry in staging'),
    task('BE-094', 'Record swap confirmation', 'swap-story', 'BE', '', 'API team', 'Done'),
    group('wallet', 'feature', 'Wallet Improvements', 'r36'),
    group('wallet-story', 'story', 'Review transaction history', 'wallet'),
    task('BE-108', 'Prepare history endpoint', 'wallet-story', 'BE', '', 'API team', 'To Do'),
    group('referral', 'feature', 'Referral', 'r34'),
    group('referral-story', 'story', 'View referral progress', 'referral'),
    task('FE-115', 'Display referral progress', 'referral-story', 'FE', 'Android', 'Mobile team', 'Done')
  ].map(row => ({ ...row, id: 'demo:' + row.id, ...(row.parent ? { parent: 'demo:' + row.parent } : {}) }));
  window.timelineSamples = sample;
})();
