/* Everything the shop remembers, saved in this browser only. */
const STORAGE_KEY = 'ge-shop-2';

const DEFAULT_CAKE = {
  id: 'berry-cake',
  occasion: 'birthday',
  to: '',
  from: '',
  message: 'Happy birthday!',
  sparklers: true,
  extras: [],
  when: 'asap',
  date: '',
  time: '14:00',
};

const state = {
  cart: [], // { key, id, qty, pack, extras, cake }
  area: '', // name of the delivery area
  place: '', // where the customer is, such as Maryland. Empty when they chose the area by hand
  areaAsked: false, // true once the customer has answered or skipped the location question
  mode: 'delivery', // or 'pickup'
  store: STORES[0].id,
  form: {}, // half-finished form answers
  ...readSaved(),
};
state.cake = { ...DEFAULT_CAKE, ...state.cake };
state.cart = state.cart.filter((line) => findProduct(line.id) && line.qty > 0);
if (!findProduct(state.cake.id)?.cake) state.cake.id = DEFAULT_CAKE.id;
if (!findArea(state.area)) state.area = '';

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* Private browsing: the shop still works, it just forgets on reload */
  }
}

/* ---------- cart ---------- */
const Cart = {
  unitsPerLine: (line) => (line.pack ? SETTINGS.packSize : 1),
  packPrice: (product) => Math.round(product.price * SETTINGS.packSize * (1 - SETTINGS.packDiscount)),
  extrasPrice: (ids = []) => ids.reduce((sum, id) => sum + findProduct(id).price, 0),

  /* A placed order keeps the price that was paid */
  linePrice(line) {
    if (line.paid) return line.paid;
    const product = findProduct(line.id);
    return (line.pack ? Cart.packPrice(product) : product.price) + Cart.extrasPrice(line.extras);
  },

  count: () => state.cart.reduce((sum, line) => sum + line.qty, 0),
  subtotal: () => state.cart.reduce((sum, line) => sum + Cart.linePrice(line) * line.qty, 0),
  hasCake: () => state.cart.some((line) => findProduct(line.id).cake),

  unitsOf: (id) =>
    state.cart.filter((line) => line.id === id).reduce((sum, line) => sum + line.qty * Cart.unitsPerLine(line), 0),

  /* null means we cannot know yet, because no area is chosen */
  deliveryFee() {
    if (state.mode === 'pickup' || Cart.hasCake()) return 0;
    return findArea(state.area)?.fee ?? null;
  },

  hasRoomFor: (id, units) => Cart.unitsOf(id) + units <= findProduct(id).stock,

  /* Returns false when there is not enough stock */
  add(id, { qty = 1, pack = false, extras = [], cake = null } = {}) {
    if (!Cart.hasRoomFor(id, qty * (pack ? SETTINGS.packSize : 1))) return false;
    const same = !cake && state.cart.find((line) => line.id === id && line.pack === pack && !line.cake);
    if (same) same.qty += qty;
    else state.cart.push({ key: `${Date.now()}-${state.cart.length}`, id, qty, pack, extras, cake });
    saveState();
    return true;
  },

  /* step is 1 or -1. A line that reaches zero leaves the cart. Returns false when out of stock. */
  change(key, step) {
    const line = state.cart.find((item) => item.key === key);
    if (!line) return true;
    if (step > 0 && !Cart.hasRoomFor(line.id, Cart.unitsPerLine(line))) return false;
    line.qty += step;
    if (!line.qty) state.cart = state.cart.filter((item) => item !== line);
    saveState();
    return true;
  },

  clear() {
    state.cart = [];
    saveState();
  },
};

/* ---------- search ---------- */
function searchProducts(query) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const scored = PRODUCTS.map((product) => {
    const name = product.name.toLowerCase();
    const text = [
      name,
      product.text,
      findCategory(product.cat).name,
      ...product.made,
      ...product.goodFor.map((id) => findFunction(id).name),
      product.cake ? 'birthday gift cake celebration' : '',
    ]
      .join(' ')
      .toLowerCase();
    if (!words.every((word) => text.includes(word))) return null;
    return { product, score: name.includes(words[0]) ? 2 : 1 };
  });
  return scored
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.product);
}
