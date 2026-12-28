/* Our story. Its photos are img/s_*.webp, portraits that all share one shape (4 by 5). */
const WHY_BUY = [
  ['Real ingredients', 'Fruits, vegetables, herbs and roots. Nothing artificial.'],
  ['Ready for you', 'We wash, peel, press and pack. You just enjoy.'],
  ['Close to you', 'Delivered to your door, or pick up in Lagos or Abuja.'],
];

const CORE_VALUES = ['Love', 'Excellence', 'Compassion', 'Health First'];

/* Two photos side by side slide past each other as the page scrolls: one up, one down */
const storyPhoto = (photo, alt, caption, n) => `
  <figure class="rv" style="--n:${n}"><div class="slides" data-par="${n ? 20 : -20}">
    <div class="photo">${picture(photo, { alt })}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</div></figure>`;

/* The values pass by in one line, with a leaf between them. The second copy joins the ends and is hidden from screen readers. */
const valuesLine = (hidden) =>
  `<ul ${hidden ? 'aria-hidden="true"' : 'aria-label="Our core values"'}>${CORE_VALUES.map((value) => `<li>${value}</li><li class="sign" aria-hidden="true">${icon('leaf')}</li>`).join('')}</ul>`;

Pages.story = {
  title: 'Our story',
  html: () => `
    <section class="story-open"><div class="wrap">
      <div class="story-text"><h1 class="rv">${risingWords('Health begins at the root')}</h1>
        <p class="lead rv">Fresh juices, salads and sea moss that make it easy to feed your body well, every day.</p>
        <a class="btn rv" href="#shop">Shop now ${icon('arrow')}</a></div>
      <div class="slides" data-par="-22">${picture('s_sofa', { alt: 'A woman laughing on a green sofa, holding a tray of Green Essence juices', first: true })}</div>
    </div></section>

    <section class="band"><div class="wrap story-row">
      <div class="story-text rv"><h2>${risingWords('Eating well, made easy')}</h2>
        <ul class="why">${WHY_BUY.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ul>
        <a class="btn" href="#shop">Find your favourite ${icon('arrow')}</a></div>
      ${storyPhoto('s_wow', 'A woman looking down in delight at a tray of juices and a salad', '', 0)}
      ${storyPhoto('s_tray', 'The same woman blowing a kiss beside the tray', '', 1)}
    </div></section>

    <section class="band"><div class="wrap story-row photos-first">
      ${storyPhoto('s_revitalize', 'A smiling customer holding a bottle of Revitalize up to the camera', 'All smiles', 0)}
      ${storyPhoto('s_abuja', 'Two customers in Abuja, each holding a Green Essence bottle', 'Abuja said yes too', 1)}
      <div class="story-text rv"><h2>${risingWords('It started in Lagos. Then it travelled.')}</h2>
        <p>We began in 2017 and opened our Wellness Centre in 2020. Today we are at home in Lagos and Abuja.</p>
        ${deliveryCounter()}
        <a class="btn" href="#locations">See our stores ${icon('arrow')}</a></div>
    </div></section>

    ${reelSection()}

    <section class="aims">
      <article class="tone-leaf rv"><h2>Our vision</h2><p>To help people achieve optimum wellness by switching to a healthy lifestyle and consuming natural wellness solutions.</p></article>
      <article class="tone-mint rv"><h2>Our mission</h2><p>To create alternative health supplements using natural fruits, vegetables, herbs and spices, thereby returning to our roots.</p></article>
    </section>
    <div class="values-line"><div>${valuesLine(false)}${valuesLine(true)}</div></div>

    <section class="band"><div class="wrap story-founder">
      <a class="rv" href="#founder" tabindex="-1" aria-hidden="true">${picture('founder', { shown: 'large' })}</a>
      <div class="rv"><h2>${risingWords('Meet our boss who started it')}</h2>
        <p>Mrs Chiamaka Oragwu Elujoba left accounting to follow a calling. Many know her as The Wellness Healer.</p>
        <a class="btn" href="#founder">Read about her ${icon('arrow')}</a></div>
    </div></section>`,

  start(root) {
    $$('.rail', root).forEach(Motion.rail);
    Reels.start(root);
  },
};
