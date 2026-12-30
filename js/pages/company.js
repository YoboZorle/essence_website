/* Founder, Stores, Contact and Photo credits. */
const FOUNDER_INTERVIEW =
  'https://businessday.ng/health/article/green-essence-seeks-more-plant-based-cure-to-boost-healthy-living-marks-third-anniversary/';

const PROGRAMME_STEPS = [
  'One-to-one consultations',
  'Lifestyle assessment',
  'Nutrition guidance',
  'Your own meal plan',
  'A plan for changing habits',
];

Pages.founder = {
  header: 'solid',
  html: () => `
    <section class="founder">
      <div class="founder-photo">${picture('founder', { alt: 'Chiamaka Oragwu Elujoba, founder of Green Essence, laughing with a hand on the chest', eager: true })}</div>
      <div class="founder-text">
        <p class="rv">Founder and CEO</p>
        <h1 class="rv">${risingWords('Mrs Chiamaka Oragwu Elujoba')}</h1>
        <p class="lead rv">Widely known as The Wellness Healer.</p>
        <blockquote class="rv"><p>“I decided to venture into this when I realised that a lot of people were sick.”</p>
        <cite><a href="${FOUNDER_INTERVIEW}" target="_blank" rel="noopener">BusinessDay interview</a></cite></blockquote>
      </div>
    </section>
    <section class="band"><div class="wrap founder-body">
      <h2 class="rv">${risingWords('From balancing books to balanced lives')}</h2>
      <div class="rv">
        <p>Chiamaka spent nearly a decade in accounting before she followed her calling into health and wellness.</p>
        <p>Since then she has worked with people facing many different health challenges. It has deepened her commitment to guidance that is personal, and to teaching people how to live well.</p>
      </div></div></section>
    <section class="band programme"><div class="wrap founder-body">
      <div class="rv"><h2>${risingWords('The Wellness Healing Programme')}</h2>
        <p>Personal guidance to help you understand your health and build habits that last, alongside the care of your doctor.</p>
        <button class="btn" type="button" data-do="askProgramme">Ask about the programme ${icon('arrow')}</button></div>
      <ol class="rv">${PROGRAMME_STEPS.map((step) => `<li>${step}</li>`).join('')}</ol>
    </div></section>`,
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

Pages.locations = {
  html: () => `
    <section class="stores-hero"><div class="wrap two">
      <div class="rv"><h1>${risingWords('Our store')}</h1><p class="lead">Order ahead and pick up, or have it brought to you anywhere we deliver.</p>
      <button class="btn" type="button" data-do="openAreaPicker">${icon('pin')}Find my area</button></div>
      <figure class="framed">${picture('x_counter', { alt: 'Two bright green chairs at a wooden counter by the window, with potted plants', first: true })}</figure>
    </div></section>
    <section class="band"><div class="wrap store-list">${STORES.map(
      (store, i) => `
      <article class="rv tone-${['lime', 'mint'][i % 2]}" style="--n:${i}">
        <p class="hours ${isOpen(store) ? 'yes' : ''}">${openingLine(store)}</p>
        <h2>${store.name}</h2><p>${store.address}</p><p>${openingHours(store)}</p>
        ${store.phones.length ? `<p class="store-phones">Phone and WhatsApp<br>${phoneLinks(store.phones)}</p>` : ''}
        <div class="row"><button class="btn" type="button" data-do="pickUpFrom" data-arg="${store.id}">Pick up here</button>
        <a class="txt" href="${directionsLink(store)}" target="_blank" rel="noopener">Get directions</a></div>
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
  openPage(state.cart.length ? 'checkout' : 'shop');
};

const CONTACT_PHONES = STORES.flatMap((store) => store.phones);

Pages.contact = {
  header: 'solid',
  html: () => `
    <section class="contact">
      <div class="contact-photo">${picture('g_shelf', { eager: true })}</div>
      <div class="wrap two">
        <div class="contact-text rv"><h1>${risingWords('Talk to us')}</h1><p class="lead">Questions about an order, a big celebration or stocking Green Essence.</p>
          <dl>
            <div><dt>WhatsApp</dt><dd>${whatsappLinks(CONTACT_PHONES)}</dd></div>
            <div><dt>Phone</dt><dd>${phoneLinks(CONTACT_PHONES)}</dd></div>
            <div><dt>Email</dt><dd>${SETTINGS.email ? `<a href="mailto:${SETTINGS.email}">${SETTINGS.email}</a>` : 'Address to be added'}</dd></div>
            <div><dt>Hours</dt><dd>${openingHours(STORES[0])}</dd></div>
            ${STORES.map((store) => `<div><dt>${store.city}</dt><dd>${store.address}</dd></div>`).join('')}
          </dl>
          ${socialLinks()}</div>
        <form id="contactForm" class="panel rv" novalidate>
          <div><label for="contactName">Your name</label><input id="contactName" data-remember="contactName" autocomplete="name"></div>
          <div><label for="contactReply">Email or phone</label><input id="contactReply" data-remember="contactReply" autocomplete="email"></div>
          <div><label for="contactTopic">What is it about?</label><select id="contactTopic" data-remember="contactTopic"><option>An order</option><option>A celebration or bulk order</option><option>Wellness Healing Programme</option><option>Stocking Green Essence</option><option>Something else</option></select></div>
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
      if (missing) {
        $('#contactNote').textContent = 'Please fill in your name, how to reach you, and a message.';
        return;
      }
      const read = (id) => $(`#${id}`).value.trim();
      const text = `${read('contactTopic')}\n\n${read('contactMessage')}\n\n${read('contactName')}, ${read('contactReply')}`;
      $('#contactNote').textContent = 'WhatsApp opens with your message ready. Press send there.';
      window.open(whatsappLink(text), '_blank', 'noopener');
    };
  },
};

Pages.credits = {
  html: () => `
    <section class="credits wrap">
      <h1>Photo credits</h1>
      <p class="lead">Product photos are by Green Essence. The fruit, gift and background photos below come from other photographers, and each is used under the <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">Creative Commons Attribution 2.0 licence</a>. We cropped them, and cut some out from their backgrounds.</p>
      <ul>${PHOTO_CREDITS.map((photo) => `<li>${picture(PICTURE_SIZES[`p_${photo.used}`] ? `p_${photo.used}` : PICTURE_SIZES[`f_${photo.used}`] ? `f_${photo.used}` : `c_${photo.used}`)}<a href="${photo.link}" target="_blank" rel="noopener">${escapeHTML(photo.by)}</a></li>`).join('')}</ul>
      <p>The cakes on their own and the kiosk were drawn for this website. Town names come from <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a>, under the <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons Attribution 4.0 licence</a>.</p>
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
