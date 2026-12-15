/* Shared receipt layout for both prototype renderers. */
function transactionReceipt({
  status, tone = 'success', currency, amount, subtitle, payment = [], details = [],
  reference, time, hash, explorerUrl, demoHash = false, compact = false, notice, actions = '', extra = '', back = 'back',
}) {
  const e = esc;
  const icon = name => '<span class="tr-icon tr-icon-' + name + '" aria-hidden="true"></span>';
  const copy = (value, label) => '<button type="button" class="tr-copy" data-act="copy" data-v="' + e(value) + '" aria-label="' + e(label) + '">' + ic('copy') + '</button>';
  let explorer;
  try {
    const url = new URL(explorerUrl || 'https://etherscan.io/tx/' + hash);
    if (url.protocol === 'https:') explorer = url.href;
  } catch {}
  const hashShort = hash ? e(hash.slice(0, 7) + '…' + hash.slice(-6)) : '';
  const hashRow = /^0x[\da-f]{64}$/i.test(hash || '') && (demoHash || explorer)
    ? {label:'Tx hash', hint:demoHash ? 'Demo' : '', value:hash, html:(demoHash ? '<span class="tr-hash">' + hashShort + '</span>'
      : '<a href="' + e(explorer) + '" target="_blank" rel="noopener noreferrer" aria-label="View transaction on blockchain explorer">' + hashShort + '</a>') + copy(hash, 'Copy transaction hash')}
    : null;
  const detailRows = [
    reference && {label:'Reference', value:reference, html:e(reference) + copy(reference, 'Copy reference')},
    hashRow, time && ['Time', time], ...details,
  ].filter(Boolean);
  const fields = rows => rows.map(row => Array.isArray(row) ? {label:row[0], value:row[1]} : row)
    .filter(row => row && row.value != null && row.value !== '');
  const section = (title, rows) => {
    const entries = fields(rows);
    return entries.length ? '<section class="tr-section"><h2>' + title + '</h2><dl>' + entries.map(({label, value, hint, html, total}) =>
      '<div class="tr-row' + (total ? ' tr-total' : '') + '"><dt>' + e(label) + (hint ? '<small>' + e(hint) + '</small>' : '') + '</dt><dd>' + (html ?? e(value)) + '</dd></div>').join('') + '</dl></section>' : '';
  };
  const exportText = ['YouApp · Receipt', status, currency + ' ' + amount, subtitle,
    ...fields([...payment, ...detailRows]).map(({label, value}) => label + ': ' + value)].join('\n');
  return '<div class="screen tr-screen' + (compact ? ' tr-compact' : '') + '">' + statusBar() +
    '<header class="tr-header"><button type="button" data-act="' + back + '" aria-label="Back">' + icon('back') + '</button><h1>Receipt</h1></header>' +
    '<div class="scroll tr-content"><div class="tr-hero"><span class="tr-status tr-tone-' + tone + '">' + ic(tone === 'success' ? 'check' : tone === 'pending' ? 'clock' : 'info') + e(status) +
    '</span><p class="tr-amount"><small>' + e(currency) + '</small>' + e(amount) + '</p><p class="tr-subtitle">' + e(subtitle) + '</p>' +
    (notice ? '<p class="tr-notice">' + e(notice) + '</p>' : '') + '</div>' +
    section('Payment', payment) + section('Details', detailRows) + extra + '</div>' +
    '<footer class="tr-footer">' + (actions ? '<div class="tr-actions">' + actions + '</div>' : '') + '<div class="tr-tools" data-receipt="' + e(exportText) + '" data-reference="' + e(reference || 'youapp-receipt') + '">' +
    '<button type="button" data-act="receiptDownload">' + ic('download') + 'Download</button>' +
    '<button type="button" data-act="receiptShare">' + icon('share') + 'Share</button></div></footer></div>';
}

function receiptTone(status) {
  if (status === 'Pending') return 'pending';
  if (['Failed', 'Cancelled', 'Refunded'].includes(status)) return 'inactive';
  return 'success';
}

const receiptLogoRoot = new URL('../design-system/assets/Logos/', document.currentScript.src);
let receiptLogos;
function loadReceiptLogos() {
  return receiptLogos ??= Promise.all(['youapp-horizontal-white.svg','youapp-mark.svg'].map(async file => {
    try {
      const response = await fetch(new URL(file, receiptLogoRoot).href);
      if (!response.ok) return '';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(await response.text());
    } catch { return ''; }
  }));
}

