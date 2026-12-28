/* Healthy Gifts: pick a cake or gift box, choose the occasion, personalise it, add it to the cart.
   "cake" in the names below means whichever gift is picked. */
const CAKE_ORDER = [
  'cupcake-box',
  'carrot-cake',
  'berry-cake',
  'mango-cake',
  'cocoa-cake',
  'bento-pack',
  'wellness-box',
];
const CAKE_EXTRAS = ['restore', 'hibiscus', 'ginger-shot', 'strawberry-smoothie'];
/* Gifts go out while the stores are open */
const { open: OPENS, close: CLOSES } = STORES[0];
const MESSAGE_LENGTH = 46;
const cake = state.cake;
let cakeSparkler = null;

Pages.gifts = {
  title: 'Healthy Gifts',
  header: 'on-dark',
  html: () => cakePicker() + occasionSection() + cakeForm() + cakeTimeline(),
  start(root) {
    startCakePicker(root);
    startCakeForm(root);
    showOccasion(cake.occasion, { animate: false });
    drawCake();
  },
};

/* ---------- 3D row of cakes ---------- */
const cakePicker = () => `
  <section class="cakes">
    <div class="cakes-top"><h1>${risingWords('Healthy Gifts')}</h1>
      <p>Healthy cakes and wellness boxes from ${formatMoney(SETTINGS.giftFrom)}. Free delivery and free sparklers, in under ${SETTINGS.giftMinutes} minutes.</p></div>
    <div id="cakeRow" tabindex="0" role="group" aria-label="Choose a gift">
      ${CAKE_ORDER.map((id) => `<button type="button" class="cake-slide" data-do="pickCake" data-arg="${id}">${picture(`p_${id}`, { alt: findProduct(id).name, eager: true })}</button>`).join('')}
    </div>
    <canvas id="cakeSparks" aria-hidden="true"></canvas>
    <div class="cake-bar">
      <button type="button" class="ico" data-do="stepCake" data-arg="-1" aria-label="Previous gift">${icon('arrow')}</button>
      <p id="cakeName" aria-live="polite"></p>
      <button type="button" class="ico" data-do="stepCake" data-arg="1" aria-label="Next gift">${icon('arrow')}</button>
    </div>
  </section>`;

function startCakePicker(root) {
  const row = $('#cakeRow');
  const slides = $$('.cake-slide', row);
  Motion.rail(row);
  cakeSparkler = Motion.sparkler($('#cakeSparks'), () =>
    sparklerSpot($('#cakeSparks'), $('.cake-slide.on img', root) || $('img', row), findProduct(cake.id)),
  );

  let frame = 0;
  const arrange = () => {
    frame = 0;
    const middle = row.scrollLeft + row.clientWidth / 2;
    let nearest = { gap: Infinity };
    slides.forEach((slide) => {
      const offset = (slide.offsetLeft + slide.offsetWidth / 2 - middle) / slide.offsetWidth;
      const gap = Math.min(Math.abs(offset), 2.2);
      const turn = Motion.clamp(offset * -20, -34, 34);
      slide.style.transform = Motion.calm
        ? ''
        : `perspective(1100px) translateY(${(gap * 7).toFixed(1)}%) scale(${(1 - gap * 0.2).toFixed(3)}) rotateY(${turn.toFixed(1)}deg)`;
      slide.style.zIndex = 10 - Math.round(gap * 3);
      if (gap < nearest.gap) nearest = { gap, slide };
    });
    if (nearest.slide.classList.contains('on')) return;
    slides.forEach((slide) => slide.classList.toggle('on', slide === nearest.slide));
    cake.id = nearest.slide.dataset.arg;
    drawCake();
  };
  row.addEventListener(
    'scroll',
    () => {
      frame ||= requestAnimationFrame(arrange);
    },
    { passive: true },
  );
  row.addEventListener('keydown', (event) => {
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    Actions.stepCake(event.key === 'ArrowRight' ? 1 : -1);
  });
  const settle = () => {
    if (!row.isConnected) return resizeWatch.disconnect();
    scrollToCake(cake.id, 'instant');
    arrange();
  };
  const resizeWatch = new ResizeObserver(settle);
  settle();
  resizeWatch.observe(row);
}

function scrollToCake(id, behavior = Motion.behavior) {
  const row = $('#cakeRow');
  const slide = $(`.cake-slide[data-arg="${id}"]`);
  row.scrollTo({ left: slide.offsetLeft + slide.offsetWidth / 2 - row.clientWidth / 2, behavior });
}

