(() => {
  if (new URLSearchParams(location.search).get('motion') !== 'on') return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.2,.75,.25,1)';
  const animations = new WeakMap();
  const sheetSelector = ':scope > .sheet, :scope > .dialog';
  const loadingSelector = '.skel, .service-feed-skeleton, [data-motion-loading], [data-merchant-skeleton], .xs-recipient-skeleton, .wr-swap-skeleton';
  const activeTabs = '[role="tab"][aria-selected="true"], .service-feed-categories [aria-pressed="true"]';
  const tabActions = '[role="tab"], .bnav button, .bottomnav button, [data-act="youTab"], [data-act="hostTab"], [data-act="serviceFeedCategory"]';
  const photoSelector = '.service-feed-viewer-image > img';
  let last;
  let intent;
  let photoSource;

  document.documentElement.classList.add('app-motion');

  function play(element, frames, duration) {
    if (!element?.animate) return;
    animations.get(element)?.cancel();
    if (reduced.matches) {
      if (frames[0].opacity === undefined && frames.at(-1).opacity === undefined) return;
      frames = frames.map(({opacity}) => ({opacity:opacity ?? 1}));
      duration = Math.min(duration, 100);
    }
    animations.set(element, element.animate(frames, {duration, easing}));
  }

  function fade(element, duration = 180) {
    play(element, [{opacity:.68}, {opacity:1}], duration);
  }

  function rise(element) {
    play(element, [{translate:'0 28px', opacity:.55}, {translate:'none', opacity:1}], 250);
  }

  function spring(element) {
    play(element, [{scale:.93}, {scale:1.08, offset:.58}, {scale:1}], 250);
  }

  function tabKey(root) {
    return [...root.querySelectorAll(activeTabs)].map(tab => tab.textContent.trim()).join('|');
  }

  function imageTransform(from, to) {
    const x = from.left + (from.width - to.width) / 2 - to.left;
    const y = from.top + (from.height - to.height) / 2 - to.top;
    return `translate(${x}px,${y}px) scale(${from.width / to.width},${from.height / to.height})`;
  }

  function animatePhoto(root, screen, previousScreen) {
    if (screen === 'serviceFeedViewer' && photoSource) {
      const image = root.querySelector(photoSelector);
      const target = image?.getBoundingClientRect();
      if (!target?.width || !target.height || !photoSource.rect.width || !photoSource.rect.height) return false;
      play(image, [{transform:imageTransform(photoSource.rect, target), opacity:.75}, {transform:'none', opacity:1}], 280);
      return true;
    }
    if (previousScreen !== 'serviceFeedViewer' || !photoSource) return false;
    const from = photoSource.viewerRect;
    const source = photoSource;
    photoSource = null;
    if (!from?.width || !from.height) return false;
    requestAnimationFrame(() => {
      const image = root.querySelector(`[data-act="serviceFeedOpenPhoto"][data-k="${CSS.escape(source.id)}"][data-i="${CSS.escape(source.index)}"] img`);
      const target = image?.getBoundingClientRect();
      const scroll = image?.closest('.scroll')?.getBoundingClientRect();
      if (target?.width && target.height && scroll && target.bottom > scroll.top && target.top < scroll.bottom) {
        play(image, [{transform:imageTransform(from, target), opacity:.65}, {transform:'none', opacity:1}], 240);
      }
    });
    return true;
  }

  function beforeRender(root, nextScreen, nextOverlay) {
    if (!root || !last) return;
    if (last.screen === 'serviceFeedViewer') {
      if (photoSource) photoSource.viewerRect = root.querySelector(photoSelector)?.getBoundingClientRect();
    }
    last.loading = Boolean(root.querySelector(loadingSelector));
    if (last.overlayKey && !nextOverlay && last.screen === nextScreen) {
      const sheet = root.querySelector(sheetSelector);
      if (sheet) last.dismissedSheet = sheet.cloneNode(true);
    }
  }

  function afterRender(root, screen, overlayKey, historyDepth) {
    const view = root.querySelector(':scope > .screen') || root.firstElementChild;
    if (!view) return;
    const previous = last;
    const tabs = tabKey(view);
    last = {screen, overlayKey, historyDepth, tabs};
    if (!previous) return;

    const navigated = previous.screen !== screen;
    const content = view.querySelector('.scroll, #mainScroll') || view;
    if (navigated) {
      const frameTransition = window.frameElement?.getAnimations().some(animation => animation.playState !== 'finished');
      if (!frameTransition && !animatePhoto(root, screen, previous.screen)) {
        const backwards = historyDepth < previous.historyDepth || intent === 'back';
        if (!view.querySelector('.success')) {
          if (intent === 'tab' || previous.screen === 'splash') fade(view);
          else play(view, [{translate:`${backwards ? '-18px' : '24px'} 0`, opacity:.72}, {translate:'none', opacity:1}], 240);
        }
      }
      spring(view.querySelector('.success .cele-badge.ok'));
    } else if (tabs !== previous.tabs || intent === 'tab' || (previous.loading && !root.querySelector(loadingSelector))) {
      fade(content);
    }
    if (overlayKey && previous.overlayKey !== overlayKey) {
      const sheet = root.querySelector(sheetSelector);
      if (sheet?.matches('.dialog, .tm')) fade(sheet);
      else rise(sheet);
    }
    if (previous.dismissedSheet) {
      const sheet = previous.dismissedSheet;
      sheet.inert = true;
      sheet.setAttribute('aria-hidden', 'true');
      sheet.removeAttribute('id');
      sheet.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
      sheet.style.pointerEvents = 'none';
      root.append(sheet);
      const frames = sheet.matches('.dialog, .tm') ? [{opacity:1}, {opacity:0}]
        : [{translate:'none',opacity:1}, {translate:'0 24px',opacity:0}];
      play(sheet, frames, 180);
      const animation = animations.get(sheet);
      if (animation) animation.finished.then(() => sheet.remove(), () => sheet.remove());
      else sheet.remove();
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest?.('#phone [data-act], #phone [role="tab"]');
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    const {act, k, i} = button.dataset;
    intent = button.matches(tabActions) ? 'tab' : act === 'back' ? 'back' : undefined;
    queueMicrotask(() => { intent = undefined; });
    if (act === 'serviceFeedOpenPhoto') {
      const rect = button.querySelector('img')?.getBoundingClientRect();
      if (rect) photoSource = {id:k,index:i,rect};
    }
    if (act === 'serviceFeedLike' || act === 'serviceFeedSave') {
      queueMicrotask(() => {
        const selected = document.querySelector(`#phone [data-act="${act}"][data-k="${CSS.escape(k)}"][aria-pressed="true"]`);
        spring(selected);
      });
    }
  }, true);

  window.YouAppMotion = {
    beforeRender,
    afterRender,
    notice: element => play(element, [{translate:'0 6px',opacity:.45}, {translate:'none',opacity:1}], 180),
    replaceResults(element, html, movedTab = false) {
      const wasLoading = Boolean(element.querySelector(loadingSelector));
      element.innerHTML = html;
      if (movedTab || (wasLoading && !element.querySelector(loadingSelector))) fade(element);
    },
  };
})();
