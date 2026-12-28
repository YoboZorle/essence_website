/* Home page, in this order: opening scene, one quiet line about deliveries, shop by need, squeeze scene, gifts, the shelf with
   every category, most popular, cleanses, reviews, Instagram videos, story, stores, questions. Change the order in Pages.home below. */
const Pages = {};
let heroIndex = 0;

Pages.home = {
  html: () =>
    [
      heroSection(),
      promiseSection(),
      needSection(),
      squeezeSection(),
      giftSection(),
      shelfSection(),
      popularSection(),
      cleanseSection(),
      reviewSection(),
      reelSection(),
      rootsSection(),
      storesSection(),
      faqSection(),
    ].join(''),

  start(root) {
    Motion.scene($('.hero', root));
    fitHeroWords();
    showNeed(findFunction(state.need) ? state.need : 'energy', { animate: false }); // the one they chose last time
    $$('.rail', root).forEach(Motion.rail);
    Reels.start(root);
    lightSparkler($('#homeCake'), findProduct('berry-cake'));
    Motion.pin($('#squeeze'), animateSqueeze);
  },
};

/* ---------- opening scene ---------- */
const FRUIT_MOTION = [
  { scroll: -26, spin: 30, mouse: -50 },
  { scroll: 34, spin: -40, mouse: 36 },
  { scroll: -44, spin: 60, mouse: -80 },
  { scroll: 52, spin: -30, mouse: 60 },
  { scroll: -60, spin: 50, mouse: -30 },
  { scroll: 30, spin: -60, mouse: 90 },
];

function heroSection() {
  const juice = HERO_JUICES[heroIndex];
  const product = findProduct(juice.id);
  const fruit = juice.fruit
    .map((name, i) => {
      const { scroll, spin, mouse } = FRUIT_MOTION[i];
      return `<span class="bit b${i}" data-par="${scroll}" data-spin="${spin}" data-depth="${mouse}">${picture(name, { eager: true })}</span>`;
    })
    .join('');
  const choices = HERO_JUICES.map(
    (item, i) => `
    <button type="button" data-do="showJuice" data-arg="${i}" aria-pressed="${i === heroIndex}" aria-label="${findProduct(item.id).name}">${picture(`p_${item.id}`, { eager: true, shown: 'tiny' })}</button>`,
  ).join('');
  return `
    <section class="hero tone-${juice.tone}" data-fly>
      <div class="wash" aria-hidden="true"></div>
      <div class="giant" aria-hidden="true">${juice.words.map((word) => `<span>${word}</span>`).join('')}</div>
      <div class="bits" aria-hidden="true">${fruit}</div>
      <div class="glass" data-par="14" data-depth="18">${picture(juice.glass, { alt: `A bottle of ${product.name}`, first: true })}</div>
      <div class="hero-copy">
        <h1>Fresh juice, wellness shots and healthy gifts, delivered in Lagos and Abuja</h1>
        <div class="row"><a class="btn" href="#shop">Shop All ${icon('arrow')}</a><a class="txt" href="#gifts">Send a gift</a></div>
      </div>
      <div class="hero-pick">
        <div class="swatches" role="group" aria-label="Choose a juice">${choices}</div>
        <button class="btn alt" type="button" id="heroAdd" data-do="addHeroJuice"><span>Add for ${formatMoney(product.price)}</span></button>
      </div>
    </section>`;
}

const setTone = (element, tone) => {
  element.className = `${element.className.replace(/\s*tone-\w+/g, '')} tone-${tone}`;
};

/* Pointing at a juice fetches its pictures, so the change is ready when it is pressed */
document.addEventListener('pointerover', ({ target }) => {
  const swatch = target.closest('.swatches button');
  if (!swatch) return;
  const { glass, fruit } = HERO_JUICES[swatch.dataset.arg];
  [glass, ...new Set(fruit)].forEach((name) => warmPicture(name, 'normal'));
});

