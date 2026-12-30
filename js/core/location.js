/* Automatic delivery area.

   On load the browser asks the customer to share their location. If they agree, the nearest delivery
   area is worked out here on the device, applied, and shown in a small bar to accept or change.
   Two things are kept apart: the place is where the customer is (any town in Nigeria, from nigeria.js), and the
   area is where we deliver (places.js), which sets the fee.
   It refreshes on every visit and when they come back to the tab. An area found by location is updated by itself;
   an area they chose by hand is only changed if they say so.
   If the position is only rough, or just outside our areas, the bar offers the three nearest to tap.
   If they refuse, they can pick an area by hand or skip. Coordinates are not saved:
   only the name of the area is. They leave the device only in an order, when the customer adds their spot for the rider. */
const DeliveryLocation = (() => {
  const RECHECK_AFTER_MS = 2 * 60 * 1000;
  const ANSWER_WAIT_MS = 7000; // how long the browser's own question may go unanswered before we offer other ways
  const GOOD_ENOUGH_M = 1500; // enough to tell areas apart
  const TOO_ROUGH_M = 4000; // worse than this, the customer confirms the area
  const NEARBY_KM = 40;
  const SAME_TOWN_KM = 25;
  let lastCheck = 0;
  let declinedUpdate = ''; // do not offer the same update twice in one visit

  function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h =
      Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }

  const nearestAreas = (point) =>
    AREAS.map((area) => ({ area, km: distanceKm(point, area) })).sort((a, b) => a.km - b.km);

  /* The long list of towns is fetched only when someone shares their location */
  let towns = null;
  const loadTowns = () =>
    (towns ||= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'js/data/nigeria.js';
      script.onload = resolve;
      script.onerror = () => {
        towns = null;
        reject(new Error('Could not load the list of towns'));
      };
      document.head.append(script);
    }));

  /* The nearest named place, such as { name: 'Maryland', region: 'Lagos' }, or null outside Nigeria */
  function placeAt(point) {
    let best = null;
    Object.entries(NIGERIA).forEach(([region, places]) =>
      places.forEach(([name, lat, lng]) => {
        const km = distanceKm(point, { lat, lng });
        if (km < SAME_TOWN_KM && (!best || km < best.km)) best = { name, region, km };
      }),
    );
    return best;
  }

  const readOnce = (options) =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }),
        reject,
        options,
      );
    });

  /* 'preview' is a page shown inside another site that does not pass location on to it, such as the design preview */
  function whyNot(error) {
    if (error.code === 1) return window.self === window.top ? 'denied' : 'preview';
    return error.code === 3 ? 'slow' : 'unavailable';
  }

  /* Asks Wi-Fi and mobile masts (quick, works indoors) and GPS (slower, exact) together, and takes the first
     answer that is good enough. Resolves to { lat, lng, accuracy } in degrees and metres.
     Rejects with 'insecure', 'unsupported', 'preview', 'denied', 'slow' or 'unavailable'. */
  function readPosition({ within = GOOD_ENOUGH_M } = {}) {
    if (!window.isSecureContext) return Promise.reject('insecure');
    if (!navigator.geolocation) return Promise.reject('unsupported');
    const quick = readOnce({ enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 });
    const exact = readOnce({ enableHighAccuracy: true, timeout: 20000, maximumAge: 30 * 1000 });
    const goodEnough = (reading) =>
      reading.then((point) => (point.accuracy <= within ? point : Promise.reject(new Error('rough'))));
    return Promise.any([goodEnough(quick), goodEnough(exact)]).catch(async () => {
      const readings = await Promise.allSettled([quick, exact]);
      const points = readings.filter((item) => item.status === 'fulfilled').map((item) => item.value);
      if (points.length) return points.sort((a, b) => a.accuracy - b.accuracy)[0];
      throw whyNot(readings[1].reason);
    });
  }

  /* Resolves to { point, place, area, km, nearest, inZone, near, sure } */
  async function detect(options) {
    lastCheck = Date.now();
    const point = await readPosition(options);
    const nearest = nearestAreas(point);
    const { area, km } = nearest[0];
    const place = await loadTowns().then(
      () => placeAt(point),
      () => null,
    );
    return {
      point,
      place,
      area,
      km,
      nearest: nearest.slice(0, 3).map((item) => item.area),
      inZone: km <= DELIVERY_RADIUS_KM,
      near: km <= NEARBY_KM,
      sure: point.accuracy <= TOO_ROUGH_M,
    };
  }

  async function permission() {
    try {
      return await navigator.permissions.query({ name: 'geolocation' });
    } catch {
      return null; // older Safari cannot say in advance
    }
  }

  /* place is empty when the customer picked the area themselves */
  function setArea(name, place = '') {
    state.area = name;
    state.place = place;
    state.areaAsked = true;
    saveState();
    document.dispatchEvent(new CustomEvent('areachange'));
  }

  function offer(result) {
    const { inZone, near, sure, area, place } = result;
    const here = sure && place ? place.name : '';
    if (inZone && sure) {
      const chosenByHand = state.area && !state.place;
      const same = state.area === area.name;
      if (chosenByHand && !same) {
        if (declinedUpdate !== area.name) LocationBar.moved(result);
        return;
      }
      const moved = !same || state.place !== here;
      setArea(area.name, here || area.name);
      if (moved) LocationBar.found(result);
      else LocationBar.hide();
      return;
    }
    if (state.area && !state.place) return; // they chose an area by hand, so leave it
    setArea('', here);
    if (near) LocationBar.nearby(result);
    else LocationBar.outOfZone(result);
  }

  /* Called once on load */
  async function start() {
    const status = await permission();
    if (status) status.onchange = () => status.state === 'granted' && refresh();
    /* Do not ask again someone who already chose or skipped */
    if (state.areaAsked && status?.state !== 'granted') return;
    await refresh();
  }

  async function refresh() {
    const quiet = state.areaAsked;
    let answered = false;
    setSearching(true);
    setTimeout(() => {
      if (!answered && !quiet && !state.area) LocationBar.ask();
    }, ANSWER_WAIT_MS);
    try {
      offer(await detect());
    } catch (reason) {
      if (!quiet) LocationBar.notShared(reason);
    } finally {
      answered = true;
      setSearching(false);
    }
  }

  /* The customer tapped a button to be found, so forget what was there and always answer */
  async function find() {
    Object.assign(state, { areaAsked: false, area: '', place: '' });
    declinedUpdate = '';
    LocationBar.searching();
    await refresh();
  }

  function setSearching(on) {
    document.dispatchEvent(new CustomEvent('areasearch', { detail: on }));
  }

  /* Someone who comes back to the tab later may be somewhere else */
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || !lastCheck || Date.now() - lastCheck < RECHECK_AFTER_MS) return;
    if ((await permission())?.state === 'granted') refresh();
  });

  return {
    start,
    detect,
    find,
    setArea,
    keepCurrent: (offered) => {
      declinedUpdate = offered;
    },
  };
})();

