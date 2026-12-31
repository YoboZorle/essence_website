/* Pieces of page used in more than one place. Each returns a string of HTML. */
const ICONS = {
  /* shop categories: .t is the tinted part */
  all: '<path class="t" d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 1.8 2.5C10 8.5 10.5 5.5 12 3Z"/>',
  smoothies: '<path class="t" d="M6 9h12l-1.6 12H7.600z"/><path d="M5 9h14M7 9a5 5 0 0 1 10 0M12 4l2-2.500h2.500"/>',
  juices: '<path class="t" d="M6.5 11h11l-1 10h-9z"/><path d="M5.5 7.5h13l-.4 3.5H5.9zM12 7.5 13.5 2.5h3"/>',
  shots:
    '<path class="t" d="M8 10h8v9.5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 8 19.5z"/><path d="M8 13v-2.5c0-1.5 1.5-2 1.5-3.5h5c0 1.5 1.5 2 1.5 3.5V13M9 3h6v4H9z"/>',
  salads:
    '<path class="t" d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M7 12c-1.5-4 1-6 4-6 0 2 0 4-1 6M12 12c-.500-5 3-8 7-7 .500 3-1 5.5-3 7"/>',
  water:
    '<path class="t" d="M12 3s6.5 6.5 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.5 12 3 12 3Z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  seamoss:
    '<path class="t" d="M5 9h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M6 4h12v5H6zM12 18v-6M12 16l-3-2.5M12 15l3-2.5"/>',
  spices:
    '<path class="t" d="M8 9h8l1.5 10a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2z"/><path d="M8 9a4 4 0 0 1 8 0M10.5 7.5v0M13.5 7.5v0M9 15h6"/>',
  cleanses:
    '<path class="t" d="M4 10.5h6V20H4zM14 10.5h6V20h-6z"/><path d="M5.5 6h3v2.5L10 10.5V20H4v-9.5l1.5-2zM15.5 6h3v2.5l1.5 2V20h-6v-9.5l1.5-2z"/>',
  cakes:
    '<path class="t" d="M4 12h16v8H4z"/><path d="M4 15c2.7 2 5.3-2 8 0s5.3-2 8 0M12 12V8M12 5.5V5M7 12V9.5M17 12V9.5M3 20h18"/>',
  stores:
    '<path class="t" d="M5 8h14l1 13H4z"/><path d="M9 11V6.5a3 3 0 0 1 6 0V11M12 18c-2.5-1-2.5-3.5 0-5 2.5 1.5 2.5 4 0 5Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  repeat: '<path d="M4 11a8 8 0 0 1 14-4.5L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.5L4 15M4 20v-5h5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4V5Z"/>',
  leaf: '<path d="M5 19C4 10 9 5 20 4c0 11-5 16-13 14M5 21c1-5 4-8 9-10"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  trash: '<path d="M4 7h16M9.5 7V4h5v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

/* Brand marks from Simple Icons, drawn filled rather than outlined */
const BRAND_ICONS = {
  instagram:
    'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.95 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
  whatsapp:
    'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
  facebook:
    'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
  tiktok:
    'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
  x: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
};
const brandIcon = (name) =>
  `<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><path d="${BRAND_ICONS[name]}"/></svg>`;

const closeButton = (action = 'closeOverlay') =>
  `<button class="ico x" type="button" data-do="${action}" aria-label="Close">${icon('close')}</button>`;

/* Pictures come in up to four widths: img/240, img/480, img/800 and the full one in img. The browser takes the smallest that
   still looks sharp, using how wide the picture is shown. tools/small-pictures.py makes the small copies. */
const SMALL_COPIES = [240, 480, 800];
const SHOWN_WIDTH = {
  tiny: '64px',
  normal: '(max-width: 820px) 160px, 306px', // product cards and cut-outs
  large: '(max-width: 820px) 67vw, 700px', // phones have such dense screens that two thirds of the width looks the same
};

function pictureSource(name, shown) {
  const [width, , version] = PICTURE_SIZES[name];
  const file = version ? `${name}.v${version}` : name;
  const copies = SMALL_COPIES.filter((small) => small <= width * 0.8);
  return {
    src: `img/${file}.webp`,
    srcset: copies.length
      ? [...copies.map((small) => `img/${small}/${file}.webp ${small}w`), `img/${file}.webp ${width}w`].join(', ')
      : '',
    sizes: copies.length ? SHOWN_WIDTH[shown] : '',
  };
}

/* shown is a name from SHOWN_WIDTH. eager loads it at once; first also puts it ahead of everything else; late lets
   everything else go first. */
function picture(
  name,
  {
    alt = '',
    className = '',
    eager = false,
    first = false,
    late = false,
    shown = /^[fgsx]/.test(name) ? 'large' : 'normal',
  } = {},
) {
  const [width, height] = PICTURE_SIZES[name];
  const { src, srcset, sizes } = pictureSource(name, shown);
  const loading = first ? 'fetchpriority="high"' : eager ? '' : `loading="lazy"${late ? ' fetchpriority="low"' : ''}`;
  return `<img ${loading} ${srcset ? `srcset="${srcset}" sizes="${sizes}"` : ''} src="${src}" alt="${escapeHTML(alt)}" class="${className}" width="${width}" height="${height}" draggable="false" decoding="async">`;
}

/* Once the page has opened, pictures are fetched a screen and a half before they are scrolled to, so they are there in time */
let aheadWatcher = null;
function loadAhead(root) {
  aheadWatcher?.disconnect();
  if (!('IntersectionObserver' in window) || navigator.connection?.saveData) return;
  const watcher = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.loading = 'eager';
        watcher.unobserve(target);
      }),
    { rootMargin: '0px 0px 150% 0px' },
  );
  aheadWatcher = watcher;
  const watch = () => $$('img[loading=lazy]', root).forEach((image) => watcher.observe(image));
  if (document.readyState === 'complete') watch();
  else addEventListener('load', watch, { once: true });
}

