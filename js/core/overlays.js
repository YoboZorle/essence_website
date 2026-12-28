/* Windows that sit above the page: cart, search, offer, area picker, and the short toast messages. */
const Overlay = (() => {
  let current = null;
  let returnFocusTo = null;

  function open(element) {
    if (current) hide(current);
    else returnFocusTo = document.activeElement;
    current = element;
    element.inert = false;
    element.classList.add('open');
    $('#shade').hidden = false;
    $('#toast').classList.remove('on');
    document.body.classList.add('lock');
    requestAnimationFrame(() => ($('[autofocus]', element) || element).focus({ preventScroll: true }));
  }

  function hide(element) {
    element.classList.remove('open');
    element.inert = true;
  }

  function close({ restoreFocus = true } = {}) {
    if (!current) return;
    hide(current);
    current = null;
    $('#shade').hidden = true;
    document.body.classList.remove('lock');
    if (restoreFocus) returnFocusTo?.focus?.({ preventScroll: true });
    setTimeout(() => !current && LocationBar.flush(), 450);
  }

  function openModal(name, label, html) {
    const modal = $('#modal');
    modal.className = name;
    modal.setAttribute('aria-label', label);
    modal.innerHTML = closeButton() + html;
    modal.scrollTop = 0;
    open(modal);
  }

  /* On phones the window is a sheet: pull it down to close */
  let pull = null;
  $('#modal').addEventListener(
    'touchstart',
    (event) => {
      pull = innerWidth <= 820 && $('#modal').scrollTop <= 0 ? { from: event.touches[0].clientY, by: 0 } : null;
    },
    { passive: true },
  );
  $('#modal').addEventListener(
    'touchmove',
    (event) => {
      if (!pull) return;
      pull.by = Math.max(0, event.touches[0].clientY - pull.from);
      $('#modal').style.translate = `0 ${pull.by}px`;
    },
    { passive: true },
  );
  $('#modal').addEventListener('touchend', () => {
    if (pull?.by > 90) close();
    $('#modal').style.translate = '';
    pull = null;
  });

  /* Escape closes, and Tab stays inside the open window */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
    if (event.key !== 'Tab' || !current) return;
    const items = $$('button:not(:disabled),a[href],input,select', current).filter((item) => item.offsetParent);
    const [first, last] = [items[0], items.at(-1)];
    const edge = event.shiftKey ? first : last;
    if (document.activeElement === edge || document.activeElement === current) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  return { open, close, openModal, isOpen: () => Boolean(current) };
})();

let toastTimer;
function toast(text) {
  const element = $('#toast');
  element.textContent = text;
  element.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('on'), 2600);
}

/* ---------- the offer shown on each page load ---------- */
function openOffer() {
  Overlay.openModal(
    'offer',
    'Healthy Gifts offer',
    `
    <div class="offer-photo">${picture('p_berry-cake', { alt: 'Chocolate cake crowned with strawberries and blueberries' })}<canvas aria-hidden="true"></canvas></div>
    <div class="offer-text">
      <p>Healthy Gifts</p>
      <h2>A healthy gift at their door in under ${SETTINGS.giftMinutes} minutes</h2>
      <p>From ${formatMoney(SETTINGS.giftFrom)} with free delivery and free sparklers.</p>
      <div class="row">
        <a class="btn alt" href="#gifts" data-do="followLink">Choose a gift ${icon('arrow')}</a>
        <button class="txt" type="button" data-do="closeOverlay">Not today</button>
      </div>
    </div>`,
  );
  lightSparkler($('.offer-photo'), findProduct('berry-cake'));
}

/* ---------- search ---------- */
function openSearch() {
  const layer = $('#search');
  const ideas = ['Hibiscus', 'Ginger', 'Sea moss', 'Smoothie', 'Salad', 'Gift'];
  layer.innerHTML = `
    <form role="search">
      <label for="searchInput">Search the shop</label>
      <div class="search-box"><input id="searchInput" type="search" autocomplete="off" placeholder="Ginger, sea moss, birthday gift" autofocus>${closeButton()}</div>
      <div class="chips">${ideas.map((idea) => `<button type="button" class="chip" data-do="searchFor" data-arg="${idea}">${idea}</button>`).join('')}</div>
    </form>
    <div class="found" id="found"></div>`;
  $('#searchInput').oninput = showSearchResults;
  $('form', layer).onsubmit = (event) => {
    event.preventDefault();
    $('#found a')?.click();
  };
  showSearchResults();
  Overlay.open(layer);
}

