// Shared by Edit profile and the merchant claim form in both frames.
(() => {
  const P = window.YA_PHONE;
  let selected, onPick;
  P.chooseCountry = (cc, apply) => {
    selected = cc;
    onPick = apply;
    S.pphQ = '';
    S.pphSearch = false;
    go('pfCountry');
  };
  function keepFocus(id, pos) {
    const field = document.getElementById(id);
    field.focus();
    if (pos != null) field.setSelectionRange(pos, pos);
  }
  /* country list */
  V.pfCountry = () => { const q = (S.pphQ || '').trim().toLowerCase(); const sel = selected; const list = P.list.filter(c => !q || (c[1] + ' ' + c[2]).toLowerCase().includes(q));
    const head = S.pphSearch ? `<div class="topbar ya-cch"><button class="iconbtn" data-act="pphSearchX" aria-label="Close search">${ic('back')}</button><input id="pphQ" value="${esc(S.pphQ || '')}" placeholder="Search country or code" aria-label="Search country or code" autocomplete="off">${q ? `<button class="iconbtn" data-act="pphClear" aria-label="Clear search">${ic('close')}</button>` : ''}</div>`
      : `<div class="topbar"><button class="iconbtn" data-act="back" aria-label="Back">${ic('back')}</button><span class="t-headline" style="flex:1; text-align:center">Choose country</span><button class="iconbtn" data-act="pphSearch" aria-label="Search">${ic('search')}</button></div>`;
    return `<div class="screen">${statusBar()}${head}<div class="scroll"><div class="ya-ccl" role="radiogroup" aria-label="Country">${list.map(c => `<button class="ya-ccrow ${sel === c[0] ? 'on' : ''}" role="radio" aria-checked="${sel === c[0]}" data-act="pphPick" data-c="${c[0]}">${P.flag(c[0])}<b>${esc(c[1])}</b><span>${c[2]}</span></button>`).join('')
      || '<div class="ya-ccnone"><b>No country found</b><span>Try another name or code.</span></div>'}</div></div></div>`; };

  Object.assign(A, {
    pphSearch: () => { S.pphSearch = true; render(); keepFocus('pphQ'); },
    pphSearchX: () => { S.pphSearch = false; S.pphQ = ''; render(); },
    pphClear: () => { S.pphQ = ''; render(); keepFocus('pphQ'); },
    pphPick: el => {
      S.pphSearch = false;
      S.pphQ = '';
      onPick(el.dataset.c);
      back();
    },
  });
  document.addEventListener('input', e => {
    if (e.target.id !== 'pphQ') return;
    S.pphQ = e.target.value;
    const pos = e.target.selectionStart;
    render();
    keepFocus('pphQ', pos);
  });
  document.head.insertAdjacentHTML('beforeend', `<style>
  .ya-flag{display:block; width:28px; height:28px; border-radius:50%; overflow:hidden; flex:none; box-shadow:0 0 0 1px rgba(9,20,26,.08)} .ya-flag svg{display:block; width:100%; height:100%}
  .ya-ccl{display:grid; align-content:start}
  .ya-ccrow{display:flex; align-items:center; gap:14px; width:100%; min-height:56px; padding:0 16px; border:0; border-bottom:1px solid var(--a-line); background:#fff; text-align:left; font:inherit; cursor:pointer}
  .ya-ccrow b{flex:1; font:500 16px Inter, sans-serif; color:var(--a-ink)} .ya-ccrow > span:last-child{font:600 15px Inter, sans-serif; color:var(--a-indigo)}
  .ya-ccrow.on{background:var(--a-indigo-100)} .ya-ccrow.on b{font-weight:700}
  .ya-ccrow:focus-visible, .ya-ctry:focus-visible{outline:2px solid var(--a-indigo); outline-offset:-2px}
  .ya-cch{gap:4px} .ya-cch input{flex:1; min-width:0; height:40px; border:0; outline:0; background:none; font:400 16px Inter, sans-serif; color:var(--a-ink)}
  .ya-ccnone{display:grid; justify-items:center; gap:4px; padding:48px 24px; text-align:center} .ya-ccnone b{color:var(--a-ink)} .ya-ccnone span{color:var(--a-ink-3); font-size:14px}
  </style>`);
})();
