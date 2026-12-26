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

const star = document.querySelector('#final button');
const secret = document.getElementById('secret');
let holdTimer;
let press;

function cancelHold() {
  clearTimeout(holdTimer);
  press = null;
  star.classList.remove('holding');
}

function reveal() {
  const template = secret.querySelector("template");
  if (!template) return;
  template.replaceWith(template.content);
  void secret.offsetHeight;
  cancelHold();
  star.setAttribute('aria-expanded', 'true');
  star.setAttribute('aria-label', 'Последняя звезда');
  secret.setAttribute('aria-hidden', 'false');
}

star.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || star.getAttribute('aria-expanded') === 'true') return;
  press = event;
  star.setPointerCapture(event.pointerId);
  star.classList.add('holding');
  holdTimer = setTimeout(reveal, 1000);
});
star.addEventListener('pointermove', event => {
  if (press?.pointerId === event.pointerId &&
      Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > 14) cancelHold();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  star.addEventListener(type, cancelHold);
}
window.addEventListener('blur', cancelHold);
document.addEventListener('visibilitychange', cancelHold);
star.addEventListener('contextmenu', event => event.preventDefault());
// Keyboard and assistive technologies activate the button without a pointer.
star.addEventListener('click', event => {
  if (event.detail === 0 && !event.pointerType && !event.sourceCapabilities?.firesTouchEvents) reveal();
});
