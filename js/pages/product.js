/* One product: photo, size, herbs, quantity, ingredients. */
let choice = { id: '', qty: 1, option: '', note: '', herbs: [] };

Pages.product = {
  header: 'solid',
  html(id) {
    const product = findProduct(id);
    const category = findCategory(product.cat);
    return `
      <section class="product tone-${category.tone}" data-fly>
        <div class="product-media">
          <div class="product-photo">${picture(photoOf(product), { alt: product.name, first: true, shown: 'large' })}</div>
          ${['cakes', 'cleanses'].includes(product.cat) && product.pack ? `<div class="product-pack" data-tilt data-par="-6">${picture(product.pack, { alt: 'What you get', eager: true })}</div>` : ''}
        </div>
        <div class="product-text">
          <nav class="crumb" aria-label="Breadcrumb"><a href="#shop" data-do="shopByCategory" data-arg="all">Shop</a> / <a href="#shop/${category.id}" data-do="shopByCategory" data-arg="${category.id}">${category.name}</a></nav>
          <h1>${product.name}</h1>
          <p class="lead">${product.text}</p>
          <p class="price"><b id="productPrice">${product.range === 'luxury' ? priceLabel(product) : formatMoney(product.price)}</b><span id="productSize">${product.size}</span>${stockTag(product)}</p>
          ${product.cake ? cakeOrder(product) : product.range === 'luxury' ? luxuryOrder(product) : cartOrder(product)}
          ${product.made.length ? productFacts(product) : ''}
          ${product.benefits ? productBenefits(product) : ''}
          ${product.cat === 'cleanses' ? '<p class="mini">Speak to a doctor first if you are pregnant, breastfeeding, diabetic or on medication.</p>' : ''}
        </div>
      </section>
      <section class="band"><div class="wrap">${sectionHead('Goes well with')}${carousel(relatedTo(product).map(productCard).join(''), 'Related products')}</div></section>`;
  },
  start(root, id) {
    choice = { id, qty: 1, option: findOption(findProduct(id))?.id || '', note: '', herbs: [] };
    state.seen = [id, ...state.seen.filter((other) => other !== id)].slice(0, 4);
    saveState();
    const note = $('#productNote', root);
    if (note)
      note.oninput = () => {
        choice.note = note.value;
        $('#noteError').textContent = '';
      };
    if (findProduct(id).herbs) drawChoice();
    $$('.rail', root).forEach(Motion.rail);
  },
};

const productFacts = (product) => `
  <div class="made"><h2>${product.cat === 'cleanses' || product.cat === 'cakes' ? 'What is in it' : 'Made with'}</h2>
    <ul>${product.made.map((item, i) => `<li style="--n:${i}">${item}</li>`).join('')}</ul></div>
  ${
    product.goodFor.length
      ? `<div class="made"><h2>Choose it for</h2>
    <ul>${product.goodFor.map((item) => `<li><a href="#shop" data-do="shopByFunction" data-arg="${item}">${findFunction(item).name}</a></li>`).join('')}</ul></div>`
      : ''
  }`;

/* The first few benefits show, and See more opens the rest */
const BENEFITS_SHOWN = 3;
const productBenefits = ({ benefits }) => `
  <div class="made benefits"><h2>Benefits</h2>
    <ul id="benefits">${benefits.map((item, i) => `<li ${i < BENEFITS_SHOWN ? '' : 'hidden'}>${icon('leaf')}${item}</li>`).join('')}</ul>
    ${benefits.length > BENEFITS_SHOWN ? `<button class="txt" type="button" data-do="toggleBenefits" aria-expanded="false" aria-controls="benefits">See more</button>` : ''}
  </div>`;

const cakeOrder = (product) => `
  <a class="btn wide" href="#personalise" data-do="startCake" data-arg="${product.id}">Personalise and send ${icon('arrow')}</a>
  <p class="mini">Free delivery and free sparklers, in under ${SETTINGS.giftMinutes} minutes.</p>`;

const luxuryOrder = (product) => `
  <a class="btn wide" href="${planLink(product)}" target="_blank" rel="noopener">Plan it with us ${icon('arrow')}</a>
  <p class="mini">We agree the day, the details and the final price with you on WhatsApp.</p>`;

