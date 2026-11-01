import {
  Location,
  Accommodation,
  Service,
  AddonService,
  SubscriptionPlan,
  OrderResponse,
  SubscriptionInvoice,
  User,
  SharedAsset,
  PricingTemplate,
  SeasonalRate,
  DiscountRule,
  BlackoutDate,
} from '@/lib/types';

export const SHALASH_IDS = {
  location: '11111111-1111-4111-8111-111111111111',
  assetHouse1: '22222222-2222-4222-8222-222222222201',
  assetHouse2: '22222222-2222-4222-8222-222222222202',
  house1: '33333333-3333-4333-8333-333333333301',
  house2: '33333333-3333-4333-8333-333333333302',
  chan1: '44444444-4444-4444-8444-444444444401',
  chan2: '44444444-4444-4444-8444-444444444402',
  jacuzzi2: '44444444-4444-4444-8444-444444444403',
  template: '55555555-5555-4555-8555-555555555501',
};

const makeChanOptions = (prefix: '1' | '2') => [
  { id: `66666666-6666-4666-8666-666666666${prefix}01`, name: 'Хвоя + лаванда', price: 1000 },
  { id: `66666666-6666-4666-8666-666666666${prefix}02`, name: 'Молочний чан із медом', price: 1200 },
  { id: `66666666-6666-4666-8666-666666666${prefix}03`, name: 'Молочний чан з апельсинами та грейпфрутами', price: 2000 },
  { id: `66666666-6666-4666-8666-666666666${prefix}04`, name: 'Молочний чан із квітами (троянда)', price: 1800 },
  { id: `66666666-6666-4666-8666-666666666${prefix}05`, name: 'Молочний чан із квітами (лаванда)', price: 1500 },
  { id: `66666666-6666-4666-8666-666666666${prefix}06`, name: 'Цитрусовий мікс (апельсини, лимони, грейпфрут)', price: 1500 },
  { id: `66666666-6666-4666-8666-666666666${prefix}07`, name: 'Романтичне оформлення чану (пелюстки + свічки)', price: 2500 },
];

export const DEMO_LOCATION_DETAILS: Location = {
  id: SHALASH_IDS.location,
  name: 'SHALASH',
  description:
    'Комплекс заміського відпочинку SHALASH — два затишні будиночки до 6 осіб із власними басейнами, гарячими чанами та джакузі. У вартість проживання входить: користування мангальною зоною (дрова, шампури, решітка надаються), повністю обладнана кухня (плита, чайник, холодильник, мікрохвильовка, кавоварка, чай, кава, спеції, олія, оцет, посуд для приготування та сервірування їжі), душова кімната (рушники, фен, гель для душу), швидкісний інтернет, простора TV-зона та генератор, який працює під час відключення світла.',
  address: 'Комплекс відпочинку SHALASH (@_______shalash_______)',
  city: 'Закарпаття',
  phone: '+380958094743',
  images: [
    'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1600&q=80',
  ],
  currency: 'UAH',
  workStartHour: 10,
  workEndHour: 22,
  maxDaysInAdvance: 180,
  allowManualBooking: true,
  allowDeposit: true,
  depositPercent: 30,
  _count: {
    accommodations: 2,
    services: 3,
  },
};

export const DEMO_LOCATIONS: Location[] = [DEMO_LOCATION_DETAILS];

