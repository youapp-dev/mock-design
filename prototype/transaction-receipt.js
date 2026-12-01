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
    if (navigator.share) {
      try { await navigator.share({title:'YouApp Receipt', text}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(text); toast('Receipt copied.'); }
    catch { toast('Could not share this receipt.'); }
  },
});
