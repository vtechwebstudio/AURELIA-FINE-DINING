import type { MenuCategory, MenuItem, Testimonial } from '@/types/database';

export const RESTAURANT_INFO = {
  name: 'AURELIA',
  tagline: 'Seasonal Gastronomy & Quiet Hospitality',
  // Clearly fictional demo placeholders
  addressLine1: '248 Rue Saint-Honoré (Fictional Demo Address)',
  addressLine2: 'Quartier Lumière, 75001 Paris — Demo District',
  phone: '+00 1 555 0194',
  email: 'concierge@aurelia-demo.example',
  eventsEmail: 'salons@aurelia-demo.example',
  coordinatesLabel: '48.8661° N, 2.3316° E (Fictional Demo Location)',
  hours: [
    { days: 'Tuesday – Thursday', service: 'Dinner Only', time: '6:00 PM – 10:30 PM' },
    { days: 'Friday – Saturday', service: 'Lunch & Dinner', time: '12:00 PM – 2:30 PM · 6:00 PM – 11:00 PM' },
    { days: 'Sunday', service: 'Afternoon Tasting', time: '12:30 PM – 5:00 PM' },
    { days: 'Monday', service: 'Closed', time: 'Cellar & Kitchen Preparation' },
  ],
  dressCode: 'Smart Evening Attire',
  seatingNote:
    'Tables are released 60 days in advance. Parties larger than 12 are warmly welcomed in our Private Salon.',
};

export const MENU_CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Starters',
  'Main Courses',
  'Desserts',
  'Beverages',
];

