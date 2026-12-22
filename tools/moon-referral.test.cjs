const {test} = require('node:test');
const assert = require('node:assert/strict');
const {hasHi, reserve, totals, settle, week} = require('../prototype/features/moon-referral/rules.js');
const createdAt = Date.UTC(2026, 11, 22, 9);
const deadline = createdAt + 168 * 3600000;
function fixture(cents = 900) {
  const user = {campaign:'moonexe', createdAt};
  const merchant = {funding:[{cents}]};
  const ledger = {merchants:{moonexe:merchant}, users:{user}};
  return {ledger, user, merchant};
}

test('recognizes a greeting anywhere in the message, ignoring case and punctuation', () => {
  for (const text of ['hi', 'Hi MoonExe!', 'Hello, HI 👋', '👋hI!', 'Hey\nHi.']) assert.ok(hasHi(text), text);
  for (const text of ['this', 'high', 'ship', 'hello', 'hi2', '']) assert.equal(hasHi(text), false, text);
});

test('requires attribution, an active campaign and funds for the reward and gas', () => {
  const {ledger, user, merchant} = fixture(899);
  assert.equal(reserve(ledger, {...user, campaign:'other'}, createdAt), undefined);
  merchant.active = false;
  assert.equal(reserve(ledger, user, createdAt), 'ended');
  merchant.active = true;
  assert.equal(reserve(ledger, user, createdAt), 'empty');
  assert.equal(totals(ledger, 'moonexe').reserved, 0);
  assert.equal(user.packet, undefined);
});

test('day-six reply leaves 24 hours, then releases unclaimed funds at the original deadline', () => {
  const {ledger, user} = fixture();
  const daySix = deadline - 86400000;
  assert.equal(week, 168 * 3600000);
  assert.equal(reserve(ledger, user, daySix), 'reserved');
  assert.equal(user.packet.expiresAt, deadline);
  assert.equal(totals(ledger, 'moonexe', deadline - 1).reserved, 900);
  assert.equal(settle(user.packet, 'wallet', 'tx', deadline), false);
  assert.deepEqual(totals(ledger, 'moonexe', deadline), {funded:900, reserved:0, distributed:0, available:900});
  assert.equal(reserve(ledger, user, deadline + 1), undefined);
  assert.equal(reserve(ledger, {createdAt, campaign:'moonexe'}, deadline), 'expired');
});

test('repeated greetings and retries use a single reservation and settlement', () => {
  const {ledger, user} = fixture();
  reserve(ledger, user, createdAt);
  const original = user.packet;
  assert.equal(reserve(ledger, {createdAt, campaign:'moonexe'}, createdAt), 'empty');
  user.group = 'other';
  reserve(ledger, user, createdAt + 1);
  assert.equal(user.packet, original);
  assert.equal(settle(original, null, 'no-wallet', createdAt), false);
  assert.equal(settle(original, 'wallet', 'first', deadline - 1), true);
  assert.equal(settle(original, 'wallet', 'duplicate', deadline - 1), false);
  assert.equal(original.txHash, 'first');
  assert.equal(original.gas, 6);
  assert.deepEqual(totals(ledger, 'moonexe', deadline + 1), {funded:900, reserved:0, distributed:900, available:0});
});
