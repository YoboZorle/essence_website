/* Business settings. The future staff dashboard can replace this file with live data. */
const SETTINGS = {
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
    tone: 'pale',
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
    tone: 'mint',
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

/* DEMO REVIEWS. Each one shows a "Sample review" label on the site.
   To use a real review, replace the words and the name, and change sample to false. */
const REVIEWS = [
  {
    text: 'Restore is my Monday now. It tastes like somebody actually washed and cut the cucumber this morning.',
    name: 'Customer in Lekki',
    bought: 'restore',
    sample: true,
  },
  {
    text: 'I ordered a cake for my sister from outside Nigeria and she sent me the sparkler video before I finished my lunch.',
    name: 'Customer in London',
    bought: 'berry-cake',
    sample: true,
  },
  {
    text: 'Hibiscus the way we had it at home, without all the sugar. My children finished every bottle.',
    name: 'Customer in Wuse',
    bought: 'hibiscus',
    sample: true,
  },
  {
    text: 'The three-day cleanse came labelled and in order, so I never had to think about what to drink next.',
    name: 'Customer in Yaba',
    bought: 'cleanse-3',
    sample: true,
  },
  {
    text: 'The office asked for the cupcake box again. That has never happened with anything I bring to work.',
    name: 'Customer in Maitama',
    bought: 'cupcake-box',
    sample: true,
  },
];