/* Changes the picture in an <img> that is already on the page */
const changePicture = (image, name, shown = 'normal') => Object.assign(image, pictureSource(name, shown));

/* Fetches a picture shortly before it is needed */
const warmPicture = (name, shown) => changePicture(new Image(), name, shown);

/* Splits a heading into words so each can rise into place */
const risingWords = (text) =>
  text
    .split(' ')
    .map((word, i) => `<span class="w"><span style="--n:${i}">${word}</span></span>`)
    .join(' ');

const sectionHead = (title, text = '') =>
  `<div class="head rv"><h2>${risingWords(title)}</h2>${text ? `<p>${text}</p>` : ''}</div>`;

/* A picture and a name for every category: the Shop menu, and the shelf on the home page */
const categoryShelf = () => `
  <div class="shelf">${CATEGORIES.map(
    ({ id, name }) => `
    <a href="#shop/${id}" data-do="shopByCategory" data-arg="${id}">${picture(`m_${id}`)}<span>${name} ${icon('arrow')}</span></a>`,
  ).join('')}</div>`;

/* A cut-out that drifts with scrolling and the mouse */
const driftingFruit = (name, { x, y, size, scroll, spin = 40, mouse = 40 }) => `
  <span class="drift" aria-hidden="true" data-par="${scroll}" data-spin="${spin}" data-depth="${mouse}" style="left:${x}%;top:${y}%;width:${size}">${picture(name)}</span>`;

function stockTag(product) {
  const stock = stockOf(product);
  if (!stock) return '<em class="tag out">Sold out</em>';
  return stock <= SETTINGS.lowStock ? `<em class="tag low">Only ${stock} left</em>` : '';
}

/* Gifts are personalised first, luxury gifts are planned with us, and sizes or herbs are chosen first. Everything else goes straight into the cart. */
const quickBuy = (product) =>
  product.cake
    ? `<a class="plus" href="#personalise" data-do="startCake" data-arg="${product.id}" aria-label="Personalise ${product.name}">${icon('arrow')}</a>`
    : product.range === 'luxury' || needsChoice(product)
      ? `<a class="plus" href="#p-${product.id}" aria-label="See ${product.name}">${icon('arrow')}</a>`
      : `<button class="plus" type="button" data-do="addToCart" data-arg="${product.id}" ${stockOf(product) ? '' : 'disabled'} aria-label="Add ${product.name} to cart">${icon('plus')}</button>`;

