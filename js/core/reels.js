/* Instagram videos, from REELS in js/data/settings.js. Each one is Instagram's own player, framed by css/reels.css so that
   only the video shows, with Instagram's cover and play button. The first click is a click on Instagram's button.
   The players load one after the other, and only when the row comes near the screen, so pages open fast.
   Under each player lies its cover, a link to the post. It shows until the player is ready, or if Instagram is blocked. */
const reelLink = (post) => `https://www.instagram.com/reel/${post}/`;

const reelCard = ({ name, handle, post, cover }) => `
  <figure class="reel">
    <div class="reel-player" data-post="${post}" data-name="${name}">
      <a href="${reelLink(post)}" target="_blank" rel="noopener" aria-label="Watch the video of ${name} on Instagram">
        ${picture(cover, { shown: 'large' })}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5v19l16-9.5z"/></svg></a>
    </div>
    <figcaption><a href="${reelLink(post)}" target="_blank" rel="noopener">${handle.replace('_', '_<wbr>')}</a></figcaption>
  </figure>`;

const reelSection = () => `
  <section class="band reels"><div class="wrap">
    ${sectionHead('Friends of Green Essence')}
    ${carousel(REELS.map(reelCard).join(''), 'Instagram videos')}
  </div></section>`;

const Reels = (() => {
  let blocked = false; // true once the browser refuses Instagram, as in the claude.ai preview
  let playing = null;

  function start(root) {
    const section = $('.reels', root);
    if (!section || !('IntersectionObserver' in window)) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        loadNext($$('.reel-player', section));
      },
      { rootMargin: '1200px 0px' },
    );
    watcher.observe(section);
  }

  function load(player, done = () => {}) {
    const frame = document.createElement('iframe');
    frame.title = `Instagram video of ${player.dataset.name}`;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.scrolling = 'no';
    frame.src = `${reelLink(player.dataset.post)}embed/`;
    frame.addEventListener(
      'load',
      () => {
        if (!blocked) done();
      },
      { once: true },
    );
    player.append(frame);
  }

  function loadNext([player, ...rest]) {
    if (!player?.isConnected || blocked || !navigator.onLine) return;
    if ($('iframe', player)) loadNext(rest);
    else load(player, () => loadNext(rest));
  }

  document.addEventListener('securitypolicyviolation', (event) => {
    if (!event.blockedURI.includes('instagram.com')) return;
    blocked = true;
    $$('.reel-player').forEach((player) => {
      player.classList.remove('ready');
      $('iframe', player)?.remove();
    });
  });

  /* The player speaks up once it is showing. Until then, or if something stops Instagram, the cover stays. */
  addEventListener('message', ({ origin, source }) => {
    if (origin !== 'https://www.instagram.com') return;
    const frame = $$('.reel-player iframe').find((item) => item.contentWindow === source);
    frame?.parentElement.classList.add('ready');
  });

  /* A click on a cover before its player is ready brings that player in at once, instead of leaving the page */
  document.addEventListener('click', (event) => {
    const player = event.target.closest('.reel-player');
    if (!player || blocked || !navigator.onLine) return;
    event.preventDefault();
    player.classList.add('waiting');
    if (!$('iframe', player)) load(player);
  });

  /* One video at a time: when someone clicks another player, the last one goes back to its start.
     A click inside a player cannot be seen from here, only that the player now has the focus. */
  setInterval(() => {
    const frame = document.activeElement;
    if (frame === playing || !frame?.matches('.reel-player iframe')) return;
    if (playing?.isConnected) playing.src = playing.src;
    playing = frame;
  }, 300);

  return { start };
})();
