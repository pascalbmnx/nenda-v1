/**
 * Bus operators, categories and amenities.
 * `logo` is a symbol key consumed by the shared SVG icon factory.
 */

export const OPERATORS = [
  { id: 'kilimanjaro', name: 'Kilimanjaro Express', nameSw: 'Kilimanjaro Express', color: '#3730a3', color2: '#6366f1', rating: 4.7, founded: 1998, logo: 'mountain', phone: '+255 27 254 8090', tagline: 'Reliable since 1998', taglineSw: 'Ya kuaminika tangu 1998' },
  { id: 'safiri', name: 'Safiri Plus', nameSw: 'Safiri Plus', color: '#0369a1', color2: '#38bdf8', rating: 4.6, founded: 2008, logo: 'compass', phone: '+255 22 286 4410', tagline: 'Comfort on every route', taglineSw: 'Faraja kila safari' },
  { id: 'mwanzo', name: 'Mwanzo Travels', nameSw: 'Mwanzo Travels', color: '#047857', color2: '#34d399', rating: 4.5, founded: 2011, logo: 'sunrise', phone: '+255 26 270 1122', tagline: 'Your journey starts here', taglineSw: 'Safari yako inaanza hapa' },
  { id: 'nyayo', name: 'Nyayo Bus Service', nameSw: 'Huduma ya Mabasi Nyayo', color: '#b45309', color2: '#f59e0b', rating: 4.3, founded: 2004, logo: 'steps', phone: '+255 23 260 7741', tagline: 'Moving Tanzania forward', taglineSw: 'Inaendeleza Tanzania' },
  { id: 'twiga', name: 'Twiga Line', nameSw: 'Twiga Line', color: '#be123c', color2: '#fb7185', rating: 4.4, founded: 2014, logo: 'giraffe', phone: '+255 22 277 3390', tagline: 'Stand tall, travel well', taglineSw: 'Simama imara, safiri vizuri' },
  { id: 'malaika', name: 'Malaika Express', nameSw: 'Malaika Express', color: '#7c3aed', color2: '#a78bfa', rating: 4.8, founded: 2016, logo: 'star', phone: '+255 28 275 0021', tagline: 'Premium intercity travel', taglineSw: 'Safari bora ya mjini' },
  { id: 'bahari', name: 'Bahari Coaches', nameSw: 'Bahari Coaches', color: '#0e7490', color2: '#22d3ee', rating: 4.2, founded: 2002, logo: 'wave', phone: '+255 23 250 0188', tagline: 'Coast and beyond', taglineSw: 'Pwani na zaidi' },
  { id: 'simba', name: 'Simba Roadways', nameSw: 'Simba Roadways', color: '#4338ca', color2: '#818cf8', rating: 4.1, founded: 2019, logo: 'shield', phone: '+255 25 280 5560', tagline: 'Strong on every road', taglineSw: 'Imara kila barabarani' }
];

export const OPERATOR_MAP = Object.fromEntries(OPERATORS.map((o) => [o.id, o]));

export function getOperator(id) {
  return OPERATOR_MAP[id] || OPERATORS[0];
}

export const BUS_CATEGORIES = [
  { id: 'economy', name: 'Economy', nameSw: 'Uchumi', multiplier: 1, description: 'Affordable everyday travel', descriptionSw: 'Safari nafuu ya kila siku', seatPitch: 'normal' },
  { id: 'standard', name: 'Standard', nameSw: 'Kawaida', multiplier: 1.22, description: 'Extra legroom and comfort', descriptionSw: 'Nafasi zaidi ya miguu', seatPitch: 'normal' },
  { id: 'premium', name: 'Premium', nameSw: 'Bora', multiplier: 1.55, description: 'Reclining seats and extras', descriptionSw: 'Viti vinavyolala na huduma za ziada' },
  { id: 'sleeper', name: 'Sleeper', nameSw: 'Ya Kulala', multiplier: 1.95, description: ' overnight sleeper berths', descriptionSw: 'Viti vya kulala usiku', seatPitch: 'wide' }
];

export const CATEGORY_MAP = Object.fromEntries(BUS_CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id) {
  return CATEGORY_MAP[id] || BUS_CATEGORIES[0];
}

export const AMENITIES = [
  { id: 'wifi', name: 'Wi-Fi', nameSw: 'Wi-Fi', icon: 'wifi' },
  { id: 'ac', name: 'Air conditioning', nameSw: 'Kiyoyozi', icon: 'snow' },
  { id: 'usb', name: 'USB charging', nameSw: 'Chaja ya USB', icon: 'bolt' },
  { id: 'water', name: 'Drinking water', nameSw: 'Maji ya kunywa', icon: 'drop' },
  { id: 'snack', name: 'Snacks', nameSw: 'Vitafunio', icon: 'cup' },
  { id: 'toilet', name: 'Onboard toilet', nameSw: 'Choo ndani', icon: 'door' },
  { id: 'tv', name: 'Entertainment', nameSw: 'Burudani', icon: 'play' },
  { id: 'blanket', name: 'Blanket', nameSw: 'Blanketi', icon: 'moon' }
];

export const AMENITY_MAP = Object.fromEntries(AMENITIES.map((a) => [a.id, a]));

export const SERVICE_FEE_TZS = 1500;
export const CURRENCY = 'TZS';

export function formatTZS(amount) {
  return `${Math.round(amount).toLocaleString('en-TZ')} TZS`;
}