function receiptShareImage(screen, [wordmark, mark]) {
  const width = screen.clientWidth;
  const appearance = getComputedStyle(screen);
  const card = document.createElement('div');
  card.className = screen.classList.contains('tr-compact') ? 'tr-screen tr-compact' : 'tr-screen';
  card.style.fontFamily = appearance.fontFamily;
  card.style.fontSize = appearance.fontSize;
  for (const name of ['--a-ink-2', '--a-line', '--a-indigo']) {
    card.style.setProperty(name, appearance.getPropertyValue(name));
  }
  card.style.width = width + 'px';
  const content = screen.querySelector('.tr-content').cloneNode(true);
  card.append(content);
  card.querySelector('.tr-content').classList.remove('scroll');
  card.querySelectorAll('button').forEach(button => button.remove());
  card.querySelectorAll('a').forEach(link => link.removeAttribute('href'));
  const hero = card.querySelector('.tr-hero');
  if (mark) {
    const logo = document.createElement('img');
    logo.className = 'tr-artwork-mark';
    logo.src = mark;
    logo.alt = '';
    hero.prepend(logo);
  }
  hero.querySelector('.tr-status .ico')?.remove();
  const details = [...content.querySelectorAll('.tr-section')].find(section => section.querySelector('h2')?.textContent === 'Details');
  const payment = [...content.querySelectorAll('.tr-section')].find(section => section.querySelector('h2')?.textContent === 'Payment');
  if (details) {
    details.querySelector('h2').textContent = 'Transaction details';
    hero.after(details);
  }
  if (payment) payment.querySelector('h2').textContent = 'Payment detail';

  const artwork = document.createElement('canvas');
  const originals = screen.querySelectorAll('.tr-content img');
  card.querySelectorAll('img:not(.tr-artwork-mark)').forEach((image, index) => {
    const original = originals[index];
    if (!original?.naturalWidth) { image.remove(); return; }
    artwork.width = original.naturalWidth;
    artwork.height = original.naturalHeight;
    try {
      artwork.getContext('2d').drawImage(original, 0, 0);
      image.src = artwork.toDataURL();
      image.removeAttribute('loading');
    } catch { image.remove(); }
  });

  // Reuse the receipt rules in the image without loading a second stylesheet.
  const styleSheet = [...document.styleSheets].find(sheet => {
    try { return [...sheet.cssRules].some(rule => rule.selectorText === '.tr-screen'); }
    catch { return false; }
  });
  const skin = [...(styleSheet?.cssRules || [])].map(rule => rule.cssText).join('\n');
  const snapshot = document.createElement('div');
  snapshot.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  snapshot.className = 'tr-artwork';
  snapshot.style.width = width + 'px';
  card.style.width = 'auto';
  const brand = document.createElement('div');
  brand.className = 'tr-artwork-brand';
  if (wordmark) brand.append(Object.assign(document.createElement('img'), {src:wordmark, alt:'YouApp'}));
  else brand.textContent = 'YouApp';
  const styles = document.createElement('style');
  styles.textContent = `*{box-sizing:border-box} ${skin}
    .tr-artwork{padding:0 10px 10px;border-radius:18px;background:linear-gradient(100deg,#996cb7,#38168e);font:inherit}
    .tr-artwork-brand{height:53px;display:flex;align-items:center;justify-content:center;color:#fff;font:700 19px Arial,sans-serif}
    .tr-artwork-brand img{display:block;width:108px;height:30px;object-fit:contain}
    .tr-artwork .tr-screen{position:relative;border-radius:17px;padding:9px 0 16px}
    .tr-artwork .tr-screen::before,.tr-artwork .tr-screen::after{content:'';position:absolute;inset-inline:18px;height:8px;background:linear-gradient(100deg,#996cb7,#38168e);mask:radial-gradient(circle at 50% 0,#000 0 5.5px,transparent 6px) 0 0/23px 8px repeat-x}
    .tr-artwork .tr-screen::before{top:0}
    .tr-artwork .tr-screen::after{bottom:0;transform:scaleY(-1)}
    .tr-artwork .tr-hero{padding:16px 2px 14px}
    .tr-artwork-mark{display:block;width:42px;height:42px;margin:0 auto 11px}
    .tr-artwork .tr-status{background:transparent;padding:0;color:var(--tr-accent);font-size:16px}
    .tr-artwork .tr-amount{font-size:40px;letter-spacing:-.025em;color:#1a181b}
    .tr-artwork .tr-amount small{font-size:.55em;vertical-align:.14em;color:inherit}
    .tr-artwork .tr-section + .tr-section{margin-top:12px}
    .tr-artwork .tr-content{padding-bottom:8px}`;
  snapshot.append(styles, brand, card);
  const measure = document.createElement('div');
  measure.style.cssText = 'position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none';
  measure.append(snapshot);
  document.body.append(measure);
  const height = Math.ceil(snapshot.getBoundingClientRect().height);
  measure.remove();
  const markup = new XMLSerializer().serializeToString(snapshot);
  const image = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}"><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(image);
}

const receiptShareExamplesEnabled = prototypeVersion === '3.4.0' && new URLSearchParams(location.search).get('scenario') !== 'feature-trip';

