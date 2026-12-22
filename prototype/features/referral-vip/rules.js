(() => {
  // Calendar months preserve the time of day and clamp to the last valid day.
  function addMonths(timestamp, months = 1) {
    const date = new Date(timestamp);
    const day = date.getDate();
    date.setMonth(date.getMonth() + months, 1);
    const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    date.setDate(Math.min(day, last));
    return date.getTime();
  }

  const empty = () => ({links:{}, members:{}});

  // Keep lifetime earnings for Invite friends, but exclude lapsed periods from VIP Benefits.
  function setExpiry(member, end, now = Date.now()) {
    if (member.until <= now && member.months) member.previousMonths = member.months;
    member.until = end;
  }
  function includedMonths(member, now = Date.now()) {
    if (!member || member.svip || !(member.until > now)) return 0;
    return (member.months || 0) - (member.previousMonths || 0);
  }
  function link(book, friend, inviter, name, code, now = Date.now()) {
    if (!friend || !inviter || friend === inviter || book.links[friend] ||
        book.links[inviter]?.inviter === friend) return false;
    book.links[friend] = {inviter, name, code, linkedAt:now};
    return true;
  }

  // A single approved relationship settles both sides, including SVIP skips.
  function approve(book, friend, now = Date.now()) {
    const referral = book.links[friend];
    if (!referral || referral.approvedAt != null) return false;
    referral.approvedAt = now;
    referral.grants = {};
    referral.extended = [];
    for (const id of [friend, referral.inviter]) {
      const member = book.members[id] ??= {};
      if (member.svip) {
        referral.grants[id] = 'svip';
        continue;
      }
      if (member.until > now) referral.extended.push(id);
      setExpiry(member, addMonths(Math.max(member.until || 0, now)), now);
      member.months = (member.months || 0) + 1;
      referral.grants[id] = member.until;
    }
    return true;
  }
  // Project each relationship for one viewer. Approval replaces the obsolete reminder.
  function notices(book, viewer) {
    const events = [];
    Object.entries(book.links).forEach(([friend, link], index) => {
      const invited = viewer === friend;
      if (!invited && link.inviter !== viewer) return;
      const expiry = link.grants?.[viewer];
      if (expiry === 'svip' || (!link.grants && !invited)) return;
      const kind = !link.grants ? 'pending' : invited ? 'received' : 'earned';
      const at = link.approvedAt ?? link.linkedAt;
      events.push({id:`vip-live-${kind}-${at}-${index}`, kind, at, expiry,
        extended:!!link.extended?.includes(viewer)});
    });
    return events.reverse().sort((a,b) => b.at - a.at);
  }
  const rules = {empty, link, approve, addMonths, setExpiry, includedMonths, notices};
  if (typeof module !== 'undefined') module.exports = rules;
  else window.ReferralVipRules = rules;
})();
