/* Order cards with live progress, used by the account page, and the Track an order page for guests. */
const formatDate = (time) =>
  new Intl.DateTimeFormat('en-NG', {
    timeZone: SETTINGS.timezone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(time);

const orderPlace = (order) =>
  order.mode === 'pickup' ? `Pickup from ${order.storeName}` : `Delivery to ${order.address}, ${order.area}`;

/* data-track marks what refreshes while the page is open */
const orderSteps = (order) => {
  const { steps, index, finished } = Orders.progress(order);
  return `
    <ol class="steps" data-track="${order.number}" data-step="${index}" style="--done:${index / (steps.length - 1)}">
      ${steps
        .map((step, i) => {
          const status = i < index || finished ? 'passed' : i === index ? 'now' : '';
          return `<li class="${status}" ${i === index ? 'aria-current="step"' : ''}><i>${status === 'passed' ? icon('check') : ''}</i><b>${step.title}</b><small>${step.text}</small></li>`;
        })
        .join('')}
    </ol>`;
};

const orderStatus = (order) => {
  const { title, finished } = Orders.progress(order);
  return `<em class="status ${finished ? '' : 'active'}" data-status="${order.number}">${title}</em>`;
};

const knownLines = (order) => order.lines.filter((line) => findProduct(line.id));

const orderCard = (order, { open = false } = {}) => {
  const lines = knownLines(order);
  const items = lines.reduce((sum, line) => sum + line.qty, 0);
  return `
    <details class="order" ${open ? 'open' : ''}>
      <summary>
        <span class="order-photos">${lines
          .slice(0, 3)
          .map((line) => picture(photoOf(findProduct(line.id))))
          .join('')}</span>
        <span class="order-title"><b>${order.number}</b><small>${formatDate(order.placedAt)}, ${plural(items, 'item')}</small></span>
        ${orderStatus(order)}<strong>${formatMoney(order.total)}</strong>${icon('down')}
      </summary>
      <div class="order-body">
        ${orderSteps(order)}
        <p class="order-place">${icon('pin')}<span>${escapeHTML(orderPlace(order))}</span></p>
        <ul class="lines">${lines.map((line) => cartLine(line, false)).join('')}</ul>
        <div class="order-totals">
          <p><span>${order.mode === 'pickup' ? 'Pickup' : 'Delivery'}</span><b>${order.fee ? formatMoney(order.fee) : 'Free'}</b></p>
          <p class="tot"><span>Total</span><b>${formatMoney(order.total)}</b></p>
        </div>
        <div class="row">
          <button class="btn small" type="button" data-do="orderAgain" data-arg="${order.number}">${icon('repeat')}Order again</button>
          <button class="btn small quiet" type="button" data-do="askAboutOrder" data-arg="${order.number}">${icon('chat')}Ask about this order</button>
        </div>
      </div>
    </details>`;
};

/* Moves the steps along without redrawing the page */
setInterval(() => {
  $$('[data-track]').forEach((steps) => {
    const order = Orders.get(steps.dataset.track);
    if (!order || Number(steps.dataset.step) === Orders.progress(order).index) return;
    steps.outerHTML = orderSteps(order);
    $$(`[data-status="${order.number}"]`).forEach((status) => {
      status.outerHTML = orderStatus(order);
    });
  });
}, 3000);

Pages.track = {
  title: 'Track an order',
  html: () => `
    <section class="track wrap">
      <div class="track-form">
        <h1>${risingWords('Track an order')}</h1>
        <p class="lead">Enter your order number and the phone number you used at checkout.</p>
        <form id="trackForm" novalidate>
          <div><label for="trackNumber">Order number</label><input id="trackNumber" placeholder="GE-7K2MPA" autocomplete="off" autocapitalize="characters" value="${escapeHTML(state.lastOrder?.number || '')}"></div>
          <div><label for="trackPhone">Phone</label><input id="trackPhone" type="tel" placeholder="0800 000 0000" autocomplete="tel" value="${escapeHTML(state.lastOrder?.phone || '')}"></div>
          <button class="btn wide" type="submit">Track it ${icon('arrow')}</button>
          <p class="err" id="trackError" role="alert"></p>
        </form>
        <p class="mini">Have an account? <a href="#account">Log in</a> to see all your orders.</p>
      </div>
      <div id="trackResult" class="track-result" aria-live="polite">${trackPlaceholder()}</div>
    </section>`,
  start() {
    $('#trackForm').onsubmit = (event) => {
      event.preventDefault();
      showTrackedOrder();
    };
    if (state.lastOrder) showTrackedOrder();
  },
};

const trackPlaceholder = () =>
  `<div class="track-photo">${picture('g_table', { alt: 'Green Essence juices standing together on a table', eager: true })}</div>`;

function showTrackedOrder() {
  const order = Orders.find($('#trackNumber').value, $('#trackPhone').value);
  $('#trackError').textContent = order
    ? ''
    : 'We could not find an order with that number and phone. Check both and try again.';
  $('#trackResult').innerHTML = order ? orderCard(order, { open: true }) : trackPlaceholder();
}

Object.assign(Actions, {
  /* Puts back everything that is still in stock, at today's price */
  orderAgain(number) {
    const lines = knownLines(Orders.get(number));
    const added = lines.filter(({ id, qty, option, note, extras, cake }) =>
      Cart.add(id, { qty, option, note, extras: extras.filter(findProduct), cake: cake && { ...cake, when: 'asap' } }),
    );
    drawCart();
    if (!added.length) return toast('Those are sold out today');
    Overlay.open($('#cart'));
    if (added.length < lines.length) toast('Some of it is sold out today');
  },
  askAboutOrder(number) {
    const text = `Hello Green Essence, I have a question about order ${number}.`;
    if (SETTINGS.whatsapp) return window.open(whatsappLink(text), '_blank', 'noopener');
    Object.assign(state.form, { contactTopic: 'An order', contactMessage: `${text}\n` });
    saveState();
    location.hash = 'contact';
  },
});
