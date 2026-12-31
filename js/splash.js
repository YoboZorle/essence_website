/* A greeting that bursts open every time someone lands on the home page. Its words and dates are in <html data-...> of page.html,
   so it can start before anything else has loaded. To use it for another day, change them there. app.js plays it again when a
   visitor comes back to the home page from another page. */
window.NewYear ??= (() => {
  const { splash: name, splashFrom: from, splashUntil: until } = document.documentElement.dataset;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRUIT = ['mango-cut', 'hibiscus-flower', 'spinach', 'cucumber-slice', 'apple', 'lime'];
  const PIECES = ['#d5ec8c', '#ffdc85', '#f7a8b4', '#ffffff', '#2e8b3d', '#ffb21f'];

  function play() {
    const today = new Date(Date.now() + 3600000).toISOString().slice(0, 10); // the date in Lagos
    if (!name || today < from || today > until || document.querySelector('.splash')) return;
    const splash = document.createElement('div');
    splash.className = 'splash';
    splash.setAttribute('role', 'dialog');
    splash.setAttribute('aria-label', `${name}. Welcome to Green Essence`);
    const fruit = [...FRUIT, ...FRUIT].map((item, i) => {
      const angle = (i / 12) * 2 * Math.PI + 0.26;
      const spot = `--x:${Math.cos(angle).toFixed(2)};--y:${Math.sin(angle).toFixed(2)};--n:${i % 5}`;
      return `<img src="img/240/c_${item}.webp" alt="" style="${spot}">`;
    });
    const words = name.split(' ').map((word, i) => `<span style="--n:${i}">${word}</span>`);
    splash.innerHTML = `<canvas></canvas>${fruit.join('')}
    <div><p>${words.join(' ')}</p><b>Welcome to Green Essence</b><button type="button">Start the year fresh</button></div>`;
    document.body.append(splash);
    document.documentElement.classList.add('splashing');

    let open = true;
    function close() {
      if (!open) return;
      open = false;
      removeEventListener('keydown', close);
      document.documentElement.classList.remove('splashing');
      if (splash.contains(document.activeElement)) document.getElementById('app').focus({ preventScroll: true });
      document.dispatchEvent(new CustomEvent('splashend'));
      splash.classList.add('away');
      setTimeout(() => splash.remove(), 700);
    }
    splash.addEventListener('click', close);
    addEventListener('keydown', close);
    splash.querySelector('button').focus({ preventScroll: true });
    setTimeout(close, 5200);
    if (calm) return;

    /* Paper thrown from the middle in three bursts */
    const canvas = splash.querySelector('canvas');
    const pen = canvas.getContext('2d');
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    const reach = Math.hypot(canvas.width, canvas.height);
    let paper = [];
    const burst = (x, y, count) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * 2 * Math.PI;
        const speed = reach * (0.004 + Math.random() * 0.017);
        paper.push({
          x: x * canvas.width,
          y: y * canvas.height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: (5 + Math.random() * 8) * ratio,
          turn: Math.random() * 6,
          spin: (Math.random() - 0.5) * 0.35,
          round: Math.random() < 0.3,
          colour: PIECES[i % PIECES.length],
        });
      }
    };
    const amount = innerWidth < 700 ? 90 : 170;
    burst(0.5, 0.5, amount);
    setTimeout(() => burst(0.2, 0.3, amount / 2), 700);
    setTimeout(() => burst(0.8, 0.3, amount / 2), 1100);

    let last = performance.now();
    requestAnimationFrame(function draw(now) {
      if (!splash.isConnected) return;
      const step = Math.min(3, (now - last) / 16.7);
      last = now;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      paper = paper.filter(({ y }) => y < canvas.height + 40);
      for (const piece of paper) {
        piece.vx *= 0.965 ** step;
        piece.vy = piece.vy * 0.965 ** step + 0.13 * ratio * step;
        piece.x += piece.vx * step;
        piece.y += piece.vy * step;
        piece.turn += piece.spin * step;
        pen.save();
        pen.translate(piece.x, piece.y);
        pen.rotate(piece.turn);
        pen.fillStyle = piece.colour;
        pen.beginPath();
        if (piece.round) pen.arc(0, 0, piece.size / 2, 0, 7);
        else
          pen.rect(
            -piece.size / 2,
            -piece.size / 3,
            piece.size,
            (piece.size / 1.5) * Math.abs(Math.cos(piece.turn * 1.7)),
          );
        pen.fill();
        pen.restore();
      }
      requestAnimationFrame(draw);
    });
  }
  return { play };
})();

{
  const { hosted } = document.documentElement.dataset; // set when every page has its own address
  const atHome = () => (hosted ? location.pathname === '/' && !location.hash : /^#?(home)?$/.test(location.hash));
  if (atHome()) NewYear.play();
  /* Back from another website, when the browser shows the page as it was left */
  addEventListener('pageshow', ({ persisted }) => persisted && atHome() && NewYear.play());
}
