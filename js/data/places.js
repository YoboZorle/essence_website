/* Stores and delivery areas. Addresses, hours, fees and the list of areas are samples until confirmed.
   lat and lng mark the middle of each place. They are used on the customer's own device to find the nearest one. */
const STORES = [
  {
    id: 'lagos',
    city: 'Lagos',
    name: 'Green Essence Lagos',
    address: 'Street address to be added',
    open: 9,
    close: 20,
  },
  {
    id: 'abuja',
    city: 'Abuja',
    name: 'Green Essence Wuse',
    address: 'Wuse, Abuja. Street address to be added',
    open: 9,
    close: 20,
  },
];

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
