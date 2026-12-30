/* Healthy Gifts, step 1 of 3: choose a cake or gift box. Step 2 is personalise.js, step 3 is the checkout.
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
const cake = state.cake;
let cakeSparkler = null;
let changingGift = false; // true while they swap the gift but keep the card they wrote

/* A gift that is already in the cart stays as it is, and the next one starts with an empty card */
function freshCard() {
  if (cake.editing) Object.assign(cake, { ...DEFAULT_CAKE, id: cake.id, from: cake.from });
}

Pages.gifts = {
  header: 'on-dark',
  html: () => cakePicker() + occasionSection() + cakeTimeline(),
  start(root) {
    if (!changingGift) freshCard();
    changingGift = false;
    startCakePicker(root);
    showOccasion(cake.occasion, { animate: false });
    drawPickedCake();
  },
};

/* Where they are: choose, personalise, checkout */
const giftSteps = (now) => `
  <ol class="gift-steps" aria-label="Steps">${['Choose', 'Personalise', 'Checkout']
    .map((name, i) => `<li ${i + 1 === now ? 'aria-current="step"' : ''}><span>${i + 1}</span>${name}</li>`)
    .join('')}</ol>`;

function drawPickedCake() {
  saveState();
  const product = findProduct(cake.id);
  $('#cakeName').innerHTML = `<b>${product.name}</b><span>${formatMoney(product.price)}, ${product.size}</span>`;
  if (cakeSparkler) cakeSparkler.lit = cake.sparklers;
}

/* ---------- 3D row of cakes ---------- */
const cakePicker = () => `
  <section class="cakes">
    <div class="cakes-top">${giftSteps(1)}<h1>${risingWords('Healthy Gifts')}</h1>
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
    <a class="btn lime cake-next" href="#personalise">Personalise this gift ${icon('arrow')}</a>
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
    drawPickedCake();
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
  $('#occasionPanel').innerHTML = withAddresses(`
    <p class="occasion-line">${occasion.line}</p>
    <div class="trio">${occasion.picks
      .map(findProduct)
      .map(
        (product) => `
      <a class="pick" href="#personalise" data-do="chooseCake" data-arg="${product.id}">${picture(photoOf(product))}<span><b>${product.name}</b>${formatMoney(product.price)}</span></a>`,
      )
      .join('')}
    </div>`);
  if (!animate) return;
  /* Words they wrote themselves stay */
  if (!cake.message || OCCASIONS.some(({ message }) => message === cake.message)) cake.message = occasion.message;
  saveState();
  Motion.enter($$('.pick'), 'translateY(60px) scale(.92)');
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
  /* From an occasion: remember the gift, then the link opens the next step */
  chooseCake(id) {
    cake.id = id;
    saveState();
  },
  /* From a product card or page, straight to the next step */
  startCake(id) {
    freshCard();
    Actions.chooseCake(id);
  },
  showOccasion: (id) => showOccasion(id),
});
