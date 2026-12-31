/* Starts the site: page routing, header, footer, and what happens on load.
   Each page lives in js/pages and is opened by its #name. */
const Router = (() => {
  const app = $('#app');
  let sharedPhoto = null; // the photo that grows from a card into the product page

  const page = { route: '', name: '', id: '' };

  function read() {
    const route = routeOf(location);
    if (route === 'menu') return { route, name: 'home', id: '' };
    if (route.startsWith('p-')) return { route, name: 'product', id: route.slice(2) };
    const [name, id = ''] = route.split('/');
    return { route, name, id };
  }

  /* The title, and the address that a phone shares */
  function describe() {
    document.title = pageInfo(page.route).title;
    if (!HOSTED || page.route === 'missing') return;
    const canonical = $('link[rel=canonical]') || document.createElement('link');
    Object.assign(canonical, { rel: 'canonical', href: siteAddress() + linkTo(page.route) });
    document.head.append(canonical);
  }

  /* first is true when the site opens: the opening screen that is already showing stays, and the rest is added to it */
  function render({ first = false } = {}) {
    Object.assign(page, read());
    const { header, html, start } = Pages[page.name];
    const content = withAddresses(html(page.id));
    if (first) keepAndFill(app, content);
    else app.innerHTML = content;
    app.dataset.page = page.name;
    document.body.toggleAttribute('data-hide-whatsapp', ['checkout', 'personalise'].includes(page.name));
    document.body.classList.toggle('dark-top', header === 'on-dark');
    document.body.classList.toggle('solid-top', header === 'solid');
    describe();
    $$('#nav a').forEach((link) => {
      if (routeOf(link) === page.name) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    toggleNav(false);
    toggleShopMenu(false);
    $('#top').classList.remove('up');
    Motion.mount(app, first);
    start?.(app, page.id);
    loadAhead(app);
  }

  /* The founder used to have a page. Its old address opens her part of Our story. */
  const atFounder = () => location.hash === '#founder';

  /* To the top of the page, or for the menu link to the shelf */
  function settle(behavior = 'instant') {
    Landing.stop();
    if (page.route === 'menu') Landing.start('.shelf-band .head-link');
    else if (atFounder()) Landing.start('#founder');
    else scrollTo({ top: 0, behavior });
  }

  function go() {
    const swap = () => {
      const { name, id } = read();
      Pages[name].arrive?.(id);
      render();
      settle();
      app.focus({ preventScroll: true });
      if (page.route === 'home') NewYear.play();
    };
    if (Motion.calm || !document.startViewTransition || document.hidden) return swap();

    const from = read().name === 'product' ? sharedPhoto : null;
    sharedPhoto = null;
    if (from) from.style.viewTransitionName = 'photo';
    const transition = document.startViewTransition(() => {
      swap();
      if (from) $('.product-photo img').style.viewTransitionName = 'photo';
    });
    transition.ready.catch(() => {});
    transition.finished.finally(() => {
      const photo = $('.product-photo img');
      if (photo) photo.style.viewTransitionName = '';
    });
  }

  /* Opens a page by its short name */
  function open(route) {
    if (route === page.route) return settle(Motion.behavior);
    if (!HOSTED) location.hash = route;
    else {
      history.pushState(null, '', linkTo(route));
      go();
    }
  }

  /* Changes the address without opening anything, for a filter that the visitor picks on the page */
  function rename(route) {
    try {
      history.replaceState(null, '', linkTo(route));
    } catch {
      return; // the claude.ai preview does not allow it
    }
    Object.assign(page, read());
    describe();
  }

  /* Links open inside the page, without a new load. New tabs, other sites and files work as usual. */
  function follow(event) {
    const link = event.target.closest('a[href]');
    const special =
      event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!link || special || link.target || link.origin !== location.origin) return;
    const route = routeOf(link);
    if (route === 'missing') return;
    event.preventDefault();
    open(route);
  }

  /* The first page. An old address such as /#shop becomes /shop. */
  function begin() {
    if (HOSTED && !atFounder() && knownRoute(location.hash.slice(1)))
      history.replaceState(null, '', linkTo(routeOf(location)));
    const { name, id } = read();
    Pages[name].arrive?.(id);
    render({ first: true });
    if (page.route !== 'menu' && !atFounder()) return;
    if (HOSTED && page.route === 'menu') Landing.settle();
    else settle();
  }

  addEventListener(HOSTED ? 'popstate' : 'hashchange', go);
  if (HOSTED) document.addEventListener('click', follow);
  document.addEventListener('click', (event) => {
    const link = event.target.closest('.card a[href]');
    if (link && routeOf(link).startsWith('p-')) sharedPhoto = $('.photo', link.closest('.card'));
  });

  /* Pointing at or touching a product fetches its large photo, so its page opens complete */
  const warm = ({ target }) => {
    const link = target.closest?.('a[href]');
    const id = link && link.origin === location.origin && routeOf(link).startsWith('p-') && routeOf(link).slice(2);
    if (id) warmPicture(photoOf(findProduct(id)), 'large');
  };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('touchstart', warm, { passive: true });

  return {
    begin,
    open,
    render,
    rename,
    get route() {
      return page.route;
    },
    get current() {
      return page.name;
    },
  };
})();

const openPage = Router.open;

/* ---------- header ---------- */
function toggleNav(open = !document.body.classList.contains('nav')) {
  document.body.classList.toggle('nav', open);
  $('#navButton').setAttribute('aria-expanded', open);
  if (open) toggleShopMenu(true); // the phone menu starts with the shop categories showing
}

const drawArea = () => {
  const place = state.place || state.area;
  $('#areaName').textContent = place || 'Location';
  $('#areaButton').title = place ? `Your location: ${place}` : ''; // the full name, as phones may shorten it
};
document.addEventListener('areachange', drawArea);
document.addEventListener('areasearch', ({ detail: searching }) => {
  $('#areaButton').classList.toggle('searching', searching);
  if (searching && !state.area && !state.place) $('#areaName').textContent = 'Finding you';
  else drawArea();
});

Object.assign(Actions, {
  toggleNav: () => toggleNav(),
  closeNav: () => toggleNav(false),
  skipToContent: (_, link, event) => {
    event.preventDefault();
    $('#app').focus();
  },
});

/* ---------- Shop menu: opens on hover with a mouse, or with its arrow button ---------- */
keepAndFill(
  $('#shopMenu'),
  withAddresses(`
  <div class="shop-menu-head"><p><b>Everything from Green Essence, in one place.</b>From fresh juice, smoothies and wellness shots to gifts, cleanses and good things for your home.</p>
    <a class="btn lime" href="#shop" data-do="shopByCategory" data-arg="all">Shop All Products</a></div>
  ${categoryShelf()}`),
);

function toggleShopMenu(open = !$('#navShop').classList.contains('open')) {
  $('#navShop').classList.toggle('open', open);
  $('#top').classList.toggle('menu-open', open);
  $('#shopMenuButton').setAttribute('aria-expanded', open);
}
Actions.toggleShopMenu = () => toggleShopMenu();

{
  const shop = $('#navShop');
  const wide = matchMedia('(min-width: 1181px)');
  let timer = 0;
  const later = (open, wait) => {
    clearTimeout(timer);
    timer = setTimeout(() => toggleShopMenu(open), wait);
  };
  shop.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && wide.matches && later(true, 90));
  shop.addEventListener('pointerleave', (event) => event.pointerType === 'mouse' && wide.matches && later(false, 220));
  shop.addEventListener('focusout', (event) => {
    if (wide.matches && event.relatedTarget && !shop.contains(event.relatedTarget)) toggleShopMenu(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (wide.matches && !shop.contains(event.target)) toggleShopMenu(false);
  });
}

/* ---------- arrow keys on tabs and carousels, Escape on the phone menu ---------- */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleNav(false);
    toggleShopMenu(false);
  }
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const step = event.key === 'ArrowRight' ? 1 : -1;
  const tab = event.target.closest?.('[role=tab]');
  if (tab) {
    const tabs = $$('[role=tab]', tab.parentElement);
    const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
    next.click();
    next.focus();
  } else if (event.target.classList?.contains('rail')) {
    event.preventDefault();
    event.target.scrollBy({ left: step * 300, behavior: Motion.behavior });
  }
});

