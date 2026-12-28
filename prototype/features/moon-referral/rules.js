(() => {
  // Pre-change demo receipts stay in history. Unopened offers no longer hold funds.
  const historicalAmount = entry => (entry.deduction ?? 888) - 2 * (entry.gas ?? 0);

  function totals(ledger, merchantId) {
    const funded = ledger.merchants[merchantId].funding.reduce((sum, entry) => sum + entry.cents, 0);
    let distributed = 0;
    for (const {packet} of Object.values(ledger.users)) {
      if (packet?.merchantId === merchantId && packet.txHash) distributed += packet.deduction ?? historicalAmount(packet);
    }
    return {funded, reserved:0, distributed, available:funded - distributed};
  }

  function recordReply(user, text, now = Date.now()) {
    const message = text.trim();
    if (!message) return false;
    user.replies ??= [];
    user.replies.push({text:message, at:now});
    return true;
  }

  const rules = {totals, historicalAmount, recordReply};
  if (typeof module !== 'undefined') module.exports = rules;
  else window.MoonCampaignRules = rules;
})();
