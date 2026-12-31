/* Healthy Gifts, step two: the card and the delivery time, with a few extras. Continue puts the gift in the cart and opens the checkout.
   cake.editing is the key of the cart line this gift already has, so going back changes that gift and never adds a second. */
/* Gifts go out while the stores are open */
const { open: OPENS, close: CLOSES } = STORES[0];
const MESSAGE_LENGTH = 46;

Pages.personalise = {
  html: () => `
  <section class="build"><div class="wrap">
    <div class="build-top"><h1>Make it theirs</h1></div>
    <div class="build-grid">
      ${cakeForm()}
      <div class="summary">
        <div class="gift-card"><p id="cardTo"></p><p id="cardMessage"></p><p id="cardFrom"></p></div>
        <div class="totals">
          <div id="cakeLines"></div>
          <p class="tot"><span>Total</span><b id="cakeTotal"></b></p>
          <p class="err" id="cakeError" role="alert"></p>
          <button class="btn wide" type="button" data-do="continueGift">Continue ${icon('arrow')}</button>
        </div>
      </div>
    </div>
  </div></section>`,
  start(root) {
    if (!state.cart.some((line) => line.key === cake.editing)) freshCard(); // that order was sent, or the gift was deleted
    startCakeForm(root);
    drawCake();
  },
};

const addonBox = ({ id, name, price, photo }) => `
  <label><input type="checkbox" value="${id}" id="addon-${id}">${picture(photo)}<span>${name}<b>${formatMoney(price)}</b></span></label>`;

/* Three ideas for the card, from what this gift is for */
const messageIdeas = (product) => OCCASIONS.filter(({ id }) => product.occasions.includes(id)).slice(0, 3);

/* Only what every gift needs is open. The rest waits under "Add a little extra". */
const cakeForm = (product = findProduct(cake.id)) => `
  <form id="cakeForm" novalidate>
    <div class="chosen">${picture(photoOf(product), { alt: '', eager: true })}
      <p><b>${product.name}</b>${formatMoney(product.price)}</p>
      <a class="txt" href="#gifts" data-do="changeGift">Change</a></div>
    <div class="f2">
      <div><label for="cakeTo">Their name</label><input id="cakeTo" data-cake="to" maxlength="30" autocomplete="off" placeholder="Ada"></div>
      <div><label for="cakeFrom">From</label><input id="cakeFrom" data-cake="from" maxlength="30" autocomplete="off" placeholder="Tobi"></div>
    </div>
    <div><label for="cakeMessage">Message on the card</label><input id="cakeMessage" data-cake="message" maxlength="${MESSAGE_LENGTH}" autocomplete="off" placeholder="Write something sweet">
      <div class="chips" role="group" aria-label="Message ideas">${messageIdeas(product)
        .map(
          ({ id, message }) =>
            `<button type="button" class="chip" data-do="useMessage" data-arg="${id}">${message}</button>`,
        )
        .join('')}</div></div>
    <fieldset><legend>When should it arrive?</legend>
      <div class="seg"><button type="button" data-do="cakeWhen" data-arg="asap">Right away</button><button type="button" data-do="cakeWhen" data-arg="later">Pick a day</button></div>
      <small id="closedNow">We are closed right now, so pick a day. We are open ${openingHours(STORES[0])}.</small>
      <div class="f2" id="cakeLater">
        <div><label for="cakeDate">Day</label><input id="cakeDate" data-cake="date" type="date"></div>
        <div><label for="cakeTime">Time</label><input id="cakeTime" data-cake="time" type="time" min="${clockTime(OPENS)}" max="${clockTime(CLOSES)}"></div>
      </div>
    </fieldset>
    <details class="gift-extra" id="cakeMore" ${cake.addons.length || cake.note || cake.phone || !cake.sparklers ? 'open' : ''}>
      <summary>Add a little extra ${icon('plus')}</summary>
      <div>
        <div class="extras" id="cakeAddons">${(product.addons || []).map(addonBox).join('')}</div>
        ${product.ask ? `<div><label for="cakeNote">${product.ask.label}</label><input id="cakeNote" data-cake="note" maxlength="80" autocomplete="off" placeholder="${product.ask.hint}"></div>` : ''}
        <div><label for="cakePhone">Their phone, for the rider (optional)</label><input id="cakePhone" data-cake="phone" type="tel" autocomplete="off" placeholder="0800 000 0000"></div>
        <label class="check" ${product.sparklers === false ? 'hidden' : ''}><input type="checkbox" id="cakeSparklers"><span></span>Include sparklers, free</label>
      </div>
    </details>
  </form>`;

function startCakeForm(root) {
  if (!cake.date || cake.date < dateFromToday(0) || !isWorkingDay(cake.date))
    cake.date = dateFromToday(daysUntilWork(1));
  $('#cakeDate').min = dateFromToday(0);
  const closed = !canSendNow();
  $('#closedNow').hidden = !closed;
  $('[data-do=cakeWhen][data-arg=asap]').disabled = closed;
  if (closed) cake.when = 'later';

  $$('[data-cake]', root).forEach((input) => {
    input.value = cake[input.dataset.cake];
    input.oninput = () => {
      cake[input.dataset.cake] = input.value;
      drawCake();
    };
  });
  if (findProduct(cake.id).sparklers === false) cake.sparklers = false;
  $('#cakeSparklers').checked = cake.sparklers;
  $('#cakeSparklers').onchange = (event) => {
    cake.sparklers = event.target.checked;
    saveState();
  };
  const boxes = $$('#cakeAddons input');
  boxes.forEach((box) => {
    box.checked = cake.addons.includes(box.value);
    box.onchange = () => {
      cake.addons = boxes.filter((item) => item.checked).map((item) => item.value);
      drawCake();
    };
  });
  $('#cakeForm').onsubmit = (event) => event.preventDefault();
}

