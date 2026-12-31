/* Frequently asked questions. Answers use the settings, so prices and times stay in step.
   home: true also shows the question on the home page. */
const FAQ = [
  {
    topic: 'Ordering and payment',
    items: [
      {
        question: 'How do I place an order?',
        home: true,
        answer:
          'Add what you like to your cart, open the cart and go to checkout. Choose delivery or pickup, add your details and tap Order on WhatsApp. WhatsApp opens with your order written out: press send, and we confirm it. You do not need an account.',
      },
      {
        question: 'Do I need an account?',
        answer:
          'No. An account is useful if you order often from the same phone or computer: it keeps your order history, saves your addresses, and lets you order the same things again in one tap.',
      },
      {
        question: 'How can I pay?',
        answer: 'By bank transfer. We send you the account number on WhatsApp when we confirm your order.',
      },
      {
        question: 'Can you make a juice just for me?',
        answer:
          'Yes. Choose <a href="#p-special-order">Special Order Juice</a> and tell us which fruits you would like. We press it for you.',
      },
    ],
  },
  {
    topic: 'Delivery and pickup',
    items: [
      {
        question: 'Where do you deliver?',
        home: true,
        answer: `We deliver in ${CITIES.join(' and ')}. The site finds your area from your location, or you can choose it yourself, and shows the fee at checkout.`,
      },
      {
        question: 'How do I track my order?',
        home: true,
        answer:
          'We keep you posted in your WhatsApp chat with us. To see what you ordered, open <a href="#track">Track an order</a> on the same phone or computer.',
      },
      {
        question: 'When are you open?',
        answer: `Our store is open ${openingHours(STORES[0])}. We are closed on Sundays.`,
      },
      {
        question: 'Can I pick up my order instead?',
        answer: 'Yes. Choose Pickup at checkout and collect it from our store in Lekki. Pickup is always free.',
      },
      {
        question: 'What happens to my location?',
        answer:
          'It is used on your own phone or computer to find the nearest delivery area. We save the name of the area, never your exact position. At checkout you can choose to add your exact spot to your order for the rider.',
      },
    ],
  },
  {
    topic: 'Our food',
    items: [
      {
        question: 'Do you use preservatives or anything artificial?',
        home: true,
        answer: 'No. We use fruits, vegetables, roots and leaves, with nothing artificial and no preservatives.',
      },
      {
        question: 'How do I know what is in a product?',
        answer:
          'Every product page lists its ingredients. In the <a href="#shop">shop</a>, choose List to read the ingredients of everything at once.',
      },
      {
        question: 'What if I have an allergy?',
        answer:
          'Read the ingredients on the product page first, and <a href="#contact">ask us</a> before you order if you are not sure. Some products contain nuts, seeds, dairy, egg, fish, shellfish or wheat.',
      },
      {
        question: 'Are cleanses right for everyone?',
        answer:
          'No. Speak to a doctor first if you are pregnant, breastfeeding, diabetic or on medication. Our products are food, not medicine.',
      },
    ],
  },
  {
    topic: 'Healthy Gifts',
    items: [
      {
        question: 'How fast are Healthy Gifts?',
        home: true,
        answer: `Under ${SETTINGS.giftMinutes} minutes while we are open. You can also pick a day and time in advance.`,
      },
      {
        question: 'What do gifts cost?',
        answer: `Gifts start from ${formatMoney(SETTINGS.giftFrom)}. Delivery and sparklers are free. We plan luxury gifts and special orders with you on WhatsApp.`,
      },
      {
        question: 'Can I send a gift to someone else?',
        answer:
          'Yes. Add their name and your message while you <a href="#gifts">personalise the gift</a>, then enter their address at checkout.',
      },
    ],
  },
];
