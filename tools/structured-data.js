/* Business facts in the form search engines read (schema.org), for one page. tools/build.js runs this inside page.html, so it
   uses the same data as the site. It only states what the site itself shows. Prices that are still samples are left out,
   and so are customer reviews, because Google does not allow a business to mark up reviews of itself. */
module.exports = function structuredData(route, address) {
  const at = (path) => `${address}/${path}`;
  const link = (name) => at(ROUTE_PATHS.get(name));
  const business = { '@id': at('#business') };
  const SAMPLE_PRICES = ['cakes', 'cleanses'];

  const organization = {
    '@type': 'Organization',
    ...business,
    name: SETTINGS.name,
    alternateName: 'Green Essence',
    url: at(''),
    logo: at('icons/app-512.png'),
    foundingDate: String(SETTINGS.since),
    founder: { '@type': 'Person', name: 'Chiamaka Oragwu Elujoba', jobTitle: 'Founder and CEO', url: link('founder') },
    areaServed: CITIES.map((name) => ({ '@type': 'City', name })),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: `+${SETTINGS.whatsapp}`,
      areaServed: 'NG',
      availableLanguage: 'English',
    },
    sameAs: SOCIALS.map((item) => item.link).filter(Boolean),
  };

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const stores = STORES.map((store) => ({
    '@type': 'FoodEstablishment',
    '@id': at(`#${store.id}`),
    name: store.name,
    url: link('locations'),
    image: at('icons/share.jpg'),
    parentOrganization: business,
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.address.replace(/, (Lekki, )?(Lagos|Abuja)( \d+)?$/, ''),
      addressLocality: store.city === 'Lagos' ? 'Lekki' : 'Abuja',
      addressRegion: store.city === 'Lagos' ? 'Lagos' : 'Federal Capital Territory',
      ...(store.address.match(/\d{6}$/) && { postalCode: store.address.match(/\d{6}$/)[0] }),
      addressCountry: 'NG',
    },
    ...(store.phones.length && { telephone: `+${fullNumber(store.phones[0])}` }),
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: DAYS.filter((_, day) => !CLOSED_DAYS.includes(day)),
      opens: clockTime(store.open),
      closes: clockTime(store.close),
    },
    hasMenu: link('menu'),
  }));

  const trail = (...steps) => ({
    '@type': 'BreadcrumbList',
    itemListElement: steps.map(([name, step], i) => ({ '@type': 'ListItem', position: i + 1, name, item: link(step) })),
  });

  const plain = (html) => html.replace(/<[^>]+>/g, '');
  const facts = [];
  if (route === 'home') {
    facts.push(
      { '@type': 'WebSite', name: 'Green Essence', alternateName: SETTINGS.name, url: at('') },
      organization,
      ...stores,
    );
  } else if (route === 'locations' || route === 'contact') facts.push(organization, ...stores);
  else if (route === 'founder' || route === 'story') facts.push(organization);
  else if (route === 'faq') {
    facts.push({
      '@type': 'FAQPage',
      mainEntity: FAQ.flatMap(({ items }) => items).map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: plain(answer) },
      })),
    });
  } else if (route.startsWith('shop/')) {
    const category = findCategory(route.slice(5));
    const items = PRODUCTS.filter((product) => product.cat === category.id);
    facts.push(trail(['Shop', 'shop'], [category.name, route]), {
      '@type': 'ItemList',
      name: category.name,
      itemListElement: items.map((product, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: product.name,
        url: link(`p-${product.id}`),
      })),
    });
  } else if (route.startsWith('p-')) {
    const product = findProduct(route.slice(2));
    const category = findCategory(product.cat);
    const prices = product.options?.map((option) => option.price) || [product.price];
    const money = { priceCurrency: 'NGN', url: link(route), seller: business };
    const offers =
      new Set(prices).size > 1
        ? {
            '@type': 'AggregateOffer',
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            ...money,
          }
        : { '@type': 'Offer', price: prices[0], ...money };
    facts.push(trail(['Shop', 'shop'], [category.name, `shop/${category.id}`], [product.name, route]), {
      '@type': 'Product',
      name: product.name,
      description: product.text,
      image: at(`img/share/${product.id}.jpg`),
      url: link(route),
      category: category.name,
      brand: { '@type': 'Brand', name: 'Green Essence' },
      ...(!product.preorder && !SAMPLE_PRICES.includes(product.cat) && { offers }),
    });
  }
  return facts.length ? { '@context': 'https://schema.org', '@graph': facts } : null;
};
