/* Customer accounts.
   Preview: accounts are kept in this browser only, and passwords are stored as salted hashes, never as text.
   When the shop is connected, replace these functions with calls to the server. The pages stay as they are.
   Every function that can fail throws an Error whose message can be shown to the customer. */
const Account = (() => {
  const accounts = savedRecord('ge-accounts-1', []);
  const session = savedRecord('ge-session-1', null); // id of the person logged in

  const toHex = (bytes) => [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((pair) => parseInt(pair, 16)));

  async function hashPassword(password, saltHex) {
    if (!crypto.subtle) throw new Error('Accounts need a secure (https) address.');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
      'deriveBits',
    ]);
    const settings = { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations: 210000 };
    return toHex(await crypto.subtle.deriveBits(settings, key, 256));
  }

  const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)));
  const byEmail = (email) => accounts.get().find((account) => account.email === email.trim().toLowerCase());
  const current = () => accounts.get().find((account) => account.id === session.get()) ?? null;

  function announce() {
    document.dispatchEvent(new CustomEvent('accountchange'));
  }

  function checkDetails({ name, email, phone }) {
    if (!name.trim()) throw new Error('Add your name.');
    if (!isEmail(email.trim())) throw new Error('Check the email address.');
    if (!isPhone(phone)) throw new Error('Enter a Nigerian mobile number, such as 0803 000 0000.');
  }

  function checkNewPassword(password) {
    if (password.length < SETTINGS.passwordLength) {
      throw new Error(`Use at least ${SETTINGS.passwordLength} characters for the password.`);
    }
  }

  async function checkPassword(account, password) {
    return (await hashPassword(password, account.salt)) === account.hash;
  }

  function change(changes) {
    const { id } = current();
    accounts.set(accounts.get().map((account) => (account.id === id ? { ...account, ...changes } : account)));
    announce();
  }

  async function signUp({ name, email, phone, password }) {
    checkDetails({ name, email, phone });
    checkNewPassword(password);
    if (byEmail(email)) throw new Error('There is already an account with this email. Log in instead.');
    const salt = newSalt();
    const account = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: cleanPhone(phone),
      salt,
      hash: await hashPassword(password, salt),
      addresses: [],
    };
    accounts.set([...accounts.get(), account]);
    session.set(account.id);
    Orders.claim(account.id, account.phone);
    announce();
  }

  async function logIn({ email, password }) {
    const account = byEmail(email);
    if (!account || !(await checkPassword(account, password))) throw new Error('That email and password do not match.');
    session.set(account.id);
    announce();
  }

  function logOut() {
    session.set(null);
    announce();
  }

  function saveDetails({ name, email, phone }) {
    checkDetails({ name, email, phone });
    const other = byEmail(email);
    if (other && other.id !== current().id) throw new Error('Another account already uses this email.');
    change({ name: name.trim(), email: email.trim().toLowerCase(), phone: cleanPhone(phone) });
  }

  async function changePassword({ oldPassword, newPassword }) {
    checkNewPassword(newPassword);
    if (!(await checkPassword(current(), oldPassword))) throw new Error('The current password is not right.');
    const salt = newSalt();
    change({ salt, hash: await hashPassword(newPassword, salt) });
  }

  function addAddress({ area, street }) {
    if (!findArea(area)) throw new Error('Choose the area.');
    if (!street.trim()) throw new Error('Add the street address.');
    const { addresses } = current();
    const known = addresses.some((address) => address.area === area && address.street === street.trim());
    if (!known) change({ addresses: [...addresses, { area, street: street.trim() }] });
  }

  const removeAddress = (index) => change({ addresses: current().addresses.filter((_, i) => i !== index) });

  async function remove({ password }) {
    const account = current();
    if (!(await checkPassword(account, password))) throw new Error('The password is not right.');
    Orders.removeFor(account.id);
    accounts.set(accounts.get().filter((item) => item.id !== account.id));
    logOut();
  }

  return { current, signUp, logIn, logOut, saveDetails, changePassword, addAddress, removeAddress, remove };
})();
