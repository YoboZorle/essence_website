# Green Essence website

Version 20, 28 December 2026. Products, prices and product photos come from the Green Essence menu.

Plain HTML, CSS and JavaScript. Nothing to install or build: open `index.html`, or upload the whole folder to any web host.
Automatic location needs a secure address (`https://`), which every normal host provides. It cannot run inside the
claude.ai preview, which does not let pages read a location. To test it, open `index.html` in Chrome, or put the
folder on an https address. Delivery areas and fees are in `js/data/places.js`. Town names for all of Nigeria are in `js/data/nigeria.js`.

## Where things are

| Change this | In this file |
| --- | --- |
| Business name, WhatsApp number, phone, email, social links, deliveries figure, gift promise, holidays, categories, functions, occasions | `js/data/settings.js` |
| Products, prices, stock, ingredients | `js/data/products.js` |
| Store addresses and phone numbers, opening days and hours, delivery areas and fees | `js/data/places.js` |
| Our story, vision, mission and values | `js/pages/story.js`, with its look in `css/story.css` |
| The founder and the Wellness Healing Programme | `Pages.founder` in `js/pages/company.js` |
| Words the search understands, such as zobo for hibiscus | `SEARCH_WORDS` in `js/data/settings.js` |
| Testimonials, number of customers | `js/data/settings.js` |
| Instagram videos: name, handle, post and cover picture | `REELS` in `js/data/settings.js` |
| Order of the home page | `Pages.home` in `js/pages/home.js` |
| Questions and answers | `js/data/faq.js` |
| Picture sizes and photo credits | `js/data/pictures.js` |
| Colours and type | `css/base.css` |

- `js/core/` holds shared tools: saved state and cart (`store.js`), automatic location (`location.js`), animation (`motion.js`), windows (`overlays.js`), reusable pieces (`components.js`), button actions (`actions.js`), customer accounts (`account.js`), orders and tracking (`orders.js`).
- `js/pages/` has one file per page, with the company pages together in `company.js`. `js/app.js` opens the right page and starts the site.
- `css/` matches the pages. Phone and tablet rules are together in `responsive.css`.

## WhatsApp and social links

Every WhatsApp button uses `whatsapp` in `js/data/settings.js`: digits only, with the country code. Paste each social link in `SOCIALS` in the same file. Until a link is there, its button appears faded and says it is on its way.

## Instagram videos

Each video is Instagram's own player, framed so that only the video shows: Instagram's cover and play button. One click plays it in place. If Instagram ever moves its layout, adjust `--bar` in `css/reels.css`. The players load only when the row comes near the screen. A video plays only while its post is public and its owner allows embedding. To add one, put a line in `REELS`: `post` is the code in its Instagram link, and `cover` is a picture in `img`. The cover shows while the player loads. Where Instagram is not allowed, such as the claude.ai preview, the cover stays and opens the post on Instagram.

## Sizes, herbs and pre-orders

In `js/data/products.js`, `options` lists sizes or herb choices with their own price. `ask` adds a question the customer answers, such as which fruits they want. `preorder: true` shows a product without letting anyone buy it: remove that line from Electrify, and add its `options`, once its prices are confirmed. Add `stock: 12` to a product to count it down.

## Accounts and orders

This version has no server. Accounts and orders are saved in the visitor's own browser, passwords only as salted hashes, and order steps move on a timer (`previewTrackingMinutes` in the settings). It shows how everything works, but it is not ready for real customers. To go live, replace the functions in `js/core/account.js` and `js/core/orders.js` with calls to a server. The pages do not need to change.

## Swapping in your own photos

Replace `img/p_<product id>.webp` (800 x 960 works best) and keep the file name. Then update its size in `js/data/pictures.js`, and remove its credit there if it had one. `img/r_<product id>.webp` is the same product on a clear background.

After adding or replacing any picture, run `python3 tools/small-pictures.py`. It makes the small copies in `img/240`, `img/480` and `img/800` that phones load. It needs Pillow (`pip install pillow`).

## Speed

Phones load small copies of each picture, pictures further down wait until they are near, the opening bottle and the typefaces are fetched first, and the list of Nigerian towns loads only when someone shares their location. On Vercel, `vercel.json` lets browsers keep pictures and typefaces for a week, so give a changed picture a new name if it must show at once. On another host, turn on compression (gzip or Brotli) and set the same.

## Shop menu pictures

The Shop menu and "Everything on the shelf" use `img/m_<category id>.webp` (610 x 450, clear background). Replace a file and keep its name to change a picture.

## Still to confirm

- Not on the menu, so still samples: the Healthy Gifts range and prices, and the cleanse prices (the plain sum of the bottles).
- The Salmon Fish Salad uses the quinoa salad photo, as on the menu. The five special sea moss types share one group photo.
- Stock, delivery areas and fees, a phone number for Abuja, and the email address.
- Fruit, cake and background photos are by other people, under the Creative Commons Attribution 2.0 licence, which allows business use as long as the Photo credits page stays.
- The founder's story leaves out the names of illnesses, because food adverts in Nigeria may not claim to prevent, treat or cure disease.
- Checkout, tracking and the contact form do not reach the shop yet.
