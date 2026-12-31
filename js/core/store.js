/* Everything the shop remembers, saved in this browser only. */
const STORAGE_KEY = 'ge-shop-2';

const DEFAULT_CAKE = {
  editing: '', // the cart line this gift already has, if any
  id: 'berry-cake',
  to: '',
  phone: '',
  from: '',
  message: '',
  note: '', // the answer to the question some gifts ask, such as words on the cake
  sparklers: true,
  addons: [],
  extras: [],
  when: 'asap',
  date: '',
  time: '14:00',
};

const state = {
  cart: [], // { key, id, qty, option, note, herbs, addons, extras, cake }
  seen: [], // ids of the last products they opened, newest first
  need: '', // the last tab they chose under Shop by what you need
  area: '', // name of the delivery area
  place: '', // where the customer is, such as Maryland. Empty when they chose the area by hand
  areaAsked: false, // true once the customer has answered or skipped the location question
  mode: 'delivery', // or 'pickup'
  store: STORES[0].id,
  form: {}, // half-finished form answers
  ...readSaved(),
};
state.cake = { ...DEFAULT_CAKE, ...state.cake };
if (!findProduct(state.cake.id)?.cake) state.cake.id = DEFAULT_CAKE.id;
/* A cart saved before the menu changed may hold things we no longer sell */
state.cart = state.cart
  .filter((line) => line.qty > 0 && findProduct(line.id) && stockOf(findProduct(line.id)))
  .map((line) => ({
    ...line,
    option: findOption(findProduct(line.id), line.option)?.id || '',
    note: line.note || '',
    herbs: findHerbs(findProduct(line.id), line.herbs).map(({ id }) => id),
    addons: findAddons(findProduct(line.id), line.addons).map(({ id }) => id),
    extras: (line.extras || []).filter(findProduct),
  }));
state.cake.extras = state.cake.extras.filter(findProduct);
state.cake.addons = findAddons(findProduct(state.cake.id), state.cake.addons).map(({ id }) => id);
state.seen = state.seen.filter(findProduct);
/* The areas and stores can change between visits too */
if (!findArea(state.area)) state.area = state.place = '';
if (!STORES.some((store) => store.id === state.store)) state.store = STORES[0].id;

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
  extrasPrice: (ids = []) => ids.reduce((sum, id) => sum + findProduct(id).price, 0),

  /* A placed order keeps the price that was paid */
  linePrice(line) {
    if (line.paid) return line.paid;
    const product = findProduct(line.id);
    const added = [...findHerbs(product, line.herbs), ...findAddons(product, line.addons)];
    const more = added.reduce((sum, { price }) => sum + price, 0);
    return (findOption(product, line.option)?.price ?? product.price) + more + Cart.extrasPrice(line.extras);
  },

  count: () => state.cart.reduce((sum, line) => sum + line.qty, 0),
  subtotal: () => state.cart.reduce((sum, line) => sum + Cart.linePrice(line) * line.qty, 0),
  hasCake: () => state.cart.some((line) => findProduct(line.id).cake),

  unitsOf: (id) => state.cart.filter((line) => line.id === id).reduce((sum, line) => sum + line.qty, 0),

  /* null means we cannot know yet, because no area is chosen */
  deliveryFee() {
    if (state.mode === 'pickup' || Cart.hasCake()) return 0;
    return findArea(state.area)?.fee ?? null;
  },

  hasRoomFor: (id, units) => Cart.unitsOf(id) + units <= stockOf(findProduct(id)),

  /* Returns false when there is not enough stock */
  add(id, { qty = 1, option = '', note = '', herbs = [], addons = [], extras = [], cake = null } = {}) {
    if (!Cart.hasRoomFor(id, qty)) return false;
    option = findOption(findProduct(id), option)?.id || '';
    const alike = (line) =>
      !line.cake &&
      line.id === id &&
      line.option === option &&
      line.note === note &&
      [...line.herbs].sort().join() === [...herbs].sort().join();
    const same = !cake && state.cart.find(alike);
    if (same) same.qty += qty;
    else {
      const key = `${Date.now()}-${state.cart.length}`;
      state.cart.push({ key, id, qty, option, note, herbs, addons, extras, cake });
    }
    saveState();
    return true;
  },

  /* step is 1 or -1. A line that reaches zero leaves the cart. Returns false when out of stock. */
  change(key, step) {
    const line = state.cart.find((item) => item.key === key);
    if (!line) return true;
    if (step > 0 && !Cart.hasRoomFor(line.id, 1)) return false;
    line.qty += step;
    if (!line.qty) state.cart = state.cart.filter((item) => item !== line);
    saveState();
    return true;
  },

  remove(key) {
    state.cart = state.cart.filter((line) => line.key !== key);
    saveState();
  },

  clear() {
    state.cart = [];
    saveState();
  },
};

/* ---------- search ---------- */
const searchText = (product) =>
  [
    product.name,
    product.text,
    findCategory(product.cat).name,
    ...product.made,
    ...(product.options || []).map((option) => option.name),
    ...(product.herbs || []).map((herb) => herb.name),
    ...product.goodFor.map((id) => findFunction(id).name),
    product.range ? 'gift box surprise celebration' : '',
    ...(product.occasions || []).map((id) => OCCASIONS.find((item) => item.id === id).name),
  ]
    .join(' ')
    .toLowerCase();

/* How many letters have to change to turn one word into the other */
function lettersApart(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/* Finds products by name, ingredient or need. If nothing matches, it allows for a small spelling mistake. */
function searchProducts(query) {
  const words = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map((word) => SEARCH_WORDS[word] || word);
  const find = (matches) =>
    PRODUCTS.filter((product) => {
      const text = searchText(product);
      return words.every((word) => matches(word, text));
    }).sort((a, b) => b.name.toLowerCase().includes(words[0]) - a.name.toLowerCase().includes(words[0]));

  const exact = find((word, text) => text.includes(word));
  if (exact.length) return exact;
  return find((word, text) => {
    if (text.includes(word)) return true;
    const allowed = word.length > 6 ? 2 : word.length > 3 ? 1 : 0;
    return (
      allowed > 0 && text.split(/[^a-z]+/).some((other) => other.length > 3 && lettersApart(word, other) <= allowed)
    );
  });
}
