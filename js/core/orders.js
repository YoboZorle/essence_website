/* Orders and their progress.
   Preview: orders are kept in this browser and the steps move on a timer. When the shop is connected,
   replace the functions in this file with calls to the server. The pages stay as they are. */
const Orders = (() => {
  const saved = savedRecord('ge-orders-1', []);
  const MINUTE = 60 * 1000;

  const STEPS = {
    delivery: [
      { title: 'Order received', text: 'We have your order.' },
      { title: 'Being prepared', text: 'The kitchen is making it fresh.' },
      { title: 'On the way', text: 'A rider has it.' },
      { title: 'Delivered', text: 'Enjoy.' },
    ],
    pickup: [
      { title: 'Order received', text: 'We have your order.' },
      { title: 'Being prepared', text: 'The kitchen is making it fresh.' },
      { title: 'Ready to collect', text: 'It is waiting for you at the store.' },
      { title: 'Collected', text: 'Enjoy.' },
    ],
  };

  /* No letters or numbers that look alike, so it is easy to read out on a call */
  function newNumber() {
    const symbols = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    const random = crypto.getRandomValues(new Uint8Array(6));
    const number = `GE-${[...random].map((byte) => symbols[byte % symbols.length]).join('')}`;
    return saved.get().some((order) => order.number === number) ? newNumber() : number;
  }

  function create(details) {
    const order = { number: newNumber(), placedAt: Date.now(), accountId: Account.current()?.id ?? null, ...details };
    saved.set([order, ...saved.get()]);
    return order;
  }

  /* A cake booked for a later day starts moving shortly before its time */
  function startsAt(order) {
    const booked = order.lines.map((line) => line.cake).find((cake) => cake?.when === 'later');
    if (!booked) return order.placedAt;
    const due = new Date(`${booked.date}T${booked.time}:00+01:00`).getTime();
    return Math.max(order.placedAt, due - SETTINGS.giftMinutes * MINUTE);
  }

  function progress(order) {
    const steps = STEPS[order.mode];
    const minutes = (Date.now() - startsAt(order)) / MINUTE;
    const reached = SETTINGS.previewTrackingMinutes.filter((after) => minutes >= after).length;
    const index = Math.max(0, reached - 1);
    return { steps, index, title: steps[index].title, finished: index === steps.length - 1 };
  }

  return {
    create,
    progress,
    mine: () => saved.get().filter((order) => order.accountId === Account.current()?.id),
    get: (number) => saved.get().find((order) => order.number === number),
    find: (number, phone) =>
      saved.get().find((order) => order.number === number.trim().toUpperCase() && order.phone === cleanPhone(phone)),
    /* Orders placed as a guest join the account that has the same phone number */
    claim: (accountId, phone) =>
      saved.set(
        saved.get().map((order) => (!order.accountId && order.phone === phone ? { ...order, accountId } : order)),
      ),
    removeFor: (accountId) => saved.set(saved.get().filter((order) => order.accountId !== accountId)),
  };
})();
