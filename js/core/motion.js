/* Motion: scroll parallax, reveal on view, tilt, magnetic buttons, sparklers, fly to cart.
   Everything is transform or opacity, and all of it is off under prefers-reduced-motion,
   except the delivery count, which only changes its number. */
const Motion = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  let par = [],
    countIO = null,
    pins = [],
    ticking = false,
    lastY = 0,
    viewIO = null,
    stops = [];

  function frame() {
    ticking = false;
    const vh = innerHeight,
      y = scrollY;
    for (const p of par) {
      const r = p.host.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) continue;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      p.el.style.setProperty('--py', (c * p.k * 4).toFixed(1) + 'px');
      if (p.spin) p.el.style.setProperty('--pr', (c * p.spin).toFixed(1) + 'deg');
    }
    for (const p of pins) {
      const r = p.el.getBoundingClientRect(),
        t = clamp(-r.top / Math.max(1, r.height - vh));
      if (t !== p.t) {
        p.t = t;
        p.fn(t, p.el);
      }
    }
    const head = document.getElementById('top');
    head.classList.toggle('solid', y > 8);
    if (Math.abs(y - lastY) > 6) {
      head.classList.toggle('up', y > lastY && y > 300 && !document.body.classList.contains('nav'));
      lastY = y;
    }
  }
  const tick = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  };
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);

  function mount(root) {
    stops.forEach((f) => f());
    stops = [];
    par = calm
      ? []
      : $$('[data-par]', root).map((el) => ({
          el,
          k: +el.dataset.par,
          spin: +el.dataset.spin || 0,
          host: el.closest('section') || el,
        }));
    pins = [];
    viewIO?.disconnect();
    const items = $$('.rv', root);
    if (calm || !('IntersectionObserver' in window)) items.forEach((e) => e.classList.add('in'));
    else {
      viewIO = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('in');
              viewIO.unobserve(e.target);
            }
          }),
        { rootMargin: '0px 0px -8% 0px' },
      );
      items.forEach((e) => viewIO.observe(e));
    }
    countIO?.disconnect();
    $$('[data-count]', root).forEach(countUp);
    tick();
  }

  /* Counts from 0 to data-count whenever the number comes fully into view. It writes plain text, so it runs the
     same way in every browser. While a window or the location bar covers the number, it waits and
     then starts again. */
  function countUp(element) {
    if (!('IntersectionObserver' in window)) return;
    const total = +element.dataset.count;
    const write = (value) => {
      element.textContent = `${Math.round(value).toLocaleString('en-NG')}+`;
    };
    const covered = () => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return document.elementFromPoint(left + width / 2, top + height / 2) !== element;
    };
    element.style.minWidth = `${Math.ceil(element.getBoundingClientRect().width)}px`; // so the line does not move
    let run = 0; // goes up when the number leaves the screen, which ends a count in progress
    countIO = new IntersectionObserver(
      ([entry]) => {
        const id = ++run;
        if (!entry.isIntersecting) return write(total);
        let start = 0;
        const step = (now) => {
          if (id !== run || !element.isConnected) return;
          if (covered()) {
            start = 0;
            write(0);
            requestAnimationFrame(step);
            return;
          }
          start ||= now;
          const t = clamp((now - start) / 2200);
          write(total * (1 - (1 - t) ** 3));
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.9 },
    );
    countIO.observe(element);
  }
  function pin(el, fn) {
    if (el) {
      pins.push({ el, fn, t: -1 });
      if (calm) {
        pins.pop();
        fn(1, el);
      }
      tick();
    }
  }

  /* Pointer tilt for anything marked data-tilt, delegated so filtered grids keep working */
  if (fine && !calm) {
    let cur = null;
    document.addEventListener(
      'pointermove',
      (e) => {
        const t = e.target.closest?.('[data-tilt]');
        if (cur && cur !== t) {
          cur.style.removeProperty('--rx');
          cur.style.removeProperty('--ry');
        }
        cur = t;
        if (t) {
          const r = t.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5;
          t.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
          t.style.setProperty('--ry', (x * 11).toFixed(2) + 'deg');
          t.style.setProperty('--mx', (x * 26).toFixed(1) + 'px');
          t.style.setProperty('--my', (y * 26).toFixed(1) + 'px');
        }
      },
      { passive: true },
    );
    let mag = null;
    document.addEventListener(
      'pointermove',
      (e) => {
        const b = e.target.closest?.('.btn');
        if (mag && mag !== b) mag.style.translate = '';
        mag = b;
        if (b) {
          const r = b.getBoundingClientRect();
          b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.24).toFixed(1)}px`;
        }
      },
      { passive: true },
    );
    /* A soft follower that grows over links and says "Drag" over carousels */
    const blob = document.getElementById('blob');
    let bx = 0,
      by = 0,
      tx = 0,
      ty = 0,
      run = false;
    const go = () => {
      bx = lerp(bx, tx, 0.2);
      by = lerp(by, ty, 0.2);
      blob.style.transform = `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0)`;
      if (Math.abs(bx - tx) + Math.abs(by - ty) > 0.3) requestAnimationFrame(go);
      else run = false;
    };
    document.addEventListener(
      'pointermove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        blob.classList.add('on');
        const drag = e.target.closest?.('.rail') && !e.target.closest('button');
        blob.classList.toggle('drag', !!drag);
        blob.classList.toggle('big', !drag && !!e.target.closest?.('a,button,label,select,input'));
        if (!run) {
          run = true;
          requestAnimationFrame(go);
        }
      },
      { passive: true },
    );
    document.documentElement.addEventListener('pointerleave', () => blob.classList.remove('on'));
  }

  /* Whole-scene mouse parallax: children with data-depth drift by their own amount */
  function scene(el) {
    if (!el || !fine || calm) return;
    const kids = $$('[data-depth]', el);
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0,
      on = false;
    const go = () => {
      x = lerp(x, tx, 0.08);
      y = lerp(y, ty, 0.08);
      kids.forEach((k) => {
        const d = +k.dataset.depth;
        k.style.setProperty('--dx', (x * d).toFixed(1) + 'px');
        k.style.setProperty('--dy', (y * d).toFixed(1) + 'px');
      });
      if (Math.abs(x - tx) + Math.abs(y - ty) > 0.002) requestAnimationFrame(go);
      else on = false;
    };
    el.addEventListener(
      'pointermove',
      (e) => {
        tx = e.clientX / innerWidth - 0.5;
        ty = e.clientY / innerHeight - 0.5;
        if (!on) {
          on = true;
          requestAnimationFrame(go);
        }
      },
      { passive: true },
    );
  }

  /* Drag a horizontal rail with the mouse; touch uses native scrolling */
  function rail(el) {
    if (!el || !fine) return;
    let down = false,
      sx = 0,
      sl = 0,
      moved = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button,input')) return;
      down = true;
      moved = 0;
      sx = e.clientX;
      sl = el.scrollLeft;
    });
    const move = (e) => {
      if (!down) return;
      moved = Math.max(moved, Math.abs(e.clientX - sx));
      if (moved > 4) {
        el.classList.add('drag');
        el.scrollLeft = sl - (e.clientX - sx);
      }
    };
    const up = () => {
      down = false;
      el.classList.remove('drag');
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up);
    stops.push(() => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
    });
    el.addEventListener(
      'click',
      (e) => {
        if (moved > 6) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    el.addEventListener('dragstart', (e) => e.preventDefault());
  }

  /* A lit sparkler on a canvas laid over a cake photo.
     getSpot() returns where its foot stands and how tall it is, { x, y, height }, or null for no sparkler. */
  function sparkler(canvas, getSpot) {
    const pen = canvas.getContext('2d');
    let sparks = [],
      frameId = 0,
      visible = false,
      lit = true,
      width,
      height,
      ratio;

    const resize = () => {
      ratio = Math.min(2, devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
    };

    const drawStick = (spot, tip) => {
      pen.lineCap = 'round';
      pen.strokeStyle = '#8f8f88';
      pen.lineWidth = Math.max(2, spot.height * 0.022);
      pen.beginPath();
      pen.moveTo(spot.x, spot.y);
      pen.lineTo(tip.x, tip.y);
      pen.stroke();
      pen.strokeStyle = '#5d5d57';
      pen.lineWidth *= 1.9;
      pen.beginPath();
      pen.moveTo(spot.x + (tip.x - spot.x) * 0.45, spot.y + (tip.y - spot.y) * 0.45);
      pen.lineTo(tip.x, tip.y);
      pen.stroke();
    };

    const throwSparks = (tip, size) => {
      for (let i = 0; i < 9; i++) {
        const angle = Math.random() * Math.PI * 2,
          speed = (1.6 + Math.random() * 4.8) * size;
        sparks.push({
          x: tip.x,
          y: tip.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          fade: 0.025 + Math.random() * 0.045,
          wide: Math.random() < 0.12,
        });
      }
    };

    const drawSparks = (size) => {
      sparks = sparks.filter((spark) => spark.life > 0);
      for (const spark of sparks) {
        pen.strokeStyle = spark.life > 0.6 ? '#fffbe0' : spark.life > 0.3 ? '#ffd23d' : '#ff8a1f';
        pen.globalAlpha = Math.min(1, spark.life * 1.6);
        pen.lineWidth = (spark.wide ? 2.4 : 1.5) * size;
        pen.beginPath();
        pen.moveTo(spark.x, spark.y);
        pen.lineTo(spark.x - spark.vx * 2.6, spark.y - spark.vy * 2.6);
        pen.stroke();
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vy += 0.07 * size;
        spark.vx *= 0.97;
        spark.life -= spark.fade;
      }
      pen.globalAlpha = 1;
    };

    const drawGlow = (tip, size) => {
      const radius = (15 + Math.random() * 8) * size,
        glow = pen.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, radius);
      glow.addColorStop(0, '#fff');
      glow.addColorStop(0.3, 'rgba(255,240,170,.9)');
      glow.addColorStop(1, 'rgba(255,200,60,0)');
      pen.fillStyle = glow;
      pen.beginPath();
      pen.arc(tip.x, tip.y, radius, 0, 7);
      pen.fill();
    };

    const draw = () => {
      frameId = 0;
      if (!canvas.isConnected) return;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.clearRect(0, 0, width, height);
      const spot = getSpot();
      if (spot && lit) {
        const tip = { x: spot.x + spot.height * 0.12, y: spot.y - spot.height },
          size = clamp(spot.height / 130, 0.6, 1.6);
        drawStick(spot, tip);
        throwSparks(tip, size);
        drawSparks(size);
        drawGlow(tip, size);
      } else drawSparks(1);
      if (visible && !document.hidden) frameId = requestAnimationFrame(draw);
    };
    const wake = () => {
      if (!frameId) frameId = requestAnimationFrame(draw);
    };

    const resizeWatch = new ResizeObserver(() => {
      resize();
      wake();
    });
    const viewWatch = new IntersectionObserver((entries) => {
      visible = !calm && entries[0].isIntersecting;
      if (visible) wake();
    });
    resize();
    resizeWatch.observe(canvas);
    viewWatch.observe(canvas);
    document.addEventListener('visibilitychange', wake);
    if (calm) for (let i = 0; i < 14; i++) draw();
    stops.push(() => {
      resizeWatch.disconnect();
      viewWatch.disconnect();
      document.removeEventListener('visibilitychange', wake);
      cancelAnimationFrame(frameId);
    });
    return {
      set lit(value) {
        lit = value;
        wake();
      },
    };
  }

  /* Send a copy of the product picture into the cart button */
  function fly(img) {
    const to = document.getElementById('cartButton'),
      bump = () =>
        to.animate([{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], {
          duration: 380,
          easing: 'cubic-bezier(.3,1.6,.5,1)',
        });
    const bar = document.getElementById('top');
    bar.classList.remove('up'); // show the cart again if the header is tucked away
    lastY = scrollY;
    if (!img || calm) {
      bump();
      return;
    }
    const a = img.getBoundingClientRect(),
      b = to.getBoundingClientRect(),
      c = img.cloneNode();
    c.removeAttribute('id');
    c.className = 'flying';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(c);
    const dx = b.left + b.width / 2 - a.left - a.width / 2,
      dy = b.top - bar.getBoundingClientRect().top + b.height / 2 - a.top - a.height / 2;
    c.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${dx * 0.45}px,${dy * 0.55 - 110}px) scale(.55) rotate(-14deg)`,
          opacity: 1,
          offset: 0.55,
        },
        { transform: `translate(${dx}px,${dy}px) scale(.06) rotate(12deg)`, opacity: 0.7 },
      ],
      { duration: 760, easing: 'cubic-bezier(.5,0,.3,1)' },
    ).finished.then(
      () => {
        c.remove();
        bump();
      },
      () => c.remove(),
    );
  }

  /* Animate a grid from old places to new ones after a filter */
  function flip(grid, change) {
    if (calm || !grid.animate) {
      change();
      return;
    }
    const old = new Map($$('[data-key]', grid).map((e) => [e.dataset.key, e.getBoundingClientRect()]));
    change();
    $$('[data-key]', grid).forEach((e, i) => {
      const o = old.get(e.dataset.key),
        n = e.getBoundingClientRect();
      if (n.top > innerHeight * 2) return;
      if (o) {
        if (o.left !== n.left || o.top !== n.top)
          e.animate([{ transform: `translate(${o.left - n.left}px,${o.top - n.top}px)` }, { transform: 'none' }], {
            duration: 520,
            easing: 'cubic-bezier(.2,.9,.25,1)',
          });
      } else
        e.animate(
          [
            { opacity: 0, transform: 'translateY(30px) scale(.94)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 460, delay: Math.min(i, 10) * 28, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' },
        );
    });
  }
  /* Bring new items in one after another */
  function enter(items, from) {
    if (calm) return;
    items.forEach((item, i) =>
      item.animate(
        [
          { opacity: 0, transform: from },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 540, delay: i * 60, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' },
      ),
    );
  }

  return {
    enter,
    calm,
    fine,
    behavior: calm ? 'instant' : 'smooth',
    mount,
    pin,
    scene,
    rail,
    sparkler,
    fly,
    flip,
    clamp,
    lerp,
    tick,
  };
})();
