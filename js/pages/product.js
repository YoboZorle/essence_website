/* One product: photo, size or herbs, quantity, ingredients. */
let choice = { id: '', qty: 1, option: '', note: '' };

Pages.product = {
  header: 'solid',
  html(id) {
    const product = findProduct(id);
    const category = findCategory(product.cat);
    return `
      <section class="product tone-${category.tone}" data-fly>
        <div class="product-media">
          <div class="product-photo">${picture(photoOf(product), { alt: product.name, first: true, shown: 'large' })}</div>
          ${['cakes', 'cleanses'].includes(product.cat) ? `<div class="product-pack" data-tilt data-par="-6">${picture(product.pack, { alt: 'What you get', eager: true })}</div>` : ''}
        </div>
        <div class="product-text">
          <nav class="crumb" aria-label="Breadcrumb"><a href="#shop" data-do="shopByCategory" data-arg="all">Shop</a> / <a href="#shop/${category.id}" data-do="shopByCategory" data-arg="${category.id}">${category.name}</a></nav>
          <h1>${product.name}</h1>
          <p class="lead">${product.text}</p>
          <p class="price"><b id="productPrice">${product.preorder ? 'Price to be confirmed' : formatMoney(product.price)}</b><span id="productSize">${product.size}</span>${stockTag(product)}</p>
          ${product.cake ? cakeOrder(product) : product.preorder ? preOrder(product) : cartOrder(product)}
          ${product.made.length ? productFacts(product) : ''}
          ${product.benefits ? productBenefits(product) : ''}
          ${product.cat === 'cleanses' ? '<p class="mini">Speak to a doctor first if you are pregnant, breastfeeding, diabetic or on medication.</p>' : ''}
        </div>
      </section>
      <section class="band"><div class="wrap">${sectionHead('Goes well with')}${carousel(relatedTo(product).map(productCard).join(''), 'Related products')}</div></section>`;
  },
  start(root, id) {
    choice = { id, qty: 1, option: findOption(findProduct(id))?.id || '', note: '' };
    state.seen = [id, ...state.seen.filter((other) => other !== id)].slice(0, 4);
    saveState();
    const note = $('#productNote', root);
    if (note)
      note.oninput = () => {
        choice.note = note.value;
        $('#noteError').textContent = '';
      };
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

const preOrder = (product) => `
  <a class="btn wide" href="#contact" data-do="askPreOrder" data-arg="${product.id}">Ask about a pre-order ${icon('arrow')}</a>
  <p class="mini">${product.name} is not available right now. Tell us you want it and we will confirm the price and the date.</p>`;

const cakeOrder = (product) => `
  <a class="btn wide" href="#personalise" data-do="startCake" data-arg="${product.id}">Personalise and send ${icon('arrow')}</a>
  <p class="mini">Free delivery and free sparklers, in under ${SETTINGS.giftMinutes} minutes.</p>`;

/* Sizes, flows or herbs. The price sits on each one when they differ. */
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

const noteField = ({ ask, options }) => `
  <div class="ask" id="productAsk" ${ask.unless && ask.unless === options?.[0].id ? 'hidden' : ''}>
    <label for="productNote">${ask.label}</label>
    <input id="productNote" maxlength="80" autocomplete="off" placeholder="${ask.hint}">
    <p class="err" id="noteError" role="alert"></p>
  </div>`;

const cartOrder = (product) => `
  ${product.options ? optionPicker(product) : ''}${product.ask ? noteField(product) : ''}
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
  const option = findOption(product, choice.option);
  $('#productQty').textContent = choice.qty;
  $('#productPrice').textContent = formatMoney((option?.price ?? product.price) * choice.qty);
  $$('[data-do=chooseOption]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.arg === choice.option),
  );
  if (product.ask?.unless) $('#productAsk').hidden = choice.option === product.ask.unless;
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
    const note = ask && choice.option !== ask.unless ? choice.note.trim() : '';
    if (ask?.required && !note) {
      $('#noteError').textContent = 'Tell us which fruits you would like first.';
      return $('#productNote').focus();
    }
    if (!Cart.add(choice.id, { ...choice, note })) return toast(`Only ${product.stock} left today`);
    celebrateAdd(product, $('.product-photo img'));
    choice.qty = 1;
    drawChoice();
  },
  askPreOrder(id) {
    const { name } = findProduct(id);
    Object.assign(state.form, { contactTopic: 'An order', contactMessage: `I would like to pre-order ${name}.\n` });
    saveState();
  },
});
