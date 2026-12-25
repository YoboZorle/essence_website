# Green Essence website

Plain HTML, CSS and JavaScript. Nothing to install or build: open `index.html`, or upload the whole folder to any web host.
Automatic location needs a secure address (`https://`), which every normal host provides.

## Where things are

| Change this | In this file |
| --- | --- |
| Business name, Instagram, cake promise, holidays, categories, functions, occasions | `js/data/settings.js` |
| Products, prices, stock, ingredients | `js/data/products.js` |
| Stores, opening hours, delivery areas and fees | `js/data/places.js` |
| Picture sizes and photo credits | `js/data/pictures.js` |
| Colours and type | `css/base.css` |

- `js/core/` holds shared tools: saved state and cart (`store.js`), automatic location (`location.js`), animation (`motion.js`), windows (`overlays.js`), reusable pieces (`components.js`), button actions (`actions.js`).
- `js/pages/` has one file per page, with the company pages together in `company.js`. `js/app.js` opens the right page and starts the site.
- `css/` matches the pages. Phone and tablet rules are together in `responsive.css`.

## Swapping in your own photos

Replace `img/p_<product id>.webp` (800 x 960 works best) and keep the file name. Then update its size and remove its credit in `js/data/pictures.js`.

## Still samples

Prices, stock, recipes, hours, addresses, delivery areas and fees, the logo mark, and all photos.
The photos are stand-ins under the Creative Commons Attribution 2.0 licence, which allows business use as long as the Photo credits page stays.
Checkout and the contact form do not send anything yet.
# essence_website
