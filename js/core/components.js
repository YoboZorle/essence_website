/* Pieces of page used in more than one place. Each returns a string of HTML. */
const ICONS = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const closeButton = (action = 'closeOverlay') =>
  `<button class="ico x" type="button" data-do="${action}" aria-label="Close">${icon('close')}</button>`;

function picture(name, { alt = '', className = '', eager = false } = {}) {
  const [width, height] = PICTURE_SIZES[name];
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="img/${name}.webp" alt="${escapeHTML(alt)}" class="${className}" width="${width}" height="${height}" draggable="false" ${loading}>`;
}

/* Splits a heading into words so each can rise into place */
const risingWords = (text) =>
  text
    .split(' ')
    .map((word, i) => `<span class="w"><span style="--n:${i}">${word}</span></span>`)
    .join(' ');

const sectionHead = (title, text = '') =>
  `<div class="head rv"><h2>${risingWords(title)}</h2>${text ? `<p>${text}</p>` : ''}</div>`;

/* A cut-out that drifts with scrolling and the mouse */
const driftingFruit = (name, { x, y, size, scroll, spin = 40, mouse = 40 }) => `
  <span class="drift" aria-hidden="true" data-par="${scroll}" data-spin="${spin}" data-depth="${mouse}" style="left:${x}%;top:${y}%;width:${size}">${picture(name)}</span>`;

function stockTag(product) {
  if (!product.stock) return '<em class="tag out">Sold out</em>';
  return product.stock <= SETTINGS.lowStock ? `<em class="tag">Only ${product.stock} left</em>` : '';
}

/* Cakes are personalised first, everything else goes straight into the cart */
const quickBuy = (product) =>
  product.cake
    ? `<a class="plus" href="#cakes" data-do="startCake" data-arg="${product.id}" aria-label="Personalise ${product.name}">${icon('arrow')}</a>`
    : `<button class="plus" type="button" data-do="addToCart" data-arg="${product.id}" ${product.stock ? '' : 'disabled'} aria-label="Add ${product.name} to cart">${icon('plus')}</button>`;

/* Photo first; the branded pack slides up on hover */
const productCard = (product) => `
  <article class="card ${product.stock ? '' : 'gone'}" data-key="${product.id}" data-fly>
    <a class="pic" href="#p-${product.id}" data-tilt aria-label="${product.name}">
      ${stockTag(product)}${picture(photoOf(product), { className: 'photo' })}
      <span class="pack tone-${findCategory(product.cat).tone}" aria-hidden="true">${picture(product.pack)}</span>
    </a>
    <div class="cap">
      <div><h3><a href="#p-${product.id}">${product.name}</a></h3><p>${product.size}</p></div>
      <div class="buy"><b>${formatMoney(product.price)}</b>${quickBuy(product)}</div>
    </div>
  </article>`;

const carousel = (items, label) => `
  <div class="railwrap">
    <div class="rail" tabindex="0" role="group" aria-label="${label}">${items}</div>
    <div class="rail-buttons">
      <button type="button" class="ico" data-do="slideCarousel" data-arg="-1" aria-label="Previous">${icon('arrow')}</button>
      <button type="button" class="ico" data-do="slideCarousel" data-arg="1" aria-label="Next">${icon('arrow')}</button>
    </div>
  </div>`;

const tabList = (label, tabs, { action, selected, panel }) => `
  <div class="tabs scroll" role="tablist" aria-label="${label}">${tabs
    .map(
      (tab) => `
    <button role="tab" type="button" id="${panel}-${tab.id}" data-do="${action}" data-arg="${tab.id}" aria-controls="${panel}"
      aria-selected="${tab.id === selected}" tabindex="${tab.id === selected ? 0 : -1}">${tab.name}</button>`,
    )
    .join('')}
  </div>`;

function selectTab(panel, id, scroll = true) {
  $$(`[role=tab][aria-controls="${panel}"]`).forEach((tab) => {
    const selected = tab.dataset.arg === id;
    tab.setAttribute('aria-selected', selected);
    tab.tabIndex = selected ? 0 : -1;
    if (selected && scroll) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: Motion.behavior });
  });
  $(`#${panel}`).setAttribute('aria-labelledby', `${panel}-${id}`);
}

const cakeDetails = ({ to, message, when, date, time, sparklers }) => `
  <small>For ${escapeHTML(to || 'someone special')}${message ? `: “${escapeHTML(message)}”` : ''}</small>
  <small>${when === 'asap' ? `In under ${SETTINGS.cakeMinutes} minutes` : `${escapeHTML(date)} at ${escapeHTML(time)}`}${sparklers ? ', free sparklers' : ''}</small>`;

function cartLine(line, editable = true) {
  const product = findProduct(line.id);
  const extras = line.extras.length
    ? `<small>Plus ${line.extras.map((id) => findProduct(id).name).join(', ')}</small>`
    : '';
  const step = (amount, sign, label) =>
    `<button type="button" data-do="changeQuantity" data-arg="${amount}" data-key="${line.key}" aria-label="${label} ${product.name}">${sign}</button>`;
  const quantity = editable
    ? `<span class="qty">${step(-1, '−', 'One less')}<output>${line.qty}</output>${step(1, '+', 'One more')}</span>`
    : `<small>Quantity ${line.qty}</small>`;
  return `
    <li class="line">${picture(photoOf(product))}
      <div><b>${product.name}</b><small>${line.pack ? `Pack of ${SETTINGS.packSize}` : product.size}</small>${line.cake ? cakeDetails(line.cake) : ''}${extras}${quantity}</div>
      <strong>${formatMoney(Cart.linePrice(line) * line.qty)}</strong>
    </li>`;
}

/* Stands a lit sparkler on the cake photo inside box. box also needs a canvas. */
function lightSparkler(box, product) {
  const canvas = $('canvas', box);
  const image = $('img', box);
  return Motion.sparkler(canvas, () => sparklerSpot(canvas, image, product));
}

function sparklerSpot(canvas, image, product) {
  if (!product.sparkler) return null;
  const area = canvas.getBoundingClientRect();
  const photo = image.getBoundingClientRect();
  const scale = area.width / canvas.clientWidth || 1;
  const [x, y] = product.sparkler;
  return {
    x: (photo.left + photo.width * x - area.left) / scale,
    y: (photo.top + photo.height * y - area.top) / scale,
    height: (photo.height * 0.2) / scale,
  };
}

Actions.slideCarousel = (direction, button) => {
  const rail = $('.rail', button.closest('.railwrap'));
  rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: Motion.behavior });
};