/* What to tell the customer when we could not find them */
const LOCATION_PROBLEMS = {
  preview: 'This preview is not allowed to read your location. Open the website itself to use it, or choose your area.',
  denied: 'Location is turned off for this site. Allow it in your browser settings, or choose your area.',
  insecure: 'Location only works on a secure https address. Choose your area instead.',
  unsupported: 'This browser cannot share a location. Choose your area instead.',
  slow: 'Finding you took too long. Try again, or choose your area.',
  unavailable: 'Your device could not find its location. Check that location is switched on, or choose your area.',
};
const canRetryLocation = (reason) => ['slow', 'unavailable'].includes(reason);

/* The small bar at the bottom of the screen. It waits for any open window to close first. */
const LocationBar = (() => {
  let waiting = null;
  let allowed = false; // stays false until the welcome offer has had its turn

  function show(html) {
    waiting = html;
    flush();
  }

  function flush() {
    if (!waiting || !allowed || Overlay.isOpen()) return;
    const bar = $('#locationBar');
    bar.innerHTML = `${icon('pin')}${waiting}${closeButton('dismissLocation')}`;
    waiting = null;
    bar.classList.add('on');
    bar.inert = false;
  }

  function allow() {
    allowed = true;
    flush();
  }

  function hide() {
    waiting = null;
    const bar = $('#locationBar');
    bar.classList.remove('on');
    bar.inert = true;
  }

  const button = (action, label, arg = '') =>
    `<button class="btn small" type="button" data-do="${action}" data-arg="${arg}">${label}</button>`;
  const link = (action, label, arg = '') =>
    `<button class="txt" type="button" data-do="${action}" data-arg="${arg}">${label}</button>`;
  const near = ({ name, region }) => `near ${name}${name === region ? '' : `, ${region}`}`;
  const areaButtons = (areas) => areas.map((area) => button('chooseArea', area.name, area.name)).join('');
  const message = (title, text) => `<p><b>${title}</b><span>${text}</span></p>`;

  return {
    allow,
    flush,
    hide,
    searching: () => show(message('Finding you', 'This usually takes a few seconds. Say yes if your browser asks.')),
    ask: () =>
      show(
        message('Where should we deliver?', 'Share your location and we will find your area, or choose it yourself.') +
          `<div>${button('findMe', 'Use my location')}${link('openAreaPicker', 'Choose an area')}</div>`,
      ),
    nearby: ({ nearest, sure, place }) =>
      show(
        message(
          sure ? `You are ${near(place)}` : 'Which of these is closest to you?',
          sure
            ? 'We do not deliver there yet. These are the nearest areas we deliver to.'
            : 'We could only find you roughly, so please confirm.',
        ) + `<div>${areaButtons(nearest)}${link('openAreaPicker', 'Another area')}</div>`,
      ),
    found: ({ area, place }) =>
      show(
        message(
          `You are ${near(place || { name: area.name, region: area.city })}`,
          `Delivery to you is ${formatMoney(area.fee)}${place && place.name !== area.name ? `, the ${area.name} rate` : ''}.`,
        ) + `<div>${button('acceptArea', 'That is right')}${link('openAreaPicker', 'Change')}</div>`,
      ),
    moved: ({ area, place }) =>
      show(
        message(
          `Are you ${near(place || { name: area.name, region: area.city })} now?`,
          `You chose ${state.area} before. Delivery here is ${formatMoney(area.fee)}.`,
        ) +
          `<div>${button('updateArea', 'Update my location', `${area.name}|${place?.name || area.name}`)}${link('keepArea', `Keep ${state.area}`, area.name)}</div>`,
      ),
    outOfZone: ({ area, km, place }) =>
      show(
        message(
          place ? `You are ${near(place)}` : 'You are outside our delivery area',
          `We do not deliver there yet. Our nearest area is ${area.name}, about ${Math.round(km).toLocaleString()} km away. You can still send a gift.`,
        ) + `<div>${button('openAreaPicker', 'Choose an area')}${link('dismissLocation', 'Just browse')}</div>`,
      ),
    notShared: (reason) =>
      show(
        message('Where should we deliver?', LOCATION_PROBLEMS[reason] || LOCATION_PROBLEMS.unavailable) +
          `<div>${button('openAreaPicker', 'Choose an area')}${canRetryLocation(reason) ? link('findMe', 'Try again') : link('dismissLocation', 'Skip')}</div>`,
      ),
  };
})();

