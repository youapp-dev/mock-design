(() => {
  if (prototypeVersion !== '3.5.0') return;

  const phone = document.getElementById('phone');
  const micSelector = '.cbar2 [data-act="recStart"]';
  const minDuration = 400;
  const cancelDistance = 130;
  const lockDistance = 95;
  const barCount = 30;
  let gesture;
  let recordFrame;
  let playbackFrame;
  let playback;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const chatOpen = () => S.screen === 'chat' || S.screen === 'bchat';
  const recording = () => ['rec', 'lock'].includes(S.rec?.mode);
  const vibrate = pattern => navigator.vibrate?.(pattern);
  const durationText = seconds => fmtDur(Math.ceil(seconds));
  const clockText = ms => `${fmtDur(Math.floor(ms / 1000))},${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`;
  const elapsed = (record, now = performance.now()) => record.duration + (record.started === null ? 0 : now - record.started);
  const dragStyles = (x, y) => ({'--dx':`${x}px`, '--dy':`${y}px`,
    '--slide':1 + x / cancelDistance, '--lock-progress':-y / lockDistance});
  const waveform = levels => Array.from({length:barCount}, (_, i) => {
    const start = Math.floor(i * levels.length / barCount);
    const end = Math.max(start + 1, Math.floor((i + 1) * levels.length / barCount));
    return Math.round(12 + 88 * Math.max(.06, ...levels.slice(start, end)));
  });
  const demoWaveform = Array.from({length:barCount}, (_, i) => 24 + (i * 37) % 62);
  const bars = (values, progress = 0) => `<span class="wave vn350-wave" aria-hidden="true">${values.map((value, i) =>
    `<i class="${i / values.length < progress ? 'on' : ''}" style="--bar:${value}%"></i>`).join('')}</span>`;
  const playerButton = (active, action, attributes = '', label = 'voice message') =>
    `<button type="button" class="vplay" data-act="${action}" ${attributes} aria-label="${active ? 'Pause' : 'Play'} ${label}">${ic(active ? 'pause' : 'play')}</button>`;

  function renderChat(scrollToEnd = false) {
    const before = document.getElementById('chatScroll');
    const offset = before?.scrollTop;
    const atEnd = before && before.scrollHeight - before.clientHeight - offset < 12;
    const primary = '.cfoot .vn350-primary';
    const previous = phone.querySelector(primary)?.getBoundingClientRect();
    const previousMode = phone.querySelector('[data-voice-mode]')?.dataset.voiceMode;
    render();
    const after = document.getElementById('chatScroll');
    if (after && offset !== undefined) after.scrollTop = scrollToEnd && atEnd ? after.scrollHeight : offset;
    if (reducedMotion.matches) return;
    const next = phone.querySelector(primary);
    const nextMode = phone.querySelector('[data-voice-mode]')?.dataset.voiceMode;
    if (previousMode === nextMode) return;
    if (next && previous) {
      const rect = next.getBoundingClientRect();
      const x = previous.left + previous.width / 2 - rect.left - rect.width / 2;
      const y = previous.top + previous.height / 2 - rect.top - rect.height / 2;
      next.animate([{translate:`${x}px ${y}px`, scale:previous.width / rect.width}, {translate:'0px 0px', scale:1}],
        {duration:180, easing:'cubic-bezier(.2,.75,.3,1)'});
    }
    phone.querySelector('.vn350-pill-content')?.animate([{opacity:.52}, {opacity:1}], {duration:150, easing:'ease-out'});
    phone.querySelector('.vn350-float')?.animate([{opacity:0, transform:'translateY(8px)'}, {opacity:1, transform:'translateY(0)'}],
      {duration:170, easing:'ease-out'});
  }

  function playbackProgress() {
    return playback ? Math.min(1, (performance.now() - playback.started) / playback.duration) : 0;
  }

  function updatePlayer(holder, active, progress, seconds) {
    if (!holder) return;
    const button = holder.querySelector('.vplay');
    const label = `${active ? 'Pause' : 'Play'} ${holder.dataset.voicePlayer === 'preview' ? 'recording preview' : 'voice message'}`;
    if (button.getAttribute('aria-label') !== label) {
      button.setAttribute('aria-label', label);
      button.innerHTML = ic(active ? 'pause' : 'play');
    }
    const positions = holder.querySelectorAll('.wave i');
    positions.forEach((bar, i) => bar.classList.toggle('on', i / positions.length < progress));
    holder.querySelector('.vmeta').textContent = durationText(seconds);
  }

  function playbackHolder(key) {
    return [...phone.querySelectorAll('[data-voice-player]')].find(node => node.dataset.voicePlayer === key);
  }

  function stopPlayback() {
    if (!playback) return;
    cancelAnimationFrame(playbackFrame);
    updatePlayer(playbackHolder(playback.key), false, 0, playback.duration / 1000);
    playback = null;
  }

  function play(key, seconds, source) {
    const same = playback?.key === key && playback.source === source;
    stopPlayback();
    if (same || !Number.isFinite(seconds) || seconds <= 0) return;
    playback = {key, source, started:performance.now(), duration:seconds * 1000};
    const tick = () => {
      if (!chatOpen() || (key === 'preview' ? S.rec !== source : curChat().msgs !== source)) return stopPlayback();
      const holder = playbackHolder(key);
      const progress = playbackProgress();
      if (!holder || progress >= 1) return stopPlayback();
      updatePlayer(holder, true, progress, seconds * (1 - progress));
      playbackFrame = requestAnimationFrame(tick);
    };
    tick();
  }

  function releaseGesture() {
    const id = gesture?.id;
    gesture = null;
    if (id !== undefined && phone.hasPointerCapture(id)) phone.releasePointerCapture(id);
  }

  function stopRecording() {
    cancelAnimationFrame(recordFrame);
    releaseGesture();
    if (playback?.key === 'preview') stopPlayback();
  }

  function animateRecording(record) {
    cancelAnimationFrame(recordFrame);
    const frame = now => {
      if (S.rec !== record || !recording() || !chatOpen() || curChat().msgs !== record.thread) return;
      const ms = elapsed(record, now);
      if (ms >= 300000) return A.recSend();
      if (Math.random() < .07) record.target = Math.random() < .22 ? .04 : .3 + Math.random() * .7;
      record.level += (record.target - record.level) * .18;
      if (ms - record.sampleAt >= 70) {
        record.levels.push(record.level);
        record.sampleAt = ms;
      }
      const timer = phone.querySelector('#recT');
      if (timer) timer.textContent = clockText(ms);
      phone.querySelector('.vn350-rec')?.style.setProperty('--level', 1 + record.level * .55);
      recordFrame = requestAnimationFrame(frame);
    };
    recordFrame = requestAnimationFrame(frame);
  }

  function start() {
    if (S.rec || !chatOpen()) return;
    stopPlayback();
    const record = S.rec = {mode:gesture ? 'rec' : 'lock', started:performance.now(), duration:0,
      thread:curChat().msgs, levels:[], sampleAt:0, level:.2, target:.55};
    renderChat(true);
    vibrate(12);
    if (!gesture) phone.querySelector('[data-act="recPause"]')?.focus({preventScroll:true});
    animateRecording(record);
  }

  function lock() {
    if (S.rec?.mode !== 'rec') return;
    S.rec.mode = 'lock';
    releaseGesture();
    renderChat();
    vibrate(18);
  }

  function pause() {
    const record = S.rec;
    if (record?.mode === 'lock') {
      record.duration = elapsed(record);
      record.started = null;
      record.mode = 'prev';
      cancelAnimationFrame(recordFrame);
    } else if (record?.mode === 'prev') {
      stopPlayback();
      record.started = performance.now();
      record.mode = 'lock';
      animateRecording(record);
    } else return;
    renderChat();
    vibrate(10);
    phone.querySelector('[data-act="recPause"]')?.focus({preventScroll:true});
  }

  function cancel() {
    if (!S.rec || S.rec.mode === 'trash') return;
    stopRecording();
    const discarded = S.rec = {mode:'trash'};
    renderChat();
    vibrate([10, 40, 10]);
    timers.rec = setTimeout(() => {
      if (S.rec !== discarded) return;
      stopRec();
      if (chatOpen()) renderChat();
    }, 1000);
  }

  function finish(record) {
    if (record.mode === 'trash' || !chatOpen() || curChat().msgs !== record.thread) return;
    const ms = Math.min(300000, elapsed(record));
    if (ms < minDuration) {
      stopRec();
      renderChat();
      toast('Hold to record, release to send', 'info', 1700);
      return;
    }
    record.sec = ms / 1000;
    vibrate(8);
    return waveform(record.levels);
  }

  function idle(options) {
    return `<div class="cbar2 vn350-composer ${S.ctext?.trim() ? 'typing' : ''}" data-voice-mode="idle">
      <div class="vn350-pill vn350-pill-content">
        <button type="button" class="iconbtn cx-emob" data-act="cxEmo" aria-label="Emoji">${ic('cxSmile')}</button>
        <input class="cinput" id="${options.inId}" data-model="ctext" value="${esc(S.ctext || '')}" placeholder="Message" maxlength="1000" autocomplete="off">
        <button type="button" class="iconbtn" data-act="cAttach" aria-label="Attach media">${ic('clip')}</button>
        <button type="button" class="iconbtn" data-act="voiceCamera350" aria-label="Camera">${ic('camera')}</button>
      </div>
      <button type="button" class="csend micb vn350-mic vn350-primary" data-act="recStart" aria-label="Record voice message">${ic('mic')}</button>
      <button type="button" class="csend sendb vn350-primary" data-act="${options.sendAct}" aria-label="Send">${ic('send')}</button>
    </div>`;
  }

  function composer(record) {
    const {mode} = record;
    if (mode === 'trash') return `<div class="recbar vn350-rec vn350-trash" data-voice-mode="trash" role="status" aria-label="Voice message discarded"><div class="vn350-pill"><span class="vn350-bin"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="vn350-lid" d="M3 6h18M9 6V3h6v3"/><path d="m5 9 1 12h12l1-12M10 10v7m4-7v7"/></svg><i></i></span></div><span class="csend vn350-primary" aria-hidden="true">${ic('mic')}</span></div>`;
    const preview = mode === 'prev';
    const held = mode === 'rec';
    const active = preview && playback?.source === record;
    const progress = active ? playbackProgress() : 0;
    const drag = held && record.drag ? Object.entries(dragStyles(...record.drag)).map(([name,value]) => `${name}:${value}`).join(';') : '';
    return `<div class="recbar vn350-rec" data-voice-mode="${mode}"${drag ? ` style="${drag}"` : ''}>
      <div class="vn350-pill vn350-pill-content">
      ${preview ? `<button type="button" class="iconbtn vn350-danger" data-act="recCancel" aria-label="Delete recording">${ic('trash')}</button>
        <span class="vn350-preview" data-voice-player="preview">${playerButton(active, 'voicePreview350', '', 'recording preview')}
          ${bars(waveform(record.levels), progress)}<span class="vmeta">${durationText(record.duration / 1000 * (1 - progress))}</span></span>`
        : `<span class="rdot" aria-hidden="true"></span><b id="recT">${clockText(elapsed(record))}</b>
          ${held ? '<span class="vn350-slide">‹ Slide to cancel</span>' : '<button type="button" class="link vn350-cancel" data-act="recCancel">Cancel</button>'}`}
      </div><div class="vn350-end">
        ${held ? `<button type="button" class="iconbtn vn350-float" data-act="recLock" aria-label="Lock for hands-free recording">${ic('lock')}<span class="vn350-lock-cue" aria-hidden="true">⌃</span></button>
          <span class="csend vn350-hold vn350-primary" aria-hidden="true">${ic('mic')}</span>`
          : `<button type="button" class="iconbtn vn350-float ${preview ? '' : 'vn350-danger'}" data-act="recPause" aria-label="${preview ? 'Resume' : 'Pause'} recording">${ic(preview ? 'mic' : 'pause')}</button>
          <button type="button" class="csend vn350-primary" data-act="recSend" aria-label="Send voice message">${ic('send')}</button>`}
      </div></div>`;
  }

  function message(msg, source) {
    const key = `message-${msg.id}`;
    const active = playback?.key === key && playback.source === source;
    const progress = active ? playbackProgress() : 0;
    return `<span class="vn vn350-message" data-voice-player="${esc(key)}">${playerButton(active, 'vPlay', `data-id="${esc(msg.id)}"`)}
      ${bars(msg.waveform || demoWaveform, progress)}<span class="vmeta">${durationText(msg.dur * (1 - progress))}</span></span>`;
  }

  phone.addEventListener('pointerdown', event => {
    if (!event.target.closest(micSelector) || event.button !== 0 || gesture || S.rec) return;
    event.preventDefault();
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
    phone.setPointerCapture(event.pointerId);
    A.recStart();
    if (!S.rec) releaseGesture();
  });
  phone.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId || S.rec?.mode !== 'rec') return;
    let x = Math.min(0, event.clientX - gesture.x);
    let y = Math.min(0, event.clientY - gesture.y);
    if (-x > -y) y = 0;
    else x = 0;
    if (x <= -cancelDistance) return cancel();
    if (y <= -lockDistance) return lock();
    S.rec.drag = [x,y];
    const bar = phone.querySelector('.vn350-rec');
    if (bar) Object.entries(dragStyles(x,y)).forEach(([name,value]) => bar.style.setProperty(name,value));
  });
  phone.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    releaseGesture();
    if (S.rec?.mode === 'rec') A.recSend();
  });
  phone.addEventListener('pointercancel', event => {
    if (gesture?.id === event.pointerId) cancel();
  });
  phone.addEventListener('lostpointercapture', event => {
    if (gesture?.id === event.pointerId) cancel();
  });
  phone.addEventListener('contextmenu', event => {
    if (event.target.closest(micSelector) || S.rec?.mode === 'rec') event.preventDefault();
  });
  phone.addEventListener('click', event => {
    if (event.detail && event.target.closest(micSelector)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  A.voicePreview350 = () => {
    if (S.rec?.mode === 'prev') play('preview', S.rec.duration / 1000, S.rec);
  };
  A.voiceCamera350 = () => {
    const chat = S.screen === 'chat' ? conv() : null;
    if (chat?.group && chat.perm && myRole(chat) === 'member' && !chat.perm.media.photo && !chat.perm.media.video) {
      A.cAttach();
      if (S.sheet === 'cAttach') A.cattOff({dataset:{k:'attachCam'}});
      return;
    }
    A.attachCam();
  };
  function sent(id) {
    renderChat();
    scrollChat();
    if (!reducedMotion.matches) phone.querySelector(`[data-voice-player="message-${id}"]`)?.closest('.bub')
      ?.animate([{opacity:.35, transform:'translateY(7px) scale(.97)'}, {opacity:1, transform:'none'}],
        {duration:210, easing:'ease-out'});
  }
  voiceNotes350 = {start, lock, pause, cancel, finish, idle, composer, message, sent, recording, stopRecording, stopPlayback,
    playMessage: (msg, source) => { if (msg && !msg.del) play(`message-${msg.id}`, msg.dur, source); }};
})();