/* ---------- who is it for ---------- */
const occasionSection = () => `
  <section class="band"><div class="wrap">
    ${sectionHead('Who is it for?')}
    ${tabList('Occasion', OCCASIONS, { action: 'showOccasion', selected: cake.occasion, panel: 'occasionPanel' })}
    <div id="occasionPanel" role="tabpanel"></div>
  </div></section>`;

function showOccasion(id, { animate = true } = {}) {
  const occasion = OCCASIONS.find((item) => item.id === id);
  cake.occasion = id;
  selectTab('occasionPanel', id, animate);
  $('#occasionPanel').innerHTML = `
    <p class="occasion-line">${occasion.line}</p>
    <div class="trio">${occasion.picks
      .map(findProduct)
      .map(
        (product) => `
      <button type="button" class="pick" data-do="chooseCake" data-arg="${product.id}">${picture(photoOf(product))}<span><b>${product.name}</b>${formatMoney(product.price)}</span></button>`,
      )
      .join('')}
    </div>`;
  if (!animate) return;
  cake.message = occasion.message;
  $('#cakeMessage').value = occasion.message;
  drawCake();
  Motion.enter($$('.pick'), 'translateY(60px) scale(.92)');
}

/* ---------- make it theirs ---------- */
const cakeForm = () => `
  <section class="band build" id="build"><div class="wrap build-grid">
    <form id="cakeForm" novalidate>
      <h2>Make it theirs</h2>
      <div class="f2">
        <div><label for="cakeTo">Their name</label><input id="cakeTo" data-cake="to" maxlength="30" autocomplete="off" placeholder="Ada"></div>
        <div><label for="cakeFrom">From</label><input id="cakeFrom" data-cake="from" maxlength="30" autocomplete="off" placeholder="Tobi"></div>
      </div>
      <div><label for="cakeMessage">Message on the card</label><input id="cakeMessage" data-cake="message" maxlength="${MESSAGE_LENGTH}" autocomplete="off"><small id="messageLeft"></small></div>
      <fieldset><legend>When should it arrive?</legend>
        <div class="seg"><button type="button" data-do="cakeWhen" data-arg="asap">As soon as possible</button><button type="button" data-do="cakeWhen" data-arg="later">Pick a day</button></div>
        <div class="f2" id="cakeLater">
          <div><label for="cakeDate">Day</label><input id="cakeDate" data-cake="date" type="date"></div>
          <div><label for="cakeTime">Time</label><input id="cakeTime" data-cake="time" type="time" min="${clockTime(OPENS)}" max="${clockTime(CLOSES)}"></div>
        </div>
      </fieldset>
      <fieldset><legend>Add something healthy</legend>
        <div class="extras">${CAKE_EXTRAS.map(findProduct)
          .map(
            (product) => `
          <label><input type="checkbox" value="${product.id}" id="extra-${product.id}">${picture(photoOf(product))}<span>${product.name}<b>${formatMoney(product.price)}</b></span></label>`,
          )
          .join('')}
        </div>
      </fieldset>
      <label class="check"><input type="checkbox" id="cakeSparklers"><span></span>Include sparklers, free</label>
    </form>
    <div class="summary">
      <div class="gift-card"><p id="cardTo"></p><p id="cardMessage"></p><p id="cardFrom"></p></div>
      <div class="totals">
        <p><span id="cakeSummary"></span><b id="cakePrice"></b></p><p><span>Delivery</span><b>Free</b></p>
        <p class="tot"><span>Total</span><b id="cakeTotal"></b></p>
        <button class="btn wide" type="button" data-do="addCake">Add to cart ${icon('arrow')}</button>
        <p class="err" id="cakeError" role="alert"></p>
      </div>
    </div>
  </div></section>`;

function startCakeForm(root) {
  if (!cake.date || cake.date < dateFromToday(0) || !isWorkingDay(cake.date))
    cake.date = dateFromToday(daysUntilWork(1));
  $('#cakeDate').min = dateFromToday(0);
  $$('[data-cake]', root).forEach((input) => {
    input.value = cake[input.dataset.cake];
    input.oninput = () => {
      cake[input.dataset.cake] = input.value;
      drawCake();
    };
  });
  $('#cakeSparklers').checked = cake.sparklers;
  $('#cakeSparklers').onchange = (event) => {
    cake.sparklers = event.target.checked;
    drawCake();
  };
  const extras = $$('.extras input', root);
  extras.forEach((box) => {
    box.checked = cake.extras.includes(box.value);
    box.onchange = () => {
      cake.extras = extras.filter((item) => item.checked).map((item) => item.value);
      drawCake();
    };
  });
  $('#cakeForm').onsubmit = (event) => event.preventDefault();
}

