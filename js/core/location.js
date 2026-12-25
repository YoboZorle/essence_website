/* Automatic delivery area.

   On load the browser asks the customer to share their location. If they agree, the nearest delivery
   area is worked out here on the device, applied, and shown in a small bar to accept or change.
   On later visits it refreshes quietly and offers an update only if they have moved to another area.
   If they refuse, they can pick an area by hand or skip. Coordinates never leave the device and are not
   saved: only the name of the area is. */
const DeliveryLocation = (() => {
  const OPTIONS = { enableHighAccuracy: true, timeout: 12000, maximumAge: 5 * 60 * 1000 };
  const RECHECK_AFTER_MS = 15 * 60 * 1000;
  let lastCheck = 0;
  let declinedUpdate = ''; // do not offer the same update twice in one visit

  function distanceKm(a, b) {
    const rad = Math.PI / 180;
    const h =
      Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }

  function nearestArea(point) {
    return AREAS.map((area) => ({ area, km: distanceKm(point, area) })).sort((a, b) => a.km - b.km)[0];
  }

  /* Resolves to { lat, lng, accuracy } in degrees and metres, or rejects with 'unsupported', 'denied' or 'unavailable' */
  function readPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject('unsupported');
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }),
        (error) => reject(error.code === 1 ? 'denied' : 'unavailable'),
        OPTIONS,
      );
    });
  }

  /* Resolves to { inZone, area, km, point } */
  async function detect() {
    lastCheck = Date.now();
    const point = await readPosition();
    const { area, km } = nearestArea(point);
    return { inZone: km <= DELIVERY_RADIUS_KM, area, km, point };
  }

  async function permission() {
    try {
      return await navigator.permissions.query({ name: 'geolocation' });
    } catch {
      return null; // older Safari cannot say in advance
    }
  }

  function setArea(name) {
    state.area = name;
    state.areaAsked = true;
    saveState();
    document.dispatchEvent(new CustomEvent('areachange'));
  }

  function offer({ inZone, area, km }) {
    if (!inZone) {
      if (state.areaAsked) return;
      state.areaAsked = true;
      saveState();
      return LocationBar.outOfZone(area, km);
    }
    if (!state.area) {
      setArea(area.name);
      return LocationBar.found(area);
    }
    if (state.area !== area.name && declinedUpdate !== area.name) LocationBar.moved(area);
  }

  /* Called once on load */
  async function start() {
    const status = await permission();
    if (status) status.onchange = () => status.state === 'granted' && refresh();
    if (status?.state === 'denied') {
      if (!state.areaAsked) LocationBar.notShared();
      return;
    }
    /* Ask a new customer straight away. Do not ask again someone who already chose or skipped. */
    if (state.areaAsked && status?.state !== 'granted') return;
    await refresh();
  }

  async function refresh() {
    try {
      offer(await detect());
    } catch {
      if (!state.areaAsked) LocationBar.notShared();
    }
  }

  /* Someone who comes back to the tab later may be somewhere else */
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || !lastCheck || Date.now() - lastCheck < RECHECK_AFTER_MS) return;
    if ((await permission())?.state === 'granted') refresh();
  });

  return {
    start,
    detect,
    setArea,
    readPosition,
    keepCurrent: (offered) => {
      declinedUpdate = offered;
    },
  };
})();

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
  const message = (title, text) => `<p><b>${title}</b><span>${text}</span></p>`;

  return {
    allow,
    flush,
    hide,
    found: (area) =>
      show(
        message(
          `Delivering to ${area.name}, ${area.city}`,
          `We found this from your location. Delivery is ${formatMoney(area.fee)}.`,
        ) + `<div>${button('acceptArea', 'That is right')}${link('openAreaPicker', 'Change')}</div>`,
      ),
    moved: (area) =>
      show(
        message(
          `Are you in ${area.name} now?`,
          `Your saved area is ${state.area}. Delivery to ${area.name} is ${formatMoney(area.fee)}.`,
        ) +
          `<div>${button('updateArea', `Update to ${area.name}`, area.name)}${link('keepArea', `Keep ${state.area}`, area.name)}</div>`,
      ),
    outOfZone: (area, km) =>
      show(
        message(
          'We do not deliver where you are yet',
          `The nearest area is ${area.name}, about ${Math.round(km).toLocaleString()} km away. You can still send a gift.`,
        ) + `<div>${button('openAreaPicker', 'Choose an area')}${link('dismissLocation', 'Just browse')}</div>`,
      ),
    notShared: () =>
      show(
        message(
          'Where should we deliver?',
          'Your location was not shared, so choose an area to see the fee, or skip this.',
        ) + `<div>${button('openAreaPicker', 'Choose an area')}${link('dismissLocation', 'Skip')}</div>`,
      ),
  };
})();

Object.assign(Actions, {
  acceptArea: () => LocationBar.hide(),
  dismissLocation() {
    state.areaAsked = true;
    saveState();
    LocationBar.hide();
  },
  updateArea(name) {
    DeliveryLocation.setArea(name);
    LocationBar.hide();
    toast(`Now delivering to ${name}`);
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
    <button class="btn wide" type="button" id="useMyLocation" data-do="useMyLocation" autofocus>${icon('pin')}Use my current location</button>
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
  note.textContent = 'Finding you…';
  try {
    const result = await DeliveryLocation.detect();
    if (result.inZone) return Actions.chooseArea(result.area.name);
    note.textContent = `You are about ${Math.round(result.km).toLocaleString()} km from ${result.area.name}, our nearest area. Pick an area below if you are sending a gift.`;
  } catch (reason) {
    note.textContent =
      reason === 'denied'
        ? 'Location is blocked for this site. Allow it from the icon beside the web address, or pick your area below.'
        : 'We could not find you this time. Pick your area below instead.';
  } finally {
    button.disabled = false;
  }
}