function showSearchResults() {
  const query = $('#searchInput').value.trim();
  // before they type: what they looked at last, then what is popular
  const results = query
    ? searchProducts(query)
    : [...new Set([...state.seen.map(findProduct), ...PRODUCTS.filter((product) => product.popular)])];
  $('#found').innerHTML = results.length
    ? results
        .slice(0, 8)
        .map(
          (product) => `
        <a href="#p-${product.id}" data-do="followLink">${picture(photoOf(product), { shown: 'tiny' })}<span>${product.name}<b>${priceLabel(product)}</b></span></a>`,
        )
        .join('')
    : `<p>No match for “${escapeHTML(query)}”. Try an ingredient, such as ginger or mango.</p>`;
}

/* ---------- cart ---------- */
function drawCart() {
  const count = Cart.count();
  $('#count').hidden = !count;
  $('#count').textContent = count;
  $('#cartButton').setAttribute('aria-label', `Open cart, ${plural(count, 'item')}`);

  const scroll = $('#cart').scrollTop;
  const heading = `<div class="drawer-head"><h2>Your cart</h2>${closeButton()}</div>`;
  keepAndFill($('#cart'), withAddresses(heading + (count ? filledCart() : emptyCart())));
  $('#cart').scrollTop = scroll;
  document.dispatchEvent(new CustomEvent('cartchange'));
}

const emptyCart = () => `
  <div class="empty">${picture('c_grapefruit', { late: true })}<p>Nothing here yet.</p>
  <a class="btn" href="#shop" data-do="followLink">Browse the shop</a></div>`;

function filledCart() {
  const shots = PRODUCTS.filter(
    (product) => product.cat === 'shots' && stockOf(product) && !Cart.unitsOf(product.id),
  ).slice(0, 2);
  const suggestions = shots.length
    ? `
    <div class="more"><h3>Add a shot</h3>${shots
      .map(
        (product) => `
      <button type="button" data-do="addToCart" data-arg="${product.id}">${picture(packOf(product))}<span>${product.name}<b>${formatMoney(product.price)}</b></span></button>`,
      )
      .join('')}</div>`
    : '';
  const delivery = Cart.hasCake()
    ? 'Delivery is free because there is a gift in your cart.'
    : state.area
      ? `Delivery to ${state.area} is ${formatMoney(findArea(state.area).fee)}. Pickup is free.`
      : 'Delivery is worked out at checkout. Pickup is free.';
  return `
    <ul class="lines">${state.cart.map((line) => cartLine(line)).join('')}</ul>${suggestions}
    <div class="drawer-foot"><p><span>Subtotal</span><b>${formatMoney(Cart.subtotal())}</b></p><small>${delivery}</small>
    <a class="btn wide" href="#checkout" data-do="followLink">Go to checkout ${icon('arrow')}</a></div>`;
}

Object.assign(Actions, {
  closeOverlay: () => Overlay.close(),
  followLink: () => Overlay.close({ restoreFocus: false }),
  openSearch,
  openCart: () => Overlay.open($('#cart')),
  searchFor(text) {
    $('#searchInput').value = text;
    showSearchResults();
  },
  addToCart(id, element) {
    const product = findProduct(id);
    if (!Cart.add(id))
      return toast(product.stock ? `Only ${product.stock} ${product.name} left today` : `${product.name} is sold out`);
    celebrateAdd(product, $('img', element.closest('[data-fly]') || element));
  },
  changeQuantity(arg, element) {
    if (!Cart.change(element.dataset.key, Number(arg))) toast('That is all we have today');
    drawCart();
  },
  /* The product slides away, then the cart closes up */
  async removeFromCart(key, button) {
    const line = button.closest('.line');
    if (line.dataset.leaving) return;
    line.dataset.leaving = 'yes';
    const name = $('b', line).textContent;
    if (!Motion.calm) {
      const away = { opacity: 0, transform: 'translateX(48px)' };
      await line.animate([{ opacity: 1 }, away], { duration: 200, easing: 'ease-in' }).finished.catch(() => {});
    }
    Cart.remove(key);
    drawCart();
    if (!button.isConnected && Overlay.isOpen()) $('#cart').focus({ preventScroll: true });
    toast(`${name} removed from your cart`);
  },
});

function celebrateAdd(product, image) {
  drawCart();
  Motion.fly(image);
  toast(`${product.name} is in your cart`);
}
