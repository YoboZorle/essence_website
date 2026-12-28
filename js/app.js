/* Starts the site: page routing, header, footer, and what happens on load.
   Each page lives in js/pages and is opened by its #name. */
const Router = (() => {
  const app = $('#app');
  const MOVED = { menu: 'shop', cakes: 'gifts' }; // old links that now live elsewhere
  let sharedPhoto = null; // the photo that grows from a card into the product page

  const page = { name: '', id: '' };

  function read() {
    const hash = location.hash.slice(1) || 'home';
    const name = MOVED[hash] || hash;
    if (name.startsWith('p-') && findProduct(name.slice(2))) return { name: 'product', id: name.slice(2) };
    return { name: Pages[name] && name !== 'product' ? name : 'home', id: '' };
  }

  function render() {
    Object.assign(page, read());
    const { title, header, html, start } = Pages[page.name];
    app.innerHTML = html(page.id);
    app.dataset.page = page.name;
    document.body.toggleAttribute('data-hide-whatsapp', page.name === 'checkout');
    document.body.classList.toggle('dark-top', header === 'on-dark');
    document.body.classList.toggle('solid-top', header === 'solid');
    const heading = typeof title === 'function' ? title(page.id) : title;
    document.title = heading ? `${heading} | Green Essence` : 'Green Essence';
    $$('#nav a').forEach((link) => {
      if (link.hash === `#${page.name}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    toggleNav(false);
    toggleShopMenu(false);
    $('#top').classList.remove('up');
    Motion.mount(app);
    start?.(app, page.id);
    loadAhead(app);
  }

  function go() {
    const swap = () => {
      render();
      scrollTo({ top: 0, behavior: 'instant' });
      app.focus({ preventScroll: true });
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

  addEventListener('hashchange', go);
  document.addEventListener('click', (event) => {
    const link = event.target.closest('.card a[href^="#p-"]');
    if (link) sharedPhoto = $('.photo', link.closest('.card'));
  });

  /* Pointing at or touching a product fetches its large photo, so its page opens complete */
  const warm = ({ target }) => {
    const id = target.closest?.('a[href^="#p-"]')?.hash.slice(3);
    if (id && findProduct(id)) warmPicture(photoOf(findProduct(id)), 'large');
  };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('touchstart', warm, { passive: true });

  return {
    render,
    get current() {
      return page.name;
    },
  };
})();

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
$('#shopMenu').innerHTML = `
  <div class="shop-menu-head"><p><b>Everything from Green Essence, in one place.</b>From fresh juice, smoothies and wellness shots to gifts, cleanses and good things for your home.</p>
    <a class="btn lime" href="#shop" data-do="shopByCategory" data-arg="all">Shop All Products</a></div>
  ${categoryShelf()}`;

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
$('#foot').innerHTML = `
  <div class="wrap">
    <div class="foot-grid">
      <div><p class="foot-line">Something fresh, whenever you are ready.</p><a class="btn alt" href="#shop">Start an order ${icon('arrow')}</a>${socialLinks()}</div>
      <nav aria-label="Shop links"><b>Shop</b>${CATEGORIES.map((category) => `<a href="#shop" data-do="shopByCategory" data-arg="${category.id}">${category.name}</a>`).join('')}</nav>
      <nav aria-label="Company links"><b>Green Essence</b>
        <a href="#account">My account</a><a href="#track">Track an order</a><a href="#faq">FAQ</a><a href="#story">Our story</a><a href="#founder">Founder</a><a href="#locations">Stores</a><a href="#contact">Contact</a><a href="#credits">Photo credits</a></nav>
    </div>
  </div>
  <svg class="foot-word" viewBox="0 0 1000 170" aria-hidden="true">
    <text x="0" y="122" textLength="1000" lengthAdjust="spacingAndGlyphs">green essence</text>
  </svg>`;

/* ---------- typefaces, where font files are blocked ---------- */
Promise.all(['900 20px Anybody', '400 20px "Reddit Sans"'].map((font) => document.fonts.load(font))).catch(() => {
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'css/fonts-inside.css' }),
  );
});

/* ---------- start ---------- */
drawCart();
drawArea();
drawAccountLink();
Router.render();
document.documentElement.classList.add('ready');
DeliveryLocation.start();

/* The offer opens on each page load, except where it would interrupt an order.
   The delivery location bar waits until the offer is closed. */
if (['checkout', 'gifts', 'account', 'track'].includes(Router.current)) {
  LocationBar.allow();
} else {
  setTimeout(() => {
    if (!Overlay.isOpen()) openOffer();
    LocationBar.allow();
  }, 1400);
}
