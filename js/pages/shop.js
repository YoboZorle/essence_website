/* Shop: the one place to browse and buy. It opens on Hot Picks: the most popular products first, then everything else.
   Pictures view is for browsing, list view for reading every ingredient. */
const filters = {
  category: 'all',
  functions: new Set(),
  sort: 'featured',
  query: '',
  inStock: false,
  view: 'pictures',
};

const SORTS = {
  featured: ['Hot Picks first', null],
  low: ['Price, low to high', (a, b) => a.price - b.price],
  high: ['Price, high to low', (a, b) => b.price - a.price],
  name: ['Name', (a, b) => a.name.localeCompare(b.name)],
};

Pages.shop = {
  html: () => `
    <section class="shop-hero">
      <div class="wrap"><h1 class="rv">${risingWords(shopHeading().title)}</h1>
      <p class="rv" id="shopLine">${shopHeading().line}</p></div>
      ${driftingFruit('c_cucumber-slice', { x: 60, y: 24, size: 'clamp(80px,11vw,170px)', scroll: 24, mouse: 26 })}
      ${driftingFruit('c_apple', { x: 74, y: 34, size: 'clamp(90px,14vw,220px)', scroll: 40, spin: -30, mouse: -34 })}
      ${driftingFruit('c_mint', { x: 87, y: 52, size: 'clamp(80px,12vw,190px)', scroll: 60, mouse: 50 })}
    </section>
    <section class="shop wrap">
      <div class="category-tabs scroll" role="group" aria-label="Categories">
        ${SHOP_TABS.map(({ id, name }) => `<button type="button" data-do="filterCategory" data-arg="${id}"><i>${icon(id)}</i>${name}</button>`).join('')}
      </div>
      <div class="filters">
        <div class="search-field"><label for="shopSearch">Search</label><input id="shopSearch" type="search" placeholder="Ingredient or name" autocomplete="off"></div>
        <fieldset><legend>Function</legend><div class="chips scroll">
          ${FUNCTIONS.map((item) => `<button type="button" class="chip" data-do="filterFunction" data-arg="${item.id}">${item.name}</button>`).join('')}
        </div></fieldset>
        <div><label for="shopSort">Sort</label><select id="shopSort">${Object.entries(SORTS)
          .map(([id, [label]]) => `<option value="${id}">${label}</option>`)
          .join('')}</select></div>
        <label class="check"><input type="checkbox" id="shopInStock"><span></span>In stock only</label>
      </div>
      <div class="result-bar">
        <p id="shopCount" role="status">${plural(visibleProducts().length, 'product')}</p>
        <button type="button" class="txt" id="clearFilters" data-do="clearFilters">Clear filters</button>
        <div class="views" role="group" aria-label="View">
          <button type="button" data-do="setView" data-arg="pictures" aria-label="Pictures">${icon('grid')}<span>Pictures</span></button>
          <button type="button" data-do="setView" data-arg="list" aria-label="List">${icon('list')}<span>List</span></button>
        </div>
      </div>
      <div id="shopItems">${shopItems()}</div>
    </section>
    <div id="peek" aria-hidden="true"></div>`,

  /* Called when a visitor arrives. id is the category in the address. */
  arrive(id) {
    filters.category = id || 'all';
  },
  start() {
    const listen = (selector, key, read) => {
      $(selector).oninput = (event) => {
        filters[key] = read(event.target);
        drawShop();
      };
    };
    $('#shopSearch').value = filters.query;
    $('#shopSort').value = filters.sort;
    $('#shopInStock').checked = filters.inStock;
    listen('#shopSearch', 'query', (input) => input.value);
    listen('#shopSort', 'sort', (input) => input.value);
    listen('#shopInStock', 'inStock', (input) => input.checked);
    Motion.scene($('.shop-hero'));
    followWithPhoto($('#shopItems'));
    drawFilters();
    $('.category-tabs [aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' });
  },
};

/* The name and one line at the top: the shop, or the category that is open */
const shopHeading = () =>
  filters.category === 'all'
    ? {
        title: 'The shop',
        line: 'Everything we make, with every ingredient listed, and good things for your home. Delivered to you or ready for pickup.',
      }
    : { title: findCategory(filters.category).name, line: CATEGORY_LINES[filters.category] };

function visibleProducts() {
  const products = (filters.query.trim() ? searchProducts(filters.query) : [...PRODUCTS]).filter(
    (product) =>
      (filters.category === 'all' || product.cat === filters.category) &&
      [...filters.functions].every((id) => product.goodFor.includes(id)) &&
      (!filters.inStock || stockOf(product) > 0),
  );
  const compare = SORTS[filters.sort][1];
  if (compare) return products.sort(compare);
  return filters.query ? products : products.sort((a, b) => Boolean(b.popular) - Boolean(a.popular));
}

/* Healthy Stores has soap and tissue, so Function does not apply there */
const hasFunctions = () =>
  PRODUCTS.some(({ cat, goodFor }) => (filters.category === 'all' || cat === filters.category) && goodFor.length);

