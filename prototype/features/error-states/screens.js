// Prototype copy from the supplied YouApp error screen reference.
const errorScreens = {
  "checking": {
    "title": "Checking your payment",
    "message": "This is taking longer than usual. Please don’t pay again yet.",
    "bar": "Payment",
    "actions": [
      "Go back, tell me when it’s done"
    ]
  },
  "uncertain": {
    "title": "We can’t confirm it yet",
    "message": "We’ll keep checking and send you a message. You don’t have to stay here.",
    "bar": "Payment",
    "note": "Please don’t pay again until we message you.",
    "actions": [
      "OK",
      "Get help"
    ]
  },
  "unpaid": {
    "title": "Payment didn’t go through",
    "message": "You were not charged. You can try again.",
    "bar": "Payment",
    "actions": [
      "Try again",
      "Pay another way"
    ]
  },
  "declined": {
    "title": "Your bank said no to this card",
    "message": "You were not charged. Try another card, or ask your bank why.",
    "bar": "Payment",
    "actions": [
      "Use another card",
      "Pay another way"
    ]
  },
  "provider": {
    "title": "Card payments are down for now",
    "message": "Our payment partner has a problem. You can use another way.",
    "bar": "Top up",
    "actions": [
      "Try card again"
    ]
  },
  "cancelled": {
    "title": "You didn’t finish paying",
    "message": "You closed the page before paying, so nothing was charged.",
    "bar": "Payment",
    "actions": [
      "Continue paying",
      "Not now"
    ]
  },
  "deposit": {
    "title": "Your money is on the way",
    "message": "It can take a few minutes. It will show in your wallet by itself.",
    "bar": "Stablecoin top up",
    "note": "No need to send it again.",
    "actions": [
      "OK",
      "Get help"
    ]
  },
  "qr": {
    "title": "We can’t read this QR",
    "message": "Hold your phone steady, or ask the shop for its DuitNow QR.",
    "bar": "Scan to pay",
    "actions": [
      "Scan again",
      "Upload a photo"
    ]
  },
  "offline": {
    "title": "No internet",
    "message": "Check your Wi-Fi or mobile data, then try again.",
    "note": "If you were paying, check Transactions before you pay again.",
    "actions": [
      "Try again"
    ]
  },
  "server": {
    "title": "Something went wrong",
    "message": "It’s a problem on our side, not yours. Please try again in a minute.",
    "actions": [
      "Try again",
      "Get help"
    ]
  },
  "maintenance": {
    "title": "We’re fixing a few things",
    "message": "YouApp will be back at about 3:00 AM.",
    "note": "Your balance is not affected.",
    "actions": [
      "Check again"
    ]
  },
  "missing": {
    "title": "This page isn’t here",
    "message": "The link may be old, or the page was moved.",
    "actions": [
      "Go to Discover",
      "Go back"
    ]
  }
};

const errorScenarios = {
  checking:'Checking payment', uncertain:'Still checking', unpaid:'Not paid',
  declined:'Card declined', provider:'Card service down', cancelled:'Payment cancelled',
  deposit:'Deposit delayed', qr:'Unreadable QR', offline:'No internet', server:'Server error',
  maintenance:'Maintenance', missing:'Page not found',
};

function renderErrorScreen(root, state, details, onAction) {
  const page = errorScreens[state];
  const compact = Boolean(page.bar);
  const reference = details.reference || 'YA-8F21-5C07';
  const rows = {
    checking: [['Top up',details.amount],['Card',details.card],['Reference',reference]],
    uncertain: [['Top up',details.amount],['Status','Checking','pending'],['Reference',reference]],
    unpaid: [['Top up',details.amount],['Status','Not paid','negative'],['Reference',reference]],
    declined: [['Card',details.card],['Status','Declined','negative']],
    cancelled: [['Top up',details.amount],['Status','Cancelled']],
    deposit: [['Amount','100 USDT'],['Wallet','YouApp Wallet'],['Status','On the way','pending']],
  }[state];
  const icon = (name, size=20) => `<img src="design-system/assets/Icons/${name}.svg" width="${size}" height="${size}" alt="">`;
  const choices = [
    ['bank','DuitNow transfer','Any Malaysian bank','bank'],
    ['ewallet','E-wallet','TNG, Boost, GrabPay, ShopeePay','bag'],
    ['stable','Stablecoins','From a wallet you have','scan'],
  ];
  const back = state === 'provider' ? 'chevron-left' : 'close';
  const wide = compact ? 312 : 424;

  root.querySelector('dialog')?.close();
  root.dataset.errorState = state;
  root.innerHTML = `
    <div class="ye-hero">
      <svg viewBox="0 0 390 ${wide}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <use href="prototype/features/error-states/illustrations.svg#${state}" width="390" height="${wide}"></use>
      </svg>
      <div class="ye-status" aria-hidden="true">5:06<span>5G <b>73</b></span></div>
      ${compact ? `<div class="ye-bar"><button type="button" data-result="close" aria-label="${state==='provider'?'Back':'Close'}">${icon(back,24)}</button>${page.bar}</div>` : ''}
    </div>
    <div class="ye-body">
      <h1 id="recoveryTitle" tabindex="-1">${page.title}</h1>
      <p>${page.message}</p>
      ${rows ? `<dl>${rows.map(([label, value, tone]) => `<div><dt>${label}</dt><dd><span class="${tone || ''}">${value}</span></dd></div>`).join('')}</dl>` : ''}
      ${state === 'server' ? `<small class="ye-ref">Reference ${reference}</small>` : ''}
      ${state === 'checking' ? '<div class="ye-progress" role="progressbar" aria-label="Checking payment"><i></i></div>' : ''}
      ${state === 'provider' ? `<div class="ye-methods">${choices.map(([action,title,description,key]) =>
        `<button type="button" data-result="${action}"><i>${icon(key)}</i><span>${title}<small>${description}</small></span>${icon('chevron-right',17)}</button>`
        ).join('')}</div>` : ''}
      ${page.note ? `<div class="ye-note">${icon(state === 'uncertain' || state === 'offline' ? 'alert-circle' : 'check-circle')}<span>${page.note}</span></div>` : ''}
    </div>
    <div class="ye-actions">${page.actions.map((label,index) => `<button type="button" data-result="${index ? 'secondary' : 'primary'}" class="${index ? 'text' : state === 'checking' || state === 'provider' ? 'soft' : 'primary'}">${label}</button>`).join('')}</div>`;
  root.onclick = event => {
    const button = event.target.closest('button[data-result]');
    if (button) onAction(button.dataset.result);
  };
  root.scrollTop = 0;
  root.querySelector('h1').focus({preventScroll:true});
}

