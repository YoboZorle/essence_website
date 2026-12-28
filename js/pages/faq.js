/* Questions and answers. The home page shows a short selection. */
const faqItem = ({ question, answer }) => `
  <details class="question"><summary>${question}${icon('plus')}</summary><div><p>${answer}</p></div></details>`;

Pages.faq = {
  title: 'Questions and answers',
  html: () => `
    <section class="faq-hero"><div class="wrap">
      <h1>${risingWords('Questions, answered')}</h1>
      <div class="search-field"><label for="faqSearch">Search the answers</label><input id="faqSearch" type="search" placeholder="Delivery, gifts, account" autocomplete="off"></div>
    </div></section>
    <section class="faq wrap">
      ${FAQ.map(({ topic, items }) => `<div class="faq-topic"><h2>${topic}</h2><div>${items.map(faqItem).join('')}</div></div>`).join('')}
      <p id="faqNone" hidden>No answer matches that. Try another word, or ask us below.</p>
    </section>
    ${askBand()}`,
  start(root) {
    $('#faqSearch').oninput = (event) => {
      const words = event.target.value.toLowerCase().trim();
      $$('.question', root).forEach((item) => {
        item.hidden = !item.textContent.toLowerCase().includes(words);
        item.open = Boolean(words) && !item.hidden;
      });
      const topics = $$('.faq-topic', root);
      topics.forEach((topic) => {
        topic.hidden = !$('.question:not([hidden])', topic);
      });
      $('#faqNone').hidden = topics.some((topic) => !topic.hidden);
    };
  },
};

const askBand = () => `
  <section class="band meet"><div class="wrap"><p>Still have a question?</p>
    <div class="row">${outsideLink('btn', SETTINGS.whatsapp && whatsappLink(), 'WhatsApp', `${brandIcon('whatsapp')}Chat on WhatsApp`)}
    <a class="btn alt" href="#contact">Send a message</a></div></div></section>`;

const faqSection = () => `
  <section class="band faq-home"><div class="wrap">
    <div>${sectionHead('Good to know')}<a class="btn" href="#faq">All questions ${icon('arrow')}</a></div>
    <div class="rv">${FAQ.flatMap(({ items }) => items)
      .filter((item) => item.home)
      .map(faqItem)
      .join('')}</div>
  </div></section>`;