function drawAccountLink() {
  const account = Account.current();
  $('#accountLink').innerHTML = account
    ? `<span class="initial">${escapeHTML(account.name[0].toUpperCase())}</span>`
    : icon('user');
  $('#accountLink').setAttribute('aria-label', account ? 'My account' : 'Log in or sign up');
}
document.addEventListener('accountchange', drawAccountLink);

/* ---------- WhatsApp button, once the visitor starts to scroll ---------- */
$('#whatsapp').innerHTML = outsideLink(
  'whatsapp',
  SETTINGS.whatsapp && whatsappLink(),
  'WhatsApp',
  brandIcon('whatsapp'),
);
addEventListener(
  'scroll',
  () => {
    const footerShowing = $('#foot').getBoundingClientRect().bottom < innerHeight + 120;
    $('#whatsapp').classList.toggle('on', scrollY > 400 && !footerShowing);
  },
  { passive: true },
);

/* ---------- footer ---------- */
keepAndFill(
  $('#foot'),
  withAddresses(`
  <div class="wrap">
    <div class="foot-grid">
      <div><p class="foot-line">Something fresh, whenever you are ready.</p><a class="btn alt" href="#shop">Start an order ${icon('arrow')}</a>${socialLinks()}</div>
      <nav aria-label="Shop links"><b>Shop</b>${CATEGORIES.map((category) => `<a href="#shop/${category.id}" data-do="shopByCategory" data-arg="${category.id}">${category.name}</a>`).join('')}</nav>
      <nav aria-label="Company links"><b>Green Essence</b>
        <a href="#account">My account</a><a href="#track">Track an order</a><a href="#faq">FAQ</a><a href="#story">Our story</a><a href="#locations">Stores</a><a href="#contact">Contact</a><a href="#credits">Photo credits</a></nav>
    </div>
  </div>
  <svg class="foot-word" viewBox="0 0 1000 170" aria-hidden="true">
    <text x="0" y="122" textLength="1000" lengthAdjust="spacingAndGlyphs">green essence</text>
  </svg>`),
);

/* ---------- typefaces, where font files are blocked ---------- */
Promise.all(['900 20px Anybody', '400 20px "Reddit Sans"'].map((font) => document.fonts.load(font))).catch(() => {
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/fonts-inside.css' }),
  );
});

/* ---------- start ---------- */
if (HOSTED)
  $$('#top a[href^="#"]').forEach((link) => link.setAttribute('href', linkTo(knownRoute(link.hash.slice(1)))));
drawCart();
drawArea();
drawAccountLink();
Router.begin();
document.documentElement.classList.add('ready');
DeliveryLocation.start();

/* The offer opens on each page load, except where it would interrupt an order.
   The delivery location bar waits until the offer is closed. */
if ($('.splash:not(.away)')) {
  document.addEventListener('splashend', LocationBar.allow, { once: true }); // one greeting at a time
} else if (['checkout', 'gifts', 'personalise', 'account', 'track'].includes(Router.current)) {
  LocationBar.allow();
} else {
  setTimeout(() => {
    if (!Overlay.isOpen() && !$('.splash') && Router.route !== 'menu') openOffer(); // the menu link goes straight to the menu
    LocationBar.allow();
  }, 1400);
}
FirstScreen.done();