Object.assign(Actions, {
  acceptArea: () => LocationBar.hide(),
  findMe: () => DeliveryLocation.find(),
  dismissLocation() {
    state.areaAsked = true;
    saveState();
    LocationBar.hide();
  },
  updateArea(names) {
    const [area, place] = names.split('|');
    DeliveryLocation.setArea(area, place);
    LocationBar.hide();
    toast(`Location updated to ${place}`);
  },
  keepArea(name) {
    DeliveryLocation.keepCurrent(name);
    LocationBar.hide();
  },
  openAreaPicker() {
    LocationBar.hide();
    openAreaPicker();
  },
  chooseArea(name) {
    DeliveryLocation.setArea(name);
    Overlay.close();
    LocationBar.hide();
    toast(`Delivering to ${name} for ${formatMoney(findArea(name).fee)}`);
  },
  useMyLocation,
});

function openAreaPicker() {
  const chips = (city) =>
    AREAS.filter((area) => area.city === city)
      .map(
        (area) =>
          `<button type="button" class="chip" data-do="chooseArea" data-arg="${area.name}" aria-pressed="${state.area === area.name}">${area.name}</button>`,
      )
      .join('');
  Overlay.openModal(
    'picker',
    'Choose your delivery area',
    `
    <h2>Where are you ordering from?</h2>
    <p>We use this for delivery times and fees. You can skip it and keep browsing.</p>
    <button class="btn wide" type="button" id="useMyLocation" data-do="useMyLocation">${icon('pin')}Use my current location</button>
    <p class="note" id="locationNote" role="status"></p>
    ${CITIES.map((city) => `<h3>${city}</h3><div class="chips">${chips(city)}</div>`).join('')}
    <button class="txt" type="button" data-do="closeOverlay">Skip for now</button>`,
  );
  state.areaAsked = true;
  saveState();
}

async function useMyLocation() {
  const button = $('#useMyLocation');
  const note = $('#locationNote');
  button.disabled = true;
  note.textContent = 'Finding you. Say yes if your browser asks.';
  try {
    const { inZone, sure, near, nearest, area, km, place } = await DeliveryLocation.detect();
    if (inZone && sure) {
      DeliveryLocation.setArea(area.name, place?.name || area.name);
      Overlay.close();
      return toast(`You are near ${state.place}. Delivery is ${formatMoney(area.fee)}`);
    }
    const here = sure && place ? `You are near ${place.name}, ${place.region}. ` : '';
    note.textContent = near
      ? `${here}The nearest areas we deliver to are ${nearest.map(({ name }) => name).join(', ')}. Tap one below.`
      : `${here}You are about ${Math.round(km).toLocaleString()} km from ${area.name}, our nearest area. Pick an area below if you are sending a gift.`;
    if (near)
      $$('.picker .chip').forEach((chip) =>
        chip.classList.toggle(
          'near',
          nearest.some(({ name }) => name === chip.dataset.arg),
        ),
      );
  } catch (reason) {
    note.textContent = LOCATION_PROBLEMS[reason] || LOCATION_PROBLEMS.unavailable;
  } finally {
    button.disabled = false;
  }
}