export const DEMO_ACCOMMODATIONS: Accommodation[] = [
  {
    id: SHALASH_IDS.house1,
    locationId: SHALASH_IDS.location,
    name: 'Будинок №1 (A-Frame з чаном)',
    description:
      'Двоповерховий будиночок A-Frame місткістю до 6 осіб з ночівлею (2 двоспальні ліжка + розкладний диван). Дітки до 6 років — безкоштовно, кожна наступна особа +500 грн (з ночівлею або без). У вартість входить: басейн без підігріву, вулична альтанка біля басейну, шезлонги, мангальна зона (дрова, решітка, шампури), сервіровка столу, усі електроприлади, швидкісний інтернет, TV-зона та генератор на час відключень світла. Чан біля будиночка: +2000 грн / безлім на вечір.',
    images: [
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80',
    ],
    area: 65,
    bedrooms: 2,
    capacityIncluded: 2,
    capacityMax: 6,
    minNights: 1,
    checkInTime: '14:00',
    checkOutTime: '11:00',
    pricePerNight: 3500,
    weekendPrice: 3500,
    extraGuestFee: 500,
  },
  {
    id: SHALASH_IDS.house2,
    locationId: SHALASH_IDS.location,
    name: 'Будинок №2 (Будиночок з чаном / джакузі)',
    description:
      'Затишний будиночок місткістю до 6 осіб з ночівлею (2 двоспальні ліжка + розкладний диван) та універсальною купіллю, яку можна замовити як гарячий чан або джакузі. Дітки до 6 років — безкоштовно, кожна наступна особа +500 грн (з ночівлею або без). У вартість входить: басейн без підігріву, шезлонги, мангальна зона (дрова, решітка, шампури), сервіровка столу, повністю обладнана кухня, швидкісний інтернет, простора TV-зона та генератор під час відключень світла. Чан: +2000 грн / безлім на вечір, Джакузі: +3000 грн / безлім на вечір.',
    images: [
      'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=1200&q=80',
    ],
    area: 60,
    bedrooms: 2,
    capacityIncluded: 2,
    capacityMax: 6,
    minNights: 1,
    checkInTime: '14:00',
    checkOutTime: '11:00',
    pricePerNight: 3500,
    weekendPrice: 3500,
    extraGuestFee: 500,
  },
];

export const DEMO_ACC: Accommodation = DEMO_ACCOMMODATIONS[0];

export const DEMO_SERVICES: Service[] = [
  {
    id: SHALASH_IDS.chan1,
    locationId: SHALASH_IDS.location,
    name: 'Чан (Будинок №1)',
    description:
      '2 години — до 6 осіб / 2000 грн (кожна наступна особа +500 грн, кожна наступна година +500 грн). У вартість входить: користування басейном, мангальна зона (дрова, шампури, решітка), рушники, тапочки вуличні, користування будиночком (окрім спальних кімнат), посуд, усі електроприлади, чай, кава.',
    category: 'HOT_TUB',
    price: 2000,
    durationMinutes: 120,
    pricePerExtraHour: 500,
    isStandalone: true,
    options: makeChanOptions('1'),
  },
  {
    id: SHALASH_IDS.chan2,
    locationId: SHALASH_IDS.location,
    name: 'Чан (Будинок №2)',
    description:
      '2 години — до 6 осіб / 2000 грн (кожна наступна особа +500 грн, кожна наступна година +500 грн). У вартість входить: користування басейном, мангальна зона (дрова, шампури, решітка), рушники, тапочки вуличні, користування будиночком (окрім спальних кімнат), посуд, усі електроприлади, чай, кава.',
    category: 'HOT_TUB',
    price: 2000,
    durationMinutes: 120,
    pricePerExtraHour: 500,
    isStandalone: true,
    options: makeChanOptions('2'),
  },
  {
    id: SHALASH_IDS.jacuzzi2,
    locationId: SHALASH_IDS.location,
    name: 'Джакузі (Будинок №2)',
    description:
      '2 години — до 6 осіб / 3000 грн (кожна наступна особа +500 грн, кожна наступна година +700 грн). У вартість входить: користування басейном, мангальна зона (дрова, шампури, решітка), рушники, тапочки вуличні, користування будиночком (окрім спальних кімнат), посуд, усі електроприлади, чай, кава.',
    category: 'HOT_TUB',
    price: 3000,
    durationMinutes: 120,
    pricePerExtraHour: 700,
    isStandalone: true,
    options: [
      { id: '66666666-6666-4666-8666-666666666301', name: 'Піна до джакузі', price: 300 },
    ],
  },
];

export const DEMO_SERVICE: Service = DEMO_SERVICES[0];

export const DEMO_ADDONS: AddonService[] = [
  {
    serviceId: SHALASH_IDS.chan1,
    name: 'Чан (безлім на вечір)',
    description:
      'Гарячий чан біля будиночка на весь вечір без обмеження по годинах.',
    category: 'HOT_TUB',
    price: 2000,
    isFreeWithStay: false,
    isUnlimitedTime: true,
    baseDurationMinutes: 120,
    options: makeChanOptions('1'),
  },
];

