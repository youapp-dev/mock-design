(() => {
  const frame = document.getElementById('a30');
  const panel = document.getElementById('tripLocalsScenarios');
  const plusControl = document.getElementById('tripLocalsPlus');
  const get = () => frame.contentWindow.__tripLocals;
  const update = () => {
    const locals = get();
    panel.hidden = !frame.classList.contains('on') || !locals?.visible();
    panel.querySelector('[data-lc-scenario=accepted]').disabled = !locals?.pendingGreeting();
    const plusActive = !!locals?.plusActive();
    plusControl.querySelector('[data-lc-scenario=plus]').setAttribute('aria-pressed', String(plusActive));
    plusControl.querySelector('[data-lc-scenario=free]').setAttribute('aria-pressed', String(!plusActive));
  };
  document.getElementById('openTripLocals').addEventListener('click', () => {
    if (get()) window.__bridge('w2', 'tripLocals', {});
  });
  panel.addEventListener('click', event => {
    const key = event.target.closest('[data-lc-scenario]')?.dataset.lcScenario;
    if (key) get()?.scenario(key);
  });
  plusControl.addEventListener('click', event => {
    const localsPlusScenario = event.target.closest('[data-lc-scenario]')?.dataset.lcScenario;
    if (localsPlusScenario && get()) window.__bridge('w2', 'tripLocals', {localsPlusScenario});
  });
  window.addEventListener('trip-locals-render', update);
  new MutationObserver(update).observe(frame,{attributes:true,attributeFilter:['class']});
  if (new URLSearchParams(location.search).get('feature') === 'trip-locals') {
    const ready = () => {if(get())window.__bridge('w2','tripLocals',{});};
    if(get())ready();
    else frame.addEventListener('load',ready,{once:true});
  }
})();
