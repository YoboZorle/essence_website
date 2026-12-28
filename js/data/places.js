/* Stores, opening hours and delivery areas. Hours are on the 24-hour clock. Fees and the list of areas are samples until
   confirmed. lat and lng mark the middle of each area. They are used on the customer's own device to find the nearest one. */
const STORES = [
  {
    id: 'lagos',
    city: 'Lagos',
    name: 'Green Essence Lagos',
    address: 'Horizon 2 Estate (Horizon Court), Ikate, Elegushi, Lekki, Lagos',
    phones: ['0903 662 0019', '0816 645 3187'], // calls and WhatsApp
    open: 8,
    close: 18,
  },
  {
    id: 'abuja',
    city: 'Abuja',
    name: 'Green Essence Abuja',
    address: '23 Lingu Crescent, off Aminu Kano Crescent, Wuse 2, Abuja 904101',
    phones: [], // to be added
    open: 8,
    close: 18,
  },
];

const CLOSED_DAYS = [0]; // days of the week, 0 is Sunday
const OPEN_DAYS_TEXT = 'Monday to Saturday';

/* How far from the middle of an area we still count someone as being in it */
const DELIVERY_RADIUS_KM = 9;

const AREAS = [
  { city: 'Lagos', name: 'Lekki', fee: 2000, lat: 6.4478, lng: 3.4723 },
  { city: 'Lagos', name: 'Victoria Island', fee: 2000, lat: 6.4281, lng: 3.4219 },
  { city: 'Lagos', name: 'Ikoyi', fee: 2000, lat: 6.4549, lng: 3.4346 },
  { city: 'Lagos', name: 'Ajah', fee: 3000, lat: 6.4698, lng: 3.5852 },
  { city: 'Lagos', name: 'Yaba', fee: 2500, lat: 6.5095, lng: 3.3711 },
  { city: 'Lagos', name: 'Surulere', fee: 2500, lat: 6.501, lng: 3.358 },
  { city: 'Lagos', name: 'Gbagada', fee: 2500, lat: 6.5536, lng: 3.389 },
  { city: 'Lagos', name: 'Ikeja', fee: 3000, lat: 6.6018, lng: 3.3515 },
  { city: 'Abuja', name: 'Wuse', fee: 1500, lat: 9.0765, lng: 7.4703 },
  { city: 'Abuja', name: 'Maitama', fee: 1500, lat: 9.0882, lng: 7.4934 },
  { city: 'Abuja', name: 'Garki', fee: 2000, lat: 9.0336, lng: 7.487 },
  { city: 'Abuja', name: 'Asokoro', fee: 2000, lat: 9.0444, lng: 7.5257 },
  { city: 'Abuja', name: 'Jabi', fee: 2000, lat: 9.0643, lng: 7.425 },
  { city: 'Abuja', name: 'Gwarinpa', fee: 2500, lat: 9.1099, lng: 7.4042 },
];
const CITIES = [...new Set(AREAS.map((area) => area.city))];
