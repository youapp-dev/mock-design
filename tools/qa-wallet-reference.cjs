const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const {spawn} = require('node:child_process');

const root = path.join(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'youapp-wallet-qa-'));
const chrome = process.argv.slice(2).find(arg => !arg.startsWith('--')) || path.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe');
const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml'};
const mount = '/mock-design/';
const server = http.createServer((request, response) => {
  const name = new URL(request.url, 'http://localhost').pathname;
  if (!name.startsWith(mount)) {
    response.writeHead(404).end();
    return;
  }
  const file = path.resolve(root, name.slice(mount.length) + (name.endsWith('/') ? 'index.html' : ''));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {'Content-Type':(types[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8'});
  fs.createReadStream(file).pipe(response);
});
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, label) {
  for (let i = 0; i < 90; i++) {
    const value = await fn();
    if (value) return value;
    await pause(100);
  }
  throw new Error('Timed out waiting for ' + label);
}

let browser;
let ws;
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = `http://127.0.0.1:${server.address().port}${mount}`;
  browser = spawn(chrome, ['--headless=new', '--disable-extensions', '--disable-background-networking', '--remote-debugging-port=0',
    `--user-data-dir=${path.join(temp, 'browser')}`, '--window-size=1440,1024', 'about:blank'], {stdio:'ignore', windowsHide:true});
  let launchError;
  browser.on('error', error => { launchError = error; });
  const port = await until(() => {
    if (launchError) throw launchError;
    const active = path.join(temp, 'browser', 'DevToolsActivePort');
    return fs.existsSync(active) && fs.readFileSync(active, 'utf8').split('\n')[0];
  }, 'Chrome');
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  await new Promise(resolve => ws.addEventListener('open', resolve, {once:true}));
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const {resolve, reject} = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') {
      const detail = message.params.exceptionDetails;
      errors.push(detail.exception?.description || detail.text);
    }
  });
  const cdp = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    ws.send(JSON.stringify({id, method, params}));
  });
  const evaluate = async expression => {
    const result = await cdp('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || expression);
    return result.result.value;
  };
  const inRenderer = (id, expression) => evaluate(`document.getElementById(${JSON.stringify(id)}).contentWindow.eval(${JSON.stringify(expression)})`);
  const wallet = expression => inRenderer('w2', expression);
  const app = expression => inRenderer('a30', expression);
  const inWallet = selector => `document.querySelector('#w2').contentDocument.querySelector(${JSON.stringify(selector)})`;
  const click = async (selector, scope = 'wallet', reveal = true) => {
    const frameId = {wallet:'w2', app:'a30'}[scope];
    const frameElement = `document.getElementById(${JSON.stringify(frameId)})`;
    const expression = `${frameId ? frameElement + '.contentDocument' : 'document'}.querySelector(${JSON.stringify(selector)})`;
    const coords = await evaluate(`(() => { const el = ${expression}; if (!el) return null;
      if (${reveal}) el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
      const rect = el.getBoundingClientRect();
      const frame = ${frameId ? frameElement + '.getBoundingClientRect()' : '{left:0,top:0}'};
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      const top = document.elementFromPoint(x + frame.left, y + frame.top);
      const unobstructed = ${frameId ? `top === ${frameElement}` : 'el.contains(top)'};
      return {x:x + frame.left, y:y + frame.top, hit:unobstructed && el.contains(el.ownerDocument.elementFromPoint(x,y))}; })()`);
    assert.ok(coords?.hit, `Visible click target ${selector}: ${JSON.stringify(coords)}`);
    const {x, y} = coords;
    await cdp('Input.dispatchMouseEvent', {type:'mousePressed', button:'left', clickCount:1, x, y});
    await cdp('Input.dispatchMouseEvent', {type:'mouseReleased', button:'left', clickCount:1, x, y});
  };
  const act = (action, extra = '') => click(`[data-act="${action}"]${extra}`);
  const appAct = (action, extra = '') => click(`[data-act="${action}"]${extra}`, 'app');
  const jump = route => click(`[data-j="${route}"]`, 'shell');
  const openScenario = async id => {
    const control = `document.getElementById(${JSON.stringify(id)})`;
    if (await evaluate(`!!${control}?.closest('[hidden]')`)) {
      await evaluate(`${control}.click()`);
    } else {
      await click(`#${id}`, 'shell');
    }
  };
  const selectVersion = async path => {
    const link = `a[href="${path}"]`;
    const closedGroup = `.version-links details:not([open]):has(${link}) > summary`;
    if (await evaluate(`!!document.querySelector(${JSON.stringify(closedGroup)})`)) {
      await click(closedGroup, 'shell');
    }
    await click(`.version-links ${link}`, 'shell');
  };
  const frame = name => until(() => evaluate(`!!${inWallet(`[data-reference="${name}"]`)}`), name);
  const state = name => until(() => wallet(`S.screen === ${JSON.stringify(name)}`), name);
  const appState = name => until(() => app(`window.__state?.().screen === ${JSON.stringify(name)}`), name);
  const assetPageRows = () => wallet(`Array.from(document.querySelectorAll('.wr-wallet-detail .wr-asset-row'), row => row.dataset.token)`);
  const checkWalletAssets = async id => {
    assert.equal(await wallet('S.wSel'), id);
    assert.ok(await wallet(`(() => {
      const content = document.querySelector('.wr-wallet-detail .wr-asset-holdings');
      return content.previousElementSibling.matches('.wr-wallet-summary') &&
        content.firstElementChild.matches('.wr-wallet-settings') &&
        Boolean(content.querySelector('[data-s="wDisc"]')) === ${id !== 'ya'} &&
        !content.querySelector('[data-act="xsOpen"], [data-act="wRecvOf"], [data-act="bills"], [data-msg*="Rename"]') &&
        Boolean(document.querySelector('.wr-wallet-summary [data-act="ewCryptoRecv"]')) &&
        content.lastElementChild.matches('.wr-wallet-history') &&
        content.lastElementChild.previousElementSibling.matches('.wr-wallet-assets') &&
        !/Hidden tokens/i.test(content.textContent) &&
        Array.from(content.querySelectorAll('.wr-wallet-see-all'), button => button.offsetWidth >= 44 && button.offsetHeight >= 44).every(Boolean) &&
        !content.querySelector('.wr-asset-pages');
    })()`), 'Wallet controls precede the asset list');
    const held = await wallet(`wToks(W_ALL[${JSON.stringify(id)}]).slice(0, 3).map(([token]) => token)`);
    const rows = await assetPageRows();
    assert.equal(rows.length, 3);
    assert.deepEqual(rows.slice(0, held.length), held);
  };
  const allAssets = () => wallet(`[...document.querySelectorAll('.wr-wallet-list-rows .wr-asset-row')].map(row => row.dataset.token)`);
  const scrollWalletList = () => wallet(`(() => {
    const scroll = document.querySelector('#phone .scroll');
    scroll.scrollTop = scroll.scrollHeight;
  })()`);
  const openAllAssets = async () => {
    await click('[aria-label="See all assets"]');
    await state('walletItems');
    assert.equal(await wallet('document.querySelector(".wr-wallet-items .ttl").textContent'), 'Assets');
  };
  const checkFullAssetRegistry = async () => {
    const registry = await wallet('Object.keys(seraTokenCurrencies)');
    const expected = [...new Set(['USDC', 'USDT', 'PYUSD', 'MYRT', ...registry])];
    await openAllAssets();
    assert.deepEqual(await allAssets(), expected.slice(0, 20));
    for (const count of [40, expected.length]) {
      await scrollWalletList();
      await until(async () => (await allAssets()).length === count, 'next asset batch');
    }
    assert.deepEqual(await allAssets(), expected);
    await act('walletItemsBack');
    await state('wDetail');
    assert.deepEqual(await assetPageRows(), expected.slice(0, 3));
  };
  const checkWalletAddress = async id => {
    const address = await wallet(`W_ALL[${JSON.stringify(id)}].addr`);
    const short = await wallet(`document.querySelector('.wr-wallet-address .wr-asset-estimate').textContent`);
    assert.ok(short.length < address.length);
    await click('[aria-label="Copy wallet address"]');
    await until(() => wallet(`S.toast?.text === 'Address copied.'`), 'clipboard confirmation');
    assert.equal(await wallet('navigator.clipboard.readText()'), address);
  };
  const screenshot = async file => {
    await until(() => wallet(`!S.toast`), 'toast to clear');
    await pause(100);
    const {data} = await cdp('Page.captureScreenshot', {format:'png'});
    fs.writeFileSync(path.join(temp, file), Buffer.from(data, 'base64'));
  };
  const checkTopUpLayout = async () => {
    if (await wallet(`!!document.querySelector('.wr-funding')`)) {
      const rows = await wallet(`[...document.querySelectorAll('.wr-funding .mr')].map(row => ({
        key:row.dataset.method,
        fits:row.scrollWidth <= row.clientWidth && row.offsetHeight >= 44,
      }))`);
      assert.deepEqual(rows.map(row => row.key), ['card','ewallet','fpx','stable']);
      await until(() => wallet(`[...document.querySelectorAll('.wr-funding .mr .si img')].every(img => img.complete && img.naturalWidth > 0)`), 'funding logos');
      assert.deepEqual(await wallet(`[...document.querySelectorAll('.wr-funding .mr')].map(row => row.querySelector('.si img')?.getAttribute('src') || null)`),
        ['assets/funding-cards.svg','assets/funding-boost.svg','assets/funding-fpx.svg',null]);
      assert.equal(await wallet("!!document.querySelector('.wr-funding .disc')"), false);
      assert.ok(rows.every(row => row.fits));
      return;
    }
    const layout = await wallet(`(() => {
      const choices = document.querySelector('.wr-topup-options');
      const screen = choices.closest('.wallet-reference');
      const chips = [...choices.querySelectorAll('button')];
      return {
        title: choices.previousElementSibling.textContent.trim(),
        options: chips.length,
        oneRow: chips.every(chip => chip.offsetTop === chips[0].offsetTop),
        canScroll: choices.scrollWidth > choices.clientWidth && getComputedStyle(choices).overflowX === 'auto',
        hidesScrollbar: getComputedStyle(choices).scrollbarWidth === 'none',
        methods: [...screen.querySelectorAll('.mr')].map(row => row.dataset.method),
        hasExtraControls: !!screen.querySelector('.disc, .wr-topup-footer, [data-act="walletConvertOpen"], [data-act="walletPaymentConvert"]'),
      };
    })()`);
    assert.deepEqual(layout, {title:'Which money?', options:5, oneRow:true, canScroll:true, hidesScrollbar:true,
      methods:['bank','card','ewallet','other','stable'], hasExtraControls:false});
  };
  const checkPlanCard = async tier => {
    const layout = await wallet(`(() => {
      const card = document.querySelector('.wr-plan-car .main');
      const benefits = [...card.querySelectorAll('li')];
      const requirement = card.querySelector('.pq').getBoundingClientRect();
      const cta = card.querySelector('.pb').getBoundingClientRect();
      const bounds = card.getBoundingClientRect();
      return {
        title: card.querySelector('.pn b').textContent,
        benefits: benefits.length,
        benefitsFit: benefits.every(row => row.getBoundingClientRect().bottom <= requirement.top),
        ctaFits: requirement.bottom <= cta.top && cta.bottom <= bounds.bottom,
        priceNoteFits: card.querySelector('.pm').offsetHeight <= 36,
      };
    })()`);
    assert.deepEqual(layout, {title:tier, benefits:4, benefitsFit:true, ctaFits:true, priceNoteFits:true});
  };

  await cdp('Runtime.enable');
  await cdp('Page.enable');
  await cdp('Browser.grantPermissions', {origin:new URL(address).origin, permissions:['clipboardReadWrite', 'clipboardSanitizedWrite']});
  if (process.argv.includes('--feed-menu-actions')) {
    await cdp('Page.navigate', {url:address + '3.5.0/'});
    await until(() => evaluate(`!document.getElementById('loading') &&
      !!document.getElementById('a30')?.contentWindow.__open &&
      !!document.getElementById('w2')?.contentWindow.__state`), '3.5.0 prototype');
    await evaluate(`document.getElementById('openServiceFeed').click()`);
    await until(() => evaluate(`document.getElementById('a30').classList.contains('on') &&
      document.getElementById('a30').contentWindow.__state?.().serviceFeedContext`), 'Feed feature entry');
    await app(`window.__set('kyc','approved')`);
    const menuLabels = () => app(`Array.from(document.querySelectorAll(
      '.service-feed-host-actions .service-feed-audience-options > button'),
      button => button.textContent.trim())`);
    const assertMenu = async role => {
      await app(`window.__set('host',${JSON.stringify(role)})`);
      await click('details.service-feed-host-actions summary', 'app');
      assert.deepEqual(await menuLabels(), ['Host Settings', 'Create Service', 'Create Experience'], `${role} host`);
      await click('details.service-feed-host-actions summary', 'app');
    };
    await assertMenu('yes');
    await assertMenu('no');
    assert.ok(await app(`!!document.querySelector('.bnav [data-act="feedSearch"][data-k="nav"]')`));
    assert.deepEqual(errors, []);
    console.log('PASS 3.5.0 Feed menu across Host/Non-Host, with Search in bottom navigation.', temp);
    return;
  }
  if (process.argv.includes('--recipient-labels')) {
    await cdp('Page.navigate', {url:address + '3.5.0/'});
    await until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), '3.5.0 prototype');
    await jump('home');
    await act('nav', '[data-to="scan"]');
    await frame('scan');
    assert.equal(await wallet(`document.querySelector('.scap b').textContent`), 'Scan a payment QR');

    await click('.sbtm .sb2');
    await wallet(`Promise.allSettled(document.querySelector('[data-act="scanAs"]').closest('.sheet')?.getAnimations().map(animation => animation.finished) || [])`);
    await act('scanAs', '[data-k="duit"]');
    await state('confirm');
    assert.equal(await wallet(`document.querySelector('.mer2 small').textContent`), 'YouApp Merchant');
    assert.equal(await wallet(`getComputedStyle(document.querySelector('.mer2 .recipient-type-label')).color`), 'rgb(107, 103, 133)');

    await act('back');
    await frame('scan');
    await click('.sbtm .sb2');
    await act('scanAs', '[data-k="local"]');
    await state('confirm');
    assert.equal(await wallet(`document.querySelector('.mer2 small').textContent`), 'Payment via DuitNow');
    assert.equal(await wallet(`getComputedStyle(document.querySelector('.mer2 .recipient-type-label')).color`), 'rgb(107, 103, 133)');
    assert.ok(await wallet(`document.querySelector('.mer2 .ico svg')`));
    assert.equal(await wallet('S.pay.id'), 'tng');

    await act('back');
    await frame('scan');
    await click('.sbtm .sb2');
    await act('scanAs', '[data-k="ya"]');
    await state('xsAmt');
    assert.ok((await wallet(`document.querySelector('.xs-transfer-recipient small').textContent`)).includes('@cathl33'));
    assert.equal(await wallet(`getComputedStyle(document.querySelector('.xs-transfer-recipient .recipient-type-label')).color`), 'rgb(107, 103, 133)');

    assert.equal(await wallet(`merchantRecipientLabel(HS_M.find(m => m.id === 'von'))`), 'Business account');
    assert.ok(await wallet(`hsMid(HS_M.find(m => m.id === 'von')).includes('<small class="recipient-type-label">Business account</small>')`));
    await wallet(`S.mId='von'; go('merchDetail')`);
    await state('merchDetail');
    assert.equal(await wallet(`getComputedStyle(document.querySelector('.md-head .recipient-type-label')).color`), 'rgb(107, 103, 133)');
    await wallet(`go('merchInsight')`);
    await state('merchInsight');
    assert.equal(await wallet(`getComputedStyle(document.querySelector('.hs-mid .recipient-type-label')).color`), 'rgb(107, 103, 133)');
    assert.deepEqual(errors, []);

    await cdp('Page.navigate', {url:address + '3.4.0/'});
    await until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), '3.4.0 prototype');
    assert.equal(await wallet(`merchantRecipientLabel(MERCH.kopi)`), '@kopitiamlee');
    assert.equal(await wallet(`hsMid(HS_M.find(m => m.id === 'von')).includes('recipient-type-label')`), false);
    console.log('PASS 3.5.0 recipient labels and #6B6785 color; 3.4.0 labels remain unchanged.', temp);
    return;
  }
  if (process.argv.includes('--booking-paid-actions')) {
    await cdp('Page.navigate', {url:address + '3.5.0/'});
    await until(() => evaluate(`!document.getElementById('loading') &&
      !!document.getElementById('a30')?.contentWindow.__open`), '3.5.0 App 3.0');
    await app('seedBooking()');
    await app(`S.txn='b-seed'; S.screen='paid'; render()`);
    await until(() => app(`document.querySelector('#phone > .transaction-screen')?.dataset.transactionStatus === 'success'`), 'booking payment success');
    assert.deepEqual(await app(`Array.from(document.querySelectorAll('#phone > .transaction-screen .tx-actions button'), button => [button.textContent.trim(), button.dataset.act])`),
      [['Chat with Host', 'openBkChat'], ['View Transaction', 'openTxn']]);
    assert.ok(await app(`!document.querySelector('#phone > .transaction-screen [data-act="txShowDetails"]')`));
    assert.deepEqual(errors, []);
    console.log('PASS 3.5.0 booking payment success retains Chat with Host and View Transaction without a separate View details action.', temp);
    return;
  }
  if (process.argv.includes('--upcoming-bookings')) {
    await cdp('Page.navigate', {url:address + '3.5.0/'});
    await until(() => evaluate(`!document.getElementById('loading') &&
      !!document.getElementById('a30')?.contentWindow.__open && !!document.getElementById('w2')?.contentWindow.__open`), '3.5.0 prototype');
    await evaluate(`(() => {
      document.querySelector('[data-s="kyc"][data-v="approved"]').click();
      document.querySelector('[data-s="wallet"][data-v="active"]').click();
      document.getElementById('openUpcomingBookings').click();
    })()`);
    await until(() => evaluate(`document.getElementById('w2').classList.contains('on') &&
      document.getElementById('w2').contentWindow.__state?.().screen === 'home' &&
      document.getElementById('w2').contentDocument.querySelectorAll('.wr-upcoming-card').length === 3`), 'Upcoming booking feature entry');
    await frame('youlong');
    assert.ok(await evaluate(`!document.getElementById('upcomingBookingScenarios').hidden`));
    assert.equal(await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="mixed"]').getAttribute('aria-pressed')`), 'true');
    assert.deepEqual(await wallet(`Array.from(document.querySelectorAll('.wr-upcoming-kind'), kind => kind.textContent.trim())`), ['Service', 'Activity', 'Service']);

    await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="empty"]').click()`);
    assert.equal(await wallet('!!document.querySelector(".wr-upcoming-bookings")'), false);
    await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="service"]').click()`);
    assert.deepEqual(await wallet(`Array.from(document.querySelectorAll('.wr-upcoming-kind'), kind => kind.textContent.trim())`), ['Service']);
    await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="activity"]').click()`);
    assert.deepEqual(await wallet(`Array.from(document.querySelectorAll('.wr-upcoming-kind'), kind => kind.textContent.trim())`), ['Activity']);
    await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="completed"]').click()`);
    assert.equal(await wallet('!!document.querySelector(".wr-upcoming-bookings")'), false);
    await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="mixed"]').click()`);
    assert.equal(await wallet('document.querySelectorAll(".wr-upcoming-card").length'), 3);
    await evaluate(`document.querySelector('button[data-s="upcomingBookings"][data-v="empty"]').click()`);

    await app('seedBooking()');
    await app(`D.bookings.unshift({id:'qa-activity', kind:'experience', title:'Being Juice Dink Arena', img:'svct1',
      host:'elsa', place:'Subang Jaya', when:'Tue 8 Sep 2026', time:'7:00 PM', unit:'RM45/pax',
      guests:14, total:45, status:'accepted', method:'stripe', methodLabel:'Stripe', txn:'#Y900001', paidAt:'8 Sep 2026'})`);
    await app(`D.bookings.unshift({id:'qa-service-2', kind:'service', title:'Pickleball with Kwan Yang', img:'svct1',
      host:'elsa', place:'Subang Jaya', when:'Tue 8 Sep 2026', time:'11:00 AM', unit:'RM45/hour',
      guests:1, total:45, status:'accepted', method:'stripe', methodLabel:'Stripe', txn:'#Y900002', paidAt:'8 Sep 2026'})`);
    await app(`D.bookings.unshift({id:'qa-activity-2', kind:'experience', title:'Another activity', img:'svct1',
      host:'elsa', place:'Subang Jaya', when:'Tue 8 Sep 2026', time:'1:00 PM', unit:'RM45/pax',
      guests:2, total:45, status:'pending', method:'stripe', methodLabel:'Stripe', txn:'#Y900003', paidAt:'8 Sep 2026'})`);
    await wallet('render()');
    assert.equal(await wallet('document.querySelectorAll(".wr-upcoming-card").length'), 3);
    await wallet('S.balHide=true; render()');
    assert.ok(await wallet(`Array.from(document.querySelectorAll('.wr-upcoming-price'), price => price.textContent.trim()).every(price => price === '••••')`));
    await wallet('S.balHide=false; render()');
    await cdp('Emulation.setDeviceMetricsOverride', {width:320, height:760, deviceScaleFactor:1, mobile:true});
    await until(() => wallet('innerWidth === 320'), '320px YouPage');
    assert.ok(await wallet(`(() => {
      const section = document.querySelector('.wr-upcoming-bookings');
      const button = section.querySelector('.wr-upcoming-see-all');
      return section.scrollWidth === section.clientWidth && button.offsetWidth >= 44 && button.offsetHeight >= 44;
    })()`), 'Upcoming section fits at 320px with a 44px See All target');
    await cdp('Emulation.setDeviceMetricsOverride', {width:403, height:882, deviceScaleFactor:1, mobile:true});
    await until(() => wallet('innerWidth === 403'), '403px YouPage');
    await act('walletUpcomingPlans');
    await appState('plans');
    assert.equal(await app('S.plansKind'), 'all');
    assert.equal(await app('document.querySelectorAll(".plancard").length'), 4);
    assert.deepEqual((await app(`Array.from(document.querySelectorAll('.plancard .pb > .stchip'), chip => chip.textContent.trim())`)).sort(), ['Activity', 'Activity', 'Service', 'Service']);

    await app(`D.bookings.forEach(booking => { booking.status = 'completed'; })`);
    await evaluate(`document.querySelector('button[data-j="home"]').click()`);
    await until(() => evaluate(`document.getElementById('w2').classList.contains('on') &&
      document.getElementById('w2').contentWindow.__state?.().screen === 'home' &&
      !document.getElementById('w2').contentDocument.querySelector('.wr-upcoming-bookings')`), 'YouPage without active bookings');
    assert.equal(await wallet('!!document.querySelector(".wr-upcoming-bookings")'), false);
    assert.deepEqual(errors, []);
    console.log('PASS 3.5.0 Upcoming Feature entry and five presets, booking visibility, three-card preview, and mixed Plans destination.', temp);
    return;
  }
  if (process.argv.includes('--scan-pay-actions')) {
    await cdp('Page.navigate', {url:address + '3.4.0/'});
    await until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), 'prototype');
    await jump('home');
    await act('nav', '[data-to="scan"]');
    await frame('scan');
    for (const [width, height] of [[439,927], [390,844], [375,812], [320,667]]) {
      await cdp('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:true});
      await until(() => wallet(`innerWidth === ${width} && [...document.querySelectorAll('.wr-scan-brands img')].every(img => img.complete && img.naturalWidth > 0)`), 'Scan to Pay viewport and logos');
      assert.ok(await wallet(`(() => {
        const logos = [...document.querySelectorAll('.wr-scan-brands span')].map(el => el.getBoundingClientRect());
        const buttons = [...document.querySelectorAll('.sbtm button')].map(el => el.getBoundingClientRect());
        const guidance = document.querySelector('.wr-scan-stage .scap').getBoundingClientRect();
        return logos.length === 2 && logos[0].right < logos[1].left && logos[0].top === logos[1].top &&
          buttons.length === 3 && buttons.every(rect => rect.top === buttons[0].top && rect.bottom <= innerHeight && rect.height >= 44) &&
          guidance.bottom <= buttons[0].top && buttons[0].right < buttons[1].left && buttons[1].right < buttons[2].left &&
          Boolean(document.querySelector('.sbtm button:first-child[aria-label="Show QR"] svg')) &&
          Boolean(document.querySelector('.sbtm button:last-child[data-s="gallery"] svg circle'));
      })()`), `Scanner layout at ${width} × ${height}`);
      await screenshot(`scan-pay-actions-${width}.png`);
    }
    await act('sheet', '[aria-label="Choose QR from gallery"]');
    assert.equal(await wallet('S.sheet'), 'gallery');
    await act('galBad');
    await until(() => evaluate(`document.querySelector('#webErrorScreen')?.dataset.errorState === 'qr'`), 'Unreadable QR');
    await until(() => evaluate(`document.querySelector('#webErrorScreen [data-result="secondary"]').getBoundingClientRect().bottom <= innerHeight`), 'Photo retry visible');
    await click('#webErrorScreen [data-result="secondary"]', 'shell');
    assert.equal(await wallet('S.sheet'), 'gallery');
    await wallet(`Promise.allSettled(document.querySelector('.sp-gal').closest('.sheet').getAnimations().map(animation => animation.finished))`);
    await click('button[data-act="closeSheet"]');
    await act('xsRecv', '[aria-label="Show QR"]');
    await state('xsRecv');
    await act('back');
    await frame('scan');
    await click('.sbtm .sb2');
    assert.equal(await wallet('S.sheet'), 'scanSim');
    await wallet(`Promise.allSettled(document.querySelector('[data-act="scanAs"]').closest('.sheet')?.getAnimations().map(animation => animation.finished) || [])`);
    await act('scanAs', '[data-k="duit"]');
    await state('confirm');
    assert.equal(await wallet('S.pay.id'), 'kopi');
    assert.deepEqual(errors, []);
    console.log('PASS Scan to Pay logos and footer, sample photo recovery, Show QR and Pay from YouPage at 439/390/375/320px.', temp);
    return;
  }
  if (process.argv.includes('--lucky-recipient-limit')) {
    await cdp('Page.navigate', {url:address + '3.4.0/'});
    await until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('a30')?.contentWindow.__state`), 'prototype');
    await jump('products');
    await appState('chat');
    await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:844, deviceScaleFactor:1, mobile:true});
    await appAct('cAttach');
    await appAct('apAttach');
    await appAct('apNewCtx');
    await appState('apform');
    const limit = '[data-act="apLimitRecipients"]';
    const checked = () => app(`document.querySelector('${limit}').getAttribute('aria-checked')`);
    assert.equal(await checked(), 'false');
    assert.equal(await app(`!!document.querySelector('#apCount,.rp20-recipient-count')`), false);
    await click('#apAmt', 'app');
    await cdp('Input.insertText', {text:'100'});
    await screenshot('lucky-recipient-limit-off.png');
    await appAct('apLimitRecipients');
    assert.equal(await checked(), 'true');
    assert.equal(await app(`document.querySelector('#apCount').value`), '3');
    assert.equal(await app(`document.querySelector('.rp20-recipient-count').textContent`), '3 recipients');
    await screenshot('lucky-recipient-limit-on.png');
    await appAct('apStep', '[data-d="-1"]');
    assert.equal(await app(`document.querySelector('#apCount').value`), '2');
    await appAct('apLimitRecipients');
    assert.equal(await app(`!!document.querySelector('#apCount,.rp20-recipient-count')`), false);
    await appAct('apLimitRecipients');
    assert.equal(await app(`document.querySelector('#apCount').value`), '2');
    await appAct('apNext');
    assert.match(await app(`document.querySelector('.ap2-pin').innerText`), /Lucky draw · 2 people/);
    for (const digit of '123456') await appAct('key2', `[data-k="${digit}"]`);
    await appAct('pin7Confirm');
    await appState('chat');
    assert.equal(await app(`window.__apHistory().find(row => row.apTok === S.apTok).ap.people`), '2 people');
    const result = await app(`(() => {
      const store = createRedPacketStore({rates:YouAppLuckyDraw, onMovement() {}});
      const packet = store.send({type:'lucky', count:2, total:10000}, 'qa');
      const first = store.claim(packet, 'lara');
      const repeat = store.claim(packet, 'lara');
      const second = store.claim(packet, 'daniel');
      const blocked = store.claim(packet, 'fionna');
      const state = store.receiveState(packet, 'fionna');
      const left = redPacketAmountLeft(packet);
      store.close(packet, 'CANCELLED');
      return {limit:packet.count, total:packet.total, payouts:packet.slots.length, first:!!first, second:!!second,
        repeat, blocked, state, left, refund:packet.refunded};
    })()`);
    assert.deepEqual({...result, left:0, refund:0}, {limit:2,total:10000,payouts:2,first:true,second:true,repeat:null,blocked:null,state:'full',left:0,refund:0});
    assert.ok(result.left > 0);
    assert.equal(result.refund, result.left);
    assert.deepEqual(errors, []);
    console.log('PASS Lucky draw recipient switch, stepper, PIN, delivery, payout cap, repeat claim and refund through the Windows Chrome prototype.', temp);
    return;
  }
  if (process.argv.includes('--topup-destination')) {
    const picker = () => act('sheet', '[data-s="walletTopUpWallet"]');
    const balances = () => wallet('[bal(), Object.fromEntries(wToks(W_ALL.mm)).MYRT, fiatWalletBalance()]');
    for (const [version, method, width, height, total] of [
      ['3.5.0', 'card', 390, 854, '20.40'],
      ['3.5.0-changes', 'ewallet', 375, 812, '20.50'],
      ['3.4.0', 'fpx', 320, 640, '20.10'],
    ]) {
      await cdp('Emulation.clearDeviceMetricsOverride');
      await cdp('Page.navigate', {url:address + version + '/'});
      await until(() => evaluate(`location.pathname.endsWith('/${version}/') && !document.getElementById('loading') &&
        !!document.getElementById('w2')?.contentWindow.__state`), version);
      await jump('home');
      await state('home');
      await wallet("scen.kyc = 'passed'; scen.wl = 'ya'; render()");
      await act('walletReferenceTopUp');
      await cdp('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:true});
      await checkTopUpLayout();
      await screenshot(`topup-methods-${width}.png`);
      await act('walletTopUpMethod', `[data-method="${method}"]`);
      await state('walletTopUpAmount');
      assert.match(await wallet("document.querySelector('.wr-deposit-single-wallet').innerText"), /YouApp Wallet/);
      if (method === 'card') {
        await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:891, deviceScaleFactor:1, mobile:true});
        for (const key of '222') await act('walletTopUpKey', `[data-k="${key}"]`);
        assert.equal(await wallet("document.querySelector('.paybtn').innerText"), 'Pay RM226.44');
        assert.ok(await wallet(`(() => {
          const frame = document.querySelector('[data-reference="topcard"]');
          const field = frame.querySelector('.wr-deposit-destination');
          const gap = field.getBoundingClientRect().top - frame.querySelector('.bigamt').getBoundingClientRect().bottom;
          return !frame.querySelector('.tcs, .sel, .cardi, input') && field.previousElementSibling.matches('.bigamt') &&
            gap >= 12 && gap <= 20 &&
            frame.querySelector('.keys').getBoundingClientRect().bottom <= innerHeight;
        })()`), 'Card details stay in the provider WebView and the wallet follows the amount');
        await screenshot('topup-card-single.png');
        for (let i = 0; i < 3; i++) await act('walletTopUpDelete');
      }
      await wallet("scen.wl = 'ya,mm'; render()");
      await cdp('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:true});
      assert.ok(await wallet(`(() => {
        const frame = document.querySelector('[data-reference="topcard"]');
        const field = frame.querySelector('.wr-deposit-destination button').getBoundingClientRect();
        const sum = frame.querySelector('.sum').getBoundingClientRect();
        return frame.scrollWidth === frame.clientWidth && field.height >= 48 && field.left === sum.left &&
          field.right === sum.right && sum.top >= field.bottom + 8;
      })()`), `${method} destination fits at ${width}px`);
      await screenshot(`topup-${method}.png`);
      for (const key of '20') await act('walletTopUpKey', `[data-k="${key}"]`);
      assert.equal(await wallet("!!document.querySelector('[data-reference=topcard] .tcs')"), false);
      await picker();
      assert.equal(await wallet(`document.querySelector('[data-act="walletTopUpReceiveTo"][aria-pressed="true"]').dataset.id`), 'ya');
      await screenshot(`topup-${method}-picker.png`);
      await act('walletTopUpReceiveTo', '[data-id="mm"]');
      if (method === 'card') {
        assert.equal(await wallet("!!document.querySelector('[data-reference=topcard] .sel')"), false);
        await act('sheet', '[data-s="walletTopUpConfirm"]');
        await wallet("scen.wl = 'ya'");
        await act('walletTopUpConfirm');
        assert.equal(await wallet('S.walletTopUps?.length || 0'), 0);
        assert.match(await wallet("document.querySelector('.wr-deposit-single-wallet').innerText"), /YouApp Wallet/);
        await wallet("scen.wl = 'ya,mm'; render()");
        await act('back');
        await act('walletTopUpMethod', '[data-method="ewallet"]');
        await picker();
        await act('walletTopUpReceiveTo', '[data-id="mm"]');
        await act('back');
        await act('walletTopUpMethod', '[data-method="fpx"]');
        assert.match(await wallet("document.querySelector('.wr-deposit-destination').innerText"), /MetaMask/);
        await act('back');
        await act('walletTopUpMethod', '[data-method="card"]');
        for (const key of '20') await act('walletTopUpKey', `[data-k="${key}"]`);
      }
      await picker();
      assert.equal(await wallet(`document.querySelector('[data-act="walletTopUpReceiveTo"][aria-pressed="true"]').dataset.id`), 'mm');
      await act('closeSheet', '.btn-tertiary');
      assert.match(await wallet("document.querySelector('.wr-deposit-destination').innerText"), /MetaMask.*0x7B21.*D2e3/s);
      assert.equal(await wallet("document.querySelector('.paybtn').innerText"), 'Pay RM' + total);
      const [ya, mm, fiat] = await balances();
      await act('sheet', '[data-s="walletTopUpConfirm"]');
      assert.match(await wallet("document.querySelector('.sheet').innerText"), /MetaMask/);
      await act('walletTopUpConfirm');
      await state('walletTopUpDone');
      assert.deepEqual(await balances(), [ya, mm + 20, fiat]);
      assert.match(await wallet('document.querySelector("#phone").innerText'), /MetaMask/);
      assert.equal(await wallet('S.walletTopUps[0].wallet'), 'mm');
      await act('walletReferenceTopUpDone');
      await act('walletScanHistory');
      await act('txOpen', '[data-id^="scan-topup-"]');
      await state('walletTopUpReceipt');
      assert.match(await wallet('document.querySelector(".tr-content").textContent'), /Added to MetaMask/);
      console.log('PASS', version, method, width, 'wallet selection, amount, fee, balance and receipt');
    }
    await cdp('Emulation.clearDeviceMetricsOverride');
    await jump('home');
    await wallet("scen.ew = 'on'; render()");
    const [ya, mm, fiat] = await balances();
    await act('walletReferenceTopUp');
    await act('walletTopUpMethod', '[data-method="card"]');
    assert.match(await wallet("document.querySelector('.wr-deposit-destination').innerText"), /YouApp Wallet/);
    const confirmCard = async () => {
      for (const key of '20') await act('walletTopUpKey', `[data-k="${key}"]`);
      await act('sheet', '[data-s="walletTopUpConfirm"]');
      await act('walletTopUpConfirm');
      await state('walletTopUpDone');
      await act('walletReferenceTopUpDone');
    };
    await confirmCard();
    assert.deepEqual(await balances(), [ya + 20, mm, fiat]);
    await act('walletMoneyOpen');
    await click('.wr-fiat-chip');
    await act('ewWalletTopUp');
    assert.equal(await wallet("!!document.querySelector('.wr-deposit-destination')"), false);
    assert.equal(await wallet("!!document.querySelector('[data-reference=topcard] :is(.sel, .tcs)')"), false);
    await confirmCard();
    assert.deepEqual(await balances(), [ya + 20, mm, fiat + 20]);
    console.log('PASS fresh YouApp Wallet default and dedicated Fiat Wallet top-up');
    assert.deepEqual(errors, []);
    console.log(temp);
    return;
  }
  if (process.argv.includes('--stablecoin-topup')) {
    await cdp('Page.navigate', {url:address + '3.4.0/'});
    await until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), 'prototype');
    await jump('home');
    await cdp('Emulation.setDeviceMetricsOverride', {width:430, height:974, deviceScaleFactor:1, mobile:true});
    await wallet("scen.wl = 'ya'; render()");
    await act('xsRecv');
    await state('xsRecv');
    assert.equal(await wallet('document.querySelector(".xs-receive-copy").textContent'), 'Copy Ethereum (erc20) Address');
    await until(() => wallet(`[...document.querySelectorAll('.xs-receive-screen img')].every(img => img.complete && img.naturalWidth > 0)`), 'Receive Figma assets');
    assert.ok(await wallet(`(() => {
      const qr = document.querySelector('.xs-receive-qr img').getBoundingClientRect();
      const scroll = document.querySelector('.xs-receive-screen > .scroll');
      return qr.width === 208 && qr.height === 208 && scroll.scrollHeight === scroll.clientHeight &&
        document.querySelector('.xs-receive-footer .btn').textContent === 'Share QR';
    })()`));
    await screenshot('stablecoin-receive-430.png');
    await act('back');
    await wallet("scen.wl = 'ya,mm'; render()");
    await act('xsRecv');
    await state('xsRecv');
    for (const [width, height] of [[390,844], [375,812], [320,667]]) {
      await cdp('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:true});
      await until(() => wallet(`(() => {
        const art = document.querySelector('.xs-acc-receive img');
        return art?.complete && art.naturalWidth > 0;
      })()`), 'Receive illustration');
      await until(() => wallet(`innerWidth === ${width}`), 'Receive viewport');
      assert.ok(await wallet(`(() => {
        const art = document.querySelector('.xs-acc-receive img');
        const bounds = art.getBoundingClientRect();
        const qrCard = document.querySelector('.xs-receive-card');
        const cardBounds = qrCard.getBoundingClientRect();
        const address = qrCard.querySelector('.xs-receive-address');
        const name = qrCard.querySelector('.xs-receive-identity b');
        const scroll = document.querySelector('.xs-receive-screen > .scroll');
        return qrCard.previousElementSibling.matches('.xs-receive-network') &&
          art.parentElement.previousElementSibling === qrCard &&
          scroll.scrollHeight === scroll.clientHeight &&
          getComputedStyle(address).fontSize === '16px' && address.scrollWidth <= address.clientWidth &&
          address.textContent === W_ALL.ya.addr &&
          getComputedStyle(name).fontSize === '20px' && name.scrollWidth <= name.clientWidth &&
          art.nextElementSibling.textContent === 'Accepts Multiple Stablecoins' &&
          !art.parentElement.querySelector('small') && bounds.width === 111 &&
          bounds.left >= 16 && bounds.right <= innerWidth - 16 &&
          Math.abs(cardBounds.left + cardBounds.right - innerWidth) < 2 &&
          Math.abs(bounds.left + bounds.right - innerWidth) < 2;
      })()`), `Receive layout fits at ${width}px`);
      await screenshot(`stablecoin-receive-${width}.png`);
    }
    await act('sheet', '[data-s="wRecvPick"]');
    await act('wRecvSet', '[data-id="mm"]');
    assert.equal(await wallet(`document.querySelector('[data-act="xsCopy"]').dataset.v`), await wallet('W_ALL.mm.addr'));
    await act('back');
    await cdp('Emulation.clearDeviceMetricsOverride');
    const openDeposit = async () => {
      await act('walletReferenceTopUp');
      await act('walletTopUpMethod', '[data-method="stable"]');
      await state('walletTopUpStable');
    };
    const deposit = () => wallet(`(() => {
      const card = document.querySelector('.qrc');
      return {
        address:card.querySelector('.ad').textContent.replaceAll(' ', ''),
        copy:card.querySelector('.b1').dataset.v,
        share:card.querySelector('.b2').dataset.value,
        path:card.querySelector('.qr path').getAttribute('d'),
      };
    })()`);
    await wallet("scen.wl = 'ya'; render()");
    await openDeposit();
    assert.equal(await wallet(`document.querySelectorAll('.wr-deposit-picker').length`), 2);
    await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:886, deviceScaleFactor:1, mobile:true});
    assert.equal(await wallet(`document.querySelectorAll('.wr-stablecoin-deposit .alt').length`), 0);
    await screenshot('stablecoin-topup-single.png');
    const single = await deposit();
    assert.equal(single.copy, single.address);
    await act('back');
    await act('back');
    await wallet("scen.wl = 'ya,mm,okx'; render()");
    await openDeposit();
    for (const width of [390, 375, 320]) {
      await cdp('Emulation.setDeviceMetricsOverride', {width, height:844, deviceScaleFactor:1, mobile:true});
      assert.ok(await wallet(`(() => {
        const frame = document.querySelector('.wr-stablecoin-deposit');
        const card = frame.querySelector('.qrc');
        const network = frame.querySelector('.warn');
        const qr = card.querySelector('.qr').getBoundingClientRect();
        const gutter = card.getBoundingClientRect().left - frame.getBoundingClientRect().left;
        return gutter === 16 && frame.scrollWidth === frame.clientWidth && qr.width === qr.height &&
          !frame.querySelector('.wr-stable-heading, .wr-stable-list') && network.nextElementSibling === card &&
          !frame.querySelector('.alt') && card.getBoundingClientRect().bottom <= innerHeight - 16 &&
          card.getBoundingClientRect().top >= network.getBoundingClientRect().bottom + 8 &&
          frame.querySelector('.wr-deposit-picker:nth-child(2) summary').offsetHeight >= 48;
      })()`), `Deposit layout fits at ${width}px`);
      await screenshot(`stablecoin-topup-${width}.png`);
    }
    await click('.wr-deposit-picker:nth-child(2) summary');
    assert.equal(await wallet(`document.querySelector('[data-act="walletTopUpReceiveTo"][aria-pressed="true"]').dataset.id`), 'ya');
    await screenshot('stablecoin-wallet-picker-320.png');
    await click('.wr-deposit-picker:nth-child(2) summary');
    assert.deepEqual(await deposit(), single);
    await click('.wr-deposit-picker:nth-child(2) summary');
    await act('walletTopUpReceiveTo', '[data-id="mm"]');
    const external = await deposit();
    assert.equal(external.address, await wallet('W_ALL.mm.addr'));
    assert.equal(external.copy, external.address);
    assert.ok(external.share.endsWith(external.address));
    assert.notEqual(external.path, single.path);
    await screenshot('stablecoin-external-wallet-320.png');
    await click('.wr-deposit-picker:first-child summary');
    await act('walletTopUpToken', '[data-key="USDC"]');
    assert.equal((await deposit()).address, external.address);
    assert.match(await wallet(`document.querySelector('.wr-deposit-picker summary').innerText`), /1 USDC = RM/);
    assert.equal(await wallet(`document.querySelector('.qrc small').textContent`), 'Your Ethereum address');
    assert.equal(await wallet(`document.querySelectorAll('.wr-stablecoin-deposit .alt').length`), 0);
    await wallet(`Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{
      writeText: async value => { window.depositClipboard = value; }
    }});
    navigator.canShare = () => true;
    navigator.share = async data => { window.depositShare = data; };`);
    await act('walletTopUpCopy');
    assert.equal(await wallet('window.depositClipboard'), external.address);
    await act('walletReferenceShare', '.b2');
    assert.match(await wallet('window.depositShare.text'), /MetaMask · USDC · Ethereum/);
    assert.ok((await wallet('window.depositShare.text')).endsWith(external.address));
    await click('.wr-stablecoin-deposit .top [data-act="back"]');
    await state('walletTopUp');
    await act('walletTopUpMethod', '[data-method="ewallet"]');
    await state('walletTopUpAmount');
    assert.match(await wallet("document.querySelector('.wr-deposit-destination').innerText"), /MetaMask/);
    await act('back');
    await state('walletTopUp');
    await act('walletTopUpMethod', '[data-method="stable"]');
    await state('walletTopUpStable');
    await wallet("scen.wl = 'unsupported'; render()");
    assert.match(await wallet(`document.querySelector('.wr-stablecoin-deposit .warn').textContent`), /No receiving wallet available/);
    assert.equal(await wallet(`!!document.querySelector('.wr-stablecoin-deposit .qrc')`), false);
    await click('.wr-stablecoin-deposit .top [data-act="back"]');
    await state('walletTopUp');
    assert.deepEqual(errors, []);
    console.log('PASS Stablecoin Top Up and Receive, wallet selection, demo address copy and 430/390/375/320px layout.', temp);
    return;
  }
  if (process.argv.includes('--receive-preview')) {
    const navigate = async version => {
      await cdp('Page.navigate', {url:address + version + '/'});
      await until(() => evaluate('!!document.querySelector("#openReceive") && !document.querySelector("#loading")'), 'Receive release');
    };
    const scenario = name => click(`[data-receive="${name}"]`, 'shell');
    const notice = title => until(() => evaluate(`document.querySelector('.receive-notice[open] h2')?.textContent === ${JSON.stringify(title)}`), title);
    const absent = async () => assert.equal(await evaluate('!!document.querySelector(".receive-notice[open]")'), false);
    const view = () => click('[data-view]', 'shell');
    const dismiss = () => click('[data-dismiss]', 'shell');
    const count = () => wallet('window.__receivePreview.history().length');
    await navigate('3.3.0');
    await openScenario('openReceive');
    await state('wallets');
    await scenario('pending');
    await absent();
    await scenario('failed');
    assert.equal(await count(), 0);
    await scenario('pending');
    await scenario('confirm');
    await notice('You received money');
    assert.equal(await count(), 1);
    assert.equal(await wallet('wToks(W_ALL.ya).find(([token]) => token === "USDC")[1]'), 25);
    await view();
    await state('walletReceiveDetail');
    assert.equal(await wallet('document.querySelector(".tr-header h1").textContent'), 'Receipt');
    assert.match(await wallet('document.querySelector(".tr-content").textContent'), /Confirmed.*\+25 USDC.*YouApp Wallet.*Reference.*Time.*Ethereum/s);
    assert.deepEqual(await wallet('[...document.querySelectorAll(".tr-tools button")].map(button => button.dataset.act)'), ['receiptDownload', 'receiptShare']);
    await scenario('replay');
    await absent();
    await act('receiveBack');
    await state('wallets');
    await jump('discover');
    await appState('discover');
    await scenario('duplicate');
    await notice('You received money');
    assert.equal(await count(), 2);
    await view();
    await state('walletReceiveDetail');
    await act('receiveBack');
    assert.equal(await evaluate('document.querySelector("iframe.on").id'), 'a30');
    await appState('discover');
    await scenario('background');
    await absent();
    await scenario('resume');
    await notice('You received money');
    await dismiss();
    await scenario('offline');
    assert.equal(await count(), 3);
    await absent();
    await scenario('resume');
    await notice('You received money');
    await dismiss();
    await scenario('multiple');
    await notice('You Received 3 Transfers');
    await view();
    await state('scanHistory');
    assert.equal(await wallet('document.querySelector(".tx-history h2").textContent'), 'Transaction History');
    const receivedIds = await wallet(`(() => {
      const rows = [...document.querySelectorAll('.tx-history .tx-row')];
      return window.__receivePreview.history().slice(-3).filter(tx =>
        rows.find(row => row.dataset.id === tx.id)?.textContent.includes('+' + tx.units + ' ' + tx.token)
      ).map(tx => tx.id);
    })()`);
    assert.equal(receivedIds.length, 3);
    await act('txOpen', `[data-id="${receivedIds[0]}"]`);
    await state('walletReceiveDetail');
    await act('receiveBack');
    await state('scanHistory');
    await act('receiveBack');
    assert.equal(await evaluate('document.querySelector("iframe.on").id'), 'a30');
    await scenario('detail-error');
    await notice('You received money');
    await view();
    await act('retryReceiveDetail');
    assert.match(await wallet('document.querySelector(".tr-status").textContent'), /Confirmed/);
    await act('receiveBack');
    await scenario('cold-start');
    await notice('You received money');
    await dismiss();
    await navigate('3.3.0');
    await absent();
    await openScenario('openReceive');
    await jump('scan');
    await click('[aria-label="Scan a sample DuitNow QR"]');
    await act('scanAs', '[data-k="duit"]');
    await state('confirm');
    await scenario('foreground');
    await absent();
    await act('kp', '[data-k="1"]');
    await act('kp', '[data-k="0"]');
    await act('kp', '[data-k="0"]');
    await act('walletPaymentGo');
    await state('pin');
    await absent();
    await jump('discover');
    await notice('You received money');
    await dismiss();
    await openScenario('openReceive');
    await state('wallets');
    const selectReceiveWallet = provider => evaluate(`document.querySelector("#receiveScenarios select").value = ${JSON.stringify(provider)}`);
    for (const [provider, label] of [['mm', 'MetaMask'], ['okx', 'OKX Wallet'], ['cb', 'Coinbase Wallet'],
      ['imtoken', 'imToken'], ['tp', 'TP Wallet'], ['wc', 'WalletConnect'], ['fiat', 'Fiat Wallet']]) {
      await selectReceiveWallet(provider);
      const before = await count();
      await scenario('foreground');
      await notice('You received money');
      assert.ok((await evaluate('document.querySelector(".receive-wallet").textContent')).endsWith(`in ${label}`));
      assert.equal(await evaluate('document.querySelector(".receive-amount b").textContent'), provider === 'fiat' ? 'MYR' : 'USDC');
      assert.equal(await count(), before + 1);
      assert.equal(await wallet(`window.__receivePreview.assets(${JSON.stringify(provider)}).at(-1).units`), 25);
      await view();
      await state('walletReceiveDetail');
      assert.ok((await wallet('document.querySelector(".tr-content").textContent')).includes(label));
      await act('receiveBack');
      await state('wallets');
    }
    assert.equal(await wallet('fiatWalletBalance()'), 25);
    await selectReceiveWallet('fiat');
    const beforeError = await count();
    await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:844, deviceScaleFactor:1, mobile:true});
    await until(() => evaluate('innerWidth === 390'), '390px viewport');
    await click('#fab', 'shell');
    assert.equal(await evaluate('document.querySelector("#receiveScenarios label + .jumps button").textContent'), 'Show Receive Popup With Load Error');
    await scenario('notice-error');
    await notice('Couldn’t Load Transfer Details');
    assert.equal(await evaluate('document.querySelector(".receive-amount").hidden'), true);
    assert.equal(await evaluate('document.querySelector("[data-view]").textContent'), 'Try Again');
    await until(() => evaluate(`(() => {
      const dialog = document.querySelector('.receive-notice');
      const {left, right} = dialog.getBoundingClientRect();
      return innerWidth === 390 && left >= 16 && right <= 374 && dialog.scrollWidth === dialog.clientWidth;
    })()`), 'Receive notice error layout');
    await screenshot('receive-notice-error-390.png');
    await view();
    await notice('You received money');
    assert.equal(await count(), beforeError + 1);
    assert.equal(await wallet('fiatWalletBalance()'), 50);
    assert.match(await evaluate('document.querySelector(".receive-wallet").textContent'), /in Fiat Wallet/);
    await screenshot('receive-fiat-390.png');
    await view();
    await state('walletReceiveDetail');
    assert.match(await wallet('document.querySelector(".tr-content").textContent'), /25 MYR.*Fiat Wallet.*DuitNow/s);
    await act('receiveBack');
    await state('wallets');
    await cdp('Emulation.clearDeviceMetricsOverride');
    await navigate('3.4.0');
    await openScenario('openReceive');
    await state('wallets');
    assert.deepEqual(await evaluate('[...document.querySelectorAll("#receiveScenarios select option")].map(option => option.value)'), ['ya', 'mm', 'okx']);
    assert.equal(await evaluate('!!document.querySelector("[data-receive=notice-error]")'), false);
    await evaluate('document.querySelector("#receiveScenarios select").value = "mm"');
    await scenario('foreground');
    await notice('You received money');
    assert.match(await evaluate('document.querySelector(".receive-wallet").textContent'), /^≈ RM[\d,.]+ · in MetaMask$/);
    await dismiss();
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await until(() => evaluate('innerWidth === 375'), '375px viewport');
    await click('#fab', 'shell');
    await scenario('foreground');
    await notice('You received money');
    await screenshot('receive-375.png');
    await cdp('Emulation.setDeviceMetricsOverride', {width:320, height:740, deviceScaleFactor:1, mobile:true});
    await until(() => evaluate(`(() => {
      const rect = document.querySelector('.receive-notice').getBoundingClientRect();
      return innerWidth === 320 && rect.left >= 16 && rect.right <= 304;
    })()`), 'Receive dialog within 320px viewport');
    await view();
    await state('walletReceiveDetail');
    assert.ok(await wallet(`(() => {
      const receipt = document.querySelector('.tr-screen');
      return receipt.scrollWidth === receipt.clientWidth &&
        document.querySelector('.tr-tools').getBoundingClientRect().bottom <= innerHeight;
    })()`));
    await screenshot('receive-receipt-320.png');
    await act('receiveBack');
    await state('wallets');
    assert.deepEqual(errors, []);
    console.log(`PASS Receive in 3.3.0 and 3.4.0, including 375px. Screenshot: ${temp}`);
    return;
  }

  if (process.argv.includes('--receipts')) {
    await cdp('Page.navigate', {url:address + '3.4.0/'});
    await until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), 'prototype');
    await evaluate(`document.getElementById('fab').click()`);
    await jump('home');
    await frame('youlong');
    await cdp('Emulation.setDeviceMetricsOverride', {width:393, height:844, deviceScaleFactor:1, mobile:true});
    const hash = '0x' + 'd85e'.repeat(15) + 'e9bf';
    await wallet(`(() => {
      const at = new Date('2026-11-17T17:08:00');
      S.scanPayments = [{id:'scan-receipt-test', paidAt:at, merchant:'GAN DOUGLAS YI DONG', status:'Completed',
        amount:25, fee:1.5, totalCents:2650, tier:'Free', hash:'${hash}',
        funding:{key:'USD', units:6.28, rate:4.22, name:'MetaMask', app:'MetaMask', parts:[{token:'USDT', units:6.28}]}}];
      S.walletTopUps = [{id:'scan-topup-test', at, key:'MYR', units:100, value:100, fee:2, total:102, method:'Debit or credit card'}];
      S.walletConversions = [{id:'convert-test', at, from:'USDT', to:'MYRT', debit:10, credit:42.2}];
      S.bill = {id:'tnb', acct:'220012345678', amt:'25', busy:false};
      go('billConfirm');
    })()`);
    await act('blPay');
    await state('billDone');
    await wallet(`(() => {
      S.ck = {plan:'vip', period:'m', n:1, method:'wallet', busy:false};
      scen.payRes = 'ok';
      go('checkout');
    })()`);
    await act('ckPay');
    await state('ckResult');
    await act('ckDone');
    await frame('youlong');
    await act('walletScanHistory');
    const check = async (selector, expected) => {
      await act('txOpen', selector);
      await until(async () => {
        if (errors.length) throw new Error(errors.join('\n'));
        return expected.test((await wallet(`document.querySelector('.tr-screen')?.innerText`)) || '');
      }, `receipt matching ${expected}`);
      assert.equal(await wallet(`(() => {
        const screen = document.querySelector('.tr-screen');
        const foot = screen.querySelector('.tr-footer');
        const scroll = screen.querySelector('.tr-content');
        return scroll.scrollWidth <= scroll.clientWidth && foot.getBoundingClientRect().bottom <= screen.getBoundingClientRect().bottom + 1;
      })()`), true);
    };
    await check('[data-id="scan-receipt-test"]', /Shop gets[\s\S]*RM26.50[\s\S]*6.28 USDT/);
    assert.equal(await wallet(`document.querySelector('.tr-row a').href`), 'https://etherscan.io/tx/' + hash);
    assert.equal(await wallet(`document.querySelector('.tr-row a').target`), '_blank');
    await click('[aria-label="Copy transaction hash"]');
    assert.equal(await wallet('navigator.clipboard.readText()'), hash);
    await cdp('Browser.setDownloadBehavior', {behavior:'allow', downloadPath:temp});
    await act('receiptDownload');
    const download = path.join(temp, 'SCAN-RECEIPT-TEST.txt');
    await until(() => fs.existsSync(download), 'receipt download');
    assert.match(fs.readFileSync(download, 'utf8'), /Total: RM26.50/);
    await screenshot('receipt-scan.png');
    await act('walletScanClose');
    await check('[data-id="scan-topup-test"]', /RM102.00/);
    assert.equal(await wallet(`document.querySelector('.tr-row a')`), null);
    await act('back');
    await check('[data-id="convert-test"]', /Swapped from/);
    await act('back');
    await check('[data-id^="bill-"]', /Tenaga Nasional[\s\S]*RM25.00/);
    await act('back');
    await check('[data-id^="sub-"]', /VIP Monthly/);
    await act('back');
    await check('[data-id="t3"]', /Pending[\s\S]*Pickleball/);
    await act('back');
    await check('[data-id^="ap-"]', /Red Packet/);
    await act('apReceiptOpen');
    await until(() => app(`['aprecv','apdet'].includes(S.screen)`), 'red packet detail');
    await evaluate(`__bridge('w2','whist')`);
    await appState('whist');
    await appAct('openRcpt', '[data-id="convert-test"]');
    await state('walletConvertReceipt');
    await act('back');
    await until(() => evaluate(`document.getElementById('a30').classList.contains('on')`), 'return to app history');
    await app(`D.bookings.unshift({id:'booking-test', txn:'#Y101', kind:'service', host:Object.keys(HOSTS)[0],
      title:'Test service', paidAt:'17 Nov 2026, 5:08 PM', when:'18 Nov 2026', time:'10:00 AM', total:50,
      sub:50, unit:'RM50', status:'pending', methodLabel:'Booking Balance'})`);
    await appAct('histBal', '[data-k="booking"]');
    await until(() => app(`!!document.querySelector('[data-act="openTxn"]')`), 'booking history row');
    await appAct('openTxn', '[data-id="booking-test"]');
    await appState('txn');
    assert.match(await app(`document.querySelector('.tr-screen')?.innerText`), /PAYMENT[\s\S]*DETAILS/);
    assert.deepEqual(errors, []);
    console.log('PASS 393px receipt layout, wallet and app history routes, Scan, Top Up, Swap, Bill, VIP, Red Packet, booking, hash link, clipboard and download');
    return;
  }
  if (process.argv.includes('--fiat-wallet')) {
    const navigate = async version => {
      await cdp('Page.navigate', {url:address + version + '/'});
      await until(() => evaluate(`location.pathname.endsWith('/${version}/') && !!document.getElementById('nowName') && !document.getElementById('loading')`), version);
    };
    const setting = (key, value) => click(`[data-s="${key}"][data-v="${value}"]`, 'shell');
    const feature = () => openScenario('openFiatWallet');
    await navigate('3.2.0');
    assert.equal(await evaluate('!!document.querySelector("#openFiatWallet, [data-j=bills], [data-j=mreload], [data-j=ewallet]")'), false);
    await jump('home');
    assert.equal(await wallet('!!document.querySelector("[data-act=qaBills], [data-act=qaReload]")'), false);
    await selectVersion('3.3.0/');
    await until(() => evaluate('!!document.getElementById("openFiatWallet") && !document.getElementById("loading")'), '3.3.0');
    const features = () => evaluate('[...document.querySelectorAll("section[aria-labelledby=featuresTitle] button")].filter(button => !button.closest("[hidden]")).map(button => button.textContent.trim())');
    assert.deepEqual(await features(), ['Expired VIP']);
    assert.equal(await evaluate('document.getElementById("fiatWalletScenarios").hidden'), true);
    await feature();
    await state('wallets');
    const walletChipNames = () => wallet('[...document.querySelectorAll(".wx .wc:not(.wr-connect-wallet) b")].map(chip => chip.textContent)');
    assert.deepEqual(await walletChipNames(), ['All', 'YouApp Wallet', 'Fiat Wallet']);
    await cdp('Emulation.setDeviceMetricsOverride', {width:415, height:893, deviceScaleFactor:1, mobile:true});
    await click('.wr-connect-wallet');
    await frame('connect');
    assert.deepEqual(await wallet(`[...document.querySelectorAll('[data-reference="connect"] .cart img')].map(logo => logo.getAttribute('src'))`),
      ['reference/wallet-icons/metamask.svg', 'reference/wallet-icons/okx.svg']);
    await until(() => wallet(`(() => {
      const logos = [...document.querySelectorAll('[data-reference="connect"] .wr-provider-logo img')];
      return logos.length === 7 && logos.every(logo => logo.complete && logo.naturalWidth > 0);
    })()`), 'logos in Connect a wallet');
    for (const width of [415, 320]) {
      if (width === 320) await cdp('Emulation.setDeviceMetricsOverride', {width, height:893, deviceScaleFactor:1, mobile:true});
      assert.equal(await wallet(`!!document.querySelector('[data-reference="connect"] .xn.bt')`), false);
      if (width === 415) await screenshot('connect-wallet-415.png');
    }
    await cdp('Emulation.clearDeviceMetricsOverride');
    await act('back');
    await state('wallets');
    assert.equal(await evaluate('document.getElementById("fiatWalletScenarios").hidden'), false);
    await setting('ew', 'off');
    await setting('bal', 'enough');
    await setting('ewMyrtActivity', 'threshold');
    assert.match(await wallet('document.querySelector(".wx .wr-fiat-chip").textContent'), /Activate/);
    assert.ok(await wallet(`(() => {
      const chip = document.querySelector('.wr-fiat-chip.is-inactive');
      const badge = chip.querySelector('.wr-fiat-badge').getBoundingClientRect();
      const icon = chip.querySelector('.wr-fiat-badge svg').getBoundingClientRect();
      return !chip.disabled && badge.width === 24 && badge.height === 24 &&
        badge.left === icon.left && badge.top === icon.top && badge.width === icon.width && badge.height === icon.height;
    })()`));
    await setting('bal', 'zero');
    await click('.wr-fiat-chip');
    assert.equal(await wallet('S.sheet'), 'ewGate');
    const verificationLabels = () => wallet('[...document.querySelectorAll(".sheet .kv b")].slice(1).map(label => label.textContent)');
    assert.deepEqual(await verificationLabels(), ['Completed', 'Pending']);
    assert.match(await wallet('document.querySelector(".ew-intro p").textContent'), /Receive ringgit/);
    assert.ok(await wallet('!!document.querySelector(".ew-intro .ew-art")'));
    assert.equal(await wallet('getComputedStyle(document.getElementById("ew-gate-requirements-title")).fontWeight'), '400');
    assert.equal(await wallet('getComputedStyle(document.querySelector(\'.ew-gate-check[data-status="Pending"]\')).backgroundColor'), 'rgb(255, 244, 216)');
    assert.deepEqual(await wallet('[...document.querySelectorAll(".sheet .kv > span")].map(label => label.textContent)'),
      ['One-time account opening fee', 'Identity verification', 'Phone verification']);
    assert.equal(await wallet('document.querySelector(".ew-gate-shortfall strong").textContent'), 'RM50.00');
    await screenshot('fiat-wallet-activation-sheet.png');
    await setting('bal', 'enough');
    await act('ewStart');
    await state('ewPhone');
    await click('#ewNum');
    await cdp('Input.insertText', {text:'123456789'});
    await act('ewSend');
    await state('ewOtp');
    await click('#ewOtpIn');
    await cdp('Input.insertText', {text:'111111'});
    await until(() => wallet('S.ewPh.otpErr'), 'wrong OTP');
    for (const key of '123456') await act('ewk', `[data-k="${key}"]`);
    await state('ewConfirm');
    await act('back');
    await state('wallets');
    await click('.wr-fiat-chip');
    assert.deepEqual(await verificationLabels(), ['Completed', 'Completed']);
    assert.match(await wallet('document.querySelector(".ew-intro p").textContent'), /Receive ringgit/);
    await act('ewStart');
    await state('ewConfirm');
    assert.equal(await wallet('document.querySelector(".ew-hero .ew-art ellipse").getAttribute("fill")'), '#F4EFFF');
    assert.deepEqual(await wallet('[...document.querySelectorAll(".ew-benefits li")].map(item => item.textContent)'), ['Receive ringgit', 'Pay bills', 'Mobile reload']);
    assert.ok(await wallet(`(() => {
      const benefits = document.querySelector('.ew-benefits');
      const first = benefits.firstElementChild.getBoundingClientRect();
      const last = benefits.lastElementChild.getBoundingClientRect();
      return first.top === last.top && first.left >= 0 && last.right <= innerWidth;
    })()`), 'Activation benefits fit in one row');
    assert.match(await wallet('document.querySelector(".w2foot").textContent'), /Pay RM50.00 & activate/);
    assert.equal(await wallet('!!document.querySelector(".ew-method-summary")'), false);
    assert.deepEqual(await wallet('[...document.querySelectorAll(".ew-confirm-content .kvbox .kv b")].map(row => row.textContent)'), ['RM50.00', 'YouApp Wallet · MYRT']);
    await screenshot('fiat-wallet-activate-sufficient.png');
    assert.ok(await wallet('document.querySelector(".ew-confirm-phone .ew-okph") && !document.querySelector(".ew-confirm-phone button")'));
    await setting('bal', 'zero');
    assert.equal(await wallet('bal()'), 0);
    assert.match(await wallet('document.querySelector(".w2foot").textContent'), /Pay RM50.00 by card & activate/);
    assert.equal(await wallet('document.querySelector(".ew-fee-contribution b").textContent'), 'RM0.00');
    assert.match(await wallet('document.querySelector(".kv.total").textContent'), /Card charge.*RM50.00/);
    await act('ewMethodOpen');
    await state('ewTopUpMethod');
    assert.equal(await wallet('document.querySelector(".ew-topup-info").textContent'), 'Top up RM50.00 to cover the activation fee.');
    await screenshot('fiat-wallet-zero-myrt.png');
    await act('back');
    await state('ewConfirm');
    await setting('bal', 'low');
    assert.match(await wallet('document.querySelector(".w2foot").textContent'), /Pay RM37.60 by card & activate/);
    assert.match(await wallet('document.querySelector(".kv.total").textContent'), /Card charge.*RM37.60/);
    assert.equal(await wallet('document.querySelector(".ew-fee-contribution b").textContent'), 'RM12.40');
    assert.equal(await wallet('document.querySelector(".ew-fee-contribution span").textContent'), 'MYRT applied');
    assert.match(await wallet('document.querySelector(".ew-method-summary + .ew-confirm-note").textContent'), /fee appears in Transaction History/);
    assert.equal(await wallet('!!document.querySelector(".ew-confirm-content .ew-topup-info")'), false);
    await screenshot('fiat-wallet-activate-shortfall.png');
    await act('ewMethodOpen');
    await state('ewTopUpMethod');
    assert.equal(await wallet('document.querySelector(".topbar .t-headline").textContent'), 'Choose Top-Up Method');
    assert.equal(await wallet('document.querySelector(\'[role="radiogroup"] + .ew-topup-info strong\').textContent'), 'RM12.40');
    assert.equal(await wallet('getComputedStyle(document.querySelector(".ew-topup-info + .ew-confirm-note")).backgroundColor'), 'rgba(0, 0, 0, 0)');
    assert.deepEqual(await wallet('[...document.querySelectorAll(".ew-topup-methods [role=radio]")].map(row => row.dataset.k)'), ['card', 'myrt', 'usdt', 'usdc']);
    await act('ewTm', '[data-k="usdc"]');
    assert.equal(await wallet('document.querySelector(\'.ew-topup-methods [aria-checked="true"]\').dataset.k'), 'usdc');
    await screenshot('fiat-wallet-topup-methods.png');
    await act('back');
    await state('ewConfirm');
    assert.match(await wallet('document.querySelector(".ew-method-summary").textContent'), /Debit or Credit Card/);
    await setting('ew', 'fail');
    const beforeFailure = await wallet('bal()');
    assert.equal(beforeFailure, 12.40);
    await act('ewPay');
    await state('ewTopUpFail');
    assert.match(await wallet('document.querySelector(".ew-card-error").textContent'), /Card declined/);
    await screenshot('fiat-wallet-card-declined.png');
    assert.equal(await wallet('bal()'), beforeFailure);
    assert.equal(await wallet('walletScanHistory().some(tx => tx.id === "ew-fee")'), false);
    await act('ewMethodOpen', '.btn-tertiary');
    await state('ewTopUpMethod');
    await act('ewTm', '[data-k="usdc"]');
    await act('ewMethodApply');
    await state('ewConfirm');
    assert.match(await wallet('document.querySelector(".ew-method-summary").textContent'), /USDC/);
    await act('ewMethodOpen');
    await act('ewTm', '[data-k="card"]');
    await act('ewMethodApply');
    await setting('ew', 'fail');
    await act('ewPay');
    await state('ewTopUpFail');
    await act('ewRetry');
    await state('ewDone');
    assert.ok(await wallet('!document.querySelector("#phone [data-act=txShowDetails]")'));
    assert.equal(await wallet('bal()'), 0);
    assert.equal(await wallet('walletScanHistory().filter(tx => tx.id === "ew-fee" && tx.v === -50).length'), 1);
    await act('ewResume');
    await state('ewDetail');
    await act('back');
    await state('wallets');
    assert.match(await wallet('document.querySelector(".wx .wr-fiat-chip").textContent'), /RM0\.00/);
    assert.equal(await wallet('!!document.querySelector(".wr-fiat-chip.is-inactive")'), false);
    assert.equal(await wallet('getComputedStyle(document.querySelector(".wr-fiat-chip .wr-fiat-badge svg rect")).stroke'), 'rgb(255, 255, 255)');
    assert.equal(await wallet('!!document.querySelector(".wr-balance-part[data-wallet=fiat]")'), false);
    await act('walletReferenceTx', '[data-id="ew-fee"]');
    await state('ewFeeReceipt');
    assert.deepEqual(await wallet(`[...document.querySelectorAll('.tr-section:first-of-type .tr-row')].map(row => [row.querySelector('dt').textContent, row.querySelector('dd').textContent])`),
      [['Total paid', 'RM50.00'], ['YouApp Wallet · MYRT', 'RM12.40'], ['Card top up', 'RM37.60']]);
    await screenshot('fiat-wallet-opening-fee-split.png');
    await act('back');
    await state('wallets');
    await click('.wr-fiat-chip');
    await state('ewDetail');
    assert.match(await wallet('document.querySelector(".wr-wallet-history").textContent'), /Account opening fee/);
    await act('nav', '[data-to="ewRecv"]');
    await state('ewRecv');
    assert.match(await wallet('document.getElementById("phone").innerText'), /DuitNow/);
    await setting('ew', 'fail');
    await setting('ewMyrtActivity', 'eligible');
    const beforeFree = await wallet('bal()');
    await jump('mreload');
    await state('ewAutoFail');
    await act('ewAutoRetry');
    await state('mreload');
    assert.equal(await wallet('bal()'), beforeFree);
    assert.equal(await wallet('walletScanHistory().filter(tx => tx.id === "ew-fee").length'), 1);
    await jump('bills');
    await state('bills');
    await jump('scan');
    await state('scan');
    assert.equal(await evaluate('document.getElementById("fiatWalletScenarios").hidden'), true);
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await click('#fab', 'shell');
    await pause(300);
    await feature();
    await state('wallets');
    assert.equal(await evaluate('document.getElementById("panel").classList.contains("open")'), false);
    assert.ok(await wallet(`(() => {
      const {left, right} = document.querySelector('.wx').getBoundingClientRect();
      const list = document.querySelector('.wr-money .lst').getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      return left >= 0 && right <= width && list.left >= 0 && list.right <= width &&
        !!document.querySelector('.wx .wr-fiat-chip') && !document.querySelector('.ew-lst');
    })()`));
    await cdp('Emulation.clearDeviceMetricsOverride');
    await selectVersion('feature-trip/');
    await until(() => evaluate('location.pathname.endsWith("/feature-trip/") && !!document.getElementById("openFiatWallet") && !document.getElementById("loading")'), 'Feature Trip');
    assert.ok(!(await features()).includes('Fiat Wallet'), 'Fiat Wallet is available from Jump to in Feature Trip');
    await feature();
    await state('wallets');
    assert.equal(await evaluate('document.getElementById("fiatWalletScenarios").hidden'), false);
    const totals = () => wallet(`[
      document.querySelector('.tot2 > div:first-of-type').textContent,
      document.querySelector('.wc.all').textContent,
      document.querySelector('.cr[data-key=MYR] .rt b').textContent
    ]`);
    const startingTotals = await totals();
    await setting('ewBalance', 'funded');
    const updatedTotals = await totals();
    const number = value => Number(value.replace(/[^0-9.]/g, ''));
    assert.deepEqual(updatedTotals.map((value, i) => Math.round((number(value) - number(startingTotals[i])) * 100)), [12550, 12550, 12550]);
    const fiatPart = '.wr-balance-part[data-wallet=fiat]';
    const labelVisible = () => wallet(`getComputedStyle(document.querySelector('${fiatPart} span')).display !== 'none'`);
    const {x, y} = await evaluate(`(() => {
      const frame = document.querySelector('#w2');
      const outer = frame.getBoundingClientRect();
      const part = frame.contentDocument.querySelector('${fiatPart}').getBoundingClientRect();
      return {x:outer.left + part.left + part.width / 2, y:outer.top + part.top + part.height / 2};
    })()`);
    await cdp('Input.dispatchMouseEvent', {type:'mouseMoved', x, y});
    assert.equal(await labelVisible(), true);
    await cdp('Input.dispatchMouseEvent', {type:'mouseMoved', x:1, y:1});
    assert.equal(await labelVisible(), false);
    assert.match(await wallet(`document.querySelector('${fiatPart}').textContent`), /Fiat Wallet · RM125\.50/);
    await click(fiatPart);
    assert.equal(await wallet(`document.querySelector('${fiatPart}').getAttribute('aria-pressed')`), 'true');
    await click('.tot2 small');
    assert.equal(await labelVisible(), false);
    await click('.wx [data-id="ya"]');
    await frame('youappwallet');
    assert.ok(await wallet(`(() => {
      const card = document.querySelector('.wr-wallet-summary');
      const watermark = card.querySelector('.wm');
      const home = document.createElement('template');
      home.innerHTML = walletReferenceFrames.youlong;
      return watermark.querySelector('use').getAttribute('href') === home.content.querySelector('.bal .wm use').getAttribute('href') &&
        getComputedStyle(watermark).width === '150px' && getComputedStyle(card, '::before').content === 'none';
    })()`));
    await checkWalletAssets('ya');
    await act('back');
    await state('wallets');
    assert.deepEqual(await totals(), updatedTotals);
    await act('walletCurrencyOpen', '[data-key="MYR"]');
    await state('walletCurrency');
    await act('ewGate', '[data-id="fiat"]');
    await state('ewDetail');
    await act('back');
    await act('back');
    await wallet('S.balHide = true; render()');
    assert.equal(await wallet('document.querySelector(".wr-money .bar").hidden'), true);
    assert.match(await wallet('document.querySelector(".wr-fiat-chip").textContent'), /••••/);
    await wallet('S.balHide = false; render()');
    await cdp('Emulation.setDeviceMetricsOverride', {width:400, height:813, deviceScaleFactor:1, mobile:true});
    await cdp('Emulation.setTouchEmulationEnabled', {enabled:true, maxTouchPoints:1});
    const touchPoint = await evaluate(`(() => {
      const frame = document.querySelector('#w2');
      const outer = frame.getBoundingClientRect();
      const part = frame.contentDocument.querySelector('${fiatPart}').getBoundingClientRect();
      return {x:outer.left + part.left + part.width / 2, y:outer.top + part.top + part.height / 2};
    })()`);
    await cdp('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[touchPoint]});
    await cdp('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
    await until(labelVisible, 'wallet balance label after touch');
    await screenshot('fiat-wallet-my-money-400.png');
    await cdp('Emulation.setTouchEmulationEnabled', {enabled:false});
    await click('.wr-fiat-chip');
    await state('ewDetail');
    assert.equal(await wallet('document.querySelector(".wr-fiat-detail .wr-asset-total").textContent'), 'RM125.50');
    assert.ok(await wallet(`(() => {
      const card = document.querySelector('.wr-fiat-detail .wr-asset-summary').getBoundingClientRect();
      return card.left === 16 && card.right <= document.documentElement.clientWidth - 16;
    })()`));
    const checkDisclosure = async () => {
      assert.equal(await wallet('document.querySelector(".wr-assets-toggle").getAttribute("aria-expanded")'), 'true');
      await click('.wr-assets-toggle');
      assert.equal(await wallet('document.getElementById("wr-wallet-assets-content").hidden'), true);
      assert.equal(await wallet('document.querySelector(".wr-assets-toggle").getAttribute("aria-expanded")'), 'false');
      assert.ok(await wallet('document.querySelector(".wr-wallet-history").getBoundingClientRect().height > 0'));
      await click('.wr-assets-toggle');
      assert.equal(await wallet('document.getElementById("wr-wallet-assets-content").hidden'), false);
    };
    assert.deepEqual(await assetPageRows(), []);
    assert.equal(await wallet('document.querySelector(".wr-wallet-history").textContent.includes("No transactions yet.")'), true);
    assert.equal(await wallet('!!document.querySelector(".wr-assets-toggle")'), false);
    assert.ok(await wallet('!document.querySelector(".wr-fiat-detail .wr-wallet-see-all")'));
    assert.equal(await wallet('document.querySelector(".wr-wallet-summary .wr-fiat-account-name b").textContent'), 'Elsa Japasal');
    await click('[aria-label="Copy account number"]');
    assert.equal(await wallet('navigator.clipboard.readText()'), '881200457731');
    await click('.wr-wallet-actions [data-to="ewRecv"]');
    await state('ewRecv');
    await act('back');
    await state('ewDetail');
    await screenshot('fiat-wallet-detail-400.png');
    await act('back');
    await state('wallets');
    await wallet('scen.wl = "ya,mm"; render()');
    assert.deepEqual(await walletChipNames(), ['All', 'Fiat Wallet', 'YouApp Wallet', 'MetaMask']);
    assert.equal(await wallet('!!document.querySelector(".cwal")'), false);
    await click('.wx [data-id="mm"]');
    await frame('externalwallet');
    await checkWalletAssets('mm');
    assert.equal(await wallet('document.querySelector(".wr-wallet-history").textContent.includes("No transactions yet.")'), true);
    await checkDisclosure();
    await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:854, deviceScaleFactor:1, mobile:true});
    await checkFullAssetRegistry();
    await wallet('document.querySelector("#phone .scroll").scrollTop = 0');
    await screenshot('metamask-wallet-detail-390.png');
    const sendTo = '0x1111111111111111111111111111111111111111';
    await wallet(`S.xs = {from:"mm", tok:"USDC", ext:"${sendTo}", amt:"2", fail:false}; xsFinish(); render()`);
    const history = '.wr-wallet-history';
    await wallet(`S.walletReceipts.push(...Array.from({length:24}, (_, index) => ({
      id:'send-test-' + index, kind:'send', wallet:'mm', subtitle:'Demo send ' + index, amount:1,
      icon:'xsUp', at:new Date(Date.now() - (index + 1) * 1000), payment:[], details:[],
    }))); render()`);
    const historyIds = selector => wallet(`[...document.querySelectorAll('${selector} [data-act="walletReferenceTx"]')].map(row => row.dataset.id)`);
    const preview = await historyIds(history);
    assert.equal(preview.length, 3);
    assert.deepEqual(preview.slice(1), ['send-test-0', 'send-test-1']);
    await click('[aria-label="See all transactions"]');
    await state('walletItems');
    assert.equal(await wallet('document.querySelector(".wr-wallet-items .ttl").textContent'), 'Transaction history');
    assert.equal((await historyIds('.wr-wallet-list-rows')).length, 20);
    await scrollWalletList();
    await until(async () => (await historyIds('.wr-wallet-list-rows')).length === 25, 'later transactions');
    assert.deepEqual((await historyIds('.wr-wallet-list-rows')).slice(0, 3), preview);
    assert.equal((await historyIds('.wr-wallet-list-rows')).at(-1), 'send-test-23');
    await screenshot('metamask-all-transactions-390.png');
    await click(`.wr-wallet-list-rows [data-id="${preview[0]}"]`);
    await state('walletRecordedReceipt');
    assert.match(await wallet('document.querySelector("#phone").textContent'), /2\.00 USDC/);
    await act('back');
    await state('walletItems');
    assert.equal((await historyIds('.wr-wallet-list-rows')).length, 25);
    await act('walletItemsBack');
    await state('wDetail');
    await act('back');
    await state('wallets');
    await wallet('scen.wl = "ya,mm,okx,imtoken,tp,wc"; render()');
    for (const id of ['ya', 'okx', 'imtoken', 'tp', 'wc']) {
      await click(`.wx [data-id="${id}"]`);
      await state('wDetail');
      await checkWalletAssets(id);
      assert.doesNotMatch(await wallet(`document.querySelector('${history}').textContent`), /Sent to/);
      await act('back');
      await state('wallets');
    }
    assert.equal(await wallet('document.querySelector(".tot2 small").textContent'), 'Total balance');
    await cdp('Emulation.clearDeviceMetricsOverride');
    await setting('ewBalance', 'default');
    await openScenario('openSwap');
    await state('walletConvert');
    await jump('home');
    await act('walletReferenceTopUp');
    await frame('topup');
    await checkTopUpLayout();
    await act('walletTopUpMethod', '[data-method="card"]');
    await state('walletTopUpAmount');
    await act('back');
    await act('walletTopUpMethod', '[data-method="stable"]');
    await state('walletTopUpStable');
    await jump('home');
    await act('walletMoneyOpen');
    await click('.wr-fiat-chip');
    await state('ewDetail');
    assert.deepEqual(await wallet('[...document.querySelectorAll(".wr-wallet-actions button")].map(button => button.textContent.trim())'), ['Top Up', 'Receive']);
    await click('.wr-fiat-services [data-act="bills"]');
    await state('bills');
    await act('back');
    await click('.wr-fiat-services [data-act="mreload"]');
    await state('mreload');
    await act('back');
    const beforeFiatTopUp = await wallet('[fiatWalletBalance(), bal()]');
    await act('ewWalletTopUp');
    await state('walletTopUpAmount');
    assert.equal(await wallet('document.querySelector(".ttl").textContent'), 'Top Up Fiat Wallet');
    for (const key of '20') await act('walletTopUpKey', `[data-k="${key}"]`);
    await act('sheet', '[data-s="walletTopUpConfirm"]');
    await act('walletTopUpConfirm');
    await state('walletTopUpDone');
    await act('walletReferenceTopUpDone');
    await state('ewDetail');
    assert.deepEqual(await wallet('[fiatWalletBalance(), bal()]'), [beforeFiatTopUp[0] + 20, beforeFiatTopUp[1]]);
    await click('.wr-wallet-history [data-id^="scan-topup-"]');
    await state('walletTopUpReceipt');
    assert.match(await wallet('document.querySelector(".tr-content").textContent'), /Added to Fiat Wallet/);

    await navigate('3.4.0');
    assert.equal(await evaluate('document.getElementById("fiatWalletScenarios").hidden'), true);
    await click('section[aria-labelledby=featuresTitle] #openFiatWallet', 'shell');
    await state('wallets');
    assert.equal(await evaluate('document.getElementById("fiatWalletScenarios").hidden'), false);
    await setting('ew', 'on');
    await setting('ewBalance', 'funded');
    await setting('bal', 'zero');
    await jump('home');
    await act('qaReload');
    await act('blPick', '[data-id="m-maxis"]');
    for (const key of '123456789') await act('blk', `[data-k="${key}"]`);
    await act('blCheck');
    await state('billConfirm');
    await act('blChip', '[data-v="50"]');
    assert.equal(await wallet('!!document.querySelector(".sp-short")'), false);
    await act('blPay');
    await state('billDone');
    assert.deepEqual(await wallet('[fiatWalletBalance(), bal()]'), [75.5, 0]);
    await act('txShowDetails');
    await act('nav', '[data-to="billReceipt"]');
    assert.match(await wallet('document.querySelector(".tr-content").textContent'), /Fiat Wallet · MYR.*RM50\.00/s);

    await jump('home');
    await act('qaBills');
    await act('blRecent');
    await act('blTop');
    assert.match(await wallet('document.querySelector(".sheet").textContent'), /Card charge.*RM90\.00.*RM8\.70/s);
    await act('blTopGo');
    await state('pin');
    assert.deepEqual(await wallet('[fiatWalletBalance(), bal()]'), [75.5, 0]);
    for (const key of '123456') await act('pk', `[data-k="${key}"]`);
    await state('billDone');
    assert.deepEqual(await wallet('[fiatWalletBalance(), bal()]'), [0, 8.7]);
    assert.equal(await wallet('walletRecordedReceipts().filter(tx => tx.wallet === "fiat").length'), 2);

    await setting('ewMarket', 'unavailable');
    await jump('home');
    await act('qaBills');
    await state('ewUnavailable');
    await setting('ewMarket', 'eligible');
    await setting('ewMyrtActivity', 'none');
    await setting('ew', 'reversed');
    await act('back');
    await act('qaBills');
    await act('ewStart');
    await state('ewConfirm');
    await act('ewPay');
    await state('ewRefunded');
    assert.equal(await wallet('bal()'), 8.7);
    assert.equal(await wallet('!!S.ewFeeAt'), false);
    await act('ewRetry');
    await setting('ew', 'pending');
    await act('ewPay');
    await state('ewPending');
    assert.equal(await wallet('bal()'), 8.7);
    assert.equal(await wallet('!!document.querySelector("[data-act=ewPay]")'), false);
    await act('back');
    await act('qaBills');
    await state('ewPending');
    await act('ewCheckOpening');
    await state('ewDone');
    assert.equal(await wallet('walletScanHistory().filter(tx => tx.id === "ew-fee").length'), 1);
    await act('ewResume');
    await state('bills');
    assert.deepEqual(errors, []);
    console.log('PASS Fiat Wallet release gate, activation, OTP, fee, DuitNow Receive, free-opening retry, bills, reload, Scan to Pay, wallet totals, balance labels and per-wallet detail history.', temp);
    return;
  }
  if (process.argv.includes('--release-navigation')) {
    const ready = version => until(() => evaluate(`location.pathname.endsWith('/${version}/') && !!document.getElementById('nowName') && !document.getElementById('loading')`), version);
    const versionGroups = () => evaluate(`[...document.querySelectorAll('.version-links details')].map(group => [
      group.querySelector('summary').textContent, group.open, [...group.querySelectorAll('a')].map(link => link.textContent)
    ])`);
    await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:844, deviceScaleFactor:1, mobile:true});
    await cdp('Page.navigate', {url:address});
    await ready('3.4.0');
    await appState('welcome');
    await click('#fab', 'shell');
    await until(() => evaluate('getComputedStyle(document.getElementById("panel")).transform === "none"'), 'mobile scenario panel');
    await click('.version-links details:last-child > summary', 'shell');
    assert.ok(await evaluate(`(() => {
      const nav = document.querySelector('.version-links');
      return nav.scrollWidth <= nav.clientWidth && [...nav.querySelectorAll('summary')].every(summary => summary.offsetHeight >= 44);
    })()`), 'Version groups fit in the mobile scenario panel');
    await cdp('Emulation.clearDeviceMetricsOverride');
    await cdp('Page.navigate', {url:address + '?app=app30&jump=discover#versions'});
    await ready('3.4.0');
    await appState('discover');
    assert.equal(await evaluate('location.search + location.hash'), '?app=app30&jump=discover#versions');
    assert.deepEqual(await evaluate('[...document.querySelectorAll(".version-current a")].map(link => [link.textContent, link.hasAttribute("aria-current")])'),
      [['3.4.0', true], ['3.4.0 (Animation)', false]]);
    assert.deepEqual(await versionGroups(), [
      ['History', false, ['3.3.0 (App Store Adjustment)', '3.2.0', 'Redesign Home', 'Feature Trip']],
      ['Next Version', false, ['3.5.0', '3.5.0 (Animation)', '3.5.0 (changes)', 'Admin Panel']],
    ]);
    const summaries = '.version-links details:nth-child';
    await click(`${summaries}(2) > summary`, 'shell');
    await click(`${summaries}(3) > summary`, 'shell');
    assert.deepEqual((await versionGroups()).map(group => group[1]), [true, true]);
    await click(`${summaries}(2) > summary`, 'shell');
    assert.deepEqual((await versionGroups()).map(group => group[1]), [false, true]);
    await selectVersion('3.2.0/?scenario=redesign-home');
    await ready('3.2.0');
    assert.equal(await evaluate('document.querySelector(".version-links [aria-current=page]").textContent'), 'Redesign Home');
    assert.deepEqual((await versionGroups()).map(group => group[1]), [true, false]);
    await cdp('Page.navigate', {url:address + '3.2.0/?app=app30&jump=discover'});
    await ready('3.2.0');
    await appState('discover');
    const localsNav = () => app('[...document.querySelectorAll("#phone [data-to=locals]")].map(el => el.innerText.trim())');
    const baseline = await localsNav();
    assert.ok(baseline.includes('Locals'));
    await selectVersion('3.3.0/');
    await ready('3.3.0');
    await jump('discover');
    assert.deepEqual(await localsNav(), baseline);
    assert.equal(await app('!!document.querySelector("[data-act=tpInbox]")'), false);
    assert.equal(await evaluate('!!document.querySelector("[data-j=trips], [data-s=tpList], [data-s=tpLb]")'), false);
    await jump('locals');
    await appState('chats');
    assert.equal(await evaluate('document.getElementById("nowName").textContent'), 'Locals');
    await jump('localsGroup');
    await appState('chats');
    assert.equal(await app('S.ctab'), 'group');
    await cdp('Page.navigate', {url:address + '3.3.0/?app=app30&jump=tripAdd'});
    await ready('3.3.0');
    await appState('discover');
    await openScenario('openSwap');
    await state('walletConvert');

    await selectVersion('3.4.0/');
    await ready('3.4.0');
    assert.equal(await evaluate('document.querySelector(".version-current [aria-current=page]").textContent'), '3.4.0');
    await jump('discover');
    await appState('discover');
    assert.ok(await app('!!document.querySelector(".service-feed-post")'));
    assert.equal(await app('tripsEnabled'), false);
    await selectVersion('feature-trip/');
    await ready('feature-trip');
    await jump('discover');
    await appState('discover');
    await appAct('tpInbox');
    await appState('chats');
    await appAct('tpInboxBack');
    await appState('discover');
    await click('section[aria-labelledby=featuresTitle] [data-j=trips]', 'shell');
    await appState('trips');
    await appAct('tpInbox');
    await appState('chats');
    await appAct('tpInboxBack');
    await appState('trips');
    await jump('tpBoard');
    assert.match(await app('document.getElementById("phone").innerText'), /Leaderboard/);
    await openScenario('openSwap');
    await state('walletConvert');
    await click('[data-swap-preview=success]', 'shell');
    await state('walletConvertReceipt');
    assert.match(await wallet('document.getElementById("phone").innerText'), /Tx hash/);
    assert.deepEqual(errors, []);
    console.log('PASS 3.2.0 and 3.3.0 Locals, 3.4.0 Discover, Feature Trip and Inbox, and SWAP in 3.3.0 and Feature Trip.');
    return;
  }
  if (process.argv.includes('--vip-settings')) {
    await cdp('Page.navigate', {url:address + '3.3.0/'});
    await until(() => evaluate('!!document.querySelector("[data-j=home]") && !document.getElementById("loading")'), '3.3.0 YouPage');
    await jump('home');
    await state('home');
    assert.deepEqual(await evaluate(`[...document.querySelectorAll('[aria-labelledby=featuresTitle] button')]
      .filter(button => !button.closest('[hidden]')).map(button => button.textContent.trim())`), ['Expired VIP']);
    const openSettings = async () => {
      await click('[aria-label="Settings"]');
      await state('settings');
    };
    const membership = () => wallet('document.querySelector(".wr-settings-membership").dataset.membership');
    const showsResubscribe = () => wallet('!!document.querySelector(".wr-settings-membership [data-act=walletVipPlans]")');
    const scenarioVisible = () => evaluate('!document.getElementById("expiredVipScenarios").hidden');
    const openMobileScenarios = async () => {
      await click('#fab', 'shell');
      await until(() => evaluate('getComputedStyle(document.getElementById("panel")).transform === "none"'), 'open mobile scenario panel');
    };
    await click('[data-s="tier"][data-v="free"]', 'shell');
    await click('[data-s="vipEnd"][data-v="far"]', 'shell');
    await openSettings();
    assert.equal(await membership(), 'free');
    assert.equal(await showsResubscribe(), false);
    assert.equal(await scenarioVisible(), false);
    await click('[data-s="tier"][data-v="svip"]', 'shell');
    assert.equal(await membership(), 'svip');
    assert.equal(await showsResubscribe(), false);
    await act('back');
    await state('home');
    await click('[data-s="vipEnd"][data-v="expired"]', 'shell');
    await act('walletVipDismiss');
    await openSettings();
    assert.equal(await membership(), 'expired');
    await act('back');
    await state('home');
    await click('[data-s="vipEnd"][data-v="far"]', 'shell');
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await openMobileScenarios();
    await click('#openExpiredVip', 'shell');
    await state('settings');
    assert.equal(await evaluate('document.getElementById("panel").classList.contains("open")'), false);
    assert.equal(await membership(), 'expired');
    assert.equal(await scenarioVisible(), true);
    for (const tier of ['free', 'vip', 'svip', 'expired']) {
      await openMobileScenarios();
      await click(`[data-membership-preview="${tier}"]`, 'shell');
      assert.equal(await membership(), tier);
      assert.equal(await evaluate('document.querySelector("#expiredVipScenarios [aria-pressed=true]").dataset.membershipPreview'), tier);
      const description = await wallet('document.querySelector(".wr-settings-membership p").textContent');
      assert.match(description, {
        free:/Standard fees and rewards/,
        vip:/Active until \d{1,2} [A-Za-z]+ \d{4}/,
        svip:/Lifetime membership/,
        expired:/Free plan/,
      }[tier]);
      assert.equal(await wallet('!!document.querySelector(".spf .pl")'), false);
      if (tier !== 'expired') {
        await click('.wr-settings-benefits');
        assert.equal(await wallet('S.sheet'), 'tierInfo');
        assert.match(await wallet('document.querySelector(".tm-hd h2").textContent'), new RegExp(tier, 'i'));
        await act('closeSheet', '.tm-x');
      }
    }
    await until(() => wallet('innerWidth === 375'), 'Settings at 375px');
    assert.ok(await wallet(`(() => {
      const card = document.querySelector('.wr-settings-membership');
      const rect = card.getBoundingClientRect();
      const button = card.querySelector('button');
      const copy = [...card.querySelectorAll('h3, p')];
      const address = document.querySelector('[aria-label="Copy wallet address"]').closest('.sr');
      const actionRect = button.getBoundingClientRect();
      return copy[0].textContent === 'VIP expired' &&
        getComputedStyle(card.querySelector('.si')).backgroundColor === 'rgb(255, 241, 201)' &&
        /Free plan/.test(copy[1].textContent) && getComputedStyle(button, '::after').height === '44px' &&
        Math.abs(rect.height - address.getBoundingClientRect().height) <= 1 &&
        Math.abs(actionRect.top + actionRect.height / 2 - rect.top - rect.height / 2) <= 1 &&
        copy.every(line => line.getBoundingClientRect().height <= parseFloat(getComputedStyle(line).lineHeight) + 1) &&
        rect.left === 16 && rect.right === innerWidth - 16 && rect.height >= 44 &&
        document.querySelector('.spf').nextElementSibling.contains(card);
    })()`));
    await screenshot('vip-expired-settings-375.png');
    await click('.wr-settings-membership button');
    await state('subscribe');
    assert.equal(await scenarioVisible(), false);
    assert.equal(await wallet('S.sub.sel'), 'vip');
    await act('back');
    await state('settings');
    assert.equal(await membership(), 'expired');
    await click('.wr-settings-membership button');
    await act('walletVipCheckout');
    await state('checkout');
    await act('ckPay');
    await state('ckResult');
    await act('ckDone');
    await state('home');
    await openSettings();
    assert.equal(await membership(), 'vip');
    assert.equal(await showsResubscribe(), false);
    await screenshot('vip-active-settings-375.png');
    assert.deepEqual(errors, []);
    console.log('PASS expired VIP Settings placement, direct subscription, cancellation, renewal and non-expired visibility.', temp);
    return;
  }
  if (process.argv.includes('--my-money')) {
    const ready = () => until(() => evaluate('!!document.getElementById("openMyMoney") && !document.getElementById("loading")'), 'shell');
    const panelHidden = () => evaluate('document.getElementById("myMoneyScenarios").hidden');
    const open = () => openScenario('openMyMoney');
    const select = id => click(`[data-money-preview="${id}"]`, 'shell');
    const body = () => wallet('document.getElementById("phone").innerText');
    const preview = async (id, content) => {
      await select(id);
      assert.match(await body(), content, id);
      assert.equal(await evaluate(`document.querySelector('[data-money-preview="${id}"]').getAttribute('aria-pressed')`), 'true');
    };
    await cdp('Page.navigate', {url:address + '3.3.0/'});
    await ready();
    assert.equal(await panelHidden(), true);
    await open();
    await state('wallets');
    assert.equal(await panelHidden(), false);
    const baseline = await wallet('({wl:scen.wl, total:document.querySelector(".tot2").innerText, storage:localStorage.getItem("w2scen")})');
    await act('back');
    await state('home');
    await click('[data-act="walletMoneyOpen"]');
    await state('wallets');
    assert.equal(await panelHidden(), false);
    await preview('youapp', /Connect other wallet/);
    const walletRailOrder = () => wallet(`[...document.querySelectorAll('.wr-money .wcs .wc b')].map(label => label.textContent)`);
    const youAppOnlyOrder = ['All', 'YouApp Wallet', 'Fiat Wallet', 'Connect other wallet'];
    assert.deepEqual(await walletRailOrder(), youAppOnlyOrder);
    assert.equal(await wallet('document.querySelector(".wr-fiat-status").textContent'), 'Activate');
    await act('wOpen', '[data-id="ya"]');
    await openAllAssets();
    const searchAssets = query => wallet(`(() => {
      const input = document.getElementById('wr-wallet-search');
      input.value = ${JSON.stringify(query)};
      input.dispatchEvent(new Event('input', {bubbles:true}));
    })()`);
    await searchAssets('  tether usd  ');
    assert.deepEqual(await allAssets(), ['USDT']);
    await searchAssets('USDT');
    assert.deepEqual(await allAssets(), ['USDT']);
    await searchAssets('unlisted token');
    assert.match(await body(), /No matching assets/);
    await act('walletListReset');
    assert.equal((await allAssets()).length, 20);
    await act('walletItemsBack');
    await click('[aria-label="See all transactions"]');
    const filterHistory = (field, value) => click(`.wr-wallet-filter-options label:has([name="${field}"][value="${value}"])`);
    assert.equal(await wallet('document.querySelector(".wr-wallet-items .ttl").textContent'), 'Transaction history');
    assert.equal(await wallet('document.querySelector(".wr-wallet-history-tools h2").textContent'), 'YouApp Wallet');
    const newest = await wallet('document.querySelector(".wr-wallet-list-rows .tx").dataset.id');
    const rowCount = () => wallet('document.querySelectorAll(".wr-wallet-list-rows .tx").length');
    const monthRailOpen = () => wallet('!document.querySelector(".wr-wallet-months").inert');
    const monthRailHeight = () => wallet('document.querySelector(".wr-wallet-month-reveal").getBoundingClientRect().height');
    const waitForMonthRail = open => until(
      async () => (await monthRailOpen()) === open && (open ? (await monthRailHeight()) >= 53 : (await monthRailHeight()) === 0),
      open ? 'month rail expands' : 'month rail collapses',
    );
    const scrollHistoryTo = top => wallet(`document.querySelector("#phone .scroll").scrollTop = ${top}`);
    assert.equal(await monthRailHeight(), 0);
    assert.equal(await monthRailOpen(), false);
    await scrollWalletList();
    await waitForMonthRail(true);
    await scrollHistoryTo(24);
    assert.equal(await monthRailOpen(), true);
    await scrollHistoryTo(0);
    await waitForMonthRail(false);
    await scrollHistoryTo(1);
    await waitForMonthRail(true);
    assert.ok(await wallet('document.querySelectorAll(".wr-wallet-list-month").length > 1'));
    await click('.wr-wallet-months button:not([data-month=""])');
    assert.equal(await wallet('document.querySelectorAll(".wr-wallet-list-month").length'), 1);
    await waitForMonthRail(false);
    await click('.wr-wallet-month-clear');
    assert.ok(await wallet('document.querySelectorAll(".wr-wallet-list-month").length > 1'));
    await searchAssets('red packet');
    assert.ok((await rowCount()) > 0);
    assert.ok(await wallet('Array.from(document.querySelectorAll(".wr-wallet-list-rows .tx")).every(row => /red packet/i.test(row.innerText))'));
    await searchAssets('no such transaction');
    assert.match(await body(), /No matching transactions/);
    await act('walletListClearSearch');
    assert.equal(await wallet('document.activeElement.id'), 'wr-wallet-search');
    const setHistoryDates = (from, to) => wallet(`(() => {
      const {elements} = document.querySelector('.wr-wallet-list-filters form');
      elements.from.value = ${JSON.stringify(from)};
      elements.to.value = ${JSON.stringify(to)};
    })()`);
    await act('walletFiltersOpen');
    await setHistoryDates('2026-10-22', '2026-10-21');
    await act('walletFiltersApply');
    assert.equal(await wallet('document.querySelector(".wr-wallet-list-filters").open'), true);
    await setHistoryDates('2026-10-21', '2026-10-21');
    await act('walletFiltersApply');
    assert.equal(await rowCount(), 1);
    await act('walletFiltersOpen');
    await act('walletFiltersReset');
    await act('walletFiltersApply');
    await act('walletFiltersOpen');
    await filterHistory('sort', 'oldest');
    assert.equal(await wallet('document.querySelector(".wr-wallet-list-rows .tx").dataset.id'), newest);
    await act('walletFiltersApply');
    assert.notEqual(await wallet('document.querySelector(".wr-wallet-list-rows .tx").dataset.id'), newest);
    await act('walletFiltersOpen');
    await filterHistory('type', 'Booking');
    await filterHistory('status', 'Completed');
    await act('walletFiltersApply');
    assert.match(await body(), /No matching transactions/);
    await act('walletListReset');
    await act('walletFiltersOpen');
    await filterHistory('status', 'Pending');
    await act('walletFiltersClose');
    assert.ok((await rowCount()) > 1);
    await act('walletFiltersOpen');
    await filterHistory('status', 'Pending');
    await act('walletFiltersApply');
    assert.equal(await rowCount(), 1);
    const pendingTitle = await wallet('document.querySelector(".wr-wallet-list-rows .tx > div:not(.rt) b").textContent');
    await searchAssets(pendingTitle);
    assert.equal(await rowCount(), 1);
    await click('.wr-wallet-list-rows [data-act="walletReferenceTx"]');
    await state('scanArchiveReceipt');
    await act('back');
    await state('walletItems');
    assert.equal(await wallet('document.querySelector("#wr-wallet-search").value'), pendingTitle);
    await act('walletFiltersOpen');
    assert.equal(await wallet('document.querySelector("input[name=status]:checked").value'), 'Pending');
    await act('walletFiltersClose');
    await act('walletItemsBack');
    await act('back');
    await state('wallets');
    await act('walletCurrencyOpen', '[data-key="MYR"]');
    await state('walletCurrency');
    await act('back');
    const moneyTopUpFits = () => wallet(`(() => {
      const actions = document.querySelector('.wr-money .two.fix');
      const topUp = actions?.firstElementChild;
      return actions?.children.length === 1 && topUp.dataset.act === 'walletReferenceTopUp' &&
        topUp.getBoundingClientRect().width === actions.getBoundingClientRect().width;
    })()`);
    assert.ok(await moneyTopUpFits());
    await act('walletReferenceTopUp');
    await state('walletTopUp');
    await act('back');
    await state('wallets');
    await preview('connected', /MetaMask/);
    assert.deepEqual(await walletRailOrder(), ['All', 'YouApp Wallet', 'Fiat Wallet', 'MetaMask', 'OKX Wallet', 'Connect other wallet']);
    await act('wOpen', '[data-id="mm"]');
    assert.equal(await panelHidden(), true);
    await act('back');
    await state('wallets');
    assert.match(await body(), /MetaMask/);
    await preview('limit', /Coinbase Wallet/);
    assert.equal((await walletRailOrder()).at(-1), 'Connect other wallet');
    await act('nav', '[data-to="walletConnect"]');
    assert.match(await body(), /Limit reached/);
    await act('back');
    await preview('external', /Create YouApp Wallet/);
    assert.equal(await wallet('!!document.querySelector("[data-act=walletConvertOpen]")'), false);
    await act('wCreateYa');
    assert.match(await body(), /YouApp Wallet/);
    await preview('fiat-zero', /RM0\.00/);
    const unfunded = await wallet('document.querySelectorAll(".wr-money .bar button").length');
    await preview('fiat-funded', /RM125\.50/);
    assert.equal(await wallet('document.querySelectorAll(".wr-money .bar button").length'), unfunded + 1);
    await act('ewGate');
    await state('ewDetail');
    await act('back');
    await preview('hidden', /••••/);
    assert.equal(await wallet('document.querySelector(".wr-money .bar").hidden'), true);
    await preview('zero', /No balance in this wallet yet/);
    assert.match(await wallet('document.querySelector(".tot2").innerText'), /0\.00/);
    await preview('no-recent', /No transactions in this wallet yet/);
    await act('walletScanHistory');
    await state('scanHistory');
    await act('back');
    assert.equal(await evaluate('!!document.querySelector("[data-money-preview=loading]")'), false);
    await preview('default', /Total balance/);
    assert.deepEqual(await wallet('({wl:scen.wl, total:document.querySelector(".tot2").innerText, storage:localStorage.getItem("w2scen")})'), baseline);
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await until(() => evaluate('matchMedia("(max-width: 760px)").matches'), 'mobile drawer breakpoint');
    assert.deepEqual(await walletRailOrder(), youAppOnlyOrder);
    await screenshot('my-money-connect-wallet-375.png');
    assert.ok(await wallet(`(() => {
      const connect = document.querySelector('.wr-connect-wallet');
      const rail = connect.closest('.wx');
      rail.scrollLeft = rail.scrollWidth;
      const bounds = connect.getBoundingClientRect();
      rail.scrollLeft = 0;
      return bounds.left >= 0 && bounds.right <= innerWidth && bounds.height >= 44;
    })()`), 'Connect other wallet is reachable by horizontal scrolling at 375px');
    assert.ok(await moneyTopUpFits());
    await click('#fab', 'shell');
    await evaluate('Promise.all(document.getElementById("panel").getAnimations().map(animation => animation.finished.catch(() => {})))');
    await select('limit');
    await until(() => evaluate('!document.getElementById("panel").classList.contains("open")'), 'drawer closes');
    assert.equal(await evaluate('document.activeElement.id'), 'fab');
    assert.equal(await wallet(`(() => {
      const rail = document.querySelector('.wr-money .wx');
      const content = document.querySelector('.wallet-reference > .scroll');
      return rail.scrollWidth > rail.clientWidth && content.scrollWidth <= content.clientWidth;
    })()`), true);
    await act('wOpen', '[data-id="ya"]');
    const listFits = () => wallet(`(() => {
      const scroll = document.querySelector('#phone .scroll');
      const controls = [...scroll.querySelectorAll('.wr-wallet-items :is(input[type=search], [data-act=walletFiltersOpen], dialog[open] .wr-wallet-filter-options label)')];
      return controls.length > 0 && controls.every(control => control.offsetHeight >= 44) && scroll.scrollWidth <= scroll.clientWidth;
    })()`);
    await openAllAssets();
    assert.equal(await listFits(), true);
    const searchRadius = () => wallet('getComputedStyle(document.querySelector(".wr-wallet-list-search")).borderRadius');
    const assetsSearchRadius = await searchRadius();
    await screenshot('wallet-all-assets-375.png');
    await act('walletItemsBack');
    await click('[aria-label="See all transactions"]');
    assert.equal(await listFits(), true);
    assert.equal(await searchRadius(), assetsSearchRadius);
    await screenshot('wallet-transaction-history-375.png');
    await scrollWalletList();
    await waitForMonthRail(true);
    await screenshot('wallet-transaction-months-375.png');
    await scrollHistoryTo(0);
    await waitForMonthRail(false);
    await scrollHistoryTo(1);
    await waitForMonthRail(true);
    await act('walletFiltersOpen');
    assert.equal(await listFits(), true);
    await screenshot('wallet-transaction-filters-375.png');
    await cdp('Emulation.setDeviceMetricsOverride', {width:320, height:650, deviceScaleFactor:1, mobile:true});
    assert.equal(await listFits(), true);
    assert.ok(await wallet(`(() => {
      const dialog = document.querySelector('dialog[open]');
      const panel = dialog.querySelector('.wr-wallet-filter-panel');
      const footer = dialog.querySelector('footer').getBoundingClientRect();
      return panel.scrollWidth <= panel.clientWidth && footer.bottom <= innerHeight;
    })()`), 'Filter sheet and actions fit a narrow viewport');
    await act('walletFiltersClose');
    await act('walletItemsBack');
    await act('back');
    await act('back');
    await state('home');
    assert.equal(await wallet('scen.wl'), baseline.wl);
    await cdp('Emulation.clearDeviceMetricsOverride');
    await until(() => evaluate('!matchMedia("(max-width: 760px)").matches'), 'desktop scenario panel');
    await click('[data-s="vipEnd"][data-v="expired"]', 'shell');
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await until(() => wallet('innerWidth === 375'), 'VIP notice at 375px');
    assert.equal(await wallet('document.querySelector(".wr-vip-dismiss").textContent'), 'Dismiss');
    await click('.wr-vip-notice-main .wr-vip-notice-icon', 'wallet', false);
    assert.equal(await wallet('document.querySelector(".tm-hd h2").textContent'), 'Free Tier Benefits');
    await act('walletVipPlans');
    await state('subscribe');
    await act('walletVipCheckout');
    await state('checkout');
    assert.equal(await wallet('S.sheet'), null);
    assert.equal(await wallet('document.querySelector(".ck-period [aria-pressed=true]").dataset.period'), 'm');
    assert.match(await wallet('document.querySelector(".pl-sum").textContent'), /MYRT 10.00/);
    await act('ckN', '[data-d="1"]');
    assert.match(await wallet('document.querySelector(".pl-sum").textContent'), /MYRT 20.00/);
    await act('ckPeriod', '[data-period="y"]');
    assert.equal(await wallet('!!document.querySelector(".ck-dur")'), false);
    assert.match(await wallet('document.querySelector(".pl-sum").textContent'), /MYRT 120.00/);
    await act('ckPeriod', '[data-period="m"]');
    assert.equal(await wallet('document.querySelector(".ck-step output").textContent'), '2');
    await act('ckPromoToggle');
    assert.equal(await wallet('document.getElementById("ck-promo-fields").hidden'), false);
    await act('ckPromoToggle');
    await act('pmOpen');
    assert.equal(await wallet('S.sheet'), 'pmPick');
    await act('pmPick', '[data-m="wallet"]');
    await screenshot('vip-confirmation-375.png');
    await act('back');
    await state('subscribe');
    await act('back');
    await state('home');
    await act('walletVipDismiss');
    assert.ok(await wallet('!S.sheet && !document.querySelector(".wr-vip-notice")'));
    await cdp('Emulation.clearDeviceMetricsOverride');
    for (const version of ['3.2.0', '3.4.0']) {
      await cdp('Page.navigate', {url:address + version + '/'});
      await until(() => evaluate(`location.pathname.endsWith('/${version}/') && !document.getElementById('loading')`), version);
      assert.equal(await evaluate('!!document.getElementById("openMyMoney")'), false);
      if (version === '3.4.0') {
        await until(() => evaluate('!!document.querySelector("[data-j=home]") && !document.getElementById("loading")'), '3.4.0 YouPage entry');
        await jump('home');
        await act('walletMoneyOpen');
        await act('wOpen', '[data-id="ya"]');
        await click('[aria-label="See all transactions"]');
        assert.equal(await monthRailOpen(), false);
        await scrollWalletList();
        await waitForMonthRail(true);
        await cdp('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion', value:'reduce'}]});
        assert.equal(await wallet('getComputedStyle(document.querySelector(".wr-wallet-month-reveal")).transitionDuration'), '0s');
        await scrollHistoryTo(0);
        await waitForMonthRail(false);
        await cdp('Emulation.setEmulatedMedia', {features:[]});
        await act('walletFiltersOpen');
        assert.ok(await wallet('document.querySelector(".wr-wallet-list-filters").open'));
        await act('walletFiltersClose');
      }
    }
    await cdp('Page.navigate', {url:address + '3.2.0/?scenario=redesign-home'});
    await until(() => evaluate('location.search.includes("redesign-home") && !!document.getElementById("openMyMoney") && !document.getElementById("loading")'), 'Redesign Home');
    await open();
    await state('wallets');
    await preview('loading', /Loading balances/);
    const checkAvailabilityArt = async id => {
      await until(() => wallet(`document.querySelector('[data-availability="${id}"] img')?.naturalWidth > 0`), `${id} illustration`);
      assert.ok(await wallet(`(() => {
        const scroll = document.querySelector('.wr-money-availability .scroll');
        const art = scroll.querySelector('.wr-money-availability-art').getBoundingClientRect();
        const area = scroll.getBoundingClientRect();
        return Math.abs((art.left + art.right) - (area.left + area.right)) < 2 &&
          art.top > area.top && art.bottom < area.bottom && scroll.scrollWidth <= scroll.clientWidth;
      })()`));
    };
    const artworkStyles = () => wallet(`(() => {
      const art = document.querySelector('.wr-money-availability-art');
      return [getComputedStyle(art).backgroundImage, getComputedStyle(art.querySelector('img')).animationName];
    })()`);
    await checkAvailabilityArt('loading');
    const styles = [await artworkStyles()];
    assert.equal(await wallet('!!document.querySelector("[data-act=myMoneyRetry]")'), false);
    assert.equal(await wallet('!!document.querySelector("[data-act=walletReferenceTopUp]")'), false);
    await preview('offline', /You’re offline/);
    await checkAvailabilityArt('offline');
    styles.push(await artworkStyles());
    assert.match(await body(), /Retry Connection/);
    await act('myMoneyRetry');
    assert.match(await body(), /Total balance/);
    await preview('error', /Couldn’t load My money/);
    await checkAvailabilityArt('error');
    styles.push(await artworkStyles());
    assert.match(await body(), /Reload My Money/);
    await act('myMoneyRetry');
    await preview('incomplete', /Some balances are unavailable/);
    await checkAvailabilityArt('incomplete');
    styles.push(await artworkStyles());
    assert.match(await body(), /Refresh Balances/);
    assert.equal(new Set(styles.map(style => style[0])).size, 4);
    assert.equal(new Set(styles.map(style => style[1])).size, 4);
    await cdp('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion', value:'reduce'}]});
    await until(async () => (await artworkStyles())[1] === 'none', 'reduced motion removes mascot animation');
    await cdp('Emulation.setEmulatedMedia', {features:[]});
    assert.equal(await wallet('!!document.querySelector(".tot2")'), false);
    await act('myMoneyRetry');
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await until(() => evaluate('matchMedia("(max-width: 760px)").matches'), 'Redesign Home mobile drawer');
    await click('#fab', 'shell');
    await select('offline');
    await checkAvailabilityArt('offline');
    await screenshot('my-money-offline-375.png');
    await act('myMoneyRetry');
    assert.deepEqual(errors, []);
    console.log('PASS My money and wallet history on desktop and mobile, including the history sheet at 320 × 650.');
    return;
  }
  if (process.argv.includes('--swap-scenarios')) {
    await cdp('Page.navigate', {url:address + '3.3.0/'});
    const ready = () => until(() => evaluate('!!document.getElementById("openSwap") && !document.getElementById("loading")'), 'shell');
    const hidden = () => evaluate('document.getElementById("swapScenarios").hidden');
    const open = () => openScenario('openSwap');
    const select = id => click(`[data-swap-preview="${id}"]`, 'shell');
    const body = () => wallet('document.getElementById("phone").innerText');
    const preview = async (id, check) => {
      await select(id);
      assert.match(await body(), check, id);
    };
    const balances = () => wallet('({tokens:W_ALL.ya.tok, count:S.walletConversions?.length || 0})');
    await ready();
    assert.equal(await hidden(), true);
    await open();
    await state('walletConvert');
    assert.equal(await hidden(), false);
    const initial = await balances();
    await preview('default', /Confirm Swap/);
    assert.equal(await wallet('document.querySelector("#wr-convert-amount").value'), '');
    await preview('picker', /Select a token/);
    await preview('no-results', /No (tokens|results)/i);
    await preview('reverse', /Send Exactly/);
    assert.equal(await wallet('S.walletConvertDraft.from'), 'USDC');
    await preview('invalid-pair', /Choose two different supported assets/);
    await select('unavailable');
    await appState('activate');
    assert.equal(await hidden(), true);
    assert.match(await app('document.getElementById("phone").innerText'), /Identity Confirmed!/);
    await appAct('actPick', '[data-k="ext"]');
    assert.equal(await app('document.querySelector("[data-act=actPickGo]").textContent.trim()'), 'Connect Wallet');
    await appAct('back');
    assert.equal(await hidden(), false);
    await preview('precision', /supported decimal places/);
    await preview('too-small', /large enough/);
    await preview('low-balance', /not enough available balance/);
    await preview('max', /Confirm Swap/);
    assert.equal(await wallet('document.querySelector("#wr-convert-amount").value'), '57');
    await preview('loading', /Getting quote/);
    await pause(750);
    assert.match(await body(), /Getting quote/);
    await preview('ready', /Refreshing in/);
    assert.deepEqual(await wallet('Array.from(document.querySelectorAll(".wr-swap-quote dt"), el => el.innerText)'),
      ['Network', 'Converted by', 'Rate', 'Gas fee', 'Refreshing in']);
    await act('walletConvertEdit');
    assert.equal(await wallet('document.activeElement.id'), 'wr-swap-entry');
    await act('walletAmountKey', '[data-key="clear"]');
    await act('walletAmountKey', '[data-key="2"]');
    await click('button[data-act=walletAmountCancel]');
    assert.equal(await wallet('document.querySelector("#wr-convert-amount").value'), '4');
    await act('walletConvertEdit');
    await act('walletAmountKey', '[data-key="delete"]');
    await act('walletAmountKey', '[data-key="3"]');
    await act('walletAmountDone');
    await until(async () => await wallet('document.querySelector("[data-convert-estimate]").textContent === "3"'), 'edited quote');
    await preview('expired', /quote has expired/);
    await act('walletSwapQuote');
    await until(async () => /Refreshing in/.test(await body()), 'refreshed quote');
    await preview('changed', /quote expired or the payment amount changed/);
    await preview('quote-error', /Could not get a quote/);
    await act('walletSwapQuote');
    await until(async () => /Refreshing in/.test(await body()), 'quote retry');
    await preview('processing', /Swapping tokens/);
    await pause(1900);
    assert.match(await body(), /Swapping tokens/);
    await preview('swap-error', /Swap failed/);
    assert.deepEqual(await balances(), initial);
    await act('walletConvertConfirm');
    await state('walletConvertReceipt');
    await open();
    await preview('success', /Swapped/);
    assert.equal(await hidden(), true);
    assert.equal(await evaluate('document.activeElement.id'), 'openSwap');
    assert.equal((await balances()).count, initial.count + 1);
    assert.equal(await wallet('!!document.querySelector(".tr-actions")'), false);
    const hash = await wallet('S.walletConversions[0].hash');
    assert.match(hash, /^0x[0-9a-f]{64}$/);
    assert.match(await body(), /Tx hash\s+Demo/);
    await click('[aria-label="Copy transaction hash"]');
    assert.equal(await wallet('navigator.clipboard.readText()'), hash);
    assert.ok(await wallet('document.querySelector(".tr-tools").dataset.receipt.includes(S.walletConversions[0].hash)'));
    await open();
    assert.deepEqual(await balances(), initial);
    await preview('payment', /Ringgit needed/);
    await act('walletConvertConfirm');
    await state('walletConvertReceipt');
    await act('walletConvertContinue');
    await state('confirm');
    await open();
    await preview('payment-funded', /Continue to payment/);
    await act('walletConvertContinue');
    await state('confirm');
    await open();
    await select('payment-top-up');
    await state('walletTopUp');
    assert.equal(await hidden(), true);
    await open();
    await preview('payment-expired', /Scan again/);
    await act('walletPaymentRescan');
    await state('scan');
    assert.equal(await hidden(), true);
    assert.deepEqual(await balances(), initial);
    await click('[data-s="tier"][data-v="free"]', 'shell');
    await jump('home');
    await frame('youlong');
    assert.equal(await wallet('!!document.querySelector(".wr-qa6 [data-act=walletConvertOpen]")'), false);
    await act('walletMoneyOpen');
    await act('wOpen', '[data-id="ya"]');
    await act('walletConvertOpen');
    await state('walletConvert');
    assert.equal(await hidden(), false);
    await act('back');
    assert.equal(await hidden(), true);

    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    const drawer = async () => { await click('#fab', 'shell'); await pause(300); };
    await drawer();
    await open();
    assert.equal(await evaluate('document.activeElement.id'), 'fab');
    await drawer();
    assert.equal(await evaluate(`(() => {
      const panel = document.getElementById('panel');
      return panel.scrollWidth <= panel.clientWidth && [...document.querySelectorAll('[data-swap-preview]')]
        .every(button => button.getBoundingClientRect().height >= 44);
    })()`), true, 'Drawer fits horizontally and has 44 px scenario targets');
    await select('ready');
    assert.equal(await evaluate('document.querySelector("#panel").classList.contains("open")'), false);
    assert.match(await body(), /Refreshing in/);
    await cdp('Emulation.setDeviceMetricsOverride', {width:352, height:769, deviceScaleFactor:1, mobile:true});
    await drawer();
    await select('unavailable');
    await appState('activate');
    const activationLayout = await app(`(() => {
      const card = document.querySelector('.actcs');
      const image = document.querySelector('#phone .scroll img');
      return {options:card.children.length, image:image.complete && image.naturalWidth > 0,
        gap:document.querySelector('#phone .cta').getBoundingClientRect().top - card.getBoundingClientRect().bottom};
    })()`);
    await screenshot('swap-wallet-required-352.png');
    assert.equal(activationLayout.options, 2);
    assert.equal(activationLayout.image, true);
    assert.equal(activationLayout.gap >= 0, true, JSON.stringify(activationLayout));
    await appAct('back');
    await drawer();
    await select('success');
    await state('walletConvertReceipt');
    assert.equal(await wallet(`(() => {
      const content = document.querySelector('.tr-content');
      const footer = document.querySelector('.tr-footer');
      const label = content.querySelector('.tr-row dt');
      return content.scrollWidth <= content.clientWidth && footer.getBoundingClientRect().bottom <= innerHeight &&
        label.getBoundingClientRect().height < 20 &&
        document.querySelectorAll('.tr-tools button').length === 2;
    })()`), true, 'Swap receipt fits with single-line payment labels and both footer actions');
    await screenshot('swap-receipt-352.png');
    await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:844, deviceScaleFactor:1, mobile:true});
    await drawer();
    await click('#resetAll', 'shell');
    await pause(300);
    await ready();
    assert.equal(await hidden(), true);
    await drawer();
    await selectVersion('3.2.0/');
    await until(() => evaluate('location.pathname.endsWith("/3.2.0/") && !document.getElementById("loading")'), '3.2.0 version link');
    assert.equal(await evaluate('!!document.getElementById("openSwap")'), false);
    assert.deepEqual(errors, []);
    console.log('SWAP scenario panel checks passed at 1440 × 1024, 375 × 844, and 352 × 769. Screenshots:', temp);
    return;
  }
  if (process.argv.includes('--convert')) {
    const ready = () => until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), 'prototype');
    await cdp('Page.navigate', {url:address + '3.3.0/'});
    await ready();
    await click('[data-s="kyc"][data-v="approved"]', 'shell');
    await click('[data-s="wallet"][data-v="active"]', 'shell');
    await click('[data-s="tier"][data-v="free"]', 'shell');
    await jump('home');
    await frame('youlong');
    assert.equal(await wallet(`(() => {
      const previous = S.walletTopUpAssets;
      S.walletTopUpAssets = {USDT:-55, DAI:-23};
      try { return A.walletPaymentFunding({wallet:'ya', key:'USD'}, 10); }
      finally { S.walletTopUpAssets = previous; }
    })()`), null, 'Two USD tokens cannot be combined to fund one payment');
    const setField = (id, value, event) => wallet(`(() => { const el = document.getElementById('${id}'); el.value = '${value}'; el.dispatchEvent(new Event('${event}', {bubbles:true})); })()`);
    assert.equal(await wallet('!!document.querySelector(".wr-qa6 [data-act=walletConvertOpen]")'), false);
    await act('walletMoneyOpen');
    await act('wOpen', '[data-id="ya"]');
    await act('walletConvertOpen');
    await state('walletConvert');
    const pickToken = async (field, token) => {
      await click('#wr-convert-' + field);
      await setField('wr-swap-search', token, 'input');
      await click(`[data-act="walletConvertPick"][data-token="${token}"]`);
    };
    await pickToken('from', 'USDT');
    await pickToken('to', 'USDC');
    const quoteReady = () => until(() => wallet("!!document.querySelector('[data-act=walletConvertConfirm]:not([aria-disabled])')"), 'swap quote');
    await setField('wr-convert-amount', '4.0000001', 'input');
    assert.equal(await wallet('document.querySelector(".wr-swap-quote dl").getAttribute("aria-busy")'), 'true');
    await until(() => wallet('!S.walletConvertDraft.loadingQuote'), 'invalid quote settled');
    assert.equal(await wallet('document.querySelector("[data-act=walletConvertConfirm]").getAttribute("aria-disabled")'), 'true');
    await setField('wr-convert-amount', '4', 'input');
    await quoteReady();
    assert.match(await wallet('document.querySelector("[data-swap-validity]").textContent'), /0:00:(30|29)/);
    assert.equal(await wallet('document.querySelector("[data-convert-estimate]").textContent'), '4');
    await wallet('S.walletConvertDraft.quote.expires = 0; render()');
    assert.equal(await wallet('S.walletConversions?.length || 0'), 0);
    assert.match(await wallet('document.querySelector("[data-swap-validity]").textContent'), /quote has expired/);
    await act('walletSwapQuote');
    await quoteReady();
    await screenshot('wallet-swap-quote.png');
    await act('walletConvertConfirm');
    assert.equal(await wallet('!!document.querySelector("#phone > .transaction-screen .tx-art")'), true);
    await state('walletConvertReceipt');
    assert.equal(await wallet('W_ALL.ya.tok.USDT'), 53);
    assert.equal(await wallet('W_ALL.ya.tok.USDC'), 4);
    await click('.tr-header [data-act="back"]');
    await act('back');
    await act('walletScanHistory');
    await act('txOpen', '[data-id^="convert-"]');
    await state('walletConvertReceipt');
    await jump('home');
    await frame('youlong');

    const scan = async digits => {
      await act('nav', '[data-to="scan"]');
      await act('sheet', '[data-s="scanSim"]');
      await act('scanAs', '[data-k="duit"]');
      for (const key of digits) await act('kp', `[data-k="${key}"]`);
    };
    const lowerBalance = () => wallet('S.scanTopUpCents = (S.scanTopUpCents || 0) + Math.round((5 - bal()) * 100); render()');
    await lowerBalance();
    await scan('25');
    await act('walletPaymentConvert');
    await state('walletConvert');
    await quoteReady();
    await screenshot('convert-pay-quote.png');
    await act('walletConvertConfirm');
    await state('walletConvertReceipt');
    assert.equal(await wallet('S.scanPayments?.length || 0'), 0);
    await act('walletConvertContinue');
    await state('confirm');
    const credited = await wallet('bal()');
    assert.ok(credited >= 26.5);
    await wallet("scen.scanResult = 'fail'");
    await act('walletPaymentGo');
    await state('scanReceipt');
    assert.equal(await wallet('walletScanRecord().status'), 'Failed');
    assert.equal(await wallet('bal()'), credited);
    await wallet("scen.scanResult = 'pending'");
    await act('walletScanRetry');
    await act('walletPaymentGo');
    await state('scanReceipt');
    assert.equal(await wallet('walletScanRecord().status'), 'Pending');
    await act('walletScanCheck');
    assert.equal(await wallet('walletScanRecord().status'), 'Completed');
    assert.equal(await wallet('S.walletConversions.length'), 2);
    assert.equal(await wallet('bal()'), Math.round((credited - 26.5) * 100) / 100);
    await jump('home');
    await lowerBalance();
    await scan('25');
    await act('walletPaymentTopUp');
    await state('walletTopUp');
    await act('walletTopUpCurrency', '[data-key="USD"]');
    await act('walletTopUpMethod', '[data-method="card"]');
    await frame('topcard');
    assert.ok(await wallet('Number(S.walletTopUp.amount) > 0'));
    await act('sheet', '[data-s="walletTopUpConfirm"]');
    await act('walletTopUpConfirm');
    await state('walletTopUpDone');
    await act('walletReferenceTopUpDone');
    await act('walletPaymentConvert');
    await pickToken('from', 'USDC');
    await quoteReady();
    await act('walletConvertConfirm');
    await state('walletConvertReceipt');
    await wallet('S.pay.expires = 0; render()');
    await act('walletPaymentRescan');
    await state('scan');
    assert.equal(await wallet('S.walletConversions.length'), 3);
    assert.equal(await wallet('S.scanPayments.length'), 2);
    await jump('home');
    await frame('youlong');
    await cdp('Emulation.setDeviceMetricsOverride', {width:375,height:850,deviceScaleFactor:1,mobile:true});
    await act('walletMoneyOpen');
    await act('wOpen', '[data-id="ya"]');
    await act('walletConvertOpen');
    await screenshot('wallet-convert-375.png');
    await click('#wr-convert-from');
    await screenshot('wallet-token-picker-375.png');
    assert.equal(await wallet(`(() => {
      const [held, other] = document.querySelectorAll('.wr-swap-group');
      const values = group => Array.from(group.querySelectorAll('[data-token]'), row => {
        const token = row.dataset.token;
        return (wToks(W_ALL.ya).find(([asset]) => asset === token)?.[1] || 0) * RATE[token];
      });
      const balances = values(held);
      return balances.length > 1 && balances.every((value, index) => value > 0 && (!index || balances[index - 1] >= value))
        && values(other).every(value => value <= 0);
    })()`), true);
    await setField('wr-swap-search', 'no matching token', 'input');
    assert.equal(await wallet('document.querySelector("[data-swap-empty]").hidden'), false);
    await act('walletConvertPickerClose');
    assert.equal(await wallet('document.activeElement.id'), 'wr-convert-from');
    assert.ok(await wallet(`(() => {
      const content = document.querySelector('.wr-convert-content');
      return content.scrollWidth <= content.clientWidth && document.querySelector('#wr-convert-from').offsetHeight >= 44;
    })()`));
    await act('back');
    await state('wDetail');
    await act('back');
    await state('wallets');
    await wallet('scen.wl = "ya,mm,okx"; render()');
    await act('wOpen', '[data-id="okx"]');
    assert.equal(await wallet('document.querySelector(".wr-wallet-actions [data-act=walletConvertOpen]").dataset.wallet'), 'okx');
    await act('back');
    await act('wOpen', '[data-id="mm"]');
    const youAppBeforeExternalSwap = await wallet('W_ALL.ya.tok');
    await act('walletConvertOpen');
    await state('walletConvert');
    assert.match(await wallet('document.querySelector(".wr-convert-content").textContent'), /MetaMask/);
    await pickToken('from', 'USDC');
    await setField('wr-convert-amount', '2', 'input');
    await quoteReady();
    await act('walletConvertConfirm');
    await state('walletConvertReceipt');
    assert.equal(await wallet('S.walletConversions[0].wallet'), 'mm');
    assert.equal(await wallet('wToks(W_ALL.mm).find(([token]) => token === "USDC")[1]'), 408);
    assert.deepEqual(await wallet('W_ALL.ya.tok'), youAppBeforeExternalSwap);
    await act('back');
    await state('wDetail');
    assert.match(await wallet('document.querySelector(".wr-wallet-history").textContent'), /Swap USDC to MYRT/);
    assert.deepEqual(errors, []);
    console.log(`PASS 3.3.0 Convert, one-balance funding, quote expiry, History, failed and pending payments, Top Up to Convert, expired QR and 375px layout. Screenshots: ${temp}`);
    return;
  }

  await cdp('Page.navigate', {url:address});
  const ready = () => until(() => evaluate(`!document.getElementById('loading') && !!document.getElementById('w2')?.contentWindow.__state`), 'prototype');
  await ready();
  await appState('welcome');
  assert.equal(await evaluate(`document.querySelector('iframe.on').id`), 'a30');
  await click('[data-s="kyc"][data-v="rejected"]', 'shell');
  assert.equal(await wallet('__state().kyc'), 'rejected');
  await jump('start');
  await appState('splash');
  await appState('welcome');
  let timeOrigin = await evaluate('performance.timeOrigin');
  await cdp('Page.reload');
  await until(() => evaluate(`performance.timeOrigin !== ${timeOrigin}`), 'new document after refresh');
  await ready();
  await appState('welcome');
  assert.equal(await app('__state().kyc'), 'rejected');
  timeOrigin = await evaluate('performance.timeOrigin');
  await click('#resetAll', 'shell');
  await until(() => evaluate(`performance.timeOrigin !== ${timeOrigin}`), 'new document after Reset');
  await ready();
  await appState('welcome');
  assert.equal(await app('__state().kyc'), 'approved');
  assert.equal(await wallet('__state().tier'), 'svip');
  await cdp('Page.navigate', {url:address + '?app=app30&jump=apHistory:empty'});
  await ready();
  await appState('aplist');
  assert.equal(await app('S.apHideHistorySamples'), true);

  await jump('topup');
  await state('walletTopUp');
  await act('back');
  await until(() => evaluate(`document.querySelector('iframe.on').id === 'a30'`), 'Back to App 3.0');
  await appState('discover');
  await jump('gInvite');
  await appState('ginvite');
  await jump('products');
  await appState('chat');
  assert.equal(await app('S.conv'), 'g-products');
  await until(() => app(`(() => {
    const scroll = document.getElementById('chatScroll');
    return scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 2;
  })()`), 'initial chat scroll');
  const voice = '[data-act="vPlay"][data-id="yp-voice"]';
  await app(`document.querySelector(${JSON.stringify(voice)}).scrollIntoView({block:'center'})`);
  const top = await app(`document.getElementById('chatScroll').scrollTop`);
  assert.ok(top > 0, 'voice note is viewed below the top of the chat');
  await click(voice, 'app', false);
  await until(() => app(`S.vplay?.p > 0 && !S.vplay.paused`), 'voice playback');
  assert.equal(await app(`document.getElementById('chatScroll').scrollTop`), top);
  await click(voice, 'app', false);
  assert.equal(await app('S.vplay.paused'), true);
  await click(voice, 'app', false);
  await pause(180);
  assert.equal(await app('S.vplay.paused'), false);
  assert.equal(await app(`document.getElementById('chatScroll').scrollTop`), top);
  await app('clearInterval(timers.vp); S.vplay = null;');
  await appAct('chatMenu');
  await appAct('cmVideo');
  await until(() => app(`S.call?.kind === 'video'`), 'group video call');
  await appAct('cxCallEnd');
  assert.equal(await app('Boolean(S.call)'), false);

  await jump('actMine');
  await appState('actmine');
  await jump('actJoinDemo');
  await appState('exp');
  await click('[data-s="wallet"][data-v="off"]', 'shell');
  await jump('apChat');
  await appState('chat');
  const openChatPacketForm = async () => {
    await appAct('cAttach');
    await appAct('apAttach');
    await appAct('apNewCtx');
  };
  await openChatPacketForm();
  await appState('activate');
  assert.match(await app(`document.querySelector('.actcs').textContent`), /Create YouApp wallet/);
  await appAct('back', '[aria-label="Back"]');
  await appState('chat');
  assert.equal(await app('S.conv'), 'c-lara');
  await openChatPacketForm();
  await appState('activate');
  await appAct('actPickGo');
  for (const digit of '123456') await appAct('key2', `[data-k="${digit}"]`);
  await appState('walletActive');
  await appAct('walletDone', '[aria-label="Back"]');
  await appState('apform');
  assert.match(await app(`document.querySelector('.rp20-title').innerText`), /To Lara/);

  await click('[data-s="wallet"][data-v="reconnect"]', 'shell');
  await jump('apChat');
  await appState('chat');
  assert.ok(await app(`!!document.querySelector('.cbar2 [data-act="recStart"]')`));
  assert.equal(await app(`!!document.querySelector('.cbar2 [data-act="apNewCtx"]')`), false);
  const walletStart = await wallet('bal()');
  await appAct('apTap', '[data-tok="apLaraLucky"]');
  await appState('activate');
  assert.equal(await app(`document.querySelector('#phone h1').textContent`), 'Wallet Session Expired');
  await appAct('actPickGo');
  for (const digit of '123456') await appAct('key2', `[data-k="${digit}"]`);
  await appAct('pin7Confirm');
  await appState('aprecv');
  assert.equal(await app('S.apTok'), 'apLaraLucky');
  await appAct('apOpenIt');
  assert.equal(await app(`document.querySelector('[data-act="apOpenIt"]')?.disabled`), true);
  assert.ok(await app(`document.querySelector('.rp20-opened')?.src.split('?')[0].endsWith('red-opening.svg')`));
  await app('A.apOpenIt()');
  await until(() => app(`!!document.querySelector('.apreceive-result')`), 'Lara red packet claim');
  const balanceDelta = () => evaluate('YouAppPrototypeWallet.redPacketDelta()');
  const prize = await balanceDelta();
  assert.ok(prize >= 100 && prize <= 1000 && prize % 100 === 0);
  assert.equal(await wallet('bal()'), (Math.round(walletStart * 100) + prize) / 100);
  await until(() => app(`document.querySelector('[data-ap-payout]').textContent === (${prize} / 100).toFixed(2)`), 'final payout after the count-up');
  const messagesBeforeThanks = await app(`C6().convs.find(c => c.id === 'c-lara').msgs.length`);
  await appAct('apThanks');
  await appState('chat');
  assert.match(await app('S.ctext'), /Thank you for the red packet/);
  assert.equal(await app(`C6().convs.find(c => c.id === 'c-lara').msgs.length`), messagesBeforeThanks);
  await jump('apRecv:lucky');
  await appState('aprecv');
  assert.equal(await app(`!!document.querySelector('[data-act="apOpenIt"]')`), false);
  assert.equal(await balanceDelta(), prize);
  await appAct('apReturnGift');
  await appState('apform');
  assert.match(await app(`document.querySelector('.rp20-title').textContent`), /To Lara/);

  await jump('apNew');
  await appState('apform');
  assert.equal(await app('S.apf.type'), 'lucky');
  assert.equal(await app(`document.querySelector('label[for="apAmt"]').textContent`), 'Total');
  assert.match(await app(`document.querySelector('.rp20-wallet').innerText`), /YouWallet · RM[\d,.]+/);
  await click('#apAmt', 'app');
  await cdp('Input.insertText', {text:'10'});
  const packetDraft = await app('JSON.stringify(S.apf)');
  const connectedWallets = await wallet('scen.wl');
  await wallet("scen.wl = 'ya,mm'");
  await appAct('apChangeWallet');
  assert.match(await app(`document.querySelector('.rp20-wallet-option:disabled').innerText`), /MetaMask[\s\S]*Unavailable for Red Packet/);
  const addPacketWallet = async () => {
    await appAct('apAddWallet');
    await until(() => wallet("S.screen === 'walletConnect' && S.hist.at(-1) === '__back'"), 'packet wallet connection');
  };
  const packetPicker = async () => {
    await until(() => evaluate('document.querySelector("iframe.on").id === "a30"'), 'return to packet');
    assert.equal(await app('S.sheet'), 'apWallet');
    assert.equal(await app('JSON.stringify(S.apf)'), packetDraft);
  };
  await addPacketWallet();
  await act('back');
  await packetPicker();
  await addPacketWallet();
  await act('walletConnectProvider', '[data-id="okx"]');
  await state('mwWait');
  await act('mwApprove');
  await state('wVerify');
  await act('wSign');
  await state('mwWait');
  await act('mwApprove');
  await state('wConnected');
  await act('wConnDone');
  await packetPicker();
  assert.match(await app(`[...document.querySelectorAll('.rp20-wallet-option:disabled')].at(-1).innerText`), /OKX Wallet/);
  await appAct('apWalletDone', '.rp20-wallet-option');
  assert.equal(await app('S.sheet'), null);
  await wallet(`scen.wl = ${JSON.stringify(connectedWallets ?? 'ya')}; saveScen()`);
  await appAct('apMessage', '[data-v="0"]');
  const themeColors = new Set();
  for (const theme of ['raya', 'deepavali', 'birthday', 'youapp', 'red']) {
    await appAct('apTheme', `[data-v="${theme}"]`);
    await until(() => app(`document.querySelector('.rp20-preview .rp20-packet')?.naturalWidth > 0`), `${theme} envelope artwork`);
    assert.ok(await app(`document.querySelector('.rp20-preview .rp20-packet').src.split('?')[0].endsWith('${theme}-packet.svg')`));
    assert.equal(await app(`document.querySelector('[data-act="apTheme"][aria-pressed="true"]').dataset.v`), theme);
    const colors = await app(`(() => {
      const style = selector => getComputedStyle(document.querySelector(selector));
      return [style('.ap-modes [aria-pressed="true"]').backgroundImage,
        style('.rp20-presets [aria-pressed="true"]').backgroundImage,
        style('.rp20-presets [aria-pressed="false"]').backgroundColor,
        style('.ap-modes').backgroundColor, style('[data-act="apNext"]').backgroundImage];
    })()`);
    assert.match(colors[0], /^linear-gradient/);
    assert.equal(colors[0], colors[1]);
    assert.equal(colors[0], colors[4]);
    assert.equal(colors[2], colors[3]);
    themeColors.add(colors[0]);
  }
  assert.equal(themeColors.size, 5);
  for (const mode of ['random', 'equal', 'lucky']) {
    await appAct('apType', `[data-v="${mode}"]`);
    assert.equal(await app(`!!document.getElementById('apCount')`), mode !== 'lucky');
    assert.equal(await app(`document.getElementById('apAmtCurrency').textContent`), 'RM');
  }
  await click('#apAmt', 'app');
  await cdp('Input.insertText', {text:'10'});
  await appAct('apEditMessage');
  await app(`window.qaMessageField = document.getElementById('apMsg'); true`);
  await app(`window.qaMessageField.select()`);
  await cdp('Input.insertText', {text:'See you on Friday!'});
  await app(`window.qaMessageField.setSelectionRange(11, 11); true`);
  await cdp('Input.insertText', {text:'a sunny '});
  const draft = 'See you on a sunny Friday!';
  assert.deepEqual(await app(`(() => {
    const field = document.getElementById('apMsg');
    return [field === window.qaMessageField, field === document.activeElement, field.selectionStart, field.value, document.getElementById('apMsgCount').textContent];
  })()`), [true, true, 19, draft, draft.length + '/50']);
  await appAct('apEditMessage');
  assert.equal(await app(`document.querySelector('.rp20-message-draft').textContent`), draft);
  await appAct('apEditMessage');
  assert.equal(await app(`document.activeElement.value`), draft);
  await cdp('Input.dispatchKeyEvent', {type:'keyDown', key:'Enter', code:'Enter', windowsVirtualKeyCode:13});
  await cdp('Input.dispatchKeyEvent', {type:'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13});
  assert.equal(await app(`document.activeElement.textContent`), 'Edit message');
  await appAct('apMessage', '[data-v="1"]');
  assert.equal(await app(`document.getElementById('apMsg').value`), '恭喜发财');
  assert.equal(await app(`document.querySelector('[data-act="apMessage"][data-v="1"]').getAttribute('aria-pressed')`), 'true');
  await appAct('apExpiryOptions');
  await appAct('apForever');
  await appAct('apDur', '[data-v="custom"]');
  await click('#apDays', 'app');
  await cdp('Input.insertText', {text:'3'});
  assert.match(await app(`document.querySelector('[data-act="apExpiryOptions"]').innerText`), /after 3 days/);
  await appAct('apExpUnit', '[data-v="hours"]');
  await click('#apDays', 'app');
  await cdp('Input.insertText', {text:'2'});
  assert.match(await app(`document.querySelector('[data-act="apExpiryOptions"]').innerText`), /after 2 hours/);
  await appAct('apNext');
  assert.match(await app(`document.querySelector('.ap2-pin').innerText`), /2 hours/);
  for (const digit of '123456') await appAct('key2', `[data-k="${digit}"]`);
  await appAct('pin7Confirm');
  await appState('apdone');
  assert.equal(await balanceDelta(), prize - 1000);
  await appAct('apDetail');
  await appState('apdet');
  await appAct('apCancelAsk');
  await appAct('apCancelOk');
  assert.equal(await balanceDelta(), prize);
  assert.equal(await wallet('bal()'), (Math.round(walletStart * 100) + prize) / 100);

  await jump('products');
  await appState('chat');
  assert.equal(await app(`!!document.querySelector('.cbar2 [data-act="apNewCtx"]')`), false);
  await appAct('cAttach');
  await appAct('apAttach');
  await appAct('apNewCtx');
  await appState('apform');
  assert.equal(await app(`document.querySelector('.rp20-title b').textContent`), 'Create packet');
  assert.equal(await app(`document.querySelector('.rp20-recipient-name').textContent`), 'To YouApp Products');
  assert.equal(await app(`!!document.querySelector('.rp20-recipient-count')`), false);
  assert.equal(await app(`!!document.getElementById('apCount')`), false);
  await appAct('apTheme', '[data-v="raya"]');
  await appAct('apType', '[data-v="random"]');
  assert.equal(await app(`document.getElementById('apCount').value`), '3');
  assert.equal(await app(`document.querySelector('[data-act="apStep"][data-d="1"]').getAttribute('aria-disabled')`), 'true');
  await click('#apCount', 'app');
  await app(`document.getElementById('apCount').select()`);
  await cdp('Input.insertText', {text:'4'});
  assert.match(await app(`document.getElementById('apCountError').innerText`), /3 people/);
  await click('#apCount', 'app');
  await app(`document.getElementById('apCount').select()`);
  await cdp('Input.insertText', {text:'3'});
  await appAct('apType', '[data-v="equal"]');
  await appAct('apStep', '[data-d="-1"]');
  assert.equal(await app(`document.querySelector('.rp20-recipient-count').textContent`), '2 recipients');
  await click('#apAmt', 'app');
  await cdp('Input.insertText', {text:'4'});
  assert.match(await app(`document.querySelector('[data-act="apNext"]').innerText`), /RM8\.00/);
  await appAct('apNext');
  assert.match(await app(`document.querySelector('.ap2-pin').innerText`), /To YouApp Products[\s\S]*Equal split · 2 people/);
  for (const digit of '123456') await appAct('key2', `[data-k="${digit}"]`);
  await appAct('pin7Confirm');
  await appState('apsending');
  await appState('chat');
  assert.equal(await app('S.conv'), 'g-products');
  assert.equal(await app(`document.querySelectorAll('.rp-chat-card[data-tok="' + S.apTok + '"]').length`), 1);
  assert.ok(await app(`document.querySelector('.rp-chat-card[data-tok="' + S.apTok + '"] img')?.src.split('?')[0].endsWith('raya-packet.svg')`));
  assert.equal(await balanceDelta(), prize - 800);
  await jump('apHistory');
  await appState('aplist');
  await appAct('apDetail', '[data-tok="apMineRandomFull"]');
  assert.ok(await app(`!!document.querySelector('.rp20-winner img[alt="Luckiest"]')`));
  for (const [scenario, title] of [['notfound', 'not found'], ['ended', 'expired'], ['full', 'fully claimed']]) {
    const route = 'apRecv:' + scenario;
    await cdp('Page.navigate', {url:address + '?app=app30&jump=' + route});
    await until(() => evaluate(`new URLSearchParams(location.search).get('jump') === ${JSON.stringify(route)}`), route);
    await ready();
    await appState('aprecv');
    assert.match(await app(`document.querySelector('.rp20-state-card h2').textContent`), new RegExp(title));
    assert.equal(await balanceDelta(), 0);
  }
  console.log('PASS startup, routing, chat and Activity checks, five Red Packet themes, custom expiry, group delivery, claim and refund');

  await cdp('Page.navigate', {url:address + '3.4.0/'});
  await ready();
  await appState('welcome');
  await click('[data-s="kyc"][data-v="approved"]', 'shell');
  await click('[data-s="wallet"][data-v="active"]', 'shell');
  await click('[data-s="tier"][data-v="free"]', 'shell');
  await click('[data-j="home"]', 'shell');
  await frame('youlong');
  assert.match(await wallet(`document.getElementById('phone').innerText`), /YouWallet Balance/);
  assert.equal(await wallet(`getComputedStyle(document.querySelector('.wr-currency-stack')).flexDirection`), 'row');
  assert.equal(await wallet(`getComputedStyle(document.querySelector('.ist b')).color`), 'rgb(30, 16, 80)');
  const profileLayout = await wallet(`(() => {
    const card = document.querySelector('.prof');
    const interests = card.nextElementSibling;
    return {
      belowCard: interests?.matches('.pas') && !interests.nextElementSibling,
      interests: [...interests?.querySelectorAll('span') || []].map(chip => chip.textContent),
      source: window.parent.document.getElementById('a30').contentWindow.__walletProfile().interests,
      hasBadge: !!card.querySelector('.wr-profile-name + svg'),
      hasPaidCheck: !!document.querySelector('.tx .rt small svg'),
    };
  })()`);
  assert.ok(profileLayout.belowCard && profileLayout.hasBadge && profileLayout.hasPaidCheck);
  assert.ok(profileLayout.interests.length);
  assert.deepEqual(profileLayout.interests, profileLayout.source);
  await screenshot('you-page.png');
  await act('balEye');
  assert.equal(await wallet(`document.querySelector('.bal .amt b').textContent`), '••••');
  await act('balEye');
  await click('.wr-booking [data-act="walletBooking"]');
  await state('walletBooking');
  await act('back');
  await act('walletMoneyOpen');
  await frame('all');
  assert.equal(await wallet(`document.querySelector('.wr-money .adrow')`), null);
  await click('.wr-money .sec [data-act="walletScanHistory"]');
  await state('scanHistory');
  await act('back');
  await frame('all');
  await act('walletCurrencyOpen', '[data-key="USD"]');
  await state('walletCurrency');
  await frame('currency');
  assert.equal(await wallet(`document.querySelector('.wr-asset-total').textContent`), 'US$82.00');
  assert.equal(await wallet(`document.querySelector('.wr-asset-wallet h2').textContent`), 'YouApp Wallet');
  assert.equal(await wallet(`document.querySelector('.wr-asset-row[data-token="USDT"] .wr-asset-value b').textContent`), '57.00 USDT');
  await click('.wr-asset-wallet header button[data-id="ya"]');
  await frame('youappwallet');
  assert.equal(await wallet(`document.querySelector('.wr-wallet-detail .ttl').textContent`), 'YouApp Wallet');
  assert.match(await wallet(`document.querySelector('.wr-wallet-summary .wr-asset-summary-top > span').textContent`), /Main/);
  assert.equal(await wallet(`document.querySelector('.wr-wallet-summary .wr-asset-total').textContent`), await wallet(`RM(wRM(W_ALL.ya))`));
  await checkWalletAssets('ya');
  assert.equal(await wallet(`document.querySelector('.wr-wallet-main').getAttribute('aria-disabled')`), 'true');
  await checkWalletAddress('ya');
  await screenshot('youapp-wallet-details.png');
  const ewKeep = await wallet(`JSON.stringify({screen:S.screen, hist:S.hist, ew:scen.ew||'off', bal:scen.bal, cents:S.scanTopUpCents||0})`);
  assert.equal(await wallet(`(scen.ew='off', scen.bal='enough', S.sheet=null, S.hist=['home'], S.screen='home', render(), A.bills(), S.sheet)`), 'ewGate');
  assert.equal(await wallet(`(A.ewStart(), S.screen)`), 'ewPhone');
  assert.equal(await wallet(`(S.ewPh.num='12-345 6789', A.ewSend(), 1) && S.ewPh.busy`), true);
  await until(() => wallet(`S.screen === 'ewOtp'`), 'Fiat Wallet phone OTP');
  await wallet(`(S.ewPh.otp='111111', A.ewVerify(), 1)`);
  await until(() => wallet(`S.ewPh.otpErr === true && S.ewPh.tries === 1`), 'wrong OTP rejected');
  await wallet(`(S.ewPh.otp='123456', A.ewVerify(), 1)`);
  await until(() => wallet(`S.screen === 'ewConfirm' && !S.hist.includes('ewPhone')`), 'OTP verified, payment step');
  await wallet(`(A.ewPay(), 1)`);
  await until(() => wallet(`S.screen === 'ewDone'`), 'Fiat Wallet activated');
  assert.equal(await wallet('scen.ew'), 'on');
  assert.ok(await wallet(`!PM.some(p => ['applepay', 'duitnow'].includes(p.k)) && PM.some(p => p.k === 'card')`), 'Card is the only bank or card method');
  assert.ok(await wallet(`walletScanHistory().some(t => t.id === 'ew-fee' && t.v === -50)`), 'Opening fee in history');
  assert.match(await wallet(`document.querySelector('#phone [data-act="ewResume"]').textContent`), /Continue to Bill Payment/);
  assert.equal(await wallet(`(A.ewResume(), S.screen)`), 'bills');
  await wallet(`(() => { const k = ${ewKeep}; scen.ew = k.ew; scen.bal = k.bal; S.scanTopUpCents = k.cents; S.ewFeeAt = null; S.ewTx = []; S.sheet = null; S.hist = k.hist; S.screen = k.screen; saveScen(); render(); return 1; })()`);
  await act('back');
  await act('back');
  await act('nav', '[data-to="walletConnect"]');
  await frame('connect');
  await act('walletConnectProvider', '[data-id="mm"]');
  await state('mwWait');
  await act('mwApprove');
  await state('wVerify');
  await act('wSign');
  await act('mwApprove');
  await state('wConnected');
  await act('wConnDone');
  await frame('connect');
  await act('back');
  await frame('all');
  assert.deepEqual(await wallet(`(() => {
    const rail = document.querySelector('.wx');
    /* Recent starts with the sample red packets (newest), shown as credits with their own icon */
    const topUp = document.querySelector('.tx[data-id^="ap-c-"]');
    return {
      scrolls: getComputedStyle(rail).overflowX === 'auto',
      hidesScrollbar: getComputedStyle(rail).scrollbarWidth === 'none',
      topUpIcon: !!topUp.querySelector('.wr-transaction-icon svg'),
      topUpCredit: topUp.querySelector('.rt b').classList.contains('pos'),
      nextTransaction: topUp.nextElementSibling?.dataset.id.startsWith('ap-') ? 'red packet' : topUp.nextElementSibling?.dataset.id,
      hasBanner: !!document.querySelector('.wr-money .adrow'),
    };
  })()`), {scrolls:true, hidesScrollbar:true, topUpIcon:true, topUpCredit:true, nextTransaction:'red packet', hasBanner:false});
  await click('.wx [data-id="mm"]');
  await frame('externalwallet');
  await checkWalletAssets('mm');
  await act('back');
  await frame('all');
  await screenshot('my-money.png');
  await act('walletCurrencyOpen', '[data-key="USD"]');
  await frame('currency');
  await click('.wr-asset-wallet header button[data-id="mm"]');
  await frame('externalwallet');
  await checkWalletAssets('mm');
  await checkWalletAddress('mm');
  await screenshot('metamask-wallet-details.png');
  await checkFullAssetRegistry();
  assert.equal(await wallet(`document.querySelector('[data-reference="externalwallet"]').querySelector('[data-act="xsOpen"], [data-act="wRecvOf"]')`), null);
  await act('walletMainToggle');
  assert.equal(await wallet('wMain().id'), 'mm');
  assert.equal(await wallet(`document.querySelector('[role="switch"]').getAttribute('aria-checked')`), 'true');
  await act('walletDetailSheet', '[data-s="wDisc"]');
  await act('walletSheetClose');
  assert.equal(await wallet(`wIds().includes('mm')`), true);
  await act('walletMainToggle');
  assert.equal(await wallet('wMain().id'), 'ya');
  await act('back');
  await frame('currency');
  await act('back');
  await frame('all');
  await act('back');
  await act('nav', '[data-to="scan"]');
  await frame('scan');
  await act('scanFlash');
  await act('sheet', '[data-s="scanSim"]');
  await act('scanAs', '[data-k="duit"]');
  await frame('pay');
  const initial = await wallet('bal()');
  await act('kp', '[data-k="2"]');
  await act('kp', '[data-k="5"]');
  assert.match(await wallet(`document.querySelector('.paybtn').textContent`), /26\.50/);
  await act('walletPaymentGo');
  await until(() => wallet(`document.querySelector('.transaction-screen')?.dataset.transactionStatus === 'success'`), 'full-screen transaction success');
  assert.equal(await wallet(`document.querySelectorAll('.transaction-screen .tx-art').length`), 1);
  assert.ok(await wallet(`!document.querySelector('[data-reference="celeb"]')`));
  await act('walletScanReceipt');
  await state('scanReceipt');
  assert.ok(await wallet(`document.querySelector('.tr-screen')`));
  assert.equal(await wallet('bal()'), initial - 26.5);
  await act('walletScanClose', '[aria-label="Back"]');
  await frame('youlong');
  await act('nav', '[data-to="scan"]');
  await act('sheet', '[data-s="scanSim"]');
  await act('scanAs', '[data-k="duitFixed"]');
  await frame('pay');
  assert.equal(await wallet(`document.querySelectorAll('.keys').length`), 0);
  await act('walletPaymentPick');
  await frame('coins');
  assert.ok(await wallet(`(() => {
    const view = document.querySelector('.wallet-reference > .scroll').getBoundingClientRect();
    const sheet = document.querySelector('.wr-sheet-screen .sheet').getBoundingClientRect();
    return Math.abs(sheet.bottom - view.bottom) < 1;
  })()`), 'Pay with sheet sits at the bottom of the phone');
  assert.match(await wallet(`document.querySelector('.wr-sheet-screen .sheet').innerText`), /Top up to use/i);
  await act('walletReferenceTopUp', '[data-key="JPY"]');
  await frame('topup');
  assert.equal(await wallet(`document.querySelector('.wr-topup-options [aria-pressed="true"]').dataset.key`), 'JPY');
  await act('back');
  await frame('coins');
  await act('walletPaymentWallet', '[data-id="mm"]');
  await frame('coinsmm');
  await act('walletPaymentSelect', '[data-key="USD"]');
  await frame('payu');
  await act('walletPaymentGo');
  await frame('approve');
  await wallet(`S.walletQuote.expires = Date.now() - 10`);
  await act('walletApprovalPrompt');
  await act('walletQuoteRefresh');
  await act('walletApprovalPrompt');
  await act('walletApprovalConfirm');
  await until(() => wallet(`document.querySelector('.transaction-screen')?.dataset.transactionStatus === 'success'`), 'full-screen transaction success');
  assert.equal(await wallet(`document.querySelectorAll('.transaction-screen .tx-art').length`), 1);
  assert.ok(await wallet(`!document.querySelector('[data-reference="celeb"]')`));
  await act('walletScanReceipt');
  await state('scanReceipt');
  assert.ok(await wallet(`document.querySelector('.tr-screen')`));
  assert.match(await wallet(`document.querySelector('.tr-section').textContent`), /MetaMask/);
  assert.equal(await wallet('bal()'), initial - 26.5);
  await act('walletScanClose', '[aria-label="Back"]');
  await act('walletReferenceTopUp');
  await frame('topup');
  await checkTopUpLayout();
  await act('walletTopUpMethod', '[data-method="fpx"]');
  await frame('topcard');
  for (const key of '100') await act('walletTopUpKey', `[data-k="${key}"]`);
  assert.match(await wallet(`document.querySelector('.paybtn').textContent`), /100\.10/);
  await act('back');
  await act('walletTopUpMethod', '[data-method="card"]');
  await frame('topcard');
  for (const key of '100') await act('walletTopUpKey', `[data-k="${key}"]`);
  assert.match(await wallet(`document.querySelector('.paybtn').textContent`), /102\.00/);
  await act('sheet', '[data-s="walletTopUpConfirm"]');
  await act('walletTopUpConfirm');
  await state('walletTopUpDone');
  assert.equal(await wallet('bal()'), initial + 73.5);
  await act('walletReferenceTopUpDone');
  await frame('youlong');
  await act('walletReferencePlan', '[data-key="svip"]');
  await frame('plans');
  await checkPlanCard('SVIP');
  await click('.seg2 [data-key="free"]');
  await frame('plansfree');
  await checkPlanCard('Free');
  await click('.wr-plan-dots [data-key="vip"]');
  await frame('plansvip');
  await checkPlanCard('VIP');
  await act('walletVipCheckout');
  await state('checkout');
  await act('ckPeriod', '[data-period="y"]');
  await act('back');
  await frame('plansvip');
  await act('back');
  await act('rewards');
  await frame('rew1');
  await act('walletRewardFilter', '[data-key="referrals"]');
  const referralNames = await wallet(`Array.from(document.querySelectorAll('[data-reference="rew1"] .tx b:first-child')).map(el => el.textContent).filter(name => name.startsWith('Referral · '))`);
  assert.ok(referralNames.length && referralNames.every(name => /^Referral · .•••$/u.test(name)));
  await act('walletRewardFilter', '[data-key="cashback"]');
  assert.match(await wallet(`document.querySelector('[data-reference="rew1"]').innerText`), /Cashback ·/);
  await act('nav', '[data-to="invite"]');
  await frame('refer');
  await act('walletReferralFilter', '[data-key="unverified"]');
  await act('back');
  await act('back');
  await act('nav', '[data-to="settings"]');
  await frame('settingslong');
  await act('walletPreference', '[data-key="language"]');
  await act('walletPreferenceSet', '[data-value="Bahasa Melayu"]');
  assert.equal(await wallet(`S.walletPreferences.language`), 'Bahasa Melayu');
  await act('walletSettingInfo', '[data-key="travel"]');
  await act('walletTravelWaitlist');
  await act('walletScanHistory');
  await state('scanHistory');
  await act('txOpen', '[data-id^="scan-topup-"]');
  await state('walletTopUpReceipt');
  await act('back');
  await act('back');
  await frame('settingslong');
  await screenshot('settings.png');
  await act('back');
  await frame('youlong');
  const selectAmount = async () => {
    await act('nav', '[data-to="scan"]');
    await act('sheet', '[data-s="scanSim"]');
    await act('scanAs', '[data-k="duit"]');
    for (const key of '25') await act('kp', `[data-k="${key}"]`);
  };
  const beforeRetry = await wallet('bal()');
  await wallet(`scen.scanResult = 'fail'`);
  await selectAmount();
  await act('walletPaymentGo');
  await state('scanReceipt');
  assert.equal(await wallet(`walletScanRecord().status`), 'Failed');
  assert.equal(await wallet('bal()'), beforeRetry);
  await wallet(`scen.scanResult = 'pending'`);
  await act('walletScanRetry');
  await act('walletPaymentGo');
  await state('scanReceipt');
  assert.equal(await wallet(`walletScanRecord().status`), 'Pending');
  assert.equal(await wallet('bal()'), beforeRetry - 26.5);
  await act('walletScanCheck');
  await until(() => wallet(`document.querySelector('.transaction-screen')?.dataset.transactionStatus === 'success'`), 'pending payment settles');
  await act('txShowDetails');
  await state('scanReceipt');
  assert.ok(await wallet(`document.querySelector('.tr-screen')`));
  assert.equal(await wallet('bal()'), beforeRetry - 26.5);
  await act('walletScanClose', '[aria-label="Back"]');
  await frame('youlong');
  await act('walletMoneyOpen');
  await act('nav', '[data-to="walletConnect"]');
  await frame('connect');
  await act('walletConnectProvider', '[data-id="okx"]');
  await act('mwApprove');
  assert.match(await wallet(`document.getElementById('phone').innerText`), /OKX Wallet/);
  await act('wSign');
  await act('mwApprove');
  await act('wConnDone');
  await frame('connect');
  assert.equal(await wallet(`wIds().includes('okx')`), true);
  await screenshot('connect-wallet.png');
  await act('back');
  await act('back');
  await frame('youlong');
  await click('[data-s="tier"][data-v="vip"]', 'shell');
  await act('walletMoneyOpen');
  await frame('all');
  assert.equal(await wallet(`document.querySelector('.wr-money .adrow')`), null);
  await screenshot('my-money-recent.png');
  await act('walletCurrencyOpen', '[data-key="USD"]');
  await frame('currency');
  assert.deepEqual(await wallet(`(() => {
    const cards = [...document.querySelectorAll('.wr-asset-wallet')];
    return cards.map(card => {
      const buttons = card.querySelectorAll('button');
      const button = buttons[0];
      return {
        id: button.dataset.id,
        headerAction: buttons.length === 1 && button.parentElement.matches('header') && !!button.querySelector('strong + .ico svg'),
        targetSize: button.offsetWidth >= 44 && button.offsetHeight >= 44,
        rowsReadOnly: !card.querySelector('ul [data-act], ul .wr-asset-row > .ico'),
      };
    });
  })()`), ['ya', 'mm', 'okx'].map(id => ({id, headerAction:true, targetSize:true, rowsReadOnly:true})));
  await screenshot('wallet-us-dollar.png');
  await click('.wr-asset-wallet header button[data-id="okx"]');
  await frame('externalwallet');
  await checkWalletAssets('okx');
  await checkWalletAddress('okx');
  await screenshot('okx-wallet-details.png');
  await act('walletMainToggle');
  await act('back');
  await frame('currency');
  await click('.wr-asset-wallet header button[data-id="ya"]');
  await frame('youappwallet');
  await act('walletMainToggle');
  assert.equal(await wallet('wMain().id'), 'ya');
  await act('back');
  await frame('currency');
  await act('back');
  await act('back');
  await frame('youlong');
  const walletScenario = value => click(`[data-s="wallet"][data-v="${value}"]`, 'shell');
  const walletInventory = () => wallet('[wIds(), wMain().id, wList().map(wRM)]');
  const checkReconnectWallet = async name => {
    assert.deepEqual(await app(`Array.from(document.querySelectorAll('.actc .actc-h b'), title => title.textContent)`), [name]);
    assert.equal(await app(`document.querySelector('.actc .okchip').textContent`), 'Main wallet');
    assert.equal(await app(`document.querySelector('button.actc, [data-act="actPick"]')`), null);
  };
  const linkedWallets = await walletInventory();
  await walletScenario('off');
  await jump('home');
  await act('kycStart');
  await appState('activate');
  assert.match(await app(`document.querySelector('.actcs').textContent`), /Create YouApp wallet/);
  await walletScenario('reconnect');
  assert.equal(await app('__state().kyc'), 'approved');
  assert.equal(await app(`document.querySelector('h1').textContent`), 'Wallet Session Expired');
  await checkReconnectWallet('YouApp Wallet');
  await screenshot('wallet-reconnect.png');
  await appAct('actPickGo');
  await appAct('closeOtp2');
  assert.equal(await app('__state().wallet'), 'reconnect');
  const confirmReconnectPin = async () => {
    await appAct('actPickGo');
    for (const digit of '123456') await appAct('key2', `[data-k="${digit}"]`);
    await appAct('pin7Confirm');
    await frame('youlong');
    assert.equal(await app('__state().wallet'), 'active');
  };
  await confirmReconnectPin();
  assert.deepEqual(await walletInventory(), linkedWallets);

  await act('walletMoneyOpen');
  await frame('all');
  await act('walletCurrencyOpen', '[data-key="USD"]');
  await frame('currency');
  await click('.wr-asset-wallet header button[data-id="okx"]');
  await frame('externalwallet');
  await act('walletMainToggle');
  assert.equal(await wallet(`JSON.parse(localStorage.getItem('w2scen')).mainW`), 'okx');
  const externalMainInventory = await walletInventory();
  await walletScenario('reconnect');
  await jump('home');
  assert.match(await wallet(`document.querySelector('.yl-ban').textContent`), /Reconnect your wallet/);
  await act('kycStart');
  await appState('activate');
  await checkReconnectWallet('OKX Wallet');
  await screenshot('wallet-reconnect-okx.png');
  await appAct('actPickGo');
  await state('mwWait');
  assert.equal(await wallet('S.mwWait.app'), 'OKX Wallet');
  await act('mwCancel');
  await state('mwCancelled');
  assert.equal(await app('__state().wallet'), 'reconnect');
  await act('mwClose');
  await until(() => evaluate(`document.querySelector('iframe.on').id === 'a30'`), 'return to reconnect');
  await appAct('actPickGo');
  await state('mwWait');
  await act('mwCancel');
  await state('mwCancelled');
  await act('mwRetry');
  await state('mwWait');
  await act('mwApprove');
  await frame('youlong');
  assert.equal(await app('__state().wallet'), 'active');
  assert.deepEqual(await walletInventory(), externalMainInventory);
  await act('walletMoneyOpen');
  await frame('all');
  await act('walletCurrencyOpen', '[data-key="USD"]');
  await frame('currency');
  await click('.wr-asset-wallet header button[data-id="ya"]');
  await frame('youappwallet');
  await act('walletMainToggle');
  await act('back');
  await frame('currency');
  await act('back');
  await frame('all');
  await act('back');
  await frame('youlong');
  assert.deepEqual(errors, []);
  console.log(`PASS desktop wallet flows. Screenshots ${temp}`);

  await cdp('Emulation.setDeviceMetricsOverride', {width:375, height:780, deviceScaleFactor:1, mobile:true});
  await frame('youlong');
  await screenshot('mobile.png');
  await act('walletReferenceReferralQr');
  await frame('refer');
  await act('back');
  await frame('youlong');
  await act('walletMoneyOpen');
  await frame('all');
  await act('walletCurrencyOpen', '[data-key="USD"]');
  await frame('currency');
  await click('.wr-asset-wallet header button[data-id="ya"]');
  await frame('youappwallet');
  assert.ok(await wallet(`(() => {
    const screen = document.querySelector('.wr-wallet-detail');
    const buttons = [...screen.querySelectorAll('.wr-wallet-settings button, .wr-wallet-address button')];
    const contentBottom = screen.parentElement.getBoundingClientRect().bottom;
    return screen.scrollWidth <= screen.clientWidth && buttons.length === 2 &&
      buttons.every(button => button.offsetHeight >= 44 && button.offsetWidth >= button.scrollWidth &&
        button.getBoundingClientRect().bottom <= contentBottom);
  })()`), 'YouApp Wallet settings and address copy fit at 375px');
  await screenshot('youapp-wallet-details-375.png');
  await act('back');
  await frame('currency');
  await click('.wr-asset-wallet header button[data-id="mm"]');
  await frame('externalwallet');
  await checkWalletAssets('mm');
  await click(nextAssetPage);
  assert.match(await wallet(`document.querySelector('#wr-asset-page').textContent`), /^Page 2 of /);
  await act('back');
  await frame('currency');
  await act('back');
  await frame('all');
  await act('walletReferenceTopUp');
  await frame('topup');
  await checkTopUpLayout();
  await screenshot('mobile-top-up.png');
  await wallet(`window.__fundingPreview.select('multi')`);
  const {x, y, distance} = await evaluate(`(() => {
    const iframe = document.querySelector('#w2');
    const row = iframe.contentDocument.querySelector('.wr-topup-options');
    const bounds = row.getBoundingClientRect();
    const host = iframe.getBoundingClientRect();
    return {x:host.left + bounds.right - 18, y:host.top + bounds.top + bounds.height / 2, distance:bounds.width - 40};
  })()`);
  await cdp('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x,y}]});
  for (let step = 1; step <= 6; step++) {
    await cdp('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{x:x - distance * step / 6,y}]});
    await pause(20);
  }
  await cdp('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  await until(() => wallet(`(() => {
    const row = document.querySelector('.wr-topup-options');
    const pound = row.querySelector('[data-key="GBP"]');
    return row.scrollLeft > 0 && pound.getBoundingClientRect().right <= row.getBoundingClientRect().right;
  })()`), 'swipe to British pound');
  await act('walletTopUpCurrency', '[data-key="GBP"]');
  assert.ok(await wallet(`document.querySelector('.wr-topup-options').scrollLeft > 0`), 'currency selection keeps swipe position');
  await act('walletTopUpMethod', '[data-method="card"]');
  await frame('topcard');
  await act('walletTopUpKey', '[data-k="5"]');
  assert.equal(await wallet(`document.querySelector('.bigamt').textContent.trim()`), '£5');
  assert.equal(await evaluate(`getComputedStyle(document.getElementById('panel')).visibility`), 'hidden');
  await click('#fab', 'shell');
  await until(() => evaluate(`document.getElementById('panel').classList.contains('open')`), 'prototype controls');
  await pause(275);
  await click('[data-j="settings"]', 'shell');
  await frame('settingslong');
  console.log('PASS mobile 375px click targets, top up currency, and prototype controls');

  await click('#fab', 'shell');
  await until(() => evaluate(`(() => {
    const panel = document.getElementById('panel');
    return panel.classList.contains('open') && panel.getBoundingClientRect().bottom <= innerHeight + 1;
  })()`), 'prototype controls visible');
  await walletScenario('reconnect');
  await appState('activate');
  await checkReconnectWallet('YouApp Wallet');
  assert.ok(await app(`(() => {
    const button = document.querySelector('[data-act="actPickGo"]');
    return button.offsetHeight >= 44 && button.getBoundingClientRect().bottom <= innerHeight;
  })()`), 'Reconnect Wallet action fits at 375px');
  await screenshot('wallet-reconnect-375.png');
  await confirmReconnectPin();
  console.log('PASS embedded and external wallet reconnection, cancel and retry, desktop and 375px');

  for (const width of [390, 375, 320]) {
    await cdp('Emulation.setDeviceMetricsOverride', {width, height:844, deviceScaleFactor:1, mobile:true});
    await cdp('Page.navigate', {url:address + '?app=app30&jump=apNew'});
    await ready();
    await appState('apform');
    await until(() => app(`[...document.querySelectorAll('.rp20-fields img')].every(img => img.naturalWidth > 0)`), 'Red Packet theme assets');
    assert.ok(await app(`(() => {
      const form = document.getElementById('apScroll');
      const footer = document.querySelector('.rp20-footer');
      const top = [...form.querySelectorAll('.ap-modes button')].map(button => button.getBoundingClientRect().top);
      const expiry = form.querySelector('[data-act="apExpiryOptions"]');
      const [clock, copy, arrow] = [...expiry.children].map(element => element.getBoundingClientRect());
      const button = expiry.getBoundingClientRect();
      return form.scrollWidth <= form.clientWidth && footer.getBoundingClientRect().bottom <= innerHeight + 1 && new Set(top).size === 1
        && clock.left - button.left === 12 && arrow.width === 14 && copy.height <= 36
        && getComputedStyle(form.querySelector('.rp20-packet')).animationName === 'rp20Wobble';
    })()`), `Red Packet fits ${width}px`);
    await screenshot(`red-packet-create-${width}.png`);
    await cdp('Emulation.setEmulatedMedia', {features:[{name:'prefers-color-scheme', value:'dark'}]});
    await appAct('apEditMessage');
    await cdp('Input.insertText', {text:'0123456789'.repeat(6)});
    assert.ok(await app(`(() => {
      const editor = document.getElementById('apMessageEditor');
      const field = document.getElementById('apMsg');
      const form = document.getElementById('apScroll');
      const section = editor.closest('.rp20-message').getBoundingClientRect();
      return section.bottom <= form.getBoundingClientRect().bottom + 1
        && field.value.length === 50 && document.getElementById('apMsgCount').textContent === '50/50'
        && getComputedStyle(editor).backgroundColor === 'rgb(255, 255, 255)'
        && getComputedStyle(editor).colorScheme === 'light'
        && getComputedStyle(editor).boxShadow !== 'none'
        && getComputedStyle(field).backgroundColor === 'rgba(0, 0, 0, 0)'
        && getComputedStyle(field).borderTopWidth === '0px'
        && form.scrollWidth === form.clientWidth;
    })()`), `Red Packet message editor fits ${width}px with dark appearance and a full message`);
    await screenshot(`red-packet-message-${width}.png`);
    await cdp('Emulation.setEmulatedMedia', {features:[]});
  }
  await cdp('Emulation.setDeviceMetricsOverride', {width:390, height:844, deviceScaleFactor:1, mobile:true});
  await cdp('Page.navigate', {url:address + '?app=app30&jump=apRecv:ready'});
  await ready();
  await appState('aprecv');
  await until(() => app(`document.querySelector('.rp20-scene')?.naturalWidth > 0`), 'unopened Red Packet artwork');
  assert.ok(await app(`Math.abs(document.querySelector('.rp20-receive').getBoundingClientRect().bottom - innerHeight) < 2`));
  await screenshot('red-packet-unopened-390.png');
  await cdp('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await appAct('apOpenIt');
  await until(() => app(`!!document.querySelector('[data-ap-payout]')`), 'Red Packet with reduced motion');
  assert.equal(await app(`getComputedStyle(document.querySelector('.rp20-result')).animationName`), 'none');
  await screenshot('red-packet-opened-390.png');
  await cdp('Emulation.setEmulatedMedia', {features:[]});
  console.log('PASS 390, 375 and 320px Red Packet layout and reduced-motion claim');

  await cdp('Page.navigate', {url:address + 'prototype/forms/index.html'});
  await until(() => evaluate(`document.readyState === 'complete' && !!document.querySelector('#tabs [data-f="merchant"]')`), 'registration forms');
  await click('#tabs [data-f="merchant"]', 'shell');
  assert.ok(await evaluate(`document.getElementById('mMode').getBoundingClientRect().height > 0`));
  await click('#tabs [data-f="elite"]', 'shell');
  assert.ok(await evaluate(`document.getElementById('e2').classList.contains('hide')`));
  console.log('PASS standalone Elite and Merchant registration');

  await cdp('Emulation.clearDeviceMetricsOverride');
  await cdp('Page.navigate', {url:address + '3.4.0/?app=app30&jump=gate'});
  await ready();
  await appState('gate');
  assert.equal(await app('__state().kyc'), 'none');
  assert.match(await app(`document.querySelector('.wv-table').innerText`), /Now\s+Verified/);
  await appAct('kycStart');
  assert.ok(await app(`S.screen === 'phone' || S.sheet === 'prepare'`));

  await jump('discover');
  await appState('discover');
  assert.deepEqual(JSON.parse(await app(`JSON.stringify([...document.querySelectorAll('.appbar .htabs button')].map(b => b.textContent))`)), ['Locals', 'Merchants']);
  await appAct('browseTab', '[data-k="merchants"]');
  assert.equal(await app('S.seg'), 'merchants');
  await until(() => app(`!!document.querySelector('.mx-row [data-id]')`), 'Merchant list');
  assert.equal(await app(`!!document.querySelector('.act-fab')`), false);
  await appAct('browseTab', '[data-k="locals"]');
  assert.deepEqual(JSON.parse(await app(`JSON.stringify([...document.querySelectorAll('.seg [data-act="seg"]')].map(b => b.textContent))`)), ['Hosts', 'Activities']);
  await appAct('seg', '[data-k="activities"]');
  assert.equal(await app('S.seg'), 'activities');
  await until(() => app(`!!document.querySelector('[data-act="openExp"]')`), 'Activity card');
  assert.match(await app(`document.querySelector('[data-act="openExp"]').innerText`), /Free/);
  assert.equal(await app(`document.querySelector('.act-fab')?.textContent.trim()`), 'Manage Activity');
  await appAct('actManage');
  await appState('actmine');
  assert.equal(await app(`document.querySelector('.act-tabs [aria-selected="true"]').textContent`), 'My Event');
  await appAct('back');
  await appState('discover');
  await appAct('seg', '[data-k="locals"]');
  assert.equal(await app(`!!document.querySelector('.act-fab')`), false);
  await appAct('seg', '[data-k="activities"]');
  await app(`A.startCx()`);
  await appState('actmine');
  await appAct('back');
  await appState('discover');
  assert.equal(await app(`[...document.querySelectorAll('#phone *')].some(e => !e.children.length && /\\bExperiences?\\b/.test(e.textContent) && !/life like a local/.test(e.textContent))`), false);
  await appAct('openExp');
  await appState('exp');
  await appAct('back');
  await appState('discover');
  assert.equal(await app(`!!document.querySelector('.appbar [data-act="menu"]')`), false);
  await appAct('tpInbox');
  await appState('chats');
  await appAct('tpInboxBack');
  await appState('discover');
  await appAct('seg', '[data-k="locals"]');
  assert.equal(await app('S.seg'), 'locals');

  await jump('signup');
  await state('signup');
  await act('socLogin', '[data-k="Google"]');
  await state('obName');
  await click('#obName');
  await cdp('Input.insertText', {text:'Test User'});
  await act('obNameGo');
  await state('obDob');
  await act('obSkip');
  await state('obGender');
  await act('obSkip');
  await state('obRef');
  await until(() => wallet(`performance.getEntriesByName(new URL(document.querySelector('.ob-ref-hero img').getAttribute('src'), location.href).href).some(entry => entry.decodedBodySize > 0)`), 'referral onboarding artwork');
  await click('#obRef');
  await cdp('Input.insertText', {text:'SCAR88'});
  assert.match(await wallet(`document.querySelector('.ob-ref-legacy').textContent`), /referral code/);
  await wallet(`document.querySelector('#obRef').select()`);
  await cdp('Input.insertText', {text:'@mei.ling'});
  await act('obRefSelect', '[data-id="mei-ling"]');
  assert.equal(await wallet(`document.querySelector('.ob-ref-value').textContent`), 'mei.ling');
  await act('obRefGo');
  await appState('discover');
  assert.equal(await wallet('scen.refUsername'), '@mei.ling');
  assert.deepEqual(errors, []);
  console.log('PASS Badge Verification deep link, Discover Locals (Hosts, Activities) and Merchants, and Inbox, and username referral onboarding');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => {
  ws?.close();
  browser?.kill();
  server.close();
});
