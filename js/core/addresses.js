/* The address of every page. On the live site each page has its own, such as /shop or /products/restore, so it can be shared
   and found by search engines. In the claude.ai preview, page.html, or a file opened from a folder, the same names follow a #.

   Inside the code a page is known by its short name: "shop", "shop/juices" for a category, "p-restore" for a product, and
   "menu" for the home page opened at Everything on the shelf. Links are written as href="#shop" and changed on the way out. */
const PAGE_PATHS = {
  home: '',
  menu: 'menu',
  shop: 'shop',
  gifts: 'gifts',
  personalise: 'gifts/personalise',
  story: 'our-story',
  founder: 'founder',
  locations: 'stores',
  contact: 'contact',
  faq: 'faq',
  credits: 'photo-credits',
  track: 'track',
  account: 'account',
  checkout: 'checkout',
};
const CATEGORY_PATHS = {
  seamoss: 'sea-moss',
  water: 'alkaline-water',
  spices: 'cooking-spices',
  cakes: 'healthy-gifts',
  stores: 'healthy-store',
};
const MOVED = { cakes: 'gifts' }; // old names that still work

const ROUTE_PATHS = new Map([
  ...Object.entries(PAGE_PATHS),
  ...CATEGORIES.map(({ id }) => [`shop/${id}`, `shop/${CATEGORY_PATHS[id] || id}`]),
  ...PRODUCTS.map(({ id }) => [`p-${id}`, `products/${id}`]),
]);
const PATH_ROUTES = new Map([...ROUTE_PATHS].map(([route, path]) => [path, route]));

const HOSTED = document.documentElement.hasAttribute('data-hosted') && location.protocol.startsWith('http');
/* Pictures and scripts are named from the top of the site, wherever the visitor is */
if (HOSTED && !$('base')) document.head.prepend(Object.assign(document.createElement('base'), { href: '/' }));

const knownRoute = (name) => (ROUTE_PATHS.has(MOVED[name] || name) ? MOVED[name] || name : '');
const linkTo = (route) => (HOSTED ? `/${ROUTE_PATHS.get(route)}` : `#${route}`);
const siteAddress = () => SETTINGS.address || location.origin;

/* The page that an address asks for. An address nobody knows gives "missing" on the live site. */
function routeOf({ pathname, hash }) {
  const named = knownRoute(hash.slice(1));
  if (!HOSTED) return named || 'home';
  return named || PATH_ROUTES.get(pathname.replace(/^\/|\/$|\.html$/g, '')) || 'missing';
}

/* Turns href="#shop" into href="/shop" on the live site */
const withAddresses = (html) =>
  HOSTED
    ? html.replace(/href="#([^"]+)"/g, (link, name) => (knownRoute(name) ? `href="${linkTo(knownRoute(name))}"` : link))
    : html;