export const MENU_ITEMS: MenuItem[] = [
  // STARTERS
  {
    id: 'starter-scallop',
    name: 'Caramelized Hokkaido Scallop',
    category: 'Starters',
    description:
      'Pan-seared diver scallops resting on warm saffron beurre blanc, crowned with Oscietra caviar and coastal chervil.',
    price: 42,
    image: '/images/dish-scallop.jpg',
    imageAlt: 'Pan-seared Hokkaido scallops with saffron beurre blanc and dark caviar',
    dietaryTags: ['GF', "Chef's Signature"],
    featured: true,
    pairingNote: 'Pairs with Chablis Premier Cru Montmains',
  },
  {
    id: 'starter-crudo',
    name: 'Cured Salmon & Herb Crudo',
    category: 'Starters',
    description:
      'Delicate citrus-cured salmon ribboned with reduced balsamic jus, coastal micro-herbs, and charred sourdough accompaniment.',
    price: 34,
    image: '/images/dish-tartare.jpg',
    imageAlt: 'Fine dining cured salmon starter served on a white porcelain plate at a candlelit table',
    dietaryTags: ['Signature Starter'],
  },
  {
    id: 'starter-turbot-bite',
    name: 'Champagne-Poached Coastal Tasting',
    category: 'Starters',
    description:
      'A delicate opening portion of poached white fish bathed in airy Champagne beurre monté, sea asparagus, and golden fennel pollen.',
    price: 36,
    image: '/images/dish-turbot.jpg',
    imageAlt: 'Poached white fish starter with Champagne foam and sea asparagus',
    dietaryTags: ['GF'],
  },

  // MAIN COURSES
  {
    id: 'main-wagyu',
    name: 'Charcoal-Grilled A5 Wagyu Striploin',
    category: 'Main Courses',
    description:
      'Binchotan-seared Miyazaki Wagyu layered alongside crisp golden pommes anna, charred shallot petals, and vintage bordelaise jus.',
    price: 118,
    image: '/images/dish-wagyu.jpg',
    imageAlt: 'Sliced charcoal-grilled A5 Wagyu striploin with pommes anna and bordelaise jus',
    dietaryTags: ['GF', "Chef's Signature"],
    featured: true,
    pairingNote: 'Pairs with Pauillac Grand Vin, 2016',
  },
  {
    id: 'main-turbot',
    name: 'Butter-Poached Wild Turbot',
    category: 'Main Courses',
    description:
      'Line-caught Atlantic turbot gently poached in cultured butter, finished with airy champagne beurre monté, sea asparagus, and fennel pollen.',
    price: 78,
    image: '/images/dish-turbot.jpg',
    imageAlt: 'Butter-poached wild turbot fillet with champagne foam and sea asparagus',
    dietaryTags: ['GF', "Chef's Signature"],
    featured: true,
    pairingNote: 'Pairs with Meursault Les Narvaux',
  },
  {
    id: 'main-duck',
    name: 'Dry-Aged Duck Breast à l’Orange Amère',
    category: 'Main Courses',
    description:
      'Fourteen-day aged duck roasted on the crown, glazed with bitter Seville orange and star anise, accompanied by silky celeriac mousseline.',
    price: 68,
    image: '/images/dish-wagyu.jpg',
    imageAlt: 'Roasted main course plated with rich dark reduction',
    dietaryTags: ['GF'],
  },

  // DESSERTS
  {
    id: 'dessert-ganache',
    name: 'Valrhona Dark Chocolate & Ganache',
    category: 'Desserts',
    description:
      'Warm 70% Guanaja chocolate sponge finished tableside with a glossy pour of single-origin dark chocolate ganache.',
    price: 26,
    image: '/images/dish-souffle.jpg',
    imageAlt: 'Layered dark chocolate dessert finished with warm poured chocolate ganache',
    dietaryTags: ['V', "Chef's Signature"],
    featured: true,
    pairingNote: 'Pairs with Banyuls Rimage',
  },
  {
    id: 'dessert-tasting',
    name: 'Warm Cocoa & Espresso Service',
    category: 'Desserts',
    description:
      'A lighter evening finale pairing dark cocoa bitterness with Madagascar vanilla notes and roasted single-origin espresso.',
    price: 22,
    image: '/images/dish-souffle.jpg',
    imageAlt: 'Rich dark chocolate pastry drizzled with warm ganache',
    dietaryTags: ['V'],
  },

  // BEVERAGES
  {
    id: 'bev-champagne',
    name: 'Vintage Brut Champagne — By the Glass',
    category: 'Beverages',
    description:
      'Chardonnay-forward grower Champagne aged six years on the lees, offering notes of brioche, toasted hazelnut, and bright lemon zest.',
    price: 34,
    image: '/images/experience-wine.jpg',
    imageAlt: 'Sommelier pouring golden vintage champagne into a crystal flute',
    dietaryTags: ['Cellar Selection'],
  },
  {
    id: 'bev-cocktail',
    name: 'The Aurelia Smoked Saffron Coupe',
    category: 'Beverages',
    description:
      'Small-batch botanical gin infused with saffron threads, bergamot liqueur, dry vermouth, and a whisper of charred cedar smoke.',
    price: 25,
    image: '/images/dish-cocktail.jpg',
    imageAlt: 'Amber luxury craft cocktail in a crystal glass on a dark bar',
    dietaryTags: ['House Cocktail'],
  },
  {
    id: 'bev-zeroproof',
    name: 'Zero-Proof Verjus & White Tea Elixir',
    category: 'Beverages',
    description:
      'Cold-brewed Silver Needle tea layered with green grape verjus, wild elderflower, and sparkling mineral water.',
    price: 18,
    image: '/images/dish-cocktail.jpg',
    imageAlt: 'Non-alcoholic botanical coupe served in crystal glassware',
    dietaryTags: ['Zero-Proof', 'VG'],
  },
];

