/* Customer account: log in, sign up, and the dashboard with orders, addresses and details. */
let accountTab = 'overview';
let entryForm = 'login'; // or 'signup'
let orderFilter = 'all';
let afterLogin = ''; // page to go back to, such as checkout

Pages.account = {
  header: 'solid',
  title: () => (Account.current() ? 'My account' : 'Log in or sign up'),
  html: () => (Account.current() ? dashboard() : entry()),
  start(root) {
    if (Account.current()) drawAccountTab();
    else startEntry(root);
  },
};

/* ---------- small form helpers ---------- */
const textField = (id, label, attributes = '') =>
  `<div><label for="${id}">${label}</label><input id="${id}" name="${id}" ${attributes}></div>`;

const passwordField = (id, label, autocomplete) => `
  <div><label for="${id}">${label}</label>
    <span class="password"><input id="${id}" name="${id}" type="password" autocomplete="${autocomplete}">
    <button type="button" data-do="showPassword" data-arg="${id}" aria-pressed="false">Show</button></span></div>`;

/* Runs work with the form's values, and shows any problem under the button */
function handleForm(selector, work) {
  const form = $(selector);
  if (!form) return;
  form.onsubmit = async (event) => {
    event.preventDefault();
    const button = $('[type=submit]', form);
    const note = $('.err', form);
    note.textContent = '';
    button.disabled = true;
    try {
      await work(Object.fromEntries(new FormData(form)));
    } catch (error) {
      note.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };
}

/* ---------- log in and sign up ---------- */
const entry = () => `
  <section class="entry">
    <div class="entry-photo">${picture('f_garden-glass', { alt: 'A glass of green juice in a garden', eager: true })}
      <div><h1>${risingWords('Your orders, in one place')}</h1>
        <ul><li>${icon('check')}Track every order as it moves</li><li>${icon('check')}See your history and order again</li><li>${icon('check')}Save your addresses for faster checkout</li></ul></div>
    </div>
    <div class="entry-form">
      <div class="seg" role="group" aria-label="Log in or sign up">
        <button type="button" data-do="chooseEntry" data-arg="login" aria-pressed="${entryForm === 'login'}">Log in</button>
        <button type="button" data-do="chooseEntry" data-arg="signup" aria-pressed="${entryForm === 'signup'}">Sign up</button>
      </div>
      ${entryForm === 'login' ? loginForm() : signupForm()}
      <p class="mini">Preview: your account is saved in this browser only, so please use a password you do not use anywhere else.</p>
      <p class="mini">Ordered without an account? <a href="#track">Track an order</a></p>
    </div>
  </section>`;

const loginForm = () => `
  <form id="loginForm" novalidate>
    <h2>Welcome back</h2>
    ${textField('email', 'Email', 'type="email" autocomplete="email"')}
    ${passwordField('password', 'Password', 'current-password')}
    <button class="btn wide" type="submit">Log in ${icon('arrow')}</button>
    <p class="err" role="alert"></p>
    <button class="txt" type="button" data-do="forgotPassword">Forgot your password?</button>
  </form>`;

const signupForm = () => {
  const { name = '', email = '', phone = '' } = state.form;
  const value = (text) => `value="${escapeHTML(text)}"`;
  return `
    <form id="signupForm" novalidate>
      <h2>Create your account</h2>
      ${textField('name', 'Full name', `autocomplete="name" ${value(name)}`)}
      ${textField('email', 'Email', `type="email" autocomplete="email" ${value(email)}`)}
      ${textField('phone', 'Phone', `type="tel" autocomplete="tel" placeholder="0800 000 0000" ${value(phone)}`)}
      ${passwordField('password', `Password, at least ${SETTINGS.passwordLength} characters`, 'new-password')}
      <button class="btn wide" type="submit">Create account ${icon('arrow')}</button>
      <p class="err" role="alert"></p>
    </form>`;
};

function startEntry() {
  handleForm('#loginForm', async (values) => {
    await Account.logIn(values);
    enterDashboard(`Welcome back, ${firstName()}`);
  });
  handleForm('#signupForm', async (values) => {
    await Account.signUp(values);
    enterDashboard(`Welcome, ${firstName()}`);
  });
}

function enterDashboard(message) {
  const next = afterLogin;
  afterLogin = '';
  accountTab = 'overview';
  orderFilter = 'all';
  toast(message);
  if (next) location.hash = next;
  else {
    Router.render();
    scrollTo({ top: 0, behavior: 'instant' });
  }
}

const firstName = () => Account.current().name.split(' ')[0];

/* ---------- dashboard ---------- */
const ACCOUNT_TABS = [
  { id: 'overview', name: 'Overview', html: () => overviewTab() },
  { id: 'orders', name: 'Orders', html: () => ordersTab() },
  { id: 'addresses', name: 'Addresses', html: () => addressesTab() },
  { id: 'details', name: 'My details', html: () => detailsTab() },
];

const activeOrders = () => Orders.mine().filter((order) => !Orders.progress(order).finished);

function dashboard() {
  const account = Account.current();
  return `
    <section class="dashboard-top"><div class="wrap">
      <div><h1>Hello, ${escapeHTML(firstName())}</h1><p>${escapeHTML(account.email)}</p></div>
      <button class="btn alt small" type="button" data-do="logOut">Log out</button>
    </div></section>
    <section class="dashboard wrap">
      ${tabList('My account', ACCOUNT_TABS, { action: 'showAccountTab', selected: accountTab, panel: 'accountPanel' })}
      <div id="accountPanel" role="tabpanel"></div>
    </section>`;
}

function drawAccountTab() {
  selectTab('accountPanel', accountTab, false);
  $('#accountPanel').innerHTML = ACCOUNT_TABS.find((tab) => tab.id === accountTab).html();
  handleForm('#addressForm', (values) => {
    Account.addAddress(values);
    drawAccountTab();
    toast('Address saved');
  });
  handleForm('#detailsForm', (values) => {
    Account.saveDetails(values);
    Router.render();
    toast('Details saved');
  });
  handleForm('#passwordForm', async (values) => {
    await Account.changePassword(values);
    drawAccountTab();
    toast('Password changed');
  });
  handleForm('#removeForm', async (values) => {
    await Account.remove(values);
    clearPersonalDetails();
    Router.render();
    toast('Your account has been deleted');
  });
}

function overviewTab() {
  const orders = Orders.mine();
  const active = activeOrders();
  const spent = orders.reduce((sum, order) => sum + order.total, 0);
  const tiles = [
    [orders.length, orders.length === 1 ? 'order placed' : 'orders placed'],
    [active.length, 'on the go now'],
    [formatMoney(spent), 'spent with us'],
  ];
  return `
    <div class="stat-tiles">${tiles.map(([value, label]) => `<p><b>${value}</b>${label}</p>`).join('')}</div>
    ${active.length ? `<h2>Happening now</h2><div class="order-list">${active.map((order, i) => orderCard(order, { open: i === 0 })).join('')}</div>` : ''}
    ${orders.length && !active.length ? `<h2>Your last order</h2><div class="order-list">${orderCard(orders[0])}</div>` : ''}
    ${orders.length ? '' : noOrders()}`;
}

const noOrders = () => `
  <div class="empty">${picture('r_restore')}<h2>No orders yet</h2><p>Your orders will show here as soon as you place one.</p>
  <a class="btn" href="#shop">Browse the shop ${icon('arrow')}</a></div>`;

const ORDER_FILTERS = {
  all: ['All', () => true],
  active: ['On the go', (order) => !Orders.progress(order).finished],
  finished: ['Finished', (order) => Orders.progress(order).finished],
};

function ordersTab() {
  const orders = Orders.mine();
  if (!orders.length) return noOrders();
  const shown = orders.filter(ORDER_FILTERS[orderFilter][1]);
  return `
    <div class="chips" role="group" aria-label="Show">${Object.entries(ORDER_FILTERS)
      .map(
        ([id, [label, test]]) =>
          `<button type="button" class="chip" data-do="filterOrders" data-arg="${id}" aria-pressed="${id === orderFilter}">${label} (${orders.filter(test).length})</button>`,
      )
      .join('')}</div>
    <div class="order-list">${shown.map((order) => orderCard(order)).join('') || '<p>Nothing here at the moment.</p>'}</div>`;
}

const areaOptions = (selected = '') =>
  `<option value="">Choose the area</option>${CITIES.map(
    (city) => `
    <optgroup label="${city}">${AREAS.filter((area) => area.city === city)
      .map((area) => `<option ${area.name === selected ? 'selected' : ''}>${area.name}</option>`)
      .join('')}</optgroup>`,
  ).join('')}`;

const addressesTab = () => `
  <div class="account-columns">
    <div><h2>Saved addresses</h2>
      <ul class="address-list">${
        Account.current()
          .addresses.map(
            ({ area, street }, i) => `
          <li>${icon('pin')}<span><b>${escapeHTML(street)}</b>${area}</span><button class="txt" type="button" data-do="removeAddress" data-arg="${i}" aria-label="Remove ${escapeHTML(street)}">Remove</button></li>`,
          )
          .join('') || '<li>No saved addresses yet.</li>'
      }</ul></div>
    <form id="addressForm" class="account-card" novalidate><h2>Add an address</h2>
      <div><label for="area">Area</label><select id="area" name="area">${areaOptions(state.area)}</select></div>
      ${textField('street', 'Street address', 'autocomplete="street-address"')}
      <button class="btn" type="submit">Save address</button><p class="err" role="alert"></p>
    </form>
  </div>`;

function detailsTab() {
  const { name, email, phone } = Account.current();
  const value = (text) => `value="${escapeHTML(text)}"`;
  return `
    <div class="account-columns">
      <form id="detailsForm" class="account-card" novalidate><h2>Your details</h2>
        ${textField('name', 'Full name', `autocomplete="name" ${value(name)}`)}
        ${textField('email', 'Email', `type="email" autocomplete="email" ${value(email)}`)}
        ${textField('phone', 'Phone', `type="tel" autocomplete="tel" ${value(phone)}`)}
        <button class="btn" type="submit">Save details</button><p class="err" role="alert"></p>
      </form>
      <div>
        <form id="passwordForm" class="account-card" novalidate><h2>Change password</h2>
          ${passwordField('oldPassword', 'Current password', 'current-password')}
          ${passwordField('newPassword', 'New password', 'new-password')}
          <button class="btn" type="submit">Change password</button><p class="err" role="alert"></p>
        </form>
        <details class="remove-account"><summary>Delete my account</summary>
          <form id="removeForm" novalidate><p>This removes your details, addresses and order history. It cannot be undone.</p>
            ${passwordField('password', 'Password', 'current-password')}
            <button class="btn danger" type="submit">Delete account</button><p class="err" role="alert"></p>
          </form></details>
      </div>
    </div>`;
}

/* So the next person on a shared phone does not see them */
function clearPersonalDetails() {
  state.form = {};
  state.lastOrder = null;
  saveState();
}

Object.assign(Actions, {
  chooseEntry(form) {
    entryForm = form;
    Router.render();
  },
  /* On links to #account */
  openEntry(form) {
    entryForm = form;
    if (Router.current === 'checkout' && state.cart.length) afterLogin = 'checkout';
  },
  showAccountTab(id) {
    accountTab = id;
    drawAccountTab();
  },
  filterOrders(id) {
    orderFilter = id;
    drawAccountTab();
  },
  removeAddress(index) {
    Account.removeAddress(Number(index));
    drawAccountTab();
  },
  showPassword(id, button) {
    const input = $(`#${id}`, button.closest('form'));
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? 'Hide' : 'Show';
    button.setAttribute('aria-pressed', show);
  },
  forgotPassword: () => toast('Reset links will arrive by email once the shop is connected'),
  logOut() {
    Account.logOut();
    clearPersonalDetails();
    entryForm = 'login';
    Router.render();
    scrollTo({ top: 0, behavior: 'instant' });
    toast('You are logged out');
  },
});
