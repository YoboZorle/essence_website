/* Makes the fast pages that visitors get, from page.html, css/ and js/. Run it after every change:

     npm install --no-save esbuild playwright
     node tools/build.js                       makes the live site: index.html, shop.html, products/restore.html and so on
     node tools/build.js --preview file.html   makes one file that holds every page, for a place without real addresses

   Each page carries the look of the site and its own content, so it shows as soon as that one file arrives, and search engines
   can read it without running any script. All scripts become one small file, site/site-<code>.js. The code changes with the
   content, so browsers can keep the file for good. */
const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const esbuild = require('esbuild');
const { chromium } = require('playwright');
const structuredData = require('./structured-data.js');

const ROOT = path.join(__dirname, '..');
const PREVIEW = process.argv[2] === '--preview' && process.argv[3];
const PRIVATE = ['personalise', 'account', 'checkout', 'track', 'missing']; // not for search engines
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const small = (code, loader) => esbuild.transformSync(code, { loader, minify: true, charset: 'utf8' }).code.trim();
const quote = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const write = (file, text) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), text);
};

/* The screens that the top of a page has to fill in the preview: phone, tablet, computer */
const SCREENS = [
  { width: 390, height: 950 },
  { width: 820, height: 1200 },
  { width: 1440, height: 950 },
];

const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((request, response) => {
  const file = path.join(ROOT, path.normalize(new URL(request.url, 'http://local').pathname));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': TYPES[path.extname(file).slice(1)] || 'text/plain' });
  response.end(fs.readFileSync(file));
});

/* ---------- these three run inside page.html ---------- */

function draw(route) {
  history.replaceState(null, '', `#${route}`);
  Router.begin();
  scrollTo(0, 0);
}

/* Which elements are below the screen */
const lowElements = (height) =>
  [...document.querySelectorAll('#app *')].map((element) => element.getBoundingClientRect().top > height);

/* The HTML of the page, without what depends on the visitor's screen or the time. low marks elements to leave out. */
function snapshot(low) {
  const app = document.getElementById('app').cloneNode(true);
  const elements = [...app.querySelectorAll('*')];
  const removable = new Set(elements.filter((_, i) => low?.[i]));
  elements.reverse().forEach((element) => {
    // only the last ones of a group go, so that what stays keeps its place
    if (removable.has(element) && !element.nextElementSibling && !element.closest('svg, .giant, .hero'))
      element.remove();
  });
  app.querySelectorAll('.in').forEach((element) => element.classList.remove('in'));
  app.querySelectorAll('[style]').forEach((element) => {
    ['--py', '--pr', '--dx', '--dy', '--k', 'min-width'].forEach((name) => element.style.removeProperty(name));
    if (!element.getAttribute('style')) element.removeAttribute('style');
  });
  app.querySelectorAll('.giant span, .rail').forEach((element) => element.removeAttribute('style'));
  app
    .querySelectorAll('canvas')
    .forEach((canvas) => ['width', 'height'].forEach((name) => canvas.removeAttribute(name)));
  app.querySelectorAll('[data-count]').forEach((element) => {
    element.textContent = `${SETTINGS.deliveries.toLocaleString('en-NG')}+`;
  });
  app.querySelectorAll('.store-row span').forEach((line) => (line.innerHTML = '&nbsp;'));
  app.querySelectorAll('.hours').forEach((hours) => {
    hours.className = 'hours';
    hours.innerHTML = '&nbsp;';
  });
  const { classList } = document.body;
  const top = classList.contains('dark-top') ? 'on-dark' : classList.contains('solid-top') ? 'solid' : '';
  return { html: app.innerHTML, page: app.dataset.page, top };
}

/* /menu opens at the shelf, so the pictures of the shelf come first there and the ones above it wait */
function shelfFirst(html) {
  const from = html.indexOf('<section class="band shelf-band"');
  const to = html.indexOf('</section>', from);
  const later = html.slice(0, from).replace(/<img (loading="lazy" |fetchpriority="\w+" )*/g, '<img loading="lazy" fetchpriority="low" ');
  return later + html.slice(from, to).replaceAll('<img loading="lazy"', '<img') + html.slice(to);
}

const tidy = (html) => html.replace(/>\s+</g, '> <').replace(/\s{2,}/g, ' ');

