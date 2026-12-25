/* Home page: opening scene, functions, squeeze scene, cakes, categories, cleanses, favourites, story, stores. */
const Pages = {};
let heroIndex = 0;

Pages.home = {
  html: () =>
    [
      heroSection(),
      ticker(),
      functionSection(),
      squeezeSection(),
      cakeSection(),
      categorySection(),
      cleanseSection(),
      favouritesSection(),
      rootsSection(),
      storesSection(),
    ].join(''),

  start(root) {
    Motion.scene($('.hero', root));
    fitHeroWords();
    showFunction('energy', { animate: false });
    $$('.rail', root).forEach(Motion.rail);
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
    <button type="button" data-do="showJuice" data-arg="${i}" aria-pressed="${i === heroIndex}" aria-label="${item.words.join(' ')}">${picture(`p_${item.id}`, { eager: true })}</button>`,
  ).join('');
  return `
    <section class="hero tone-${juice.tone}" data-fly>
      <div class="wash" aria-hidden="true"></div>
      <div class="giant" aria-hidden="true">${juice.words.map((word) => `<span>${word}</span>`).join('')}</div>
      <div class="bits" aria-hidden="true">${fruit}</div>
      <div class="glass" data-par="14" data-depth="18">${picture(juice.glass, { alt: `A glass of ${product.name}`, eager: true })}</div>
      <div class="hero-copy">
        <h1>Fresh juice, wellness shots and healthy cakes, delivered in Lagos and Abuja</h1>
        <div class="row"><a class="btn" href="#shop">Shop everything ${icon('arrow')}</a><a class="txt" href="#cakes">Send a cake</a></div>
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
    glass.src = `img/${juice.glass}.webp`;
    glass.alt = `A glass of ${product.name}`;
    words.forEach((word, i) => {
      word.textContent = juice.words[i];
    });
    fruit.forEach((image, i) => {
      image.src = `img/${juice.fruit[i]}.webp`;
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

function ticker() {
  const fruit = ['c_lime', 'c_beet', 'c_cucumber-slice', 'c_mint', 'c_mango', 'c_pineapple', 'c_apple', 'c_berry-cake'];
  const items = CATEGORIES.map(
    (category, i) => `<span>${category.name}</span>${picture(fruit[i], { eager: true })}`,
  ).join('');
  return `<div class="ticker" aria-hidden="true"><div>${items}${items}</div></div>`;
}

/* ---------- shop by function ---------- */
const functionSection = () => `
  <section class="band function-band">
    <div class="wrap">
      ${sectionHead('Shop by what you need', 'Pick a function and see what we make for it.')}
      ${tabList('Functions', FUNCTIONS, { action: 'showFunction', selected: 'energy', panel: 'functionPanel' })}
      <div id="functionPanel" role="tabpanel"></div>
    </div>
  </section>`;

function showFunction(id, { animate = true } = {}) {
  const item = findFunction(id);
  const panel = $('#functionPanel');
  const products = PRODUCTS.filter((product) => product.goodFor.includes(id) && !product.cake);
  selectTab('functionPanel', id, animate);
  const lead = `
    <a class="lead-photo" href="#shop" data-do="shopByFunction" data-arg="${id}">${picture(item.photo)}
      <span><b>${item.name}</b>${item.line}<i>All ${products.length} products ${icon('arrow')}</i></span></a>`;
  panel.innerHTML = carousel(lead + products.map(productCard).join(''), `${item.name} products`);
  Motion.rail($('.rail', panel));
  if (animate) Motion.enter($$('.rail > *', panel).slice(0, 6), 'translateX(70px) rotate(3deg)');
}

/* ---------- pinned scene: a glass fills as you scroll ---------- */
const squeezeSection = () => `
  <section class="squeeze" id="squeeze">
    <div class="stick">
      <p class="big" aria-hidden="true">Squeezed</p>
      <div class="filling">${picture('c_green', { className: 'ghost' })}${picture('c_green', { alt: 'A glass of Green Reset filling up as you scroll', className: 'full' })}</div>
      ${['c_cucumber-slice', 'c_apple', 'c_lime', 'c_cucumbers', 'c_mint', 'c_apple'].map((name, i) => `<span class="ing g${i}" aria-hidden="true">${picture(name)}</span>`).join('')}
      <ol class="captions">
        <li>Cucumber, celery and green apple go in first.</li>
        <li>Lemon and ginger give it the edge.</li>
        <li>One glass of Green Reset comes out. <a href="#p-green-reset">Get yours</a></li>
      </ol>
    </div>
  </section>`;

function animateSqueeze(progress, section) {
  const { clamp, lerp } = Motion;
  const stretch = clamp(progress / 0.86);
  const word = $('.big', section);
  word.style.fontStretch = `${lerp(150, 50, stretch)}%`;
  word.style.transform = `scaleY(${lerp(0.9, 2.7, stretch).toFixed(3)})`;
  $('.full', section).style.clipPath = `inset(${lerp(94, 0, clamp((progress - 0.12) / 0.66)).toFixed(1)}% 0 0 0)`;
  $$('.ing', section).forEach((fruit, i) => {
    const t = clamp((progress - i * 0.1) / 0.32);
    fruit.style.setProperty('--k', (t * t * (3 - 2 * t)).toFixed(3));
  });
  const step = progress < 0.36 ? 0 : progress < 0.72 ? 1 : 2;
  $$('.captions li', section).forEach((caption, i) => caption.classList.toggle('on', i === step));
}

/* ---------- the rest of the page ---------- */
const cakeSection = () => `
  <section class="band cake-band">
    <div class="wrap two">
      <div class="rv">
        <h2>${risingWords(`Healthy cakes in under ${SETTINGS.cakeMinutes} minutes`)}</h2>
        <p class="lead">Birthday cakes and wellness packs for friends, family, your bestie or your boss. From ${formatMoney(SETTINGS.cakeFrom)}, with free delivery and free sparklers.</p>
        <div class="row"><a class="btn" href="#cakes">Build a cake order ${icon('arrow')}</a></div>
      </div>
      <div class="cake-photo" id="homeCake" data-par="-8">${picture('c_berry-cake', { alt: 'Chocolate cake crowned with strawberries and blueberries, with a lit sparkler' })}<canvas aria-hidden="true"></canvas></div>
    </div>
    ${driftingFruit('c_mint', { x: 2, y: 74, size: '12vw', scroll: -40 })}
  </section>`;

const categorySection = () => `
  <section class="band"><div class="wrap">
    ${sectionHead('Everything on the shelf')}
    <div class="bento">${CATEGORIES.map(
      (category, i) => `
      <a class="tile t${i} rv" style="--n:${i % 4}" href="#shop" data-do="shopByCategory" data-arg="${category.id}" data-tilt>
        ${picture(category.photo)}
        <span><b>${category.name}</b>${PRODUCTS.filter((product) => product.cat === category.id).length} to choose from</span>
      </a>`,
    ).join('')}
    </div>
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
      <div class="scard-photo">${picture(photoOf(product), { alt: product.name })}<span class="sticker">${picture(product.pack)}</span></div>
    </article>`,
    )
    .join('');
  return `
    <section class="stack"><div class="wrap">
      ${sectionHead('Pick your cleanse', 'Three lengths, all juice. Speak to a doctor first if you are pregnant, breastfeeding, diabetic or on medication.')}
      ${cards}
    </div></section>`;
};

const favouritesSection = () => `
  <section class="band"><div class="wrap">
    ${sectionHead('Good places to start')}
    ${carousel(
      PRODUCTS.filter((product) => product.popular)
        .map(productCard)
        .join(''),
      'Popular products',
    )}
  </div></section>`;

/* Three photos that slide at different speeds; also used on Our story */
const photoTrio = () => `
  <div class="photo-trio">
    <div data-par="-9">${picture('f_carrots', { alt: 'Fresh carrots with their leaves on' })}</div>
    <div data-par="7">${picture('f_pour', { alt: 'Green juice being poured into a glass' })}</div>
    <div data-par="-16">${picture('f_limes', { alt: 'A pile of green limes' })}</div>
  </div>`;

const rootsSection = () => `
  <section class="roots">
    <div class="wrap roots-text">
      <h2 class="rv">${risingWords('Return to your roots')}</h2>
      <div class="rv"><p>Green Essence began in Lagos with one idea from founder Chiamaka Oragwu: better health starts with what is on your plate and in your glass.</p>
      <a class="btn alt" href="#story">Read our story ${icon('arrow')}</a></div>
    </div>
    ${photoTrio()}
  </section>`;

const openingLine = (store) =>
  isOpen(store) ? `Open until ${formatHour(store.close)}` : `Opens at ${formatHour(store.open)}`;

const storesSection = () => `
  <section class="band"><div class="wrap two">
    <div class="framed" data-tilt>${picture('f_smoothies', { alt: 'Fresh smoothies lined up on a counter' })}</div>
    <div class="rv">
      <h2>${risingWords('Come by, or we come to you')}</h2>
      ${STORES.map((store) => `<p class="store-row"><b>${store.name}</b><span>${openingLine(store)}</span></p>`).join('')}
      <a class="btn" href="#locations">See our stores ${icon('arrow')}</a>
    </div>
  </div></section>`;

Object.assign(Actions, {
  showJuice: (index, button) => showJuice(Number(index), button),
  addHeroJuice: (_, button) => Actions.addToCart(HERO_JUICES[heroIndex].id, button),
  showFunction: (id) => showFunction(id),
});
