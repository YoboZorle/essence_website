/* Our story. Its photos are img/s_*.webp, portraits that all share one shape (4 by 5). */
const WHY_BUY = [
  ['Real ingredients', 'Fruits, vegetables, herbs and roots. Nothing artificial.'],
  ['Ready for you', 'We wash, peel, press and pack. You just enjoy.'],
  ['Close to you', 'Delivered to your door, or pick up from our store in Lagos.'],
];

const CORE_VALUES = ['Love', 'Excellence', 'Compassion', 'Health First'];

const FOUNDER_INTERVIEW =
  'https://businessday.ng/health/article/green-essence-seeks-more-plant-based-cure-to-boost-healthy-living-marks-third-anniversary/';

const PROGRAMME_STEPS = [
  'One-to-one consultations',
  'Lifestyle assessment',
  'Nutrition guidance',
  'Your own meal plan',
  'A plan for changing habits',
];

/* Two photos side by side slide past each other as the page scrolls: one up, one down */
const storyPhoto = (photo, alt, caption, n) => `
  <figure class="rv" style="--n:${n}"><div class="slides" data-par="${n ? 20 : -20}">
    <div class="photo">${picture(photo, { alt })}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</div></figure>`;

/* The values pass by in one line, with a leaf between them. The second copy joins the ends and is hidden from screen readers. */
const valuesLine = (hidden) =>
  `<ul ${hidden ? 'aria-hidden="true"' : 'aria-label="Our core values"'}>${CORE_VALUES.map((value) => `<li>${value}</li><li class="sign" aria-hidden="true">${icon('leaf')}</li>`).join('')}</ul>`;

Pages.story = {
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
      ${storyPhoto('s_customers', 'Two customers, each holding a Green Essence bottle', 'Better together', 1)}
      <div class="story-text rv"><h2>${risingWords('It started in Lagos. Then it travelled.')}</h2>
        <p>We began in 2017 and opened our Wellness Centre in 2020. Today we deliver across Lagos.</p>
        ${deliveryCounter()}
        <a class="btn" href="#locations">See our store ${icon('arrow')}</a></div>
    </div></section>

    ${reelSection()}

    <section class="aims">
      <article class="tone-leaf rv"><h2>Our vision</h2><p>To help people achieve optimum wellness by switching to a healthy lifestyle and consuming natural wellness solutions.</p></article>
      <article class="tone-mint rv"><h2>Our mission</h2><p>To create alternative health supplements using natural fruits, vegetables, herbs and spices, thereby returning to our roots.</p></article>
    </section>
    <div class="values-line"><div>${valuesLine(false)}${valuesLine(true)}</div></div>

    <section class="band" id="founder"><div class="wrap story-founder">
      <div class="rv">${picture('founder', { shown: 'large', alt: 'Chiamaka Oragwu Elujoba, founder of Green Essence, laughing with a hand on the chest' })}</div>
      <div class="rv"><h2>${risingWords('Meet our boss who started it')}</h2>
        <h3>Mrs Chiamaka Oragwu Elujoba</h3>
        <p class="founder-role">Founder and CEO, widely known as The Wellness Healer</p>
        <p>She spent nearly a decade in accounting before she followed her calling into health and wellness.</p>
        <p>Since then she has worked with people facing many different health challenges. It has deepened her commitment to guidance that is personal, and to teaching people how to live well.</p>
        <blockquote><p>“I decided to venture into this when I realised that a lot of people were sick.”</p>
        <cite><a href="${FOUNDER_INTERVIEW}" target="_blank" rel="noopener">BusinessDay interview</a></cite></blockquote></div>
    </div></section>
    <section class="band programme"><div class="wrap founder-body">
      <div class="rv"><h2>${risingWords('The Wellness Healing Programme')}</h2>
        <p>Personal guidance to help you understand your health and build habits that last, alongside the care of your doctor.</p>
        <button class="btn" type="button" data-do="askProgramme">Ask about the programme ${icon('arrow')}</button></div>
      <ol class="rv">${PROGRAMME_STEPS.map((step) => `<li>${step}</li>`).join('')}</ol>
    </div></section>`,

  start(root) {
    $$('.rail', root).forEach(Motion.rail);
    Reels.start(root);
  },
};

/* Opens the contact page with the subject already chosen */
Actions.askProgramme = () => {
  Object.assign(state.form, {
    contactTopic: 'Wellness Healing Programme',
    contactMessage: 'I would like to know more about the Wellness Healing Programme.\n',
  });
  saveState();
  openPage('contact');
};
