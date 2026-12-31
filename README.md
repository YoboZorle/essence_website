# Green Essence website

Version 33, 31 December 2026. Products, prices and product photos come from the Green Essence menu.

Plain HTML, CSS and JavaScript. Nothing to install or build to use it: open `index.html`, or upload the whole folder to any web host.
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

## The New Year greeting

Every visit to the home page opens with a burst of fruit and paper (`js/splash.js`, `css/splash.css`). Its words and its first and last day are at the top of `page.html`: `data-splash`, `data-splash-from` and `data-splash-until`. It stops by itself after the last day. Run `tools/build.js` afterwards.

## Sizes and herbs

In `js/data/products.js`, `options` lists sizes or flavours with their own price. `herbs` lists what can be added to a product, each with its own price on top: change names and prices in `herbsAt`, `MOSS_HERBS` and `SHOT_HERBS`. `ask` adds a question the customer answers, such as which fruits they want. Add `stock: 12` to a product to count it down.

## Orders, messages and accounts

Checkout writes the order out as a WhatsApp message to the `whatsapp` number in `js/data/settings.js`. The customer presses send, and the shop confirms the order and the payment in the chat. The contact form works the same way. No server is needed. The message is made in `js/core/orders.js`.

Each browser keeps its own copy of the orders and accounts made in it, passwords only as salted hashes. An account made on a phone is not on that person's computer. Stock, prices and delivery fees are the ones in `js/data/`: the dashboard does not change them.

## Swapping in your own photos

Phones keep pictures they have already loaded, so a changed picture needs a new file name: save it as `img/p_<product id>.v2.webp` (then v3, and so on; 800 x 960 works best) and remove the old file. Then write its width, height and version in `js/data/pictures.js`, such as `[800, 960, 2]`, and remove its credit there if it had one. `img/r_<product id>.webp` is the same product on a clear background.

After adding or replacing any picture, run `python3 tools/small-pictures.py`. It makes the small copies in `img/240`, `img/480` and `img/800` that phones load. It needs Pillow (`pip install pillow`).

## Addresses

Every page has its own address: `/shop`, `/shop/juices`, `/products/restore`, `/gifts`, `/our-story`, `/stores` and so on. They are listed in `js/core/addresses.js`. `/menu` opens the home page exactly at "Everything on the shelf". Old addresses such as `/#shop` still work.

The addresses need a host that serves `shop.html` at `/shop`. `vercel.json` sets this up on Vercel.

## Changing the site

The `.html` files are the fast version that visitors get. They are made from `page.html`, `css/` and `js/`, so do not edit them by hand. Change those files, open `page.html` on a local web server to see the result, then make the fast version again:

```
npm install --no-save esbuild playwright
npx playwright install chromium
node tools/build.js
```

Upload the whole folder. `node tools/build.js --preview file.html` makes the single file used for the claude.ai preview.

## Google, AI search and link previews

- **Live address:** set `address` in `js/data/settings.js`, such as `https://www.example.com`, then run the build. The sitemap, the addresses Google keeps and the pictures in WhatsApp previews are made from it. While it is empty, those three are missing.
- Titles and descriptions are in `js/data/search-info.js`.
- Business facts for search engines (stores, hours, products, prices, questions) are made by `tools/structured-data.js`. Sample prices and customer reviews are left out on purpose.
- Account, checkout and order tracking are kept out of search results.
- The icon is `favicon.ico` and `icons/`. The picture for link previews is `icons/share.jpg`, and `img/share/` has one for each product.

## Speed

Each page carries the look of the site and its own content, so it shows as soon as that one file arrives. `js/boot.js` fits it to the screen. The script then takes over without redrawing what is already there. All scripts are one small file in `site/`. If it or a picture fails on a weak connection, the page asks for it again.

Phones load small copies of each picture, pictures further down wait until they are near, and the list of Nigerian towns loads only when someone shares their location. On Vercel, `vercel.json` lets browsers keep pictures and typefaces for a week and the script for good.

## Shop menu pictures

The Shop menu and "Everything on the shelf" use `img/m_<category id>.webp` (610 x 450, clear background). To change one, give it the next version in the same way.

## Still to confirm

- Not on the menu, so still samples: the Healthy Gifts range and prices, and the cleanse prices (the plain sum of the bottles).
- The Salmon Fish Salad uses the quinoa salad photo, as on the menu. The five special sea moss types share one group photo.
- Stock, delivery areas and fees, and the email address.
- Fruit, cake and background photos are by other people, under the Creative Commons Attribution 2.0 licence, which allows business use as long as the Photo credits page stays.
- The founder's story leaves out the names of illnesses, because food adverts in Nigeria may not claim to prevent, treat or cure disease.
- Bank transfer is the only payment shown at checkout. To offer others, change `PAYMENTS` in `js/pages/checkout.js` and the answer in `js/data/faq.js`.