async function visit(work) {
  await new Promise((ready) => server.listen(0, ready));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: SCREENS[0], reducedMotion: 'reduce' });
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto(`http://localhost:${server.address().port}/page.html`);
  const result = await work(page);
  await browser.close();
  server.close();
  return result;
}

/* ---------- what every page shares ---------- */
function sharedParts() {
  const source = read('page.html');
  const css = [...source.matchAll(/<link rel="stylesheet" href="(.*?)"/g)].map(([, file]) => read(file)).join('\n');
  const scripts = [...source.matchAll(/<script src="(.*?)"/g)]
    .map(([, file]) => file)
    .filter((file) => !['js/boot.js', 'js/splash.js'].includes(file));
  const code = small(scripts.map(read).join('\n'), 'js');
  const name = `site/site-${crypto.createHash('sha256').update(code).digest('hex').slice(0, 10)}.js`;
  write(name, code);
  const shell = source
    .replace(/\s*<!--(?!.*noscript)[\s\S]*?-->/g, '')
    .replace(/\s*<link rel="stylesheet".*?>/g, '')
    .replace(/\s*<script src=".*?"><\/script>/g, '')
    .replace(/\n\s+/g, '\n');
  const head = `<link rel="preload" href="fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/reddit-sans.woff2" as="font" type="font/woff2" crossorigin>
<script>${small(read('js/retry.js'), 'js')}</script>
<script defer src="${name}" onerror="fetchAgain(this)"></script>
<style>${small(css, 'css').replaceAll('../', '')}</style>`;
  return { shell, head, boot: `<script>${small(read('js/boot.js'), 'js')}</script>`, splash: `<script>${small(read('js/splash.js'), 'js')}</script>` };
}

/* Replaces one exact piece of the page, and stops if page.html no longer has it */
function put(page, old, fresh) {
  if (!(old instanceof RegExp ? old.test(page) : page.includes(old))) throw new Error(`page.html no longer has ${old}`);
  return page.replace(old, () => fresh);
}
const withIcon = (page, icon) => put(page, 'data-do="closeNav"></a>', `data-do="closeNav">${icon}</a>`);