function showErrorHelp(root) {
  const state = root.dataset.errorState;
  const guide = {
    server:'Try again in a minute. If the page still won’t open, share this reference with YouApp support.',
    uncertain:'Open Transactions to check the top up. If it still says Checking, share this reference with YouApp support.',
    deposit:'Check the transaction in the sending wallet. Share the transfer ID and the receiving address with YouApp support.',
  };
  const reference = root.querySelector('.ye-ref, dl div:last-child dd')?.textContent;
  const dialog = document.createElement('dialog');
  dialog.className = 'ye-help';
  dialog.setAttribute('aria-label','Get help');
  dialog.innerHTML = `<h2>Get help</h2><p>${guide[state]}</p>
    ${state !== 'deposit' ? `<small class="ye-ref">${reference}</small><button type="button">Copy reference</button>` : ''}
    <form method="dialog"><button>Done</button></form>`;
  root.append(dialog);
  const opener = document.activeElement;
  const content = [...root.children].filter(child => child !== dialog);
  content.forEach(child => child.inert = true);
  dialog.addEventListener('close', () => {
    dialog.remove();
    content.forEach(child => child.inert = false);
    if (opener?.isConnected) opener.focus({preventScroll:true});
  });
  const copy = dialog.querySelector(':scope > button');
  if (copy) copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(reference.replace('Reference ', ''));
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Select the reference above to copy it';
    }
  };
  // Keep the sheet inside the device preview at desktop widths.
  dialog.show();
}

function installErrorStates({wallet, activeWallet, previewError, showError, closeP}) {
  const cases = document.getElementById('errorCases');
  const overlay = document.getElementById('wvOv');
  const panelButton = document.getElementById('openErrorStates');
  const groups = [
    ['Web app',['server','offline','maintenance','missing']],
    ['Payment',['checking','uncertain','unpaid','declined','provider','cancelled']],
    ['Wallet & scan',['deposit','qr']],
  ];
  const buttons = keys => keys.map(key => `<button type="button" data-error-case="${key}">${errorScenarios[key]}</button>`).join('');
  cases.innerHTML = groups.map(([title, keys]) => `<h3>${title}</h3><div class="jumps">${buttons(keys)}</div>`).join('') +
    `<div id="errorOutcomes" hidden><h3>Simulate result</h3><div class="jumps">
      <button data-outcome="paid">Paid</button><button data-outcome="unpaid">Not paid</button>
      <button data-outcome="received">Deposit received</button>
    </div></div>`;

  function update() {
    const state = overlay.classList.contains('on') && overlay.querySelector('#webErrorScreen:not([hidden])')?.dataset.errorState;
    if (!state && cases.hidden) return;
    const pending = wallet().__errorPreview?.pending();
    const resolving = pending && (!state || ['checking','uncertain','deposit'].includes(state));
    cases.hidden = !state && !pending;
    panelButton.setAttribute('aria-expanded', String(!cases.hidden));
    if (cases.hidden) return;
    for (const el of cases.querySelectorAll('[data-error-case]')) el.setAttribute('aria-pressed', String(el.dataset.errorCase === state));
    cases.querySelector('#errorOutcomes').hidden = !resolving;
    for (const el of cases.querySelectorAll('[data-outcome]')) el.hidden = el.dataset.outcome === 'received' ? pending !== 'deposit' : pending !== 'card';
  }

  function open(state) {
    if (!Object.hasOwn(errorScreens, state)) state = 'server';
    closeP();
    if (!errorScreens[state].bar) return previewError(state);
    activeWallet(state === 'qr' ? 'scan' : 'topup', () => wallet().__errorPreview.open(state));
  }
  panelButton.setAttribute('aria-expanded','false');
  panelButton.onclick = () => open('server');
  document.getElementById('fab').addEventListener('click', () => {
    if (!cases.hidden) panelButton.scrollIntoView({block:'start'});
  });
  cases.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.errorCase) return open(button.dataset.errorCase);
    closeP();
    wallet().__errorPreview.resolve(button.dataset.outcome);
    update();
  };
  window.__showWalletError = (state, details, action) => showError(state, details, result => {
    if (result === 'secondary' && ['uncertain', 'deposit'].includes(state)) {
      return showErrorHelp(document.getElementById('webErrorScreen'));
    }
    window.__yaFormClose();
    action(result);
    update();
  });
  return {open, update};
}
