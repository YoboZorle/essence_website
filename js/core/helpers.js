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

/* ---------- what a product costs and whether it can be bought ---------- */
const stockOf = (product) => (product.preorder ? 0 : (product.stock ?? Infinity));
const findOption = (product, id) => product.options?.find((option) => option.id === id) || product.options?.[0];
/* True when the customer has to choose or answer something first, so one tap cannot add it */
const needsChoice = (product) => Boolean(product.options || product.ask?.required);
function priceLabel(product) {
  if (product.preorder) return 'Pre-order';
  const from = product.options?.some((option) => option.price !== product.price);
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
