/* Checkout: delivery or pickup, details, and sending the order to the shop on WhatsApp. */
const PAYMENTS = [{ id: 'transfer', name: 'Bank transfer', text: 'We send you the account number on WhatsApp' }];
let riderPin = null; // exact point for the rider, sent with this order only and never saved

const radioCard = (group, value, title, text, checked) => `
  <label><input type="radio" name="${group}" value="${value}" ${checked ? 'checked' : ''}><span><b>${title}</b><small>${text}</small></span></label>`;

Pages.checkout = {
  html: () => (state.cart.length ? checkoutForm() : emptyCheckout()),
  start(root) {
    if (!state.cart.length) return;
    rememberForm();
    fillFromAccount();
    $('#orderArea').onchange = (event) => DeliveryLocation.setArea(event.target.value);
    $$('[name=mode]', root).forEach((radio) => {
      radio.onchange = () => {
        state.mode = radio.value;
        saveState();
        drawTotals();
      };
    });
    $$('[name=store]', root).forEach((radio) => {
      radio.onchange = () => {
        state.store = radio.value;
        saveState();
      };
    });
    $('#orderForm').addEventListener('input', clearProblems);
    $('#orderForm').onsubmit = (event) => {
      event.preventDefault();
      placeOrder();
    };
    drawTotals();
    drawRiderPin();
  },
};

const emptyCheckout = () => `
  <section class="done"><div class="empty">${picture('c_grapefruit')}<h1>Your cart is empty</h1><a class="btn" href="#shop">Browse the shop ${icon('arrow')}</a></div></section>`;

const checkoutForm = () => `
  <section class="checkout wrap">
    <form id="orderForm" novalidate>
      <h1>Checkout</h1>
      ${Account.current() ? '' : `<p class="login-hint">Have an account? <a href="#account" data-do="openEntry" data-arg="login">Log in</a> to fill this in for you.</p>`}
      <fieldset><legend>How would you like it?</legend><div class="options">
        ${radioCard('mode', 'delivery', 'Delivery', 'To your door, or theirs', state.mode === 'delivery')}
        ${radioCard('mode', 'pickup', 'Pickup', 'Free, from our store', state.mode === 'pickup')}
      </div></fieldset>
      <fieldset id="deliveryFields"><legend>Delivery address</legend>
        ${savedAddresses()}
        <button type="button" class="locate" id="locateRider" data-do="attachLocation">${icon('pin')}<span id="riderPinText"></span></button>
        <div><label for="orderArea">Area</label><select id="orderArea"><option value="">Choose your area</option>
          ${CITIES.map(
            (city) =>
              `<optgroup label="${city}">${AREAS.filter((area) => area.city === city)
                .map((area) => `<option>${area.name}</option>`)
                .join('')}</optgroup>`,
          ).join('')}</select></div>
        <div><label for="orderAddress">Street address</label><input id="orderAddress" data-remember="address" autocomplete="street-address"></div>
        <div><label for="orderNote">Note for the rider (optional)</label><input id="orderNote" data-remember="note" placeholder="Gate colour, landmark, floor"></div>
        ${Account.current() ? '<label class="check"><input type="checkbox" id="saveAddress"><span></span>Save this address to my account</label>' : ''}
      </fieldset>
      <fieldset id="pickupFields"><legend>Pickup store</legend><div class="options">
        ${STORES.map((store) => radioCard('store', store.id, store.name, `${store.address}. ${openingLine(store)}.`, store.id === state.store)).join('')}
      </div></fieldset>
      <fieldset><legend>Your details</legend>
        <div><label for="orderName">Full name</label><input id="orderName" data-remember="name" autocomplete="name"></div>
        <div class="f2">
          <div><label for="orderPhone">Phone</label><input id="orderPhone" type="tel" data-remember="phone" autocomplete="tel" placeholder="0800 000 0000"></div>
          <div><label for="orderEmail">Email (optional)</label><input id="orderEmail" type="email" data-remember="email" autocomplete="email"></div>
        </div>
      </fieldset>
      <fieldset><legend>Payment</legend><div class="options">
        ${PAYMENTS.map((item, i) => radioCard('payment', item.id, item.name, item.text, i === 0)).join('')}
      </div></fieldset>
    </form>
    <aside class="order-summary">
      <h2>Your order</h2><ul class="lines" id="orderLines"></ul><div id="orderTotals"></div>
      <button class="btn wide" type="button" id="placeOrder" data-do="placeOrder"></button>
      <p class="err" id="orderError" role="alert"></p>
      <small>WhatsApp opens with your order ready. Press send there, and we confirm it with you.</small>
    </aside>
  </section>`;

/* ---------- help from the account ---------- */
function fillFromAccount() {
  const account = Account.current();
  if (!account) return;
  const fields = { orderName: account.name, orderPhone: account.phone, orderEmail: account.email };
  Object.entries(fields).forEach(([id, value]) => {
    if (!$(`#${id}`).value) $(`#${id}`).value = value;
  });
}

const savedAddresses = () => {
  const addresses = Account.current()?.addresses ?? [];
  if (!addresses.length) return '';
  return `<div class="chips">${addresses.map((address, i) => `<button type="button" class="chip" data-do="useAddress" data-arg="${i}">${escapeHTML(address.street)}, ${address.area}</button>`).join('')}</div>`;
};

Actions.useAddress = (index) => {
  const { area, street } = Account.current().addresses[index];
  const field = $('#orderAddress');
  field.value = street;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  DeliveryLocation.setArea(area);
};

