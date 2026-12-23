(() => {
  const reward = 888;
  const gas = 6; // PRD example in MYRT cents. Production records actual gas at settlement.
  const cost = reward + 2 * gas;
  const week = 7 * 24 * 60 * 60 * 1000;
  const hasHi = text => /(?:^|[^\p{L}\p{M}\p{N}_])hi(?![\p{L}\p{M}\p{N}_])/iu.test(text);
  const expired = (entry, now = Date.now()) => !!entry && !entry.txHash && now >= entry.expiresAt;
  function totals(ledger, merchantId, now = Date.now()) {
    const funded = ledger.merchants[merchantId].funding.reduce((sum, entry) => sum + entry.cents, 0);
    let reserved = 0, distributed = 0;
    for (const {packet} of Object.values(ledger.users)) {
      if (packet?.merchantId !== merchantId || expired(packet, now)) continue;
      // Preserve the original debit for packets issued before chat rewards.
      if (packet.txHash) distributed += packet.deduction ?? reward;
      else reserved += packet.reservation ?? reward;
    }
    return {funded, reserved, distributed, available:funded - reserved - distributed};
  }

  function reserve(ledger, user, now = Date.now()) {
    if (user.campaign !== 'moonexe' || user.packet) return;
    const expiresAt = user.createdAt + week;
    if (!Number.isFinite(user.createdAt) || now >= expiresAt) return 'expired';
    if (ledger.merchants[user.campaign]?.active === false) return 'ended';
    if (totals(ledger, user.campaign, now).available < cost) return 'empty';
    user.packet = {merchantId:user.campaign, token:'moon-' + crypto.randomUUID(),
      issuedAt:now, expiresAt, reservation:cost};
    return 'reserved';
  }

  function settle(entry, wallet, hash, now = Date.now()) {
    if (!entry || !wallet || entry.txHash || expired(entry, now)) return false;
    Object.assign(entry, {openedAt:now, txHash:hash, wallet, gas:entry.reservation ? gas : 0,
      deduction:entry.reservation ?? reward});
    return true;
  }
  const rules = {reward, week, cost, hasHi, expired, totals, reserve, settle};
  if (typeof module !== 'undefined') module.exports = rules;
  else window.MoonCampaignRules = rules;
})();
