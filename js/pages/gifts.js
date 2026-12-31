/* Healthy Gifts: the gift shop. Choosing a gift opens Personalise (personalise.js), which leads to the checkout.
   Luxury gifts and special orders are planned with us on WhatsApp instead. One question filters the gifts, nothing else.
   "cake" in the names below means whichever gift is picked. */
const cake = state.cake;
const GIFTS = PRODUCTS.filter((product) => product.cake);
const LUXURY_GIFTS = PRODUCTS.filter((product) => product.range === 'luxury');
const GIFTS_AT_FIRST = 6;
const BEST_GIFTS = ['juice-box', 'breakfast-box', 'glow-box', 'berry-cake', 'power-box', 'family-hamper']; // these come first
const giftView = { occasion: 'all', all: false };
let changingGift = false; // true while they swap the gift but keep the card they wrote

/* A gift that is already in the cart stays as it is, and the next one starts with an empty card */
function freshCard() {
  if (cake.editing) Object.assign(cake, { ...DEFAULT_CAKE, id: cake.id, from: cake.from });
  cake.extras = []; // only gifts from before version 33 have these
}

Pages.gifts = {
  html: () => giftHero() + giftShelf() + biggerGifts(),
  start() {
    if (!changingGift) freshCard();
    changingGift = false;
    giftView.occasion = 'all';
    giftView.all = false;
    setTimeout(() => throwConfetti($('.unbox')), 1150);
    startGiftShelf();
  },
};

/* ---------- the box that opens ---------- */
const UNBOXED = [
  ['b_restore', 9, 128],
  ['b_flowers', 50, 150],
  ['b_hibiscus', 25, 138],
  ['b_awakening', 84, 122],
  ['b_strawberry', 41, 112],
  ['b_cake', 57, 82],
];

const giftHero = () => `
  <section class="gift-hero">
    <div class="wrap">
      <div class="gift-words">
        <h1>${risingWords('Gifts that say it for you')}</h1>
        <p class="lead">Healthy gifts for friends, family and everyone special in your life, from ${formatMoney(SETTINGS.giftFrom)}.</p>
        <div class="row"><button class="btn" type="button" data-do="goToPart" data-arg="giftShelf">Find a gift ${icon('down')}</button>
          <button class="txt" type="button" data-do="surpriseMe">Surprise me</button></div>
      </div>
      <div class="unbox go" data-do="surpriseMe">
        ${['pink', 'mango', 'white', 'lime'].map((colour) => `<span class="balloon ${colour}" aria-hidden="true">${picture(`b_balloon-${colour}`, { eager: true })}</span>`).join('')}
        <div class="box" aria-hidden="true">
          ${picture('b_box', { eager: true, shown: 'large', className: 'box-back' })}
          ${UNBOXED.map(([name, x, height], i) => `<span class="inside" style="left:${x}%;height:${height}%;--n:${i}">${picture(name, { eager: true })}</span>`).join('')}
          ${picture('b_box', { eager: true, shown: 'large', className: 'box-front' })}
          ${picture('b_lid', { eager: true, shown: 'large', className: 'lid' })}
        </div>
        <p id="surprise" aria-live="polite"></p>
      </div>
    </div>
    <ul class="gift-perks"><li>Free delivery</li><li>Free sparklers</li><li>In under ${SETTINGS.giftMinutes} minutes</li></ul>
  </section>`;

const CONFETTI = ['var(--leaf)', 'var(--mango)', 'var(--lime)', '#fff', '#e0486a'];

/* Paper that flies out of the middle of a box and falls */
function throwConfetti(box, count = 46) {
  if (Motion.calm || !box?.isConnected) return;
  for (let i = 0; i < count; i++) {
    const paper = document.createElement('i');
    paper.className = 'paper';
    paper.style.background = CONFETTI[i % CONFETTI.length];
    box.append(paper);
    const x = (Math.random() - 0.5) * box.clientWidth * 1.3;
    const up = box.clientHeight * (0.25 + Math.random() * 0.5);
    const spin = Math.random() * 900;
    paper.animate(
      [
        { transform: 'translate(0, 0)', easing: 'cubic-bezier(.1,.7,.4,1)' },
        { transform: `translate(${x * 0.8}px, ${-up}px) rotate(${spin}deg)`, offset: 0.4, easing: 'ease-in' },
        { transform: `translate(${x}px, ${box.clientHeight * 0.35}px) rotate(${spin * 2}deg)`, opacity: 0 },
      ],
      { duration: 1500 + Math.random() * 900 },
    ).onfinish = () => paper.remove();
  }
}

/* ---------- a few gifts, and one question ---------- */
const GIFT_CHOICES = [
  { id: 'all', phrase: 'someone special' },
  ...['him', 'her', 'family', 'birthday', 'surprise', 'anniversary', 'valentine', 'christmas', 'corporate'].map((id) =>
    OCCASIONS.find((item) => item.id === id),
  ),
  { id: 'luxury', phrase: 'a luxury surprise' },
];

function giftsFor(choice) {
  if (choice === 'luxury') return LUXURY_GIFTS;
  const rank = ({ id }) => (BEST_GIFTS.includes(id) ? BEST_GIFTS.indexOf(id) : BEST_GIFTS.length);
  return GIFTS.filter((product) => choice === 'all' || product.occasions.includes(choice)).sort(
    (a, b) => Boolean(stockOf(b)) - Boolean(stockOf(a)) || rank(a) - rank(b),
  );
}

