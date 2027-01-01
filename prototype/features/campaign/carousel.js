// Shared by the Discover feed and the invitation in its own document.
customElements.define('campaign-slider', class extends HTMLElement {
  connectedCallback() {
    const track = this.querySelector('.cp-track');
    const slides = [...track.children];
    const count = slides.length;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const options = {signal: controller.signal};
    let current = 0, drag, timer, visible = false, suppressClick = false;
    this.setAttribute('role', 'region');
    this.setAttribute('aria-roledescription', 'carousel');
    this.setAttribute('aria-label', 'Campaigns');
    const controls = document.createElement('div');
    controls.className = 'cp-controls';
    this.append(controls);
    const dots = slides.map((slide, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show ' + slide.dataset.title);
      dot.className = 'cp-dot';
      dot.onclick = () => show(i);
      controls.append(dot);
      return dot;
    });

    const schedule = () => {
      clearTimeout(timer);
      if (!motion.matches && !drag && visible && !document.hidden &&
          !this.closest('[inert]') && !this.querySelector(':focus-visible')) {
        timer = setTimeout(() => show((current + 1) % count, 1), 2000);
      }
    };
    function show(next, direction = Math.sign(next - current)) {
      const previous = current;
      current = next;
      slides.forEach((slide, i) => {
        slide.inert = i !== current;
        dots[i].setAttribute('aria-current', String(i === current));
        slide.getAnimations().forEach(a => a.cancel());
        const start = slide.style.transform || (i === previous ? 'none' : 'translateX(' + direction * 100 + '%)');
        slide.style.transform = '';
        if (!motion.matches && (i === current || i === previous) && (next !== previous || start !== 'none')) {
          const end = i === current ? 'none' : 'translateX(' + -direction * 100 + '%)';
          slide.animate([{transform:start,visibility:'visible'}, {transform:end,visibility:'visible'}],
            {duration:260, easing:'cubic-bezier(.22,.7,.25,1)'});
        }
      });
      schedule();
    }
    track.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      suppressClick = false;
      drag = {id:e.pointerId, x:e.clientX, y:e.clientY};
      schedule();
    }, options);
    track.addEventListener('pointermove', e => {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.x;
      if (!suppressClick && (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - drag.y))) return;
      if (!suppressClick) track.setPointerCapture(e.pointerId);
      suppressClick = true;
      const width = track.clientWidth;
      const offset = Math.max(-width, Math.min(width, dx));
      const side = dx < 0 ? 1 : -1;
      const adjacent = (current + side + count) % count;
      slides.forEach((slide, i) => {
        slide.getAnimations().forEach(a => a.cancel());
        slide.style.visibility = i === adjacent ? 'visible' : '';
        slide.style.transform = i === current || i === adjacent
          ? 'translateX(' + (offset + (i === current ? 0 : side * width)) + 'px)' : '';
      });
    }, options);
    function release(e) {
      if (e.pointerId !== drag?.id) return;
      const dx = e.clientX - drag.x;
      const step = e.type === 'pointerup' && suppressClick && Math.abs(dx) >= 32 ? -Math.sign(dx) : 0;
      drag = null;
      slides.forEach(slide => slide.style.visibility = '');
      show((current + step + count) % count, step);
    }
    window.addEventListener('pointerup', release, options);
    window.addEventListener('pointercancel', release, options);
    track.addEventListener('click', e => {
      if (suppressClick && e.detail) { e.preventDefault(); e.stopPropagation(); }
    }, {...options, capture:true});
    this.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const step = e.key === 'ArrowLeft' ? -1 : 1;
      show((current + step + count) % count, step);
      dots[current].focus({preventScroll:true});
    }, options);
    this.addEventListener('focusin', schedule, options);
    this.addEventListener('focusout', schedule, options);
    motion.addEventListener('change', schedule, options);
    document.addEventListener('visibilitychange', schedule, options);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(this);
    show(0);
    this.cleanup = () => {
      controller.abort();
      clearTimeout(timer);
      observer.disconnect();
      controls.remove();
    };
  }
  disconnectedCallback() { this.cleanup?.(); }
});