/* Sizes, flows or flavours. The price sits on each one when they differ. */
const optionPicker = ({ options, price }) => {
  const differs = options.some((option) => option.price !== price);
  return `
    <div class="variants" role="group" aria-label="Choose one">${options
      .map(
        (option, i) => `
      <button type="button" data-do="chooseOption" data-arg="${option.id}" aria-pressed="${!i}"><b>${option.name}</b>${differs ? `<span>${formatMoney(option.price)}</span>` : ''}</button>`,
      )
      .join('')}
    </div>`;
};

/* Any number up to MAX_HERBS. Each adds its own price. */
const herbPicker = ({ herbs }) => `
  <div class="herbs" role="group" aria-labelledby="herbsTitle"><p id="herbsTitle"><b>Add herbs</b> <span id="herbsLeft"></span></p>
    <div>${herbs.map(({ id, name, price }) => `<button type="button" data-do="toggleHerb" data-arg="${id}" aria-pressed="false">${icon('plus')}${icon('check')}<b>${name}</b><span>+${formatMoney(price)}</span></button>`).join('')}</div>
  </div>`;

const noteField = ({ ask }) => `
  <div class="ask">
    <label for="productNote">${ask.label}</label>
    <input id="productNote" maxlength="80" autocomplete="off" placeholder="${ask.hint}">
    <p class="err" id="noteError" role="alert"></p>
  </div>`;

const cartOrder = (product) => `
  ${product.options ? optionPicker(product) : ''}${product.herbs ? herbPicker(product) : ''}${product.ask ? noteField(product) : ''}
  <div class="row">
    <span class="qty"><button type="button" data-do="stepChoice" data-arg="-1" aria-label="One less">−</button><output id="productQty">1</output><button type="button" data-do="stepChoice" data-arg="1" aria-label="One more">+</button></span>
    <button class="btn grow" type="button" id="productAdd" data-do="addChoice" ${stockOf(product) ? '' : 'disabled'}>${stockOf(product) ? 'Add to cart' : 'Sold out today'}</button>
  </div>`;

/* Things from other categories first, so it reads as a pairing */
const relatedTo = (product) =>
  PRODUCTS.filter(
    (other) =>
      other.id !== product.id &&
      stockOf(other) &&
      (other.cat === product.cat || other.goodFor.some((id) => product.goodFor.includes(id))),
  )
    .sort((a, b) => (a.cat === product.cat) - (b.cat === product.cat))
    .slice(0, 8);

function drawChoice() {
  const product = findProduct(choice.id);
  $('#productQty').textContent = choice.qty;
  $('#productPrice').textContent = formatMoney(Cart.linePrice({ ...choice, extras: [] }) * choice.qty);
  $$('[data-do=chooseOption]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.arg === choice.option),
  );
  if (!product.herbs) return;
  const full = choice.herbs.length >= MAX_HERBS;
  $('#herbsLeft').textContent = full ? `${MAX_HERBS} picked, the most we can add` : `Up to ${MAX_HERBS}, if you like`;
  $$('[data-do=toggleHerb]').forEach((button) => {
    const picked = choice.herbs.includes(button.dataset.arg);
    button.setAttribute('aria-pressed', picked);
    button.disabled = full && !picked;
  });
}

Object.assign(Actions, {
  toggleBenefits(_, button) {
    const open = button.getAttribute('aria-expanded') !== 'true';
    $$('#benefits li').forEach((item, i) => (item.hidden = !open && i >= BENEFITS_SHOWN));
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'See less' : 'See more';
  },
  chooseOption(id) {
    choice.option = id;
    drawChoice();
  },
  toggleHerb(id) {
    const { herbs } = choice;
    choice.herbs = herbs.includes(id) ? herbs.filter((other) => other !== id) : [...herbs, id];
    drawChoice();
  },
  stepChoice(step) {
    const qty = Math.max(1, choice.qty + Number(step));
    if (qty > choice.qty && !Cart.hasRoomFor(choice.id, qty)) {
      return toast(`Only ${findProduct(choice.id).stock} left today`);
    }
    choice.qty = qty;
    drawChoice();
  },
  addChoice() {
    const product = findProduct(choice.id);
    const { ask } = product;
    const note = ask ? choice.note.trim() : '';
    if (ask?.required && !note) {
      $('#noteError').textContent = 'Tell us which fruits you would like first.';
      return $('#productNote').focus();
    }
    if (!Cart.add(choice.id, { ...choice, note })) return toast(`Only ${product.stock} left today`);
    celebrateAdd(product, $('.product-photo img'));
    choice.qty = 1;
    drawChoice();
  },
});