const giftShelf = () => `
  <section class="band gift-shelf" id="giftShelf"><div class="wrap">
    <div class="head"><h2>A gift for <span class="gift-for"><span id="giftForName">${GIFT_CHOICES[0].phrase}</span>${icon('down')}
      <select id="giftFor" aria-label="Who or what is the gift for?">${GIFT_CHOICES.map(({ id, phrase }) => `<option value="${id}">${phrase[0].toUpperCase()}${phrase.slice(1)}</option>`).join('')}</select></span></h2>
      <p>Fresh, nutritious and 100% natural. Beautifully packed and brought to their door.</p></div>
    <div class="gift-grid" id="giftGrid">${giftCards('all')}</div>
    <p class="more-gifts"><button class="btn" type="button" id="moreGifts" data-do="showAllGifts">Show more gifts</button></p>
  </div></section>`;

const giftCards = (choice, count = GIFTS_AT_FIRST) => giftsFor(choice).slice(0, count).map(giftOnShelf).join('');

/* A luxury gift, and one that is sold out, opens its own page. The rest go straight to Personalise. */
const giftOnShelf = (product) => {
  const ready = product.cake && stockOf(product);
  const words = ready ? 'Send this gift' : stockOf(product) ? 'See what is inside' : 'Sold out today';
  return `
  <article class="gift ${stockOf(product) ? '' : 'gone'}" data-key="${product.id}">
    <a ${ready ? `href="#personalise" data-do="chooseCake" data-arg="${product.id}"` : `href="#p-${product.id}"`}>
      <span class="gift-photo">${stockTag(product)}${picture(photoOf(product), { alt: product.name })}<b>${priceLabel(product)}</b></span>
      <span class="gift-name"><b>${product.name}</b><small>${product.size}</small></span>
      <span class="gift-go">${words} ${icon('arrow')}</span>
    </a>
  </article>`;
};

function startGiftShelf() {
  $('#giftFor').value = 'all';
  $('#giftFor').onchange = ({ target }) => showGiftsFor(target.value);
}

function showGiftsFor(choice) {
  Object.assign(giftView, { occasion: choice, all: false });
  $('#giftFor').value = choice;
  $('#giftForName').textContent = GIFT_CHOICES.find((item) => item.id === choice).phrase;
  drawGiftShelf();
}

function drawGiftShelf() {
  const { occasion, all } = giftView;
  const count = all ? Infinity : GIFTS_AT_FIRST;
  $('#moreGifts').hidden = giftsFor(occasion).length <= count;
  Motion.flip($('#giftGrid'), () => {
    $('#giftGrid').innerHTML = withAddresses(giftCards(occasion, count));
  });
}

/* ---------- luxury and special orders ---------- */
const planLink = (product) =>
  whatsappLink(`Hello Green Essence, I would like to plan ${product.name}, from ${formatMoney(product.price)}.`);

const biggerGifts = () => `
  <section class="bigger"><div class="wrap">
    <div class="bigger-card">
      <div><h2>Planning something big?</h2>
        <p>Luxury surprises from ${formatMoney(LUXURY_GIFTS[0].price)} to ${formatMoney(LUXURY_GIFTS.at(-1).price)}, or a gift made just for them.</p>
        <div class="row"><button class="btn lime" type="button" data-do="seeLuxury">See luxury gifts</button>
          <a class="txt" href="${whatsappLink('Hello Green Essence, I would like a special gift made for someone.')}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div>
      ${picture('p_grand-celebration', { alt: 'Balloons, flowers, a cake and a red gift box of juices' })}
    </div>
  </div></section>`;

Object.assign(Actions, {
  goToPart: (id) => $(`#${id}`).scrollIntoView({ behavior: Motion.behavior }),
  /* The box closes and opens again with one of the gifts */
  surpriseMe() {
    const others = GIFTS.filter((product) => stockOf(product) && product.id !== giftView.surprise);
    const product = others[Math.floor(Math.random() * others.length)];
    giftView.surprise = product.id;
    const box = $('.unbox');
    box.classList.remove('go');
    void box.offsetWidth; // so that the opening plays again
    box.classList.add('go');
    clearTimeout(giftView.timer);
    $('#surprise').innerHTML = '';
    giftView.timer = setTimeout(
      () => {
        if (!box.isConnected) return;
        throwConfetti(box);
        $('#surprise').innerHTML = withAddresses(
          `<a href="#personalise" data-do="chooseCake" data-arg="${product.id}">${picture(photoOf(product), { eager: true })}<span><b>${product.name}</b>${formatMoney(product.price)}</span>${icon('arrow')}</a>`,
        );
      },
      Motion.calm ? 0 : 1150,
    );
    if (box.getBoundingClientRect().bottom > innerHeight)
      box.scrollIntoView({ block: 'end', behavior: Motion.behavior });
  },
  seeLuxury() {
    showGiftsFor('luxury');
    Actions.goToPart('giftShelf');
  },
  showAllGifts() {
    giftView.all = true;
    drawGiftShelf();
  },
  /* Remember the gift, then the link opens Personalise. Words they wrote themselves stay. */
  chooseCake(id) {
    const product = findProduct(id);
    cake.id = id;
    cake.addons = findAddons(product, cake.addons).map((item) => item.id);
    if (!product.ask) cake.note = '';
    const occasion = OCCASIONS.find((item) => item.id === giftView.occasion);
    if (occasion && (!cake.message || OCCASIONS.some(({ message }) => message === cake.message)))
      cake.message = occasion.message;
    saveState();
  },
  /* From a product card or page, straight to Personalise */
  startCake(id) {
    freshCard();
    giftView.occasion = 'all';
    Actions.chooseCake(id);
  },
});
