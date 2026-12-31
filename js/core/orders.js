/* Orders. An order goes to the shop as a WhatsApp message, written here from the checkout. The customer presses send.
   This browser keeps a copy, so the customer can look back at it, order the same again, or send the message once more. */
const Orders = (() => {
  const saved = savedRecord('ge-orders-1', []);
  const DAY = 24 * 60 * 60 * 1000;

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

  /* One product of an order, with everything the kitchen has to know */
  function lineText(line) {
    const product = findProduct(line.id);
    const kind = product.options ? findOption(product, line.option).name : product.size;
    const extras = line.extras.map(findProduct).filter(Boolean);
    const herbs = findHerbs(product, line.herbs);
    const addons = findAddons(product, line.addons);
    const { cake } = line;
    return [
      `${line.qty} x ${product.name}${kind ? ` (${kind})` : ''}: ${formatMoney(Cart.linePrice(line) * line.qty)}`,
      herbs.length && `Herbs: ${herbs.map(({ name }) => name).join(', ')}`,
      addons.length && `Add-ons: ${addons.map(({ name }) => name).join(', ')}`,
      extras.length && `Plus ${extras.map(({ name }) => name).join(', ')}`,
      line.note && `Note: ${line.note}`,
      cake && (cake.when === 'later' ? `For ${cake.date} at ${cake.time}` : 'As soon as possible'),
      cake?.to && `To: ${cake.to}`,
      cake?.phone && `Their phone: ${cake.phone}`,
      cake?.from && `From: ${cake.from}`,
      cake?.message && `Card: ${cake.message}`,
      cake && (cake.sparklers ? 'With sparklers' : 'No sparklers'),
    ]
      .filter(Boolean)
      .join('\n   ');
  }

  /* The WhatsApp message. Stars make a line bold there. pin is the exact spot, when the customer chose to add it. */
  function message(order, pin = null) {
    const place =
      order.mode === 'pickup' ? `Pickup from ${order.storeName}` : `Delivery to ${order.address}, ${order.area}`;
    return [
      `*Order ${order.number}*`,
      [order.name, order.phone, order.email].filter(Boolean).join(', '),
      [
        place,
        pin && `Map: https://maps.google.com/?q=${pin.lat.toFixed(5)},${pin.lng.toFixed(5)}`,
        order.mode === 'delivery' && order.note && `Note for the rider: ${order.note}`,
      ]
        .filter(Boolean)
        .join('\n'),
      order.lines
        .filter((line) => findProduct(line.id))
        .map(lineText)
        .join('\n'),
      `${order.mode === 'pickup' ? 'Pickup' : 'Delivery'}: ${order.fee ? formatMoney(order.fee) : 'Free'}\n*Total: ${formatMoney(order.total)}*`,
    ].join('\n\n');
  }

  return {
    create,
    message,
    /* The shop confirms and follows up in the chat, so here an order is only recent or past */
    isRecent: (order) => Date.now() - order.placedAt < DAY,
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