export const DEMO_PLANS: SubscriptionPlan[] = [
  {
    tier: 'FREE',
    name: 'Базовий (Free)',
    priceMonthly: 0,
    maxAccommodations: 1,
    features: [
      '1 будиночок у каталозі',
      'Ручне підтвердження заявок (по дзвінку)',
      'Базовий календар зайнятості',
      'Сторінка електронного квитка для гостя',
    ],
  },
  {
    tier: 'STANDARD',
    name: 'Стандарт (Standard)',
    priceMonthly: 800,
    maxAccommodations: 5,
    features: [
      'До 5 будиночків / шале',
      'Власний еквайринг Monobank на розрахунковий рахунок ФОП',
      'Погодинні послуги: чани, джакузі, сауни',
      'WebSockets блокування слотів у реальному часі',
      'Resend Email-сповіщення хосту та гостю',
      'Гнучкий завдаток (30% або 50%)',
    ],
  },
  {
    tier: 'EXTENDED',
    name: 'Профі (Extended)',
    priceMonthly: 2000,
    maxAccommodations: 9999,
    features: [
      'Необмежена кількість будиночків та послуг',
      'Власний домен для комплексу',
      'Пріоритетне розміщення у каталозі GlamPick',
      'Розширена статистика завантаженості та виторгу',
      'Пріоритетна технічна підтримка 24/7',
      'Шаблони тарифів (Rate Plans) та авто-знижки',
    ],
  },
];

export const DEMO_ORDER: OrderResponse = {
  id: 'ord-shalash-1',
  status: 'CONFIRMED',
  paymentStatus: 'PAID',
  totalPrice: 5500,
  depositAmount: 1650,
  cancellationSecretToken: 'demo-token',
  guestName: 'Владислав Гість',
  guestEmail: 'guest@glampick.ua',
  guestPhone: '+380958094743',
  notes: 'Чан на вечір',
  createdAt: '2026-10-10T10:00:00.000Z',
  location: DEMO_LOCATION_DETAILS,
  items: [
    {
      id: 'item-1',
      orderId: 'ord-shalash-1',
      type: 'ACCOMMODATION',
      startDate: '2026-10-20',
      endDate: '2026-10-21',
      guestsCount: 2,
      price: 3500,
      accommodation: DEMO_ACCOMMODATIONS[0],
    },
  ],
};

export const DEMO_HOST_ORDERS: OrderResponse[] = [];

export const DEMO_INVOICES: SubscriptionInvoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-001',
    tier: 'STANDARD',
    periodMonths: 1,
    amount: 800,
    currency: 'UAH',
    status: 'PAID',
    paidAt: '2026-10-08T14:00:00.000Z',
    createdAt: '2026-10-08T13:55:00.000Z',
  },
];

export const DEMO_USERS: User[] = [
  {
    id: 'usr-admin',
    email: 'admin@glampick.com',
    name: 'Super Administrator',
    role: 'SUPER_ADMIN',
    subscriptionTier: 'EXTENDED',
  },
  {
    id: 'usr-host-1',
    email: 'host@glampick.ua',
    name: 'SHALASH (Адміністрація)',
    phone: '+380958094743',
    role: 'HOST',
    subscriptionTier: 'STANDARD',
    subscriptionExpiresAt: '2026-11-10T00:00:00.000Z',
  },
  {
    id: 'usr-guest-1',
    email: 'guest@glampick.ua',
    name: 'Владислав Гість',
    phone: '+380958094743',
    role: 'GUEST',
    subscriptionTier: 'FREE',
  },
];

export const DEMO_SHARED_ASSETS: SharedAsset[] = [
  {
    id: SHALASH_IDS.assetHouse1,
    locationId: SHALASH_IDS.location,
    name: 'Будинок №1 (A-Frame) та чаша чану №1',
  },
  {
    id: SHALASH_IDS.assetHouse2,
    locationId: SHALASH_IDS.location,
    name: 'Будинок №2 та універсальна чаша Чан/Джакузі №2',
  },
];

export const DEMO_PRICING_TEMPLATES: PricingTemplate[] = [
  {
    id: SHALASH_IDS.template,
    locationId: SHALASH_IDS.location,
    name: 'Тариф SHALASH: 2 особи / 3500 грн (+500 грн за особу)',
    pricePerNight: 3500,
    weekendPrice: 3500,
    capacityIncluded: 2,
    extraGuestFee: 500,
  },
];

export const DEMO_SEASONAL_RATES: SeasonalRate[] = [];
export const DEMO_DISCOUNT_RULES: DiscountRule[] = [];
export const DEMO_BLACKOUT_DATES: BlackoutDate[] = [];
