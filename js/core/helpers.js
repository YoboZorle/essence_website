/* Small helpers shared by every page. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/* Anything a customer types must pass through this before it goes into a page */
const escapeHTML = (text) => String(text ?? '').replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

const formatMoney = (amount) => SETTINGS.currency + Number(amount).toLocaleString('en-NG');
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const findProduct = (id) => PRODUCTS.find((product) => product.id === id);
const findCategory = (id) => CATEGORIES.find((category) => category.id === id);
const findFunction = (id) => FUNCTIONS.find((item) => item.id === id);
const findArea = (name) => AREAS.find((area) => area.name === name);
const photoOf = (product) => `p_${product.id}`;
const packOf = (product) => product.pack || photoOf(product);

/* Makes a box match some HTML while keeping every element that is already right, so pictures and text do not flicker */
function keepAndFill(box, html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  matchChildren(box, template.content);
}

function matchChildren(now, wanted) {
  const nodes = [...now.childNodes];
  const wants = [...wanted.childNodes];
  wants.forEach((want, i) => {
    const have = nodes[i];
    if (!have) now.append(want);
    else if (have.nodeName !== want.nodeName) have.replaceWith(want);
    else if (have.nodeType !== Node.ELEMENT_NODE) have.data = want.data;
    else if (!have.isEqualNode(want)) {
      matchAttributes(have, want);
      matchChildren(have, want);
    }
  });
  nodes.slice(wants.length).forEach((extra) => extra.remove());
}

/* style, and the class "on", are set by scripts and stay */
function matchAttributes(have, want) {
  const on = have.classList.contains('on');
  [...have.attributes].forEach(({ name }) => {
    if (name !== 'style' && !want.hasAttribute(name)) have.removeAttribute(name);
  });
  [...want.attributes].forEach(({ name, value }) => {
    if (name !== 'style' && have.getAttribute(name) !== value) have.setAttribute(name, value);
  });
  if (on) have.classList.add('on');
}

/* ---------- what a product costs and whether it can be bought ---------- */
const stockOf = (product) => product.stock ?? Infinity;
const findOption = (product, id) => product.options?.find((option) => option.id === id) || product.options?.[0];
/* The herbs that were picked, as { id, name, price } */
const findHerbs = (product, ids = []) => (product.herbs || []).filter((herb) => ids.includes(herb.id));
/* The extras picked for a gift, in the same way */
const findAddons = (product, ids = []) => (product.addons || []).filter((addon) => ids.includes(addon.id));
/* True when the customer has to choose or answer something first, so one tap cannot add it */
const needsChoice = (product) => Boolean(product.options || product.herbs || product.ask?.required);
function priceLabel(product) {
  const from = product.range === 'luxury' || product.options?.some((option) => option.price !== product.price);
  return `${from ? '<small>From</small> ' : ''}${formatMoney(product.price)}`;
}

/* ---------- time in Nigeria ---------- */
function nigeriaNow() {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: SETTINGS.timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const parts = Object.fromEntries(format.formatToParts(new Date()).map((part) => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) + parts.minute / 60 };
}

function dateFromToday(days) {
  const [year, month, day] = nigeriaNow().date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
const isWorkingDay = (date) => !CLOSED_DAYS.includes(weekday(date)) && !SETTINGS.holidays.includes(date);

function isOpen(store) {
  const now = nigeriaNow();
  return isWorkingDay(now.date) && now.hour >= store.open && now.hour < store.close;
}

const formatHour = (hour) => `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`;
const clockTime = (hour) => `${String(hour).padStart(2, '0')}:00`;

/* How many days until the next working day, counting from the given one */
function daysUntilWork(first = 0) {
  let days = first;
  while (!isWorkingDay(dateFromToday(days)) && days < first + 30) days += 1;
  return days;
}

/* "Open until 6pm", "Opens at 8am", "Opens tomorrow at 8am" or "Opens Monday at 8am" */
function openingLine(store) {
  if (isOpen(store)) return `Open until ${formatHour(store.close)}`;
  const days = daysUntilWork(nigeriaNow().hour < store.open ? 0 : 1);
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const day = days === 0 ? '' : days === 1 ? 'tomorrow ' : `${names[weekday(dateFromToday(days))]} `;
  return `Opens ${day}at ${formatHour(store.open)}`;
}

const openingHours = ({ open, close }) => `${OPEN_DAYS_TEXT}, ${formatHour(open)} to ${formatHour(close)}`;