function drawTotals() {
  if (!$('#orderTotals')) return;
  if (!state.cart.length) return Router.render();
  const pickup = state.mode === 'pickup';
  const fee = Cart.deliveryFee();
  const total = formatMoney(Cart.subtotal() + (fee || 0));
  $('#deliveryFields').hidden = pickup;
  $('#pickupFields').hidden = !pickup;
  $('#orderArea').value = state.area;
  keepAndFill($('#orderLines'), state.cart.map((line) => cartLine(line)).join(''));
  $('#orderTotals').innerHTML = `
    <p><span>Subtotal</span><b>${formatMoney(Cart.subtotal())}</b></p>
    <p><span>${pickup ? 'Pickup' : 'Delivery'}</span><b class="${fee === 0 ? 'free' : ''}">${fee === null ? 'Choose an area' : fee ? formatMoney(fee) : 'Free'}</b></p>
    <p class="tot"><span>Total</span><b>${total}</b></p>`;
  $('#placeOrder').textContent = 'Order on WhatsApp';
}

/* ---------- exact location for the rider ---------- */
function drawRiderPin(text) {
  const label = $('#riderPinText');
  if (!label) return;
  $('#locateRider').classList.toggle('on', Boolean(riderPin));
  label.textContent =
    text ||
    (riderPin
      ? `Location added for the rider, accurate to about ${Math.round(riderPin.accuracy)} m. Tap to remove.`
      : 'Use my current location');
}

async function attachLocation() {
  if (riderPin) {
    riderPin = null;
    return drawRiderPin();
  }
  drawRiderPin('Finding you…');
  try {
    const { inZone, area, place, point } = await DeliveryLocation.detect({ within: 100 }); // a rider needs the exact spot
    if (!inZone) return drawRiderPin(`You are outside our delivery areas. The nearest is ${area.name}.`);
    riderPin = point;
    DeliveryLocation.setArea(area.name, place?.name || area.name);
    drawRiderPin();
  } catch (reason) {
    drawRiderPin(
      `${(LOCATION_PROBLEMS[reason] || LOCATION_PROBLEMS.unavailable).split('. ')[0]}. Type the address below.`,
    );
  }
}

/* ---------- checks and confirmation ---------- */
function clearProblems() {
  $('#orderError').textContent = '';
  $$('#orderForm [aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
}

/* Returns [field id, message] for the first problem, or null */
function findProblem(order) {
  if (state.mode === 'delivery' && !state.area) return ['orderArea', 'Choose your delivery area.'];
  if (state.mode === 'delivery' && !order.address) return ['orderAddress', 'Add the street address.'];
  if (!order.name) return ['orderName', 'Add your full name.'];
  if (!isPhone(order.phone)) return ['orderPhone', 'Enter a Nigerian mobile number, such as 0803 000 0000.'];
  if (order.email && !isEmail(order.email)) return ['orderEmail', 'Check the email address.'];
  return null;
}

function placeOrder() {
  const read = (id) => $(`#${id}`).value.trim();
  const customer = {
    address: read('orderAddress'),
    note: read('orderNote'),
    name: read('orderName'),
    phone: read('orderPhone'),
    email: read('orderEmail'),
  };
  clearProblems();
  const problem = findProblem(customer);
  if (problem) {
    const [id, message] = problem;
    $('#orderError').textContent = message;
    $(`#${id}`).setAttribute('aria-invalid', 'true');
    return $(`#${id}`).focus();
  }
  if (state.mode === 'delivery' && $('#saveAddress')?.checked) {
    Account.addAddress({ area: state.area, street: customer.address });
  }
  const fee = Cart.deliveryFee() || 0;
  const order = Orders.create({
    ...customer,
    phone: cleanPhone(customer.phone),
    mode: state.mode,
    area: state.area,
    storeName: STORES.find((store) => store.id === state.store).name,
    payment: $('[name=payment]:checked').value,
    lines: state.cart.map((line) => ({ ...line, paid: Cart.linePrice(line) })),
    fee,
    total: Cart.subtotal() + fee,
  });
  state.lastOrder = { number: order.number, phone: order.phone };
  const message = Orders.message(order, riderPin);
  riderPin = null;
  accountTab = 'overview'; // so that See this order opens on it
  Cart.clear();
  window.open(whatsappLink(message), '_blank', 'noopener');
  $('#app').innerHTML = confirmation(order, message);
  drawCart();
  scrollTo({ top: 0, behavior: 'instant' });
  $('#app').focus({ preventScroll: true });
}

/* WhatsApp can fail to open by itself, so the button is always there */
function confirmation(order, message) {
  const photos = [...new Set(order.lines.map((line) => line.id))].slice(0, 5);
  const account = Account.current();
  return `
    <section class="done">
      <div class="hopping" aria-hidden="true">${photos.map((id, i) => `<span style="--n:${i}">${picture(packOf(findProduct(id)), { eager: true })}</span>`).join('')}</div>
      <h1>Almost done, ${escapeHTML(order.name.split(' ')[0])}</h1>
      <p class="lead">Press send in WhatsApp to place order <b>${order.number}</b>. We confirm it there and tell you how to pay.</p>
      <div class="slip">
        <p class="order-place">${icon('pin')}<span>${escapeHTML(orderPlace(order))}</span></p>
        <ul class="lines">${order.lines.map((line) => cartLine(line, false)).join('')}</ul>
        <p class="tot"><span>Total</span><b>${formatMoney(order.total)}</b></p>
      </div>
      <div class="row">
        <a class="btn" href="${escapeHTML(whatsappLink(message))}" target="_blank" rel="noopener">Open WhatsApp ${icon('arrow')}</a>
        <a class="btn alt" href="${account ? '#account' : '#track'}">See this order</a>
      </div>
    </section>`;
}

Object.assign(Actions, { attachLocation, placeOrder });
document.addEventListener('areachange', drawTotals);
document.addEventListener('cartchange', drawTotals);
