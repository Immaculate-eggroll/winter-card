const pages = [...document.querySelectorAll('.hero, .leaf')];
const pager = document.querySelector('.pager');
document.documentElement.classList.add('scrolling');
document.body.classList.add('booklet');
pager.hidden = false;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = -1;
let pending = false;

function updatePosition() {
  pending = false;
  const height = window.innerHeight;
  const middle = height / 2;
  const bounds = pages.map(page => page.getBoundingClientRect());
  const index = bounds.findIndex(rect => rect.bottom > middle);
  if (index >= 0 && index !== current) {
    pages[current]?.classList.remove('is-current');
    current = index;
    pages[current].classList.add('is-current');
    pager.style.setProperty('--progress', (current + 1) / pages.length);
  }

  if (reducedMotion.matches) return;
  bounds.forEach(({top, bottom}, i) => {
    // Tall pages stay fully visible while the reader scrolls within them.
    const distance = Math.max(0, top) + Math.min(0, bottom - height);
    const offset = Math.max(-1, Math.min(1, distance / height));
    const style = pages[i].style;
    style.setProperty('--visibility', Math.max(.15, 1.15 - Math.abs(offset) * 1.35));
    style.setProperty('--drift', offset * 40 + 'px');
  });
}

function scheduleUpdate() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updatePosition);
}

updatePosition();
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
reducedMotion.addEventListener('change', scheduleUpdate);
