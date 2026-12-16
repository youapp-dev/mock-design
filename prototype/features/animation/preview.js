const picker = document.getElementById('scenario');
const demo = document.getElementById('demo');
const overlay = document.getElementById('overlay');
const systemReduced = matchMedia('(prefers-reduced-motion: reduce)');
const photo = '../feed/photos/pb1.webp';
const easing = 'cubic-bezier(.2,.75,.25,1)';
let forceReduced = false;
let closing = false;
let photoSource;
let revealTimer;
let toastTimer;

const title = {
  fade: 'Discover tabs', push: 'Locals conversation', expand: 'Feed photo',
  rise: 'Merchant filters', spring: 'Post and booking feedback',
  press: 'Button press', inline: 'Payment breakdown',
  reveal: 'Transaction history', notice: 'Connection and confirmation',
};

function play(element, frames, duration) {
  if (forceReduced || systemReduced.matches) {
    const exiting = frames.at(-1).opacity === 0;
    frames = exiting ? [{opacity: 1}, {opacity: 0}] : [{opacity: 0}, {opacity: 1}];
    duration = 100;
  }
  return element.animate(frames, {duration, easing, fill: 'both'});
}

function showMotionScenario(scenario, reduced = forceReduced) {
  if (!Object.hasOwn(title, scenario)) return;
  forceReduced = reduced;
  document.body.classList.toggle('reduce-motion', reduced);
  clearTimeout(revealTimer);
  clearTimeout(toastTimer);
  overlay.getAnimations({subtree: true}).forEach(animation => animation.cancel());
  if (overlay.open) overlay.close();
  closing = false;
  picker.value = scenario;
  const examples = {
    fade: `<div class="switch" role="group" aria-label="Discover category">
      <button data-tab="Everything" aria-pressed="true">Everything</button>
      <button data-tab="Nearby" aria-pressed="false">Nearby</button></div>
      <p id="tabContent" aria-live="polite">Browse services, activities, and merchants.</p>`,
    push: '<div id="conversation"><p>YouApp Products</p><button class="primary" data-action="openChat">Open chat</button></div>',
    expand: `<button class="photo" data-action="expand" aria-label="Expand pickleball photo"><img src="${photo}" alt="Pickleball in Kuala Lumpur"></button>`,
    rise: '<p>Pick how to sort merchants.</p><button class="primary" data-action="sheet">Open filters</button>',
    spring: `<div class="feedback"><button data-action="like" aria-pressed="false">Like</button>
      <button class="primary" data-action="confirm">Confirm booking</button></div>
      <p class="result" role="status"></p>`,
    press: '<button class="primary press-sample" data-action="press">Preview press</button><p role="status" id="pressStatus">Press and hold to preview feedback.</p>',
    inline: '<button data-action="inline" aria-expanded="false" aria-controls="feeDetails">Show fee breakdown</button><div class="fee-details" id="feeDetails" hidden><p>Payment RM 25.00<br>Fee RM 1.50<br>Total RM 26.50</p></div>',
    reveal: '<button data-action="reveal">Reload history</button><div id="history" aria-live="polite"><p>Merchant payment · RM 25.00</p></div>',
    notice: '<div class="feedback"><button data-action="banner" aria-pressed="false">Simulate offline</button><button data-action="toast">Simulate copy link</button></div><div class="notice" id="connectionNotice" role="status"></div><div class="notice" id="toastNotice" role="status"></div>',
  };
  demo.innerHTML = `<h2 id="demoTitle">${title[scenario]}</h2><div class="stage">${examples[scenario]}</div>`;
}

function toggleFeeDetails(button) {
  const details = document.getElementById('feeDetails');
  const start = details.getBoundingClientRect().height;
  details.getAnimations().forEach(animation => animation.cancel());
  const expanding = button.getAttribute('aria-expanded') === 'false';
  button.setAttribute('aria-expanded', String(expanding));
  button.textContent = expanding ? 'Hide fee breakdown' : 'Show fee breakdown';
  details.hidden = false;
  const end = expanding ? details.scrollHeight : 0;
  const animation = play(details, [{height:`${start}px`}, {height:`${end}px`, opacity:expanding ? 1 : 0}], 220);
  animation.finished.then(() => {
    details.hidden = !expanding;
    animation.cancel();
  }, () => {});
}

function reloadHistory() {
  clearTimeout(revealTimer);
  const history = document.getElementById('history');
  history.getAnimations().forEach(animation => animation.cancel());
  history.innerHTML = '<div class="loading-placeholder" aria-hidden="true"><span></span><span></span></div>';
  history.setAttribute('aria-label', 'Loading transaction history');
  revealTimer = setTimeout(() => {
    history.removeAttribute('aria-label');
    history.innerHTML = '<p>Merchant payment · RM 25.00</p>';
    play(history, [{opacity:0},{opacity:1}], 180);
  }, 650);
}

function showNotice(element, message) {
  element.getAnimations().forEach(animation => animation.cancel());
  element.textContent = message;
  play(element, [{transform:'translateY(6px)',opacity:0},{transform:'none',opacity:1}], 200);
}