/* Photo first; the product on its own slides up on hover */
const productCard = (product) => `
  <article class="card ${stockOf(product) ? '' : 'gone'}" data-key="${product.id}" data-fly>
    <a class="pic" href="#p-${product.id}" data-tilt aria-label="${product.name}">
      ${stockTag(product)}${picture(photoOf(product), { alt: product.name, className: 'photo' })}
      ${product.pack ? `<span class="pack tone-${findCategory(product.cat).tone}" aria-hidden="true">${picture(product.pack)}</span>` : ''}
    </a>
    <div class="cap">
      <div><h3><a href="#p-${product.id}">${product.name}</a></h3><p>${product.size}</p></div>
      <div class="buy"><b>${priceLabel(product)}</b>${quickBuy(product)}</div>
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
  <small>${when === 'asap' ? `In under ${SETTINGS.giftMinutes} minutes` : `${escapeHTML(date)} at ${escapeHTML(time)}`}${sparklers ? ', free sparklers' : ''}</small>`;

function cartLine(line, editable = true) {
  const product = findProduct(line.id);
  const added = line.extras.map(findProduct).filter(Boolean);
  const extras = added.length ? `<small>Plus ${added.map(({ name }) => name).join(', ')}</small>` : '';
  const picked = findHerbs(product, line.herbs);
  const addons = findAddons(product, line.addons).map(({ name }) => name);
  const bonus = addons.length ? `<small>With ${addons.join(', ')}</small>` : '';
  const herbs = picked.length ? `<small>With ${picked.map(({ name }) => name).join(', ')}</small>` : '';
  const note = line.note ? `<small>Your note: ${escapeHTML(line.note)}</small>` : '';
  const kind = product.options ? findOption(product, line.option).name : product.size;
  const edit =
    editable && line.cake
      ? `<a class="edit-gift" href="#personalise" data-do="editGift followLink" data-arg="${line.key}">Edit gift</a>`
      : '';
  const step = (amount, sign, label) =>
    `<button type="button" data-do="changeQuantity" data-arg="${amount}" data-key="${line.key}" aria-label="${label} ${product.name}">${sign}</button>`;
  const quantity = editable
    ? `<span class="qty">${step(-1, '−', 'One less')}<output>${line.qty}</output>${step(1, '+', 'One more')}</span>`
    : `<small>Quantity ${line.qty}</small>`;
  return `
    <li class="line">${picture(photoOf(product), { shown: 'tiny' })}
      <div><b>${product.name}</b><small>${kind}</small>${herbs}${note}${line.cake ? cakeDetails(line.cake) : ''}${bonus}${extras}${edit}${quantity}</div>
      <div class="line-end"><strong>${formatMoney(Cart.linePrice(line) * line.qty)}</strong>${
        editable
          ? `<button class="ico remove" type="button" data-do="removeFromCart" data-arg="${line.key}" aria-label="Delete ${product.name} from cart">${icon('trash')}</button>`
          : ''
      }</div>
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

/* ---------- deliveries ---------- */

/* A quiet line that counts up each time it comes into view (Motion.countUp) */
const deliveryCounter = () => `
  <p class="counter"><b data-count="${SETTINGS.deliveries}">${SETTINGS.deliveries.toLocaleString('en-NG')}+</b> successful deliveries and counting, since ${SETTINGS.since}</p>`;

/* ---------- WhatsApp and social links ---------- */
const whatsappLink = (text = 'Hello Green Essence', number = SETTINGS.whatsapp) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/* 0903 662 0019 becomes 2349036620019 */
const fullNumber = (phone) => phone.replace(/\D/g, '').replace(/^0/, '234');
const phoneLinks = (phones) => phones.map((phone) => `<a href="tel:+${fullNumber(phone)}">${phone}</a>`).join('<br>');
const whatsappLinks = (phones) =>
  phones
    .map(
      (phone) => `<a href="${whatsappLink(undefined, fullNumber(phone))}" target="_blank" rel="noopener">${phone}</a>`,
    )
    .join('<br>');
const directionsLink = (store) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`;

const outsideLink = (className, link, name, content) =>
  link
    ? `<a class="${className}" href="${link}" target="_blank" rel="noopener" aria-label="${name}">${content}</a>`
    : `<button class="${className} pending" type="button" data-do="linkMissing" data-arg="${name}" aria-label="${name}, to be added">${content}</button>`;

const socialLinks = () => `
  <div class="socials">
    ${outsideLink('social', SETTINGS.whatsapp && whatsappLink(), 'WhatsApp', brandIcon('whatsapp'))}
    ${SOCIALS.map((item) => outsideLink('social', item.link, item.name, brandIcon(item.id))).join('')}
  </div>`;

Actions.linkMissing = (name) =>
  toast(`${name} opens here once the ${name === 'WhatsApp' ? 'number' : 'link'} is added`);
