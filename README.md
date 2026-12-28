# Green Essence website

Version 9, 28 December 2026.

Plain HTML, CSS and JavaScript. Nothing to install or build: open `index.html`, or upload the whole folder to any web host.
Automatic location needs a secure address (`https://`), which every normal host provides. It cannot run inside the
claude.ai preview, which does not let pages read a location. To test it, open `index.html` in Chrome, or put the
folder on an https address. Delivery areas and fees are in `js/data/places.js`. Town names for all of Nigeria are in `js/data/nigeria.js`.

## Where things are

| Change this | In this file |
| --- | --- |
| Business name, WhatsApp number, phone, email, social links, deliveries figure, gift promise, holidays, categories, functions, occasions | `js/data/settings.js` |
| Products, prices, stock, ingredients | `js/data/products.js` |
| Stores, opening hours, delivery areas and fees | `js/data/places.js` |
| Reviews (the demo ones carry a "Sample review" label), number of customers | `js/data/settings.js` |
| Order of the home page | `Pages.home` in `js/pages/home.js` |
| Questions and answers | `js/data/faq.js` |
| Picture sizes and photo credits | `js/data/pictures.js` |
| Colours and type | `css/base.css` |

- `js/core/` holds shared tools: saved state and cart (`store.js`), automatic location (`location.js`), animation (`motion.js`), windows (`overlays.js`), reusable pieces (`components.js`), button actions (`actions.js`), customer accounts (`account.js`), orders and tracking (`orders.js`).
- `js/pages/` has one file per page, with the company pages together in `company.js`. `js/app.js` opens the right page and starts the site.
- `css/` matches the pages. Phone and tablet rules are together in `responsive.css`.

## Adding WhatsApp and social links

In `js/data/settings.js`, put the WhatsApp number in `whatsapp` as digits with the country code (for example `2348030000000`) and paste each link in `SOCIALS`. Every button on the site picks them up. Until then they appear faded and say the link is on its way.

## Accounts and orders

This version has no server. Accounts and orders are saved in the visitor's own browser, passwords only as salted hashes, and order steps move on a timer (`previewTrackingMinutes` in the settings). It shows how everything works, but it is not ready for real customers. To go live, replace the functions in `js/core/account.js` and `js/core/orders.js` with calls to a server. The pages do not need to change.

## Swapping in your own photos

Replace `img/p_<product id>.webp` (800 x 960 works best) and keep the file name. Then update its size and remove its credit in `js/data/pictures.js`.

## Shop menu pictures

The Shop menu and "Everything on the shelf" use `img/m_<category id>.webp` (610 x 450, clear background). Replace a file and keep its name to change a picture.

## Still samples

Prices (Healthy Stores included), stock, reviews, recipes, hours, addresses, delivery areas and fees, the logo mark, and all photos except the founder portrait.
The photos are stand-ins under the Creative Commons Attribution 2.0 licence, which allows business use as long as the Photo credits page stays.
Checkout, tracking and the contact form do not reach the shop yet.