export const GALLERY_IMAGES = [
  {
    src: '/images/hero-dining.jpg',
    alt: 'Main dining room illuminated by brass sconces and candlelight',
    caption: 'The Main Salon at Dusk',
    span: 'md:col-span-2 md:row-span-2',
  },
  {
    src: '/images/dish-scallop.jpg',
    alt: 'Caramelized Hokkaido scallops with saffron beurre blanc and caviar',
    caption: 'Hokkaido Scallop & Oscietra',
    span: 'md:col-span-1',
  },
  {
    src: '/images/experience-wine.jpg',
    alt: 'Sommelier pouring vintage Champagne into crystal stemware',
    caption: 'Cellar Service',
    span: 'md:col-span-1',
  },
  {
    src: '/images/dish-turbot.jpg',
    alt: 'Butter-poached wild turbot with champagne foam',
    caption: 'Atlantic Turbot',
    span: 'md:col-span-1',
  },
  {
    src: '/images/dish-wagyu.jpg',
    alt: 'Charcoal-grilled A5 Wagyu striploin with pommes anna',
    caption: 'A5 Wagyu Over Binchotan',
    span: 'md:col-span-1',
  },
  {
    src: '/images/chef-portrait.jpg',
    alt: 'Executive Chef plating a tasting course in the kitchen',
    caption: 'Quiet Precision at the Pass',
    span: 'md:col-span-2',
  },
];

// Clearly identified fictional sample testimonials for demo purposes
export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    quote:
      'From the hushed warmth of the charcoal salon to the final pour of crème anglaise, every detail felt composed without ever feeling rehearsed.',
    author: 'Elena M.',
    origin: 'Zurich',
    occasion: 'Anniversary Dinner',
  },
  {
    id: 'test-2',
    quote:
      'The Hokkaido scallop alone would justify the journey. Pair it with the sommelier’s coastal white selection and let the evening unfold slowly.',
    author: 'David K.',
    origin: 'London',
    occasion: 'Chef’s Tasting Menu',
  },
  {
    id: 'test-3',
    quote:
      'Rarely does fine dining feel so deeply hospitable. Every member of the team seemed to anticipate what the table wanted before we spoke.',
    author: 'Mei-Ling C.',
    origin: 'Singapore',
    occasion: 'Private Celebration',
  },
];

export const CHEF_PROFILE = {
  name: 'Chef Laurent Moreau',
  title: 'Founder & Executive Chef (Fictional Persona)',
  image: '/images/chef-portrait.jpg',
  quote:
    'We never cook to dazzle with noise. Our work is to listen to the harvest, honor the producer, and place one honest memory on the table.',
  paragraphs: [
    'Trained across classic Lyon kitchens and minimalist coastal ateliers in San Sebastián, Chef Laurent Moreau founded AURELIA as a quiet counterpoint to hurried luxury.',
    'Each season, the kitchen partners directly with small-scale fishermen, mountain cheesemakers, and regenerative market gardeners. Menus evolve weekly as ingredients reach their brief peak.',
  ],
};

export const RESTAURANT_VALUES = [
  {
    number: '01',
    title: 'Seasonal Provenance',
    description:
      'Every plate begins with relationships built directly with growers, line-fishermen, and heritage millers rather than broadline distributors.',
  },
  {
    number: '02',
    title: 'Unrushed Pacing',
    description:
      'We seat our dining room lightly so every table owns its evening. No double turns, no hurried checks — simply generous rhythm.',
  },
  {
    number: '03',
    title: 'Architectural Craft',
    description:
      'Classical French sauces meet clean contemporary restraint, allowing clarity of flavor to stand ahead of ornament.',
  },
  {
    number: '04',
    title: 'Warm Discretion',
    description:
      'True hospitality feels effortless and observant. Our dining room welcomes celebration, quiet conversation, and international travelers alike.',
  },
];

export const DINING_ACTS = [
  {
    act: 'I',
    title: 'Arrival & Aperitif',
    description:
      'Step from the street into candlelit charcoal plaster walls and settle in with grower Champagne or a zero-proof botanical infusion.',
  },
  {
    act: 'II',
    title: 'The Seasonal Progression',
    description:
      'Explore our à la carte menu or seven-course tasting journey, paced in harmony with your table and guided by our cellar sommelier.',
  },
  {
    act: 'III',
    title: 'Digestifs & Lingering',
    description:
      'Conclude with warm soufflé, single-origin infusions, and rare vintage armagnac served unhurried beside the salon hearth.',
  },
];