function openReceiptShareExample(trigger) {
  const screen = trigger.closest('.screen');
  const overlay = document.createElement('div');
  overlay.className = 'tr-share-overlay';
  const {icons, targets, render} = YouAppShareExamples;
  const channels = ['whatsapp','facebook','telegram','instagram','x','more'];
  const text = 'Here’s the receipt from YouApp.';
  const artwork = loadReceiptLogos();
  const receiptLink = '<a class="sh31-example-link" href="#shared-receipt" data-act="receiptExampleView">View YouApp receipt</a>';
  const attachment = '<a class="sh31-example-receipt-meta" href="#shared-receipt" data-act="receiptExampleView"><strong>YouApp Receipt</strong><small>A receipt shared via YouApp.</small></a>';
  let channel;
  let image;
  let viewer;
  const close = () => {
    overlay.remove();
    screen.inert = false;
    trigger.focus({preventScroll:true});
  };
  const showChoices = () => {
    const previous = channel;
    channel = undefined;
    overlay.innerHTML = `<div class="scrim" data-act="receiptExampleClose"></div>
      <section class="sheet tr-share-channels" role="dialog" aria-modal="true" aria-labelledby="tr-share-title">
        <header><h2 id="tr-share-title">Share receipt</h2><button type="button" data-act="receiptExampleClose" aria-label="Close share options">${ic('close')}</button></header>
        <div class="tr-share-options">
          ${channels.map(key => `<button type="button" data-receipt-channel="${key}">${icons[key]}<span>${targets.find(([id]) => id === key)[1]}</span></button>`).join('')}
        </div>
      </section>`;
    const button = previous ? overlay.querySelector(`[data-receipt-channel="${previous}"]`) : overlay.querySelector('[data-receipt-channel]');
    button?.focus({preventScroll:true});
  };
  const showChannel = async () => {
    viewer = null;
    const selected = channel;
    const logos = await artwork;
    if (!overlay.isConnected || channel !== selected) return;
    image ||= receiptShareImage(screen, logos);
    overlay.innerHTML = render({channel, title:'YouApp receipt', text, image, receipt:true,
      attachmentMarkup:attachment, linkMarkup:receiptLink,
      backAction:'receiptExampleBack', closeAction:'receiptExampleClose'});
    overlay.querySelector('[data-act="receiptExampleBack"]').focus({preventScroll:true});
  };
  const showReceipt = (full = false) => {
    viewer = full ? 'image' : 'page';
    overlay.innerHTML = `<section class="sheet tr-shared-page" role="dialog" aria-modal="true" aria-labelledby="shared-receipt">
      ${statusBar()}
      <header><button type="button" data-act="receiptExampleBack" aria-label="Back">${ic('back')}</button>
        <h2 id="shared-receipt">${full ? 'Receipt image' : 'YouApp Receipt'}</h2>
        <button type="button" data-act="receiptExampleClose" aria-label="Close receipt">${ic('close')}</button>
      </header>
      <div class="tr-shared-content${full ? ' is-full' : ''}">
        <img src="${esc(image)}" alt="YouApp receipt">
        ${full ? '' : '<p>Receipt image shared via YouApp.</p><a href="#receipt-image" data-act="receiptExampleImage">Open full image</a>'}
      </div>
    </section>`;
    overlay.querySelector('[data-act="receiptExampleBack"]').focus({preventScroll:true});
  };
  const back = () => {
    if (viewer === 'image') showReceipt();
    else if (viewer === 'page') void showChannel();
    else if (channel) showChoices();
    else close();
  };
  overlay.addEventListener('click', event => {
    const button = event.target.closest('[data-act],[data-receipt-channel]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (button.dataset.act === 'receiptExampleClose') return close();
    if (button.dataset.act === 'receiptExampleBack') return back();
    if (button.dataset.act === 'receiptExampleView') return showReceipt();
    if (button.dataset.act === 'receiptExampleImage') return showReceipt(true);
    channel = button.dataset.receiptChannel;
    void showChannel();
  });
  overlay.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      back();
    } else if (event.key === 'Tab') {
      const buttons = [...overlay.querySelectorAll('button, a[href]')];
      const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
      if (document.activeElement !== edge) return;
      event.preventDefault();
      (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
    }
  });
  screen.inert = true;
  screen.after(overlay);
  showChoices();
}

Object.assign(A, {
  receiptDownload(button) {
    const {receipt, reference} = button.parentElement.dataset;
    const url = URL.createObjectURL(new Blob([receipt], {type:'text/plain;charset=utf-8'}));
    const anchor = Object.assign(document.createElement('a'), {href:url, download:reference + '.txt'});
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
  async receiptShare(button) {
    const text = button.parentElement.dataset.receipt;
    if (receiptShareExamplesEnabled) {
      openReceiptShareExample(button);
      return;
    }
    if (navigator.share) {
      try { await navigator.share({title:'YouApp Receipt', text}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(text); toast('Receipt copied.'); }
    catch { toast('Could not share this receipt.'); }
  },
});
