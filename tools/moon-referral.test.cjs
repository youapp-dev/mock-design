const {test} = require('node:test');
const assert = require('node:assert/strict');
const {recordReply, totals, historicalAmount} = require('../prototype/features/moon-referral/rules.js');

function fixture() {
  const user = {campaign:'moonexe', group:'moonexe', replies:[]};
  const ledger = {merchants:{moonexe:{funding:[{cents:5000}]}}, users:{user}};
  return {ledger, user};
}

test('any non-empty message records chat activity without triggering a payout', () => {
  const {ledger, user} = fixture();
  const before = totals(ledger, 'moonexe');
  for (const text of ['Hello!', 'Hi', 'Hi MoonExe!', 'Hi', 'Which city should I visit?']) {
    assert.ok(recordReply(user, text, 123));
  }
  assert.equal(user.replies.length, 5);
  assert.deepEqual(user.replies[0], {text:'Hello!', at:123});
  assert.equal(user.packet, undefined);
  assert.deepEqual(totals(ledger, 'moonexe'), before);
});

test('whitespace is ignored and messages stay available after a referral group change', () => {
  const {user} = fixture();
  assert.equal(recordReply(user, '   '), false);
  assert.deepEqual(user.replies, []);
  user.group = 'visitors';
  assert.ok(recordReply(user, '  Hello!  ', 10));
  assert.deepEqual(user.replies, [{text:'Hello!', at:10}]);
  assert.equal(user.group, 'visitors');
});

test('previously settled receipts are preserved and unopened reservations are inactive', () => {
  const {ledger, user} = fixture();
  user.packet = {merchantId:'moonexe', reservation:500};
  assert.equal(totals(ledger, 'moonexe').reserved, 0);
  recordReply(user, 'Hi');
  assert.equal(user.packet.txHash, undefined);
  ledger.users.other = {packet:{merchantId:'moonexe', deduction:500, gas:5, txHash:'demo'}};
  assert.equal(historicalAmount(ledger.users.other.packet), 490);
  assert.deepEqual(totals(ledger, 'moonexe'), {funded:5000, reserved:0, distributed:500, available:4500});
});
