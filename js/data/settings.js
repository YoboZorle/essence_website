/* Business settings. The future staff dashboard can replace this file with live data. */
const SETTINGS = {
  name: 'Green Essence Healthy Lifestyle',
  currency: '₦',
  timezone: 'Africa/Lagos',
  since: 2017,
  deliveries: 100000,
  customers: 6700,
  /* Fill these in and every button, footer and page updates. whatsapp: digits only, such as 2348030000000 */
  phone: '',
  whatsapp: '',
  email: '',
  passwordLength: 8,
  /* Preview only: minutes after ordering when each tracking step lights up. The real shop sets steps from the dashboard. */
  previewTrackingMinutes: [0, 1, 2, 4],
  cakeMinutes: 50,
  cakeFrom: 23500,
  packSize: 6,
  packDiscount: 0.1,
  lowStock: 6,
  holidays: [], // e.g. '2027-01-01' closes every store on that date
};

/* tone picks one of the green and white colour pairs in css/base.css */
const CATEGORIES = [
  { id: 'juices', name: 'Juices', photo: 'f_pour', tone: 'lime' },
  { id: 'shots', name: 'Wellness shots', photo: 'p_beet-boost', tone: 'pale' },
  { id: 'salads', name: 'Salads', photo: 'f_almond', tone: 'mint' },
  { id: 'water', name: 'Alkaline water', photo: 'p_alkaline-pack', tone: 'pale' },
  { id: 'seamoss', name: 'Sea moss', photo: 'p_moss-original', tone: 'lime' },
  { id: 'spices', name: 'Cooking spices', photo: 'p_suya-spice', tone: 'mint' },
  { id: 'cleanses', name: 'Cleanses', photo: 'p_cleanse-1', tone: 'lime' },
  { id: 'cakes', name: 'Cakes and gifts', photo: 'p_berry-cake', tone: 'pale' },
  { id: 'stores', name: 'Healthy Stores', photo: 'f_stores', tone: 'mint' }, // things for the home and body
];

/* The shop opens on Hot Picks. It leads the category tabs and the Shop menu. */
const SHOP_TABS = [{ id: 'all', name: 'Hot Picks', photo: 'f_smoothies' }, ...CATEGORIES];

const FUNCTIONS = [
  {
    id: 'energy',
    name: 'Energy',
    photo: 'f_carrot-glass',
    line: 'Ginger, citrus and natural fruit sugars for the middle of the day.',
  },
  { id: 'focus', name: 'Focus', photo: 'f_garden-glass', line: 'Lighter, greener choices for a desk day.' },
  { id: 'immunity', name: 'Immunity', photo: 'f_oranges', line: 'Built around vitamin C fruit, ginger and turmeric.' },
  {
    id: 'hydration',
    name: 'Hydration',
    photo: 'f_cucumber',
    line: 'Water first, then the fruit that is mostly water.',
  },
  { id: 'skin', name: 'Skin care', photo: 'f_avocado', line: 'Carrot, hibiscus and sea moss, eaten and sipped.' },
  {
    id: 'antioxidant',
    name: 'Antioxidant',
    photo: 'f_smoothies',
    line: 'The deep reds and purples: zobo, berries and beet.',
  },
  { id: 'blood', name: 'Blood', photo: 'p_beet-vital', line: 'Beetroot, moringa and dark leaves.' },
  { id: 'vegan', name: 'Vegan', photo: 'f_basil', line: 'No dairy, no eggs, no honey.' },
];

/* The juices that take turns in the opening scene of the home page */
const HERO_JUICES = [
  {
    id: 'green-reset',
    words: ['Green', 'Reset'],
    glass: 'c_green',
    tone: 'lime',
    fruit: ['c_cucumber-slice', 'c_apple', 'c_mint', 'c_lime', 'c_cucumber-slice', 'c_apple'],
  },
  {
    id: 'zobo-glow',
    words: ['Zobo', 'Glow'],
    glass: 'c_zobo',
    tone: 'pale',
    fruit: ['c_hibiscus', 'c_pineapple', 'c_mint', 'c_hibiscus', 'c_mint', 'c_lime'],
  },
  {
    id: 'sunrise-carrot',
    words: ['Sunrise', 'Carrot'],
    glass: 'c_carrot-juice',
    tone: 'mint',
    fruit: ['c_grapefruit', 'c_carrots-cut', 'c_mint', 'c_lime', 'c_mint', 'c_grapefruit'],
  },
  {
    id: 'pineapple-ginger',
    words: ['Pineapple', 'Ginger'],
    glass: 'c_pineapple-juice',
    tone: 'white',
    fruit: ['c_mint', 'c_pineapple', 'c_lime', 'c_mango-cut', 'c_mint', 'c_lime'],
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

/* DEMO REVIEWS. Each one shows a "Sample review" label on the site.
   To use a real review, replace the words and the name, and change sample to false. */
const REVIEWS = [
  {
    text: 'The Green Reset is my Monday now. It tastes like somebody actually washed and cut the cucumber this morning.',
    name: 'Customer in Lekki',
    bought: 'green-reset',
    sample: true,
  },
  {
    text: 'I ordered a cake for my sister from outside Nigeria and she sent me the sparkler video before I finished my lunch.',
    name: 'Customer in London',
    bought: 'berry-cake',
    sample: true,
  },
  {
    text: 'Zobo the way we had it at home, without all the sugar. My children finished the pack of six.',
    name: 'Customer in Wuse',
    bought: 'zobo-glow',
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
