/* What Google, AI search and link previews say about each page: its title and one or two plain sentences. */
const PAGE_INFO = {
  home: [
    'Green Essence | Fresh juice and healthy gifts in Lagos and Abuja',
    'Cold-pressed juice, wellness shots, smoothies, salads, sea moss and healthy gifts from Green Essence Healthy Lifestyle. Delivery or pickup in Lagos and Abuja, Nigeria.',
  ],
  menu: [
    'Menu: juices, shots, smoothies, salads and gifts | Green Essence',
    'The full Green Essence menu: cold-pressed juices, wellness shots, smoothies, salads, sea moss, alkaline water, cooking spices, cleanses and healthy gifts.',
  ],
  shop: [
    'Shop fresh juice, smoothies, salads and sea moss | Green Essence',
    'Shop everything Green Essence makes, with prices in naira and every ingredient listed. Delivery or pickup in Lagos and Abuja.',
  ],
  gifts: [
    'Healthy birthday cakes and gift boxes | Green Essence',
    `Send a healthy cake or wellness box from ${formatMoney(SETTINGS.giftFrom)}, with free delivery and free sparklers in Lagos and Abuja.`,
  ],
  story: [
    'Our story | Green Essence Healthy Lifestyle, Nigeria',
    `Green Essence began in Lagos in ${SETTINGS.since} and now serves Lagos and Abuja. Read our story, vision, mission and values.`,
  ],
  founder: [
    'Mrs Chiamaka Oragwu Elujoba, founder and CEO | Green Essence',
    'Meet Mrs Chiamaka Oragwu Elujoba, founder and CEO of Green Essence Healthy Lifestyle, widely known as The Wellness Healer.',
  ],
  locations: [
    'Stores in Lekki, Lagos and Wuse 2, Abuja | Green Essence',
    `Find Green Essence in Ikate, Lekki, Lagos and Wuse 2, Abuja. Open ${openingHours(STORES[0])}. See addresses, directions and delivery areas.`,
  ],
  contact: [
    'Contact and WhatsApp | Green Essence',
    `Call or WhatsApp Green Essence on ${STORES[0].phones.join(' or ')}, or send us a message about an order or an event.`,
  ],
  faq: [
    'Ordering, delivery and ingredients: your questions | Green Essence',
    'Answers about ordering, payment, delivery and pickup in Lagos and Abuja, ingredients, allergies, cleanses and healthy gifts.',
  ],
  credits: [
    'Photo credits | Green Essence',
    'The photographers behind some of the pictures on the Green Essence website.',
  ],
  track: [
    'Track an order | Green Essence',
    'Enter your order number and phone number to follow your Green Essence order.',
  ],
  account: ['My account | Green Essence', 'Log in or sign up to see your Green Essence orders and saved addresses.'],
  checkout: ['Checkout | Green Essence', 'Choose delivery or pickup and finish your Green Essence order.'],
  missing: ['Page not found | Green Essence', 'This page is not here. Browse the Green Essence shop instead.'],
};

/* One line for each shop category, shown at the top of its page as well */
const CATEGORY_LINES = {
  juices: 'Cold-pressed juices in 500ml bottles, with every ingredient listed.',
  shots: 'Small, strong shots of ginger, turmeric, beetroot, aloe vera and more.',
  smoothies: 'Thick smoothies with strawberry, blueberry, banana and avocado.',
  salads: 'Chicken, shrimp, salmon, quinoa, fruit and vegetable salads, and easy healthy meals.',
  seamoss: 'Sea moss gel, plain or with soursop, dates, strawberry and herbs.',
  water: 'Alkaline water in large dispenser bottles or packs of twelve.',
  spices: 'Natural cooking spices for stews, rice, soups and marinades, with no MSG.',
  cleanses: 'Juice cleanses for one, three or five days.',
  cakes: 'Healthy cakes and wellness boxes, delivered free with sparklers.',
  stores: 'Good things for your home and body.',
};

function pageInfo(route) {
  const where = 'Order from Green Essence for delivery or pickup in Lagos and Abuja.';
  if (route.startsWith('shop/')) {
    const { id, name } = findCategory(route.slice(5));
    return { title: `${name} in Lagos and Abuja | Green Essence`, description: `${CATEGORY_LINES[id]} ${where}` };
  }
  if (route.startsWith('p-')) {
    const product = findProduct(route.slice(2));
    const made = product.made
      .filter((item) => item !== 'And more')
      .join(', ')
      .toLowerCase();
    const facts = [product.text, made && product.cat !== 'stores' && `Made with ${made}.`, where].filter(Boolean);
    return {
      title: `${product.name} | ${findCategory(product.cat).name} | Green Essence`,
      description: facts.join(' '),
    };
  }
  const [title, description] = PAGE_INFO[route];
  return { title, description };
}
