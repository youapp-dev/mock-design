/* Incoming transfers are simulated by the release scenario panel. */
function installReceivePreview({wallet, current, openWallet, closeDrawer}) {
  const entry = document.getElementById('openReceive');
  if (!entry) return () => {};
  const section = document.getElementById('receiveScenarios');
  const dialog = document.createElement('dialog');
  const screenbox = document.querySelector('.screenbox');
  dialog.className = 'ya-root ya-dialog receive-notice';
  dialog.setAttribute('aria-labelledby', 'receiveNoticeTitle');
  dialog.innerHTML = `
    <div class="receive-notice-header">
      <div class="receive-art" aria-hidden="true">
        <span class="receive-art-mark"></span>
        <span class="receive-art-check"><span class="ya-icon"></span></span>
      </div>
      <span class="receive-art-spark receive-art-spark-left" aria-hidden="true"></span>
      <span class="receive-art-spark receive-art-spark-right" aria-hidden="true"></span>
    </div>
    <div class="ya-dialog-body">
      <h2 class="ya-dialog-title" id="receiveNoticeTitle"></h2>
      <p class="receive-amount" hidden><span></span> <b></b></p>
      <p class="ya-dialog-text receive-wallet"></p>
    </div>
    <div class="receive-actions">
      <button class="ya-btn ya-btn-primary ya-btn-block" type="button" data-view autofocus>View Transaction</button>
      <button class="ya-btn ya-btn-sm ya-btn-ghost ya-btn-block" type="button" data-dismiss><span class="ya-btn-label">Not Now</span></button>
    </div>`;
  screenbox.append(dialog);
  function positionDialog() {
    const box = screenbox.getBoundingClientRect();
    dialog.style.setProperty('--receive-x', `${box.left + box.width / 2}px`);
    dialog.style.setProperty('--receive-y', `${box.top + box.height / 2}px`);
    dialog.style.setProperty('--receive-width', `${box.width}px`);
    dialog.style.setProperty('--receive-height', `${box.height}px`);
  }
  new ResizeObserver(() => { if (dialog.open) positionDialog(); }).observe(screenbox);
  window.addEventListener('resize', () => { if (dialog.open) positionDialog(); });

  const view = dialog.querySelector('[data-view]');
  const amount = dialog.querySelector('.receive-amount');
  const formatRM = new Intl.NumberFormat('en-MY', {minimumFractionDigits:2, maximumFractionDigits:2});
  const providers = {ya:'YouApp Wallet', mm:'MetaMask', okx:'OKX Wallet'};
  let displayed = [];
  let deferred = false;
  let pending = null;
  let offline = [];
  let lastViewed = [];
  let failDetail = false;
  const api = () => wallet().__receivePreview;
  const button = key => section.querySelector(`[data-receive="${key}"]`);
  const makeTransfer = (provider = section.querySelector('select').value) => ({
    id: crypto.randomUUID(), wallet:provider, token:'USDC', units:25, at:Date.now(),
  });

  function refresh() {
    const {screen, phone} = current();
    const blocked = /pin|confirm|checkout|otp|signup|welcome|guestlock|splash|processing|^gate$|^activate$|^walletApprove$/i.test(screen || '') ||
      phone?.querySelector('.sheet, [aria-modal="true"]') || document.querySelector('#wvOv.on, #panel.open');
    if (!api() || document.hidden || deferred || blocked || dialog.open) return;
    const rows = api().unseen();
    if (!rows.length) return;
    displayed = rows;
    const [first] = rows;
    const single = rows.length === 1;
    const estimate = Number.isFinite(first.rm) ? `≈ RM${formatRM.format(first.rm)} · ` : '';
    dialog.querySelector('h2').textContent = single ? 'You received money' : `You Received ${rows.length} Transfers`;
    amount.hidden = !single;
    amount.querySelector('span').textContent = single ? `+${first.units}` : '';
    amount.querySelector('b').textContent = single ? first.token : '';
    dialog.querySelector('.receive-wallet').textContent = single ? `${estimate}in ${providers[first.wallet]}` : '';
    view.textContent = rows.length === 1 ? 'View Transaction' : 'View Transactions';
    positionDialog();
    dialog.showModal();
  }

  function finish(open) {
    const ids = displayed.map(row => row.id);
    if (open) {
      lastViewed = displayed;
      button('replay').disabled = false;
    }
    api().seen(ids);
    displayed = [];
    dialog.close();
    if (open) {
      const returnToApp = openWallet(false);
      api().view(ids, failDetail, returnToApp);
    }
    failDetail = false;
  }

  dialog.querySelector('[data-dismiss]').onclick = () => finish(false);
  view.onclick = () => finish(true);
  dialog.addEventListener('cancel', event => { event.preventDefault(); finish(false); });
  entry.addEventListener('click', () => {
    if (!api()) return;
    openWallet(true);
    section.hidden = false;
    closeDrawer();
  });
  section.addEventListener('click', event => {
    const action = event.target.closest('[data-receive]')?.dataset.receive;
    if (!action || !api()) return;
    if (action === 'replay') {
      api().add(lastViewed);
    } else if (action === 'pending') {
      pending = makeTransfer();
      button('confirm').disabled = button('failed').disabled = false;
    } else if (action === 'confirm' || action === 'failed') {
      if (!pending) return;
      if (action === 'confirm') api().add([pending]);
      pending = null;
      button('confirm').disabled = button('failed').disabled = true;
    } else if (action === 'resume') {
      if (offline.length) { api().add(offline); offline = []; }
      deferred = false;
      button('resume').disabled = true;
    } else {
      deferred = deferred || ['background', 'offline'].includes(action);
      button('resume').disabled = !deferred;
      const transfer = makeTransfer();
      if (action === 'multiple') api().add([transfer, makeTransfer('ya'), makeTransfer('okx')]);
      else if (action === 'duplicate') { api().add([transfer]); api().add([transfer]); }
      else if (action === 'offline') offline.push(transfer);
      else api().add([transfer]);
      failDetail = action === 'detail-error';
      if (action === 'cold-start') {
        const reopened = new URL(location.href);
        reopened.searchParams.set('app', 'app30');
        reopened.searchParams.set('jump', 'discover');
        location.assign(reopened);
        return;
      }
    }
    closeDrawer();
    refresh();
  });
  document.addEventListener('visibilitychange', refresh);
  return refresh;
}
