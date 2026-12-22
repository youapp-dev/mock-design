const {test} = require('node:test');
const assert = require('node:assert/strict');
const {empty, link, approve, addMonths, setExpiry, includedMonths} = require('../prototype/features/referral-vip/rules.js');

const time = (year, month, day) => new Date(year, month - 1, day, 14, 30).getTime();
const now = time(2026, 12, 22);
const nextMonth = time(2027, 1, 22);

test('linking is pending until the referred friend is approved', () => {
  const book = empty();
  assert.equal(approve(book, 'friend', now), false);
  assert.equal(link(book, 'friend', 'owner', 'Scarlette', 'SCAR88'), true);
  assert.equal(approve(book, 'owner', now), false);
  assert.deepEqual(book.members, {});
  assert.equal(approve(book, 'friend', now), true);
  assert.deepEqual(book.links.friend.grants, {owner:nextMonth, friend:nextMonth});
});

test('self-referrals, reverse links, reassignment and approval retries cannot grant again', () => {
  const book = empty();
  assert.equal(link(book, 'friend', 'friend'), false);
  link(book, 'friend', 'owner');
  assert.equal(link(book, 'owner', 'friend'), false);
  assert.equal(link(book, 'friend', 'other'), false);
  approve(book, 'friend', now);
  const snapshot = JSON.stringify(book);
  assert.equal(link(book, 'friend', 'owner'), false);
  assert.equal(approve(book, 'friend', nextMonth), false);
  assert.equal(JSON.stringify(book), snapshot);
});

test('different friends stack on paid VIP, expired VIP starts from approval', () => {
  const book = empty();
  book.members.owner = {until:time(2027, 3, 15)};
  book.members.a = {until:time(2026, 10, 21)};
  book.members.b = {until:time(2027, 8, 7)};
  for (const id of ['a','b','c']) {
    link(book, id, 'owner');
    approve(book, id, now);
  }
  assert.deepEqual(book.members.owner, {months:3, until:time(2027, 6, 15)});
  assert.equal(book.members.a.until, nextMonth);
  assert.equal(book.members.b.until, time(2027, 9, 7));
  assert.equal(book.members.c.until, nextMonth);
});

test('calendar months clamp at February and keep the local time of day', () => {
  assert.equal(addMonths(time(2028, 1, 31)), time(2028, 2, 29));
  assert.equal(addMonths(time(2027, 1, 31)), time(2027, 2, 28));
  assert.equal(addMonths(time(2028, 2, 29), 12), time(2029, 2, 28));
});

test('VIP Benefits counts only referral months in the continuous membership period', () => {
  const book = empty();
  const owner = book.members.owner = {until:nextMonth};
  assert.equal(includedMonths(owner, now), 0);
  for (const id of ['a','b','c']) {
    link(book, id, 'owner');
    approve(book, id, now);
  }
  assert.equal(includedMonths(owner, now), 3);
  setExpiry(owner, addMonths(owner.until), now);
  assert.equal(includedMonths(owner, now), 3);
  const expired = owner.until;
  assert.equal(includedMonths(owner, expired), 0);
  setExpiry(owner, addMonths(expired), expired);
  assert.equal(includedMonths(owner, expired), 0);
  link(book, 'd', 'owner');
  approve(book, 'd', expired);
  assert.equal(includedMonths(owner, expired), 1);
  assert.equal(owner.months, 4);
  owner.svip = true;
  assert.equal(includedMonths(owner, expired), 0);
});

test('a new award after a lapse starts a fresh referral count', () => {
  const book = empty();
  book.members.owner = {until:now - 1, months:3};
  link(book, 'friend', 'owner');
  approve(book, 'friend', now);
  assert.equal(includedMonths(book.members.owner, now), 1);
});

for (const members of [['friend'], ['moonexe'], ['friend', 'moonexe']]) {
  test('Moon referral skips permanent SVIP for ' + members.join(' and '), () => {
    const book = empty();
    link(book, 'friend', 'moonexe', 'Moon', 'MOONEXE');
    for (const id of members) book.members[id] = {svip:true};
    assert.equal(approve(book, 'friend', now), true);
    for (const id of ['friend','moonexe']) {
      const skip = members.includes(id);
      assert.deepEqual(book.members[id], skip ? {svip:true} : {until:nextMonth, months:1});
      assert.equal(book.links.friend.grants[id], skip ? 'svip' : nextMonth);
    }
    assert.equal(approve(book, 'friend', nextMonth), false);
  });
}
