/* Checkout: delivery or pickup, details, payment choice, and the confirmation. */
const PAYMENTS = [
  { id: 'card', name: 'Card', text: 'Visa, Mastercard, Verve' },
  { id: 'transfer', name: 'Bank transfer', text: 'Account number shown next' },
  { id: 'ussd', name: 'USSD', text: 'Pay from your phone' },
];
const NIGERIAN_MOBILE = /^(\+?234|0)[789][01]\d{8}$/;
let riderPin = null; // exact point for the rider, kept in memory only and never saved

const radioCard = (group, value, title, text, checked) => `
  <label><input type="radio" name="${group}" value="${value}" ${checked ? 'checked' : ''}><span><b>${title}</b><small>${text}</small></span></label>`;

Pages.checkout = {
  title: 'Checkout',
  html: () => (state.cart.length ? checkoutForm() : emptyCheckout()),
  start(root) {
    if (!state.cart.length) return;
    rememberForm();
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
      <fieldset><legend>How would you like it?</legend><div class="options">
        ${radioCard('mode', 'delivery', 'Delivery', 'To your door, or theirs', state.mode === 'delivery')}
        ${radioCard('mode', 'pickup', 'Pickup', 'Free, from a store', state.mode === 'pickup')}
      </div></fieldset>
      <fieldset id="deliveryFields"><legend>Delivery address</legend>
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
      </fieldset>
      <fieldset id="pickupFields"><legend>Pickup store</legend><div class="options">
        ${STORES.map((store) => radioCard('store', store.id, store.name, openingLine(store), store.id === state.store)).join('')}
      </div></fieldset>
      <fieldset><legend>Your details</legend>
        <div><label for="orderName">Full name</label><input id="orderName" data-remember="name" autocomplete="name"></div>
        <div class="f2">
          <div><label for="orderPhone">Phone</label><input id="orderPhone" type="tel" data-remember="phone" autocomplete="tel" placeholder="0800 000 0000"></div>
          <div><label for="orderEmail">Email (optional)</label><input id="orderEmail" type="email" data-remember="email" autocomplete="email"></div>
        </div>
      </fieldset>
      <fieldset><legend>Payment</legend><div class="options three">
        ${PAYMENTS.map((item, i) => radioCard('payment', item.id, item.name, item.text, i === 0)).join('')}
      </div></fieldset>
    </form>
    <aside class="order-summary">
      <h2>Your order</h2><ul class="lines" id="orderLines"></ul><div id="orderTotals"></div>
      <button class="btn wide" type="button" id="placeOrder" data-do="placeOrder"></button>
      <p class="err" id="orderError" role="alert"></p>
      <small>Preview only. No payment is taken and no order is sent.</small>
    </aside>
  </section>`;

function drawTotals() {
  if (!$('#orderTotals')) return;
  if (!state.cart.length) return Router.render();
  const pickup = state.mode === 'pickup';
  const fee = Cart.deliveryFee();
  const total = formatMoney(Cart.subtotal() + (fee || 0));
  $('#deliveryFields').hidden = pickup;
  $('#pickupFields').hidden = !pickup;
  $('#orderArea').value = state.area;
  $('#orderLines').innerHTML = state.cart.map((line) => cartLine(line)).join('');
  $('#orderTotals').innerHTML = `
    <p><span>Subtotal</span><b>${formatMoney(Cart.subtotal())}</b></p>
    <p><span>${pickup ? 'Pickup' : 'Delivery'}</span><b>${fee === null ? 'Choose an area' : fee ? formatMoney(fee) : 'Free'}</b></p>
    <p class="tot"><span>Total</span><b>${total}</b></p>`;
  $('#placeOrder').textContent = `Pay ${total}`;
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
    const { inZone, area, point } = await DeliveryLocation.detect();
    if (!inZone) return drawRiderPin(`You are outside our delivery areas. The nearest is ${area.name}.`);
    riderPin = point;
    DeliveryLocation.setArea(area.name);
    drawRiderPin();
  } catch {
    drawRiderPin('Your location was not shared. Type the address below.');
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
  if (!NIGERIAN_MOBILE.test(order.phone.replace(/[\s()-]/g, '')))
    return ['orderPhone', 'Enter a Nigerian mobile number, such as 0803 000 0000.'];
  if (order.email && !/^\S+@\S+\.\S+$/.test(order.email)) return ['orderEmail', 'Check the email address.'];
  return null;
}

function placeOrder() {
  const read = (id) => $(`#${id}`).value.trim();
  const order = {
    address: read('orderAddress'),
    name: read('orderName'),
    phone: read('orderPhone'),
    email: read('orderEmail'),
  };
  clearProblems();
  const problem = findProblem(order);
  if (problem) {
    const [id, message] = problem;
    $('#orderError').textContent = message;
    $(`#${id}`).setAttribute('aria-invalid', 'true');
    return $(`#${id}`).focus();
  }
  const page = confirmation(order);
  riderPin = null;
  Cart.clear();
  $('#app').innerHTML = page;
  drawCart();
  scrollTo({ top: 0, behavior: 'instant' });
  $('#app').focus({ preventScroll: true });
}

function confirmation(order) {
  const store = STORES.find((item) => item.id === state.store);
  const where = state.mode === 'pickup' ? `Pickup from ${store.name}` : `Delivery to ${order.address}, ${state.area}`;
  const photos = [...new Set(state.cart.map((line) => line.id))].slice(0, 5);
  return `
    <section class="done">
      <div class="hopping" aria-hidden="true">${photos.map((id, i) => `<span style="--n:${i}">${picture(findProduct(id).pack, { eager: true })}</span>`).join('')}</div>
      <h1>Thank you, ${escapeHTML(order.name.split(' ')[0])}</h1>
      <p class="lead">This is how the confirmation will look. No payment was taken and nothing was sent.</p>
      <div class="slip">
        <p>${escapeHTML(where)}</p><ul class="lines">${state.cart.map((line) => cartLine(line, false)).join('')}</ul>
        <p class="tot"><span>Total</span><b>${formatMoney(Cart.subtotal() + (Cart.deliveryFee() || 0))}</b></p>
      </div>
      <a class="btn" href="#shop">Keep shopping ${icon('arrow')}</a>
    </section>`;
}

Object.assign(Actions, { attachLocation, placeOrder });
document.addEventListener('areachange', drawTotals);
document.addEventListener('cartchange', drawTotals);
