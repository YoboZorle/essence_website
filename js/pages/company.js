/* Our story, Founder, Stores, Contact and Photo credits. */
Pages.story = {
  title: 'Our story',
  html: () => `
    <section class="story-hero">
      <div class="wrap"><h1 class="rv">${risingWords('Food first, always')}</h1>
      <p class="lead rv">${SETTINGS.name} is a Nigerian health and wellness company. We make juices, salads, sea moss, spices and alkaline water for people who want everyday food to do more for them.</p></div>
      ${photoTrio()}
    </section>
    <section class="band"><div class="wrap">${sectionHead('How we got here')}
      <ol class="history">
        <li class="rv"><b>2017</b><p>Chiamaka Oragwu starts Green Essence Healthy Lifestyle in Lagos after noticing how many people around them were unwell.</p></li>
        <li class="rv"><b>2019</b><p>In the press, our founder makes the case for a glass of freshly squeezed juice before every meal.</p></li>
        <li class="rv"><b>2020</b><p>Our third anniversary, marked with the opening of the Green Essence Wellness Centre in Lagos.</p></li>
        <li class="rv"><b>Today</b><p>Juices, wellness shots, salads, sea moss and spices in Lagos and Abuja, and now healthy gifts for celebrating.</p></li>
      </ol></div></section>
    <section class="promise"><div class="wrap">${deliveryCounter()}${freshLine()}</div></section>
    <section class="band values"><div class="wrap">${sectionHead('What we hold on to')}
      <div class="value-grid">${VALUES.map(
        ({ photo, title, text }, i) => `
        <article class="rv" style="--n:${i}"><div data-tilt>${picture(photo)}</div><h3>${title}</h3><p>${text}</p></article>`,
      ).join('')}
      </div></div></section>
    <section class="band meet"><div class="wrap rv"><p>Meet the person who started it.</p><a class="btn" href="#founder">About the founder ${icon('arrow')}</a></div></section>`,
};

const VALUES = [
  { photo: 'f_basil', title: 'Mostly plants', text: 'Fruit, vegetables, roots and leaves lead every recipe.' },
  {
    photo: 'p_turmeric-guard',
    title: 'Close to home',
    text: 'Zobo, ginger, moringa, tigernut and scent leaf, because we grew up on them.',
  },
  { photo: 'p_cupcake-box', title: 'Celebration counts', text: 'Eating well should still include cake and sparklers.' },
  { photo: 'f_cucumber', title: 'Plain labels', text: 'You can read everything that goes in, on every product.' },
];

const FOUNDER_INTERVIEW =
  'https://businessday.ng/health/article/green-essence-seeks-more-plant-based-cure-to-boost-healthy-living-marks-third-anniversary/';

Pages.founder = {
  title: 'Our founder',
  header: 'solid',
  html: () => `
    <section class="founder">
      <div class="founder-photo">${picture('founder', { alt: 'Chiamaka Oragwu, founder of Green Essence, laughing with a hand on the chest', eager: true })}</div>
      <div class="founder-text">
        <h1 class="rv">${risingWords('Chiamaka Oragwu')}</h1>
        <p class="lead rv">Founder of ${SETTINGS.name}, and a health and wellness advocate.</p>
        <blockquote class="rv"><p>“I decided to venture into this when I realised that a lot of people were sick.”</p>
        <cite><a href="${FOUNDER_INTERVIEW}" target="_blank" rel="noopener">BusinessDay interview</a></cite></blockquote>
      </div>
    </section>
    <section class="band"><div class="wrap founder-body">
      <h2 class="rv">${risingWords('Return to your roots')}</h2>
      <div class="rv">
        <p>Chiamaka built Green Essence around a simple habit: look at what you eat and drink before anything else. That means a mostly plant-based plate, less animal protein, regular exercise, and time for your mental health as well.</p>
        <p>It is why the shop looks the way it does. Juice and water come first, salads make a proper meal, and the spices are there so home cooking gets the same care.</p>
        <a class="btn" href="#shop">Shop the range ${icon('arrow')}</a>
      </div></div></section>`,
};