function drawCake() {
  saveState();
  if (!$('#cakeName')) return;
  const product = findProduct(cake.id);
  const total = formatMoney(product.price + Cart.extrasPrice(cake.extras));
  $('#cakeName').innerHTML = `<b>${product.name}</b><span>${formatMoney(product.price)}, ${product.size}</span>`;
  $('#cardTo').textContent = cake.to ? `Dear ${cake.to},` : 'Dear friend,';
  $('#cardMessage').textContent = cake.message || 'Your message here';
  $('#cardFrom').textContent = cake.from ? `Love, ${cake.from}` : '';
  $('#messageLeft').textContent = `${MESSAGE_LENGTH - cake.message.length} characters left`;
  $('#cakeSummary').textContent =
    product.name + (cake.extras.length ? ` and ${plural(cake.extras.length, 'extra')}` : '');
  $('#cakePrice').textContent = total;
  $('#cakeTotal').textContent = total;
  $('#cakeLater').hidden = cake.when !== 'later';
  $('#cakeError').textContent = '';
  $$('[data-do=cakeWhen]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.arg === cake.when));
  if (cakeSparkler) cakeSparkler.lit = cake.sparklers;
}

/* Returns what is wrong with the delivery time, or an empty string */
function cakeTimeProblem() {
  const now = nigeriaNow();
  const giftHours = SETTINGS.giftMinutes / 60;
  if (cake.when === 'asap') {
    const inTime = now.hour >= OPENS && now.hour + giftHours <= CLOSES;
    return isWorkingDay(now.date) && inTime
      ? ''
      : `We cannot send a gift right now. Choose “Pick a day”. We are open ${openingHours(STORES[0])}.`;
  }
  if (!cake.date || cake.date < now.date) return 'Choose a day from today onwards.';
  if (!isWorkingDay(cake.date)) return `We are closed on that day. We are open ${openingHours(STORES[0])}.`;
  if (!cake.time || cake.time < clockTime(OPENS) || cake.time > clockTime(CLOSES))
    return `Choose a time between ${formatHour(OPENS)} and ${formatHour(CLOSES)}.`;
  const [hour, minute] = cake.time.split(':').map(Number);
  const tooSoon = cake.date === now.date && hour + minute / 60 < now.hour + giftHours;
  return tooSoon ? `That is too soon for today. Allow at least ${SETTINGS.giftMinutes} minutes.` : '';
}

const cakeTimeline = () => `
  <section class="band timeline"><div class="wrap">
    ${sectionHead('Fifty minutes, start to sparkle')}
    <ol class="race rv">
      <li style="--w:10%"><b>Order</b><span>Choose, write the card, pay.</span></li>
      <li style="--w:50%"><b>Finish and box</b><span>We finish your gift with fresh fruit and pack it.</span></li>
      <li style="--w:40%"><b>Ride over</b><span>A rider brings it with sparklers in the box.</span></li>
    </ol>
  </div></section>`;

Object.assign(Actions, {
  pickCake: (id) => scrollToCake(id),
  stepCake(step) {
    const next = (CAKE_ORDER.indexOf(cake.id) + Number(step) + CAKE_ORDER.length) % CAKE_ORDER.length;
    scrollToCake(CAKE_ORDER[next]);
  },
  /* From an occasion: select the cake and move down to the form */
  chooseCake(id) {
    scrollToCake(id, 'instant');
    $('#build').scrollIntoView({ behavior: Motion.behavior });
  },
  /* From a product card or page: remember the cake, then the link opens this page */
  startCake(id) {
    cake.id = id;
    saveState();
  },
  showOccasion: (id) => showOccasion(id),
  cakeWhen(when) {
    cake.when = when;
    drawCake();
  },
  addCake() {
    const problem = cakeTimeProblem();
    $('#cakeError').textContent = problem;
    if (problem) return;
    const { id, extras, to, from, message, sparklers, when, date, time } = cake;
    const product = findProduct(id);
    const details = { to: to.trim(), from: from.trim(), message: message.trim(), sparklers, when, date, time };
    if (!Cart.add(id, { extras: [...extras], cake: details }))
      return toast(`Only ${product.stock} ${product.name} left today`);
    celebrateAdd(product, $('.cake-slide.on img'));
  },
});
