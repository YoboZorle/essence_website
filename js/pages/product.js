/* One product: photo or pack, size, quantity, ingredients. */
let choice = { id: '', qty: 1, pack: false };

Pages.product = {
  header: 'solid',
  title: (id) => findProduct(id).name,
  html(id) {
    const product = findProduct(id);
    const category = findCategory(product.cat);
    return `
      <section class="product tone-${category.tone}" data-fly>
        <div class="product-media">
          <div class="product-photo">${picture(photoOf(product), { alt: product.name, eager: true })}</div>
          ${product.packOnly ? '' : `<div class="product-pack" data-tilt data-par="-6">${picture(product.pack, { alt: 'The pack', eager: true })}</div>`}
        </div>
        <div class="product-text">
          <nav class="crumb" aria-label="Breadcrumb"><a href="#shop" data-do="shopByCategory" data-arg="all">Shop</a> / <a href="#shop" data-do="shopByCategory" data-arg="${category.id}">${category.name}</a></nav>
          <h1>${product.name}</h1>
          <p class="lead">${product.text}</p>
          <p class="price"><b id="productPrice">${formatMoney(product.price)}</b><span id="productSize">${product.size}</span>${stockTag(product)}</p>
          ${product.cake ? cakeOrder(product) : cartOrder(product)}
          ${['water', 'spices', 'stores'].includes(product.cat) ? '' : freshLine()}
          ${product.cat === 'stores' ? '' : productFacts(product)}
          ${product.cat === 'cleanses' ? '<p class="mini">Speak to a doctor first if you are pregnant, breastfeeding, diabetic or on medication.</p>' : ''}
        </div>
      </section>
      <section class="band"><div class="wrap">${sectionHead('Goes well with')}${carousel(relatedTo(product).map(productCard).join(''), 'Related products')}</div></section>`;
  },
  start(root, id) {
    choice = { id, qty: 1, pack: false };
    $$('.rail', root).forEach(Motion.rail);
  },
};

const productFacts = (product) => `
  <div class="made"><h2>${product.cat === 'cleanses' || product.cat === 'cakes' ? 'What is in it' : 'Made with'}</h2>
    <ul>${product.made.map((item, i) => `<li style="--n:${i}">${item}</li>`).join('')}</ul></div>
  <div class="made"><h2>Choose it for</h2>
    <ul>${product.goodFor.map((item) => `<li><a href="#shop" data-do="shopByFunction" data-arg="${item}">${findFunction(item).name}</a></li>`).join('')}</ul></div>`;

const cakeOrder = (product) => `
  <a class="btn wide" href="#gifts" data-do="startCake" data-arg="${product.id}">Personalise and send ${icon('arrow')}</a>
  <p class="mini">Free delivery and free sparklers, in under ${SETTINGS.giftMinutes} minutes.</p>`;

function cartOrder(product) {
  const packs = ['juices', 'shots'].includes(product.cat)
    ? `
    <div class="seg" role="group" aria-label="Size">
      <button type="button" data-do="choosePack" data-arg="single" aria-pressed="true">Single</button>
      <button type="button" data-do="choosePack" data-arg="pack" aria-pressed="false" ${product.stock < SETTINGS.packSize ? 'disabled' : ''}>Pack of ${SETTINGS.packSize}, save ${SETTINGS.packDiscount * 100}%</button>
    </div>`
    : '';
  return `${packs}
    <div class="row">
      <span class="qty"><button type="button" data-do="stepChoice" data-arg="-1" aria-label="One less">−</button><output id="productQty">1</output><button type="button" data-do="stepChoice" data-arg="1" aria-label="One more">+</button></span>
      <button class="btn grow" type="button" id="productAdd" data-do="addChoice" ${product.stock ? '' : 'disabled'}>${product.stock ? 'Add to cart' : 'Sold out today'}</button>
    </div>`;
}

/* Things from other categories first, so it reads as a pairing */
const relatedTo = (product) =>
  PRODUCTS.filter(
    (other) =>
      other.id !== product.id &&
      other.stock &&
      (other.cat === product.cat || other.goodFor.some((id) => product.goodFor.includes(id))),
  )
    .sort((a, b) => (a.cat === product.cat) - (b.cat === product.cat))
    .slice(0, 8);

function drawChoice() {
  const product = findProduct(choice.id);
  $('#productQty').textContent = choice.qty;
  $('#productPrice').textContent = formatMoney((choice.pack ? Cart.packPrice(product) : product.price) * choice.qty);
  $('#productSize').textContent = choice.pack ? `Pack of ${SETTINGS.packSize}` : product.size;
  $$('[data-do=choosePack]').forEach((button) =>
    button.setAttribute('aria-pressed', (button.dataset.arg === 'pack') === choice.pack),
  );
}

Object.assign(Actions, {
  choosePack(size) {
    choice.pack = size === 'pack';
    choice.qty = 1;
    drawChoice();
  },
  stepChoice(step) {
    const qty = Math.max(1, choice.qty + Number(step));
    if (qty > choice.qty && !Cart.hasRoomFor(choice.id, qty * Cart.unitsPerLine(choice))) {
      return toast(`Only ${findProduct(choice.id).stock} left today`);
    }
    choice.qty = qty;
    drawChoice();
  },
  addChoice() {
    const product = findProduct(choice.id);
    if (!Cart.add(choice.id, choice)) return toast(`Only ${product.stock} left today`);
    celebrateAdd(product, $('.product-photo img'));
    choice.qty = 1;
    drawChoice();
  },
});
