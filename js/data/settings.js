/* Business settings. The future staff dashboard can replace this file with live data. */
const SETTINGS = {
  /* The live address, such as https://www.example.com with no slash at the end. After changing it, run tools/build.js: link
     previews, the sitemap and the addresses that Google keeps are made from it. */
  address: 'https://www.greenessencehl.com',
  name: 'Green Essence Healthy Lifestyle',
  currency: '₦',
  timezone: 'Africa/Lagos',
  since: 2017,
  deliveries: 100000,
  customers: 6700,
  /* whatsapp is the number behind every WhatsApp button: digits only, with the country code. Store numbers are in places.js */
  whatsapp: '2349036620019',
  email: '',
  passwordLength: 8,
  /* Preview only: minutes after ordering when each tracking step lights up. The real shop sets steps from the dashboard. */
  previewTrackingMinutes: [0, 1, 2, 4],
  giftMinutes: 50,
  giftFrom: 23500,
  lowStock: 6,
  holidays: [], // e.g. '2027-01-01' closes every store and stops deliveries on that date
};

/* tone picks one of the green and white colour pairs in css/base.css */
const CATEGORIES = [
  { id: 'juices', name: 'Juices', photo: 'g_juices', tone: 'lime' },
  { id: 'shots', name: 'Wellness shots', photo: 'g_shots', tone: 'pale' },
  { id: 'smoothies', name: 'Smoothies', photo: 'p_strawberry-smoothie', tone: 'mint' },
  { id: 'salads', name: 'Salads and meals', photo: 'g_salads', tone: 'pale' },
  { id: 'seamoss', name: 'Sea moss', photo: 'g_moss', tone: 'lime' },
  { id: 'water', name: 'Alkaline water', photo: 'p_alkaline-bottles', tone: 'pale' },
  { id: 'spices', name: 'Cooking spices', photo: 'g_spices', tone: 'mint' },
  { id: 'cleanses', name: 'Cleanses', photo: 'g_shelf', tone: 'lime' },
  { id: 'cakes', name: 'Healthy Gifts', photo: 'p_berry-cake', tone: 'pale' },
  { id: 'stores', name: 'Healthy Store', photo: 'g_store', tone: 'mint' }, // things for the home and body
];

/* The shop opens on Hot Picks, the first of its tabs */
const SHOP_TABS = [{ id: 'all', name: 'Hot Picks' }, ...CATEGORIES];

const FUNCTIONS = [
  { id: 'energy', name: 'Energy', line: 'Ginger, citrus and natural fruit sugars for the middle of the day.' },
  { id: 'focus', name: 'Focus', line: 'Lighter, greener choices for a desk day.' },
  { id: 'immunity', name: 'Immunity', line: 'Built around vitamin C fruit, ginger and turmeric.' },
  { id: 'hydration', name: 'Hydration', line: 'Water first, then the fruit that is mostly water.' },
  { id: 'skin', name: 'Skin care', line: 'Carrot, mango, citrus and sea moss, eaten and sipped.' },
  { id: 'antioxidant', name: 'Antioxidant', line: 'The deep reds and purples: hibiscus, berries and purple cabbage.' },
  { id: 'blood', name: 'Blood', line: 'Beetroot, moringa and dark leaves.' },
  { id: 'vegan', name: 'Vegan', line: 'No dairy, no eggs, no honey.' },
];

/* Words people type that are not on our labels, and what to look for instead */
const SEARCH_WORDS = {
  zobo: 'hibiscus',
  sobolo: 'hibiscus',
  tired: 'energy',
  strength: 'energy',
  glow: 'skin',
  beauty: 'skin',
  immune: 'immunity',
  detox: 'cleanse',
  anniversary: 'gift',
  thirsty: 'hydration',
  thirst: 'hydration',
};

/* The juices that take turns in the opening scene of the home page */
const HERO_JUICES = [
  {
    id: 'restore',
    words: ['Restore', 'Greens'],
    glass: 'r_restore',
    tone: 'lime',
    fruit: ['c_spinach', 'c_apple', 'c_cucumber-slice', 'c_cucumber-slice', 'c_spinach', 'c_apple'],
  },
  {
    id: 'hibiscus',
    words: ['Hibiscus', 'Clove'],
    glass: 'r_hibiscus',
    tone: 'hibiscus',
    fruit: [
      'c_hibiscus-flower',
      'c_pineapple',
      'c_hibiscus-flower',
      'c_hibiscus-flower',
      'c_pineapple',
      'c_hibiscus-flower',
    ],
  },
  {
    id: 'awakening',
    words: ['Awakening', 'Mango'],
    glass: 'r_awakening',
    tone: 'mango',
    fruit: ['c_mango-cut', 'c_mango', 'c_mango-cut', 'c_mango', 'c_mango-cut', 'c_mango'],
  },
  {
    id: 'roots',
    words: ['Roots', 'Ginger'],
    glass: 'r_roots',
    tone: 'white',
    fruit: ['c_carrots-cut', 'c_apple', 'c_pineapple', 'c_carrots-cut', 'c_apple', 'c_carrots-cut'],
  },
];

