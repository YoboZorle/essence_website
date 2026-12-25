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

function isOpen(store) {
  const now = nigeriaNow();
  return !SETTINGS.holidays.includes(now.date) && now.hour >= store.open && now.hour < store.close;
}

const formatHour = (hour) => `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`;