/* ---------- the live site ---------- */
async function buildSite() {
  const { shell, head, boot, splash } = sharedParts();
  const site = await visit(async (page) => {
    const paths = await page.evaluate(() => [...ROUTE_PATHS]);
    const address = await page.evaluate(() => SETTINGS.address.replace(/\/$/, ''));
    const icon = await page.evaluate(() => icon('user'));
    const [menu, foot] = await page.evaluate(() => ['#shopMenu', '#foot'].map((box) => $(box).innerHTML));
    const pages = [];
    for (const [route, file] of [...paths, ['missing', '404']]) {
      await page.evaluate(draw, route === 'missing' ? 'home' : route);
      if (route === 'missing')
        await page.evaluate(() => {
          $('#app').innerHTML = Pages.missing.html();
          $('#app').dataset.page = 'missing';
        });
      pages.push({
        route,
        file,
        ...(await page.evaluate(snapshot, null)),
        info: await page.evaluate((name) => pageInfo(name), route),
        data: PRIVATE.includes(route)
          ? null
          : await page.evaluate(`(${structuredData})(${JSON.stringify(route)}, ${JSON.stringify(address)})`),
      });
    }
    const menuPage = pages.find(({ route }) => route === 'menu');
    menuPage.html = shelfFirst(menuPage.html);
    return { paths: new Map(paths), address, icon, menu, foot, pages };
  });

  const { paths, address } = site;
  const linked = (html) =>
    tidy(html).replace(/href="#([^"]+)"/g, (link, route) => (paths.has(route) ? `href="/${paths.get(route)}"` : link));

  for (const { route, file, html, page: name, top, info, data } of site.pages) {
    const url = `${address}/${paths.get(route) ?? ''}`;
    const picture = route.startsWith('p-') ? `img/share/${route.slice(2)}.jpg` : 'icons/share.jpg';
    const about = [
      `<title>${quote(info.title)}</title>`,
      `<meta name="description" content="${quote(info.description)}">`,
      PRIVATE.includes(route)
        ? '<meta name="robots" content="noindex">'
        : '<meta name="robots" content="max-image-preview:large">',
      `<meta property="og:site_name" content="Green Essence">`,
      `<meta property="og:type" content="${route.startsWith('p-') ? 'product' : 'website'}">`,
      `<meta property="og:locale" content="en_NG">`,
      `<meta property="og:title" content="${quote(info.title)}">`,
      `<meta property="og:description" content="${quote(info.description)}">`,
      // these need the full live address
      address && route !== 'missing' && `<link rel="canonical" href="${url}">`,
      address && `<meta property="og:url" content="${url}">`,
      address && `<meta property="og:image" content="${address}/${picture}">`,
      address &&
        route.startsWith('p-') === false &&
        '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
      '<meta name="twitter:card" content="summary_large_image">',
      data && `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
    ].filter(Boolean);

    let page = linked(withIcon(shell, site.icon)).replace(/> </g, '>\n<');
    page = put(page, '<html\nlang="en"', `<html\nlang="en-NG" data-hosted="${route}"`);
    page = put(page, /<meta\s+name="claude:search"[^>]*>/, '');
    page = put(page, /<meta\s+name="description"[^>]*>/, '');
    page = put(page, /<title>.*?<\/title>/, `${file ? '<base href="/">\n' : ''}${about.join('\n')}`);
    page = put(page, '</head>', `${head}\n</head>`);
    page = put(page, '<body>', `<body${top ? ` class="${top === 'solid' ? 'solid-top' : 'dark-top'}"` : ''}>`);
    page = put(
      page,
      '<main id="app" tabindex="-1"></main>',
      `<main id="app" tabindex="-1" data-page="${name}">${linked(html)}</main>`,
    );
    page = put(page, '<div id="shopMenu"></div>', `<div id="shopMenu">${linked(site.menu)}</div>`);
    page = put(page, '<footer id="foot"></footer>', `<footer id="foot">${linked(site.foot)}</footer>\n${boot}${splash}`);
    page = page.replace(
      new RegExp(`(<nav id="nav"[\\s\\S]*?)<a href="/${paths.get(name)}"`),
      `$1<a aria-current="page" href="/${paths.get(name)}"`,
    );
    page = put(page, /<!doctype html>/i, '<!doctype html>\n<!-- Made by tools/build.js. Do not edit this file. -->');
    write(`${file || 'index'}.html`, page);
  }

  const open = site.pages.filter(({ route }) => !PRIVATE.includes(route));
  const map = open.map(({ route }) => `  <url><loc>${address}/${paths.get(route)}</loc></url>`).join('\n');
  if (address)
    write(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${map}\n</urlset>\n`,
    );
  write(
    'robots.txt',
    `# Search engines and AI assistants are welcome.\nUser-agent: *\nAllow: /\n${address ? `\nSitemap: ${address}/sitemap.xml\n` : ''}`,
  );
  console.log(
    site.pages.length,
    'pages',
    address || 'NO LIVE ADDRESS in js/data/settings.js: no sitemap, canonical links or preview pictures',
  );
}

/* ---------- the preview: one file with the top of every page ---------- */
async function buildPreview(target) {
  const { shell, head, boot, splash } = sharedParts();
  const { icon, templates } = await visit(async (page) => {
    const routes = await page.evaluate(() => [...ROUTE_PATHS.keys()].filter((route) => route !== 'menu'));
    const parts = [];
    for (const route of routes) {
      let low = null;
      for (const screen of SCREENS) {
        await page.setViewportSize(screen);
        await page.evaluate(draw, route);
        const here = await page.evaluate(lowElements, screen.height);
        low = low ? low.map((value, i) => value && here[i]) : here;
      }
      const { html, page: name, top } = await page.evaluate(snapshot, low);
      const { title } = await page.evaluate((name) => pageInfo(name), route);
      parts.push(
        `<template data-first="${route}" data-page="${name}" data-top="${top}" data-title="${quote(title)}">${tidy(html)}</template><script>FirstScreen.show()</script>`,
      );
    }
    return { icon: await page.evaluate(() => icon('user')), templates: parts.join('\n') };
  });
  let page = withIcon(shell, icon);
  page = page.replace(/<link rel="(icon|apple-touch-icon|manifest)".*?>\n/g, '');
  page = put(page, '</head>', `${head}\n</head>`);
  page = put(page, '</body>', `${boot}${splash}\n${templates}\n</body>`);
  fs.writeFileSync(target, page);
  console.log(target, page.length);
}

(PREVIEW ? buildPreview(path.resolve(PREVIEW)) : buildSite()).catch((error) => {
  console.error(error);
  process.exit(1);
});