/* Marks the chosen category, functions and view */
function drawFilters() {
  $('.filters fieldset').classList.toggle('off', !hasFunctions());
  $$('.category-tabs button').forEach((tab) => tab.setAttribute('aria-pressed', tab.dataset.arg === filters.category));
  $$('.filters .chip').forEach((chip) => chip.setAttribute('aria-pressed', filters.functions.has(chip.dataset.arg)));
  $$('.views button').forEach((button) => button.setAttribute('aria-pressed', button.dataset.arg === filters.view));
  $('#shopCount').textContent = plural(visibleProducts().length, 'product');
  $('#clearFilters').hidden = !isFiltered();
  $('#peek').classList.remove('on');
}

function drawShop() {
  drawFilters();
  const { title, line } = shopHeading();
  if ($('#shopLine').textContent !== line) {
    $('.shop-hero h1').innerHTML = risingWords(title);
    $('#shopLine').textContent = line;
  }
  Motion.flip($('#shopItems'), () => {
    $('#shopItems').innerHTML = withAddresses(shopItems());
  });
}

const isFiltered = () =>
  Boolean(filters.category !== 'all' || filters.functions.size || filters.query || filters.inStock);

function shopItems() {
  const products = visibleProducts();
  if (!products.length) return nothingFound();
  if (filters.view === 'list') return productList(products);
  return filters.sort === 'featured' && !isFiltered() ? hotPicks(products) : productGrid(products);
}

const productGrid = (products) => `<div class="grid">${products.map(productCard).join('')}</div>`;

/* The Hot Picks tab */
const hotPicks = (products) => {
  const popular = products.filter((product) => product.popular);
  const others = products.filter((product) => !product.popular);
  return `<h2 class="grid-title">Hot Picks</h2>${productGrid(popular)}<h2 class="grid-title">More from the shop</h2>${productGrid(others)}`;
};

const nothingFound = () => `
  <div class="empty">${picture('c_lime')}<p>Nothing matches all of that. Try removing a filter.</p></div>`;

/* Grouped by category, with every ingredient */
const productList = (products) =>
  CATEGORIES.map((category) => ({ category, items: products.filter((product) => product.cat === category.id) }))
    .filter(({ items }) => items.length)
    .map(
      ({ category, items }) => `
    <section class="list-group">
      <div class="list-head">${picture(category.photo)}<h2>${category.name}</h2></div>
      <ul>${items.map(productRow).join('')}</ul>
    </section>`,
    )
    .join('');

const productRow = (product) => `
  <li class="${stockOf(product) || product.preorder ? '' : 'gone'}" data-peek="${photoOf(product)}" data-key="${product.id}" data-fly>
    <a href="#p-${product.id}"><span class="thumb">${picture(photoOf(product))}</span><span class="row-name"><b>${product.name}</b><small>${product.made.length ? product.made.join(', ') : product.text}</small></span></a>
    <span class="row-price">${stockOf(product) || product.preorder ? priceLabel(product) : 'Sold out'}</span>${quickBuy(product)}
  </li>`;

/* In list view, a photo of the product under the mouse follows the pointer */
function followWithPhoto(area) {
  if (!Motion.fine || Motion.calm) return;
  const peek = $('#peek');
  let shown = '';
  area.addEventListener(
    'pointermove',
    (event) => {
      const row = event.target.closest('[data-peek]');
      peek.classList.toggle('on', Boolean(row));
      if (!row) return;
      if (shown !== row.dataset.peek) {
        shown = row.dataset.peek;
        peek.innerHTML = picture(shown, { eager: true });
      }
      const x = Math.min(event.clientX + 24, innerWidth - 240);
      const y = Math.min(event.clientY - 130, innerHeight - 280);
      peek.style.translate = `${x}px ${y}px`;
    },
    { passive: true },
  );
  area.addEventListener('pointerleave', () => peek.classList.remove('on'));
}

const shopRoute = (category) => (category === 'all' ? 'shop' : `shop/${category}`);

function resetFilters(changes = {}) {
  filters.functions.clear();
  Object.assign(filters, { category: 'all', query: '', inStock: false }, changes);
}

Object.assign(Actions, {
  filterCategory(id) {
    filters.category = id;
    Router.rename(shopRoute(id));
    if (!hasFunctions()) filters.functions.clear();
    drawShop();
  },
  filterFunction(id) {
    if (!filters.functions.delete(id)) filters.functions.add(id);
    drawShop();
  },
  setView(view) {
    filters.view = view;
    drawShop();
  },
  clearFilters() {
    resetFilters();
    Router.rename('shop');
    $('#shopSearch').value = '';
    $('#shopInStock').checked = false;
    drawShop();
  },
  /* These two sit on links to the shop, so they set the filter just before the page opens */
  shopByCategory(id) {
    resetFilters({ category: id });
    if (Router.route === shopRoute(id)) Router.render(); // already there, so only the filters change
  },
  shopByFunction(id) {
    resetFilters();
    filters.functions.add(id);
  },
});
