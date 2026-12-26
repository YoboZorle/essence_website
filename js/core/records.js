/* Reads and writes one saved list or object. Falls back to memory when the browser blocks saving. */
function savedRecord(key, initial) {
  let value;
  try {
    value = JSON.parse(localStorage.getItem(key)) ?? initial;
  } catch {
    value = initial;
  }
  return {
    get: () => value,
    set(next) {
      value = next;
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* Kept in memory until the page closes */
      }
    },
  };
}

const cleanPhone = (phone) => phone.replace(/\D/g, '').replace(/^234/, '0');
const NIGERIAN_MOBILE = /^0[789][01]\d{8}$/;
const isPhone = (text) => NIGERIAN_MOBILE.test(cleanPhone(text));
const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