/* The new colour spreads from the pressed picture while one glass leaves and the next one arrives */
function showJuice(index, button) {
  const scene = $('.hero');
  if (!scene || index === heroIndex) return;
  const direction = index < heroIndex ? -1 : 1;
  heroIndex = index;
  const juice = HERO_JUICES[index];
  const product = findProduct(juice.id);
  const glass = $('.glass img', scene);
  const words = $$('.giant span', scene);
  const fruit = $$('.bit img', scene);

  $$('.swatches button', scene).forEach((swatch, i) => swatch.setAttribute('aria-pressed', i === index));
  $('#heroAdd span').textContent = `Add for ${formatMoney(product.price)}`;

  const swapPictures = () => {
    changePicture(glass, juice.glass);
    glass.alt = `A bottle of ${product.name}`;
    words.forEach((word, i) => {
      word.textContent = juice.words[i];
    });
    fruit.forEach((image, i) => {
      changePicture(image, juice.fruit[i]);
    });
    fitHeroWords();
  };
  if (Motion.calm) {
    setTone(scene, juice.tone);
    return swapPictures();
  }

  const wash = $('.wash', scene);
  const from = button.getBoundingClientRect();
  const box = scene.getBoundingClientRect();
  const centre = `${from.left + from.width / 2 - box.left}px ${from.top + from.height / 2 - box.top}px`;
  setTone(wash, juice.tone);
  wash
    .animate([{ clipPath: `circle(0 at ${centre})` }, { clipPath: `circle(160% at ${centre})` }], {
      duration: 900,
      easing: 'cubic-bezier(.6,0,.2,1)',
    })
    .finished.then(
      () => setTone(scene, HERO_JUICES[heroIndex].tone),
      () => {},
    );

  const leave = 'cubic-bezier(.5,0,.75,0)';
  const spring = 'cubic-bezier(.15,1.2,.3,1)';
  const sideways = (i) => `translateX(${i ? 30 : -30}%)`;
  fruit.forEach((image, i) =>
    image.animate([{ transform: 'none' }, { transform: 'scale(0) rotate(90deg)' }], {
      duration: 300,
      delay: i * 18,
      easing: leave,
      fill: 'forwards',
    }),
  );
  words.forEach((word, i) =>
    word.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: sideways(i), opacity: 0 },
      ],
      { duration: 320, easing: leave, fill: 'forwards' },
    ),
  );
  glass
    .animate([{ transform: 'none' }, { transform: `translateX(${-70 * direction}vw) rotate(${-24 * direction}deg)` }], {
      duration: 400,
      easing: leave,
      fill: 'forwards',
    })
    .finished.then(
      () => {
        if (heroIndex !== index) return;
        swapPictures();
        [glass, ...words, ...fruit].forEach((item) => item.getAnimations().forEach((animation) => animation.cancel()));
        glass.animate(
          [{ transform: `translateX(${70 * direction}vw) rotate(${24 * direction}deg)` }, { transform: 'none' }],
          { duration: 820, easing: spring },
        );
        words.forEach((word, i) =>
          word.animate(
            [
              { transform: sideways(i), opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 620, delay: 80, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' },
          ),
        );
        fruit.forEach((image, i) =>
          image.animate([{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'none' }], {
            duration: 700,
            delay: 120 + i * 50,
            easing: spring,
            fill: 'backwards',
          }),
        );
      },
      () => {},
    );
}

/* Sizes the two flavour words to the space that is really there */
function fitHeroWords() {
  const box = $('.giant');
  if (!box) return;
  const wide = innerWidth > 820;
  $$('span', box).forEach((word) => {
    word.style.fontSize = '';
    const room = box.clientWidth * (wide ? 0.355 : 0.94);
    const size = parseFloat(getComputedStyle(word).fontSize);
    word.style.fontSize = `${Math.min((size * room) / word.scrollWidth, innerHeight * (wide ? 0.34 : 0.15))}px`;
  });
}
addEventListener('resize', fitHeroWords);
document.fonts?.ready.then(fitHeroWords);

/* ---------- deliveries ---------- */
const promiseSection = () => `
  <section class="promise"><div class="wrap">${deliveryCounter()}</div></section>`;

/* ---------- shop by need: up to four products, then a card that leads to the rest ---------- */
const needSection = () => `
  <section class="band needs">
    <div class="wrap">
      ${sectionHead('Shop by what you need', 'Pick one and see what we make for it.')}
      ${tabList('What you need', FUNCTIONS, { action: 'showNeed', selected: 'energy', panel: 'needPanel' })}
      <div id="needPanel" class="need-grid" role="tabpanel"></div>
    </div>
  </section>`;

const needCard = (product) => `
  <article class="need" data-fly>
    <a href="#p-${product.id}" aria-label="${product.name}">${stockTag(product)}${picture(packOf(product))}</a>
    <div><h3><a href="#p-${product.id}">${product.name}</a></h3><b>${priceLabel(product)}</b></div>
    ${quickBuy(product)}
  </article>`;

function showNeed(id, { animate = true } = {}) {
  const need = findFunction(id);
  const products = PRODUCTS.filter((product) => product.goodFor.includes(id) && !product.cake);
  const shown = [...products].sort((a, b) => Boolean(stockOf(b)) - Boolean(stockOf(a))).slice(0, 4);
  const panel = $('#needPanel');
  // the last card fills whatever is left of the row on desktop, tablet and phone
  const left = (columns) => columns - (shown.length % columns);
  selectTab('needPanel', id, animate);
  panel.innerHTML = `${shown.map(needCard).join('')}
    <a class="need-all" style="--desktop:${left(5)};--tablet:${left(3)};--phone:${left(2)}" href="#shop" data-do="shopByFunction" data-arg="${id}">
      <b>${need.name}</b><span>${need.line}</span><i>${products.length > shown.length ? `See all ${products.length}` : 'See them in the shop'} ${icon('arrow')}</i></a>`;
  if (animate) Motion.enter([...panel.children], 'translateY(40px)');
}

/* ---------- pinned scene: a bottle fills as you scroll ---------- */
const squeezeSection = () => `
  <section class="squeeze" id="squeeze">
    <div class="stick">
      <header><h2>100% ORGANIC <i aria-hidden="true">·</i> NOTHING ARTIFICIAL</h2><p>We’ve captured nature’s wisdom, so you can enjoy every day.</p></header>
      <p class="big" aria-hidden="true">Squeezed</p>
      <div class="filling">${picture('r_restore', { className: 'ghost' })}${picture('r_restore', { alt: 'A bottle of Restore filling up as you scroll', className: 'full' })}</div>
      ${['c_cucumber-slice', 'c_apple', 'c_spinach', 'c_cucumber-slice', 'c_spinach', 'c_apple'].map((name, i) => `<span class="ing g${i}" aria-hidden="true">${picture(name)}</span>`).join('')}
      <ol class="captions">
        <li>Celery, kale, spinach and cucumber go in first.</li>
        <li>Apple and pear make it smooth.</li>
        <li>One bottle of Restore comes out. <a href="#p-restore">Get yours</a></li>
      </ol>
    </div>
  </section>`;

function animateSqueeze(progress, section) {
  const { clamp, lerp } = Motion;
  const stretch = clamp(progress / 0.86);
  const word = $('.big', section);
  word.style.fontStretch = `${lerp(150, 50, stretch)}%`;
  word.style.transform = `scaleY(${lerp(0.9, 2.2, stretch).toFixed(3)})`;
  $('.full', section).style.clipPath = `inset(${lerp(94, 0, clamp((progress - 0.12) / 0.66)).toFixed(1)}% 0 0 0)`;
  $$('.ing', section).forEach((fruit, i) => {
    const t = clamp((progress - i * 0.1) / 0.32);
    fruit.style.setProperty('--k', (t * t * (3 - 2 * t)).toFixed(3));
  });
  const step = progress < 0.36 ? 0 : progress < 0.72 ? 1 : 2;
  $$('.captions li', section).forEach((caption, i) => caption.classList.toggle('on', i === step));
}

/* ---------- the rest of the page ---------- */
const giftSection = () => `
  <section class="band cake-band">
    <div class="wrap two">
      <div class="rv">
        <h2>${risingWords(`Healthy gifts in under ${SETTINGS.giftMinutes} minutes`)}</h2>
        <p class="lead">Birthday cakes and wellness boxes for friends, family, your bestie or your boss. From ${formatMoney(SETTINGS.giftFrom)}, with free delivery and free sparklers.</p>
        <div class="row"><a class="btn" href="#gifts">Choose a gift ${icon('arrow')}</a></div>
      </div>
      <div class="cake-photo" id="homeCake" data-par="-8">${picture('c_berry-cake', { shown: 'large', alt: 'Chocolate cake crowned with strawberries and blueberries, with a lit sparkler' })}${picture('k_hamper', { alt: 'A green gift box packed with juices, wellness shots and sea moss', className: 'gift-box' })}<canvas aria-hidden="true"></canvas></div>
    </div>
    ${driftingFruit('c_mint', { x: 2, y: 74, size: '12vw', scroll: -40 })}
  </section>`;

const shelfSection = () => `
  <section class="band shelf-band"><div class="wrap">
    <div class="head-link">${sectionHead('Everything on the shelf', 'Fresh juice, wellness shots, smoothies, salads, sea moss, gifts and good things for your home.')}
      <a class="btn lime" href="#shop" data-do="shopByCategory" data-arg="all">Shop All Products</a></div>
    ${categoryShelf()}
  </div></section>`;

const cleanseSection = () => {
  const tones = ['white', 'lime', 'leaf'];
  const cards = PRODUCTS.filter((product) => product.cat === 'cleanses')
    .map(
      (product, i) => `
    <article class="scard tone-${tones[i]}" style="--n:${i}" data-fly>
      <div>
        <h3>${product.name}</h3><p>${product.text}</p>
        <dl><div><dt>Pace</dt><dd>${product.pace}</dd></div><div><dt>You get</dt><dd>${product.size}</dd></div><div><dt>Price</dt><dd>${formatMoney(product.price)}</dd></div></dl>
        <div class="row"><button class="btn" type="button" data-do="addToCart" data-arg="${product.id}">Add to cart</button><a class="txt" href="#p-${product.id}">See the juices</a></div>
      </div>
      <div class="scard-photo">${picture(photoOf(product), { alt: product.name, shown: 'large' })}<span class="sticker">${picture(product.pack)}</span></div>
    </article>`,
    )
    .join('');
  return `
    <section class="stack"><div class="wrap">
      ${sectionHead('Pick your cleanse', 'Three lengths, all juice. Speak to a doctor first if you are pregnant, breastfeeding, diabetic or on medication.')}
      ${cards}
    </div></section>`;
};

const popularSection = () => `
  <section class="band"><div class="wrap">
    ${sectionHead('Most popular products')}
    ${carousel(
      PRODUCTS.filter((product) => product.popular)
        .map(productCard)
        .join(''),
      'Popular products',
    )}
  </div></section>`;

/* ---------- reviews, from REVIEWS in js/data/settings.js ---------- */
const reviewCard = ({ text, name, bought, sample }) => {
  const product = findProduct(bought);
  return `
    <figure class="review">
      ${sample ? '<em class="tag">Sample review</em>' : ''}
      <blockquote>${text}</blockquote>
      <figcaption><a href="#p-${product.id}">${picture(photoOf(product), { shown: 'tiny' })}<span><b>${name}</b>${product.name}</span></a></figcaption>
    </figure>`;
};

const reviewSection = () => `
  <section class="band reviews"><div class="wrap">
    ${sectionHead(`Loved by over ${SETTINGS.customers.toLocaleString('en-NG')} customers`, `Since ${SETTINGS.since}, within Nigeria and those in diaspora.`)}
    ${carousel(REVIEWS.map(reviewCard).join(''), 'Reviews')}
  </div></section>`;

/* Three photos that slide at different speeds: a tall one, a wide one and a tall one. */
const HOME_TRIO = [
  { photo: 'f_carrots', alt: 'Fresh carrots with their leaves on' },
  { photo: 'g_table', alt: 'Green Essence juices standing together on a table' },
  { photo: 'f_limes', alt: 'A pile of green limes' },
];
const photoTrio = () => {
  const speeds = [-9, 7, -16];
  return `
  <div class="photo-trio">${HOME_TRIO.map(
    ({ photo, alt }, i) =>
      `<div data-par="${speeds[i]}">${picture(photo, { alt, shown: i === 1 ? 'large' : 'normal' })}</div>`,
  ).join('')}</div>`;
};

const rootsSection = () => `
  <section class="roots">
    <div class="wrap roots-text">
      <h2 class="rv">${risingWords('Return to your roots')}</h2>
      <div class="rv"><p>We are a health and wellness company for the whole person: spirit, soul and body.</p>
      <a class="btn alt" href="#story">Read our story ${icon('arrow')}</a></div>
    </div>
    ${photoTrio()}
  </section>`;

const storesSection = () => `
  <section class="band"><div class="wrap two">
    <div class="framed" data-tilt>${picture('g_juices', { alt: 'Twelve Green Essence juices on a green background' })}</div>
    <div class="rv">
      <h2>${risingWords('Come by, or we come to you')}</h2>
      ${STORES.map((store) => `<p class="store-row"><b>${store.name}</b><span>${openingLine(store)}</span></p>`).join('')}
      <a class="btn" href="#locations">See our stores ${icon('arrow')}</a>
    </div>
  </div></section>`;

Object.assign(Actions, {
  showJuice: (index, button) => showJuice(Number(index), button),
  addHeroJuice: (_, button) => Actions.addToCart(HERO_JUICES[heroIndex].id, button),
  showNeed(id) {
    state.need = id;
    saveState();
    showNeed(id);
  },
});