Pages.locations = {
  title: 'Stores',
  html: () => `
    <section class="stores-hero"><div class="wrap two">
      <div class="rv"><h1>${risingWords('Our stores')}</h1><p class="lead">Order ahead and pick up, or have it brought to you anywhere we deliver.</p>
      <button class="btn" type="button" data-do="openAreaPicker">${icon('pin')}Find my area</button></div>
      <figure class="framed">${picture('x_store', { alt: 'Drawing of a Green Essence juice kiosk with a striped awning', eager: true })}<figcaption>Artist’s impression. Your store photos go here.</figcaption></figure>
    </div></section>
    <section class="band"><div class="wrap store-list">${STORES.map(
      (store, i) => `
      <article class="rv tone-${['lime', 'mint'][i % 2]}" style="--n:${i}">
        <p class="hours ${isOpen(store) ? 'yes' : ''}">${isOpen(store) ? `Open now, until ${formatHour(store.close)}` : `Closed now, opens at ${formatHour(store.open)}`}</p>
        <h2>${store.name}</h2><p>${store.address}</p><p>Every day, ${formatHour(store.open)} to ${formatHour(store.close)}</p>
        <button class="btn" type="button" data-do="pickUpFrom" data-arg="${store.id}">Pick up here</button>
      </article>`,
    ).join('')}
    </div></section>
    <section class="band zones"><div class="wrap">${sectionHead('Where we deliver', 'Healthy Gifts are always delivered free.')}
      ${CITIES.map(
        (city) =>
          `<div class="zone rv"><h3>${city}</h3><ul>${AREAS.filter((area) => area.city === city)
            .map(
              (area) => `
        <li><button type="button" data-do="chooseArea" data-arg="${area.name}"><span>${area.name}</span><b>${formatMoney(area.fee)}</b></button></li>`,
            )
            .join('')}</ul></div>`,
      ).join('')}
    </div></section>`,
};

Actions.pickUpFrom = (id) => {
  state.mode = 'pickup';
  state.store = id;
  saveState();
  if (!state.cart.length) toast('Pickup store saved. Add something to your cart.');
  location.hash = state.cart.length ? 'checkout' : 'shop';
};

Pages.contact = {
  title: 'Contact',
  header: 'solid',
  html: () => `
    <section class="contact">
      <div class="contact-photo">${picture('f_limes', { eager: true })}</div>
      <div class="wrap two">
        <div class="contact-text rv"><h1>${risingWords('Talk to us')}</h1><p class="lead">Questions about an order, a big celebration or stocking Green Essence.</p>
          <dl>
            <div><dt>WhatsApp</dt><dd>${outsideLink('txt', SETTINGS.whatsapp && whatsappLink(), 'WhatsApp', SETTINGS.whatsapp ? 'Chat with us' : 'Number to be added')}</dd></div>
            <div><dt>Phone</dt><dd>${SETTINGS.phone ? `<a href="tel:${SETTINGS.phone}">${SETTINGS.phone}</a>` : 'Number to be added'}</dd></div>
            <div><dt>Email</dt><dd>${SETTINGS.email ? `<a href="mailto:${SETTINGS.email}">${SETTINGS.email}</a>` : 'Address to be added'}</dd></div>
            <div><dt>Hours</dt><dd>Every day, ${formatHour(STORES[0].open)} to ${formatHour(STORES[0].close)}</dd></div>
          </dl>
          ${socialLinks()}</div>
        <form id="contactForm" class="panel rv" novalidate>
          <div><label for="contactName">Your name</label><input id="contactName" data-remember="contactName" autocomplete="name"></div>
          <div><label for="contactReply">Email or phone</label><input id="contactReply" data-remember="contactReply" autocomplete="email"></div>
          <div><label for="contactTopic">What is it about?</label><select id="contactTopic" data-remember="contactTopic"><option>An order</option><option>A celebration or bulk order</option><option>Stocking Green Essence</option><option>Something else</option></select></div>
          <div><label for="contactMessage">Message</label><textarea id="contactMessage" rows="5" data-remember="contactMessage"></textarea></div>
          <button class="btn wide" type="submit">Send message</button><p class="err" id="contactNote" role="alert"></p>
        </form>
      </div>
    </section>`,
  start() {
    rememberForm();
    $('#contactForm').onsubmit = (event) => {
      event.preventDefault();
      const missing = $$('#contactForm input, #contactForm textarea').find((field) => !field.value.trim());
      missing?.focus();
      $('#contactNote').textContent = missing
        ? 'Please fill in your name, how to reach you, and a message.'
        : 'This is a preview, so nothing was sent. The form starts delivering messages once the site is connected.';
    };
  },
};

Pages.credits = {
  title: 'Photo credits',
  html: () => `
    <section class="credits wrap">
      <h1>Photo credits</h1>
      <p class="lead">These photos stand in until Green Essence has its own. Each is used under the <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">Creative Commons Attribution 2.0 licence</a>. We cropped them, and cut some out from their backgrounds.</p>
      <ul>${PHOTO_CREDITS.map((photo) => `<li>${picture(PICTURE_SIZES[`p_${photo.used}`] ? `p_${photo.used}` : PICTURE_SIZES[`f_${photo.used}`] ? `f_${photo.used}` : `c_${photo.used}`)}<a href="${photo.link}" target="_blank" rel="noopener">${escapeHTML(photo.by)}</a></li>`).join('')}</ul>
      <p>Pictures of packs, Healthy Stores items and the kiosk were drawn for this website. Town names come from <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a>, under the <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons Attribution 4.0 licence</a>.</p>
    </section>`,
};

/* Keeps what someone has typed if they leave the page and come back */
function rememberForm() {
  $$('[data-remember]').forEach((field) => {
    const key = field.dataset.remember;
    if (state.form[key] != null) field.value = state.form[key];
    field.addEventListener('input', () => {
      state.form[key] = field.value;
      saveState();
    });
  });
}
