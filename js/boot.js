/* Draws the opening screen at once, before the rest of the scripts arrive. tools/build.js writes this file into every page.
   On the live site each page already holds its own content. The preview has one file for all pages, so there the top of each
   page waits in a <template data-first="shop">. When the site's own script is ready, Router (js/app.js) keeps what is showing
   and adds the rest. */
const FirstScreen = (() => {
  const main = document.getElementById('app');
  const saved = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  };
  const shop = saved('ge-shop-2') || {};
  const count = (shop.cart || []).reduce((sum, line) => sum + line.qty, 0);
  /* These look different for someone who has an account, a cart or a gift under way, so they wait for the script */
  const personal = { personalise: Boolean(shop.cake), account: Boolean(saved('ge-session-1')), checkout: count > 0 };

  let started = false; // true once the site's own script has taken over
  let shown = '';
  let pressed = null; // a button pressed before the script was ready

  const wanted = () =>
    ({ cakes: 'gifts', founder: 'story' })[location.hash.slice(1)] || location.hash.slice(1) || 'home';

  /* Called after each template, so the page shows as soon as its own part of the file has arrived */
  function show() {
    const name = wanted();
    const template = !started && shown !== name && document.querySelector(`template[data-first="${CSS.escape(name)}"]`);
    if (!template || personal[name]) return;
    shown = name;
    main.replaceChildren(template.content.cloneNode(true));
    main.dataset.page = template.dataset.page;
    document.title = template.dataset.title;
    document.body.classList.toggle('dark-top', template.dataset.top === 'on-dark');
    document.body.classList.toggle('solid-top', template.dataset.top === 'solid');
    document.querySelector(`#nav a[href="#${CSS.escape(name)}"]`)?.setAttribute('aria-current', 'page');
    dress();
  }

  /* What depends on the size of the screen */
  function dress() {
    fitHeroWords();
    main.querySelectorAll('[data-par]').forEach((element) => slideLayer(layerOf(element)));
    const row = main.querySelector('#cakeRow');
    const cake = row?.querySelector('.on');
    if (cake) row.scrollLeft = cake.offsetLeft + cake.offsetWidth / 2 - row.clientWidth / 2;
  }

  /* The header, as this visitor left it */
  if (shop.place || shop.area) document.getElementById('areaName').textContent = shop.place || shop.area;
  if (count) Object.assign(document.getElementById('count'), { textContent: count, hidden: false });

  addEventListener('hashchange', show);
  document.addEventListener('click', ({ target }) => {
    if (!started) pressed = target.closest('button[data-do]');
  });

  /* A picture that fails on a weak connection is fetched again, twice at most */
  document.addEventListener(
    'error',
    ({ target }) => {
      const tries = Number(target.dataset?.tries || 0);
      if (target.tagName !== 'IMG' || tries > 1) return;
      target.dataset.tries = tries + 1;
      setTimeout(
        () => {
          const { srcset, src } = target;
          target.srcset = '';
          Object.assign(target, { src, srcset });
        },
        1200 * (tries + 1),
      );
    },
    true,
  );

  return {
    show,
    /* On the live site the page is already in place */
    ready() {
      if (personal[main.dataset.page]) main.replaceChildren();
      else dress();
    },
    /* The site's script calls this when everything works */
    done() {
      started = true;
      if (pressed?.isConnected) pressed.click();
    },
  };
})();

/* ---------- drawn the same way before and after the scripts arrive ---------- */

/* Sizes the two flavour words of the home page to the space that is really there */
function fitHeroWords() {
  const box = document.querySelector('.giant');
  if (!box) return;
  const wide = innerWidth > 820;
  box.querySelectorAll('span').forEach((word) => {
    word.style.fontSize = '';
    const room = box.clientWidth * (wide ? 0.355 : 0.94);
    const size = parseFloat(getComputedStyle(word).fontSize);
    word.style.fontSize = `${Math.min((size * room) / word.scrollWidth, innerHeight * (wide ? 0.34 : 0.15))}px`;
  });
}
addEventListener('resize', fitHeroWords);
document.fonts?.addEventListener('loadingdone', fitHeroWords); // the letters change width when the typeface arrives

/* Anything with data-par slides at its own speed as the page scrolls */
const layerOf = (element) => ({
  element,
  speed: Number(element.dataset.par),
  spin: Number(element.dataset.spin || 0),
  host: element.closest('section') || element,
});

function slideLayer({ element, speed, spin, host }) {
  const { top, bottom, height } = host.getBoundingClientRect();
  if (bottom < -300 || top > innerHeight + 300 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fromCentre = (top + height / 2 - innerHeight / 2) / innerHeight;
  element.style.setProperty('--py', `${(fromCentre * speed * 4).toFixed(1)}px`);
  if (spin) element.style.setProperty('--pr', `${(fromCentre * spin).toFixed(1)}deg`);
}

/* Opens a page at one spot, such as /menu at the shelf, just under the header. While pictures and typefaces arrive it stays
   exactly there, until the visitor scrolls. */
const Landing = (() => {
  let target = '';
  const settle = () => {
    const spot = target && document.querySelector(target);
    if (!spot) return;
    const header = document.getElementById('top').offsetHeight;
    scrollTo({ top: spot.getBoundingClientRect().top + scrollY - header - 20, behavior: 'instant' });
  };
  const stop = () => {
    target = '';
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => addEventListener(type, stop, { passive: true }));
  ['load', 'resize'].forEach((type) => addEventListener(type, settle));
  document.fonts?.addEventListener('loadingdone', settle);
  return {
    stop,
    settle,
    start(selector) {
      target = selector;
      settle();
      setTimeout(settle, 400);
      setTimeout(stop, 6000);
    },
    get active() {
      return Boolean(target);
    },
  };
})();
if (document.documentElement.hasAttribute('data-hosted')) FirstScreen.ready();
/* After a refresh the browser returns to where the visitor was */
if (
  document.documentElement.dataset.hosted === 'menu' &&
  performance.getEntriesByType('navigation')[0]?.type === 'navigate'
)
  Landing.start('.shelf-band .head-link');