const OCCASIONS = [
  {
    id: 'birthday',
    name: 'Birthday',
    picks: ['berry-cake', 'mango-cake', 'cocoa-cake'],
    message: 'Happy birthday!',
    line: 'A full cake, a message and sparklers ready to light.',
  },
  {
    id: 'bestie',
    name: 'Bestie',
    picks: ['bento-pack', 'berry-cake', 'cupcake-box'],
    message: 'To my favourite person',
    line: 'Small enough for two, with juice so you can call it lunch.',
  },
  {
    id: 'family',
    name: 'Family',
    picks: ['carrot-cake', 'mango-cake', 'wellness-box'],
    message: 'With love from all of us',
    line: 'Cakes that go round the table, sweetened with fruit and dates.',
  },
  {
    id: 'coworker',
    name: 'Co-worker',
    picks: ['cupcake-box', 'bento-pack', 'carrot-cake'],
    message: 'From the whole team',
    line: 'Easy to share at a desk.',
  },
  {
    id: 'boss',
    name: 'Boss',
    picks: ['wellness-box', 'cocoa-cake', 'berry-cake'],
    message: 'Thank you for everything',
    line: 'Generous without being too much.',
  },
];

/* Leave link empty until the page exists. It then shows as "to be added". */
const SOCIALS = [
  { id: 'instagram', name: 'Instagram', link: 'https://www.instagram.com/greenessence_hl/' },
  { id: 'facebook', name: 'Facebook', link: '' },
  { id: 'tiktok', name: 'TikTok', link: '' },
  { id: 'x', name: 'X', link: '' },
];

/* Instagram videos on the home page and Our story, in this order. handle is the text under the video.
   cover is the picture from Instagram, in img. It shows while the video loads, and wherever Instagram is not allowed. */
const REELS = [
  { name: 'Bambam', handle: '@bammybestowed', post: 'DBBluTTMnXi', cover: 'v_bambam' },
  { name: 'Skuki Peeshaun', handle: '@skukipeeshaun', post: 'DXoV4G9t8X-', cover: 'v_skuki' },
  { name: 'Niyola', handle: '@niyola', post: 'Dbl2QrVMnec', cover: 'v_niyola' },
  { name: 'a customer', handle: '@greenessence_cookingspices', post: 'C2ZegYLIsxu', cover: 'v_customer' },
];

/* Testimonials from real customers, confirmed by Green Essence on 28 December 2026. role is the line under the name. */
const REVIEWS = [
  {
    text: "Switching to Green Essence completely changed my daily routine. I used to struggle to find products that didn't feel heavy or synthetic, but their formulas are light, clean, and genuinely effective. You can tell real care goes into every ingredient.",
    name: 'Amaka O.',
    role: 'Verified Buyer',
  },
  {
    text: 'I was skeptical at first, but after three weeks of consistent use, the difference is undeniable. Green Essence delivers on its promises without harsh additives. It has easily become a staple in my home.',
    name: 'Chinedu K.',
    role: 'Loyal Customer',
  },
  {
    text: 'What drew me to Green Essence was their commitment to sustainability, and what kept me was the quality. Knowing I can support a brand that cares about the environment while getting top-tier results makes every order feel worthwhile.',
    name: 'Sarah M.',
    role: 'Eco-Conscious Shopper',
  },
  {
    text: 'From browsing the website to unboxing my order, the entire experience with Green Essence was seamless. My package arrived right on time, neatly packed, and the customer support team was so helpful when I had questions about which product to pick.',
    name: 'Tunde A.',
    role: 'First-Time Customer',
  },
  {
    text: 'Having sensitive skin means I usually have to test everything cautiously, but Green Essence has been a breath of fresh air. Zero irritation, soothing natural scents, and gentle enough for everyday use. I recommend them to everyone I know.',
    name: 'Zainab B.',
    role: 'Verified Buyer',
  },
  {
    text: 'A little goes a very long way with Green Essence. Not only are the products thoughtfully crafted, but they also last much longer than anything else I have tried. Truly worth every kobo.',
    name: 'David E.',
    role: 'Repeat Customer',
  },
];