function drawCake() {
  saveState();
  const product = findProduct(cake.id);
  const row = ({ name, price }) => `<p><span>${name}</span><b>${formatMoney(price)}</b></p>`;
  $('#cardTo').textContent = cake.to ? `Dear ${cake.to},` : 'Dear friend,';
  $('#cardMessage').textContent = cake.message || 'Your message here';
  $('#cardFrom').textContent = cake.from ? `Love, ${cake.from}` : '';
  $('#cakeLines').innerHTML =
    [product, ...findAddons(product, cake.addons), ...cake.extras.map(findProduct)].map(row).join('') +
    '<p><span>Delivery</span><b class="free">Free</b></p>';
  $('#cakeTotal').textContent = formatMoney(Cart.linePrice({ id: cake.id, addons: cake.addons, extras: cake.extras }));
  $('#cakeLater').hidden = cake.when !== 'later';
  $$('[data-do=cakeWhen]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.arg === cake.when));
  $$('[data-do=useMessage]').forEach((chip) => chip.setAttribute('aria-pressed', chip.textContent === cake.message));
  $('#cakeError').textContent = '';
  $$('#cakeForm [aria-invalid]').forEach((field) => field.removeAttribute('aria-invalid'));
}

function canSendNow() {
  const now = nigeriaNow();
  return isWorkingDay(now.date) && now.hour >= OPENS && now.hour + SETTINGS.giftMinutes / 60 <= CLOSES;
}

/* Returns [field id, message] for the first problem, or null */
function findGiftProblem() {
  const now = nigeriaNow();
  if (!cake.to.trim()) return ['cakeTo', 'Add their name for the card.'];
  if (cake.phone.trim() && !isPhone(cake.phone))
    return ['cakePhone', 'Enter a Nigerian mobile number, such as 0803 000 0000.'];
  if (cake.when === 'asap') return canSendNow() ? null : ['cakeWhen', 'We have just closed. Choose “Pick a day”.'];
  if (!cake.date || cake.date < now.date) return ['cakeDate', 'Choose a day from today onwards.'];
  if (!isWorkingDay(cake.date))
    return ['cakeDate', `We are closed on that day. We are open ${openingHours(STORES[0])}.`];
  if (!cake.time || cake.time < clockTime(OPENS) || cake.time > clockTime(CLOSES))
    return ['cakeTime', `Choose a time between ${formatHour(OPENS)} and ${formatHour(CLOSES)}.`];
  const [hour, minute] = cake.time.split(':').map(Number);
  const tooSoon = cake.date === now.date && hour + minute / 60 < now.hour + SETTINGS.giftMinutes / 60;
  return tooSoon ? ['cakeTime', `That is too soon for today. Allow at least ${SETTINGS.giftMinutes} minutes.`] : null;
}

Object.assign(Actions, {
  useMessage(id) {
    cake.message = $('#cakeMessage').value = OCCASIONS.find((occasion) => occasion.id === id).message;
    drawCake();
  },
  cakeWhen(when) {
    cake.when = when;
    drawCake();
  },
  /* Back to step 1 with the card kept */
  changeGift() {
    changingGift = true;
  },
  /* From the cart: open a gift again */
  editGift(key) {
    const line = state.cart.find((item) => item.key === key);
    Object.assign(cake, {
      ...DEFAULT_CAKE,
      ...line.cake,
      id: line.id,
      note: line.note,
      addons: [...line.addons],
      extras: [...line.extras],
      editing: key,
    });
    saveState();
    if (Router.route === 'personalise') Router.render();
  },
  continueGift() {
    const problem = findGiftProblem();
    if (problem) {
      const [id, message] = problem;
      $('#cakeError').textContent = message;
      $(`#${id}`)?.setAttribute('aria-invalid', 'true');
      if ($(`#cakeMore #${id}`)) $('#cakeMore').open = true;
      return $(`#${id}`)?.focus();
    }
    const { id, addons, extras, sparklers, when, date, time } = cake;
    const [to, from, message] = [cake.to, cake.from, cake.message].map((text) => text.trim());
    const phone = cake.phone.trim() && cleanPhone(cake.phone);
    const note = cake.note.trim();
    const gift = {
      note,
      addons: [...addons],
      extras: [...extras],
      cake: { to, phone, from, message, sparklers, when, date, time },
    };
    const line = state.cart.find((item) => item.key === cake.editing);
    if (line) Object.assign(line, { id, ...gift });
    else {
      Cart.add(id, gift);
      cake.editing = state.cart.at(-1).key;
    }
    saveState();
    drawCart();
    openPage('checkout');
  },
});
