/* Shown on the live site for an address that does not exist */
Pages.missing = {
  html: () => `
    <section class="done"><div class="empty">${picture('c_grapefruit')}<h1>We cannot find that page</h1><p>It may have moved. Everything we make is in the shop.</p>
      <a class="btn" href="#shop">Browse the shop ${icon('arrow')}</a></div></section>`,
};