function photoTransform() {
  const image = overlay.querySelector('img');
  const target = image.getBoundingClientRect();
  const source = photoSource.getBoundingClientRect();
  const x = source.x + (source.width - target.width) / 2;
  const y = source.y + (source.height - target.height) / 2;
  return `translate(${x}px,${y}px) scale(${source.width / target.width},${source.height / target.height})`;
}

async function dismissOverlay() {
  if (!overlay.open || closing) return;
  closing = true;
  const expanded = overlay.classList.contains('photo-view');
  const element = expanded ? overlay.querySelector('img') : overlay;
  const animation = play(element, [{transform:'none',opacity:1}, {
    transform:expanded ? photoTransform() : 'translateY(100%)', opacity:0,
  }], 220);
  try { await animation.finished; } catch { return; }
  overlay.close();
  animation.cancel();
  closing = false;
}

demo.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.tab) {
    if (button.getAttribute('aria-pressed') === 'true') return;
    demo.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed','false');
    button.setAttribute('aria-pressed','true');
    const content = document.getElementById('tabContent');
    content.textContent = button.dataset.tab === 'Nearby'
      ? 'Explore posts near Kuala Lumpur.' : 'Browse services, activities, and merchants.';
    content.getAnimations().forEach(animation => animation.cancel());
    play(content, [{opacity:0},{opacity:1}], 200);
    return;
  }
  switch (button.dataset.action) {
    case 'press':
      document.getElementById('pressStatus').textContent = 'Press registered.';
      break;
    case 'inline':
      toggleFeeDetails(button);
      break;
    case 'reveal':
      reloadHistory();
      break;
    case 'banner': {
      const offline = button.getAttribute('aria-pressed') === 'false';
      button.setAttribute('aria-pressed', String(offline));
      button.textContent = offline ? 'Restore connection' : 'Simulate offline';
      showNotice(document.getElementById('connectionNotice'), offline ? 'No internet connection' : 'Back online');
      break;
    }
    case 'toast': {
      clearTimeout(toastTimer);
      const toast = document.getElementById('toastNotice');
      showNotice(toast, 'Link copied');
      toastTimer = setTimeout(() => {
        play(toast, [{opacity:1},{opacity:0}], 150).finished.then(() => { toast.textContent = ''; }, () => {});
      }, 1800);
      break;
    }
    case 'openChat':
    case 'backChat': {
      const open = button.dataset.action === 'openChat';
      const pane = document.getElementById('conversation');
      pane.innerHTML = open
        ? '<button data-action="backChat">Back to Locals</button><p>YouApp Products</p><p>Can we review the new Feed today?</p>'
        : '<p>YouApp Products</p><button class="primary" data-action="openChat">Open chat</button>';
      pane.getAnimations().forEach(animation => animation.cancel());
      play(pane, [{transform:`translateX(${open ? 100 : -30}%)`,opacity:.6},{transform:'none',opacity:1}], 260);
      pane.querySelector('button').focus();
      break;
    }
    case 'sheet':
      overlay.className = 'sheet';
      overlay.innerHTML = '<h2>Sort merchants</h2><div class="stage"><button data-sort="Nearest">Nearest</button><button data-sort="Top rated">Top rated</button><button data-close>Cancel</button></div>';
      overlay.showModal();
      play(overlay, [{transform:'translateY(100%)'},{transform:'none'}], 270);
      break;
    case 'expand':
      photoSource = button.querySelector('img');
      overlay.className = 'photo-view';
      overlay.innerHTML = `<img src="${photo}" alt="Pickleball in Kuala Lumpur"><button data-close>Close photo</button>`;
      overlay.showModal();
      play(overlay.querySelector('img'), [{transform:photoTransform()},{transform:'none'}], 280);
      break;
    case 'like': {
      const liked = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(liked));
      button.textContent = liked ? 'Liked' : 'Like';
      button.getAnimations().forEach(animation => animation.cancel());
      if (liked) play(button, [{transform:'scale(.95)'},{transform:'scale(1.1)',offset:.55},{transform:'scale(1)'}], 260);
      break;
    }
    case 'confirm': {
      const result = demo.querySelector('.result');
      result.innerHTML = '<img src="../../../design-system/assets/Icons/check-circle-fill.svg" alt="">Booking confirmed';
      play(result.querySelector('img'), [{transform:'scale(.65)'},{transform:'scale(1.15)',offset:.6},{transform:'scale(1)'}], 280);
      break;
    }
  }
});

overlay.addEventListener('click', event => {
  const sort = event.target.closest('[data-sort]');
  if (sort) demo.querySelector('.stage p').textContent = `Sort by ${sort.dataset.sort.toLowerCase()}.`;
  if (sort || event.target.closest('[data-close]') || event.target === overlay) dismissOverlay();
});
overlay.addEventListener('cancel', event => {
  event.preventDefault();
  dismissOverlay();
});
picker.addEventListener('change', () => {
  showMotionScenario(picker.value);
  if (window.parent !== window) window.parent.selectPrototypeAnimation?.(picker.value);
});
document.getElementById('exit').addEventListener('click', () => window.parent.closePrototypeAnimation?.());
window.showMotionScenario = showMotionScenario;
showMotionScenario('fade');
