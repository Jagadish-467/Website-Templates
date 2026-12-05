export type BrandId = 'melto' | 'stride' | 'sudly' | 'woofle' | 'dewbi';

export type PackShapeConfig =
  | {
      prof: 'lathe';
      profile: number[];
    }
  | {
      prof: 'bag';
      crTop: number;
      crBot: number;
      puff: number;
    }
  | {
      prof: 'box';
      depth: number;
    };

export interface BrandItem {
  name: string;
  box: [number, number, number, number];
  color: string;
  bitIndex: number;
  pale?: boolean;
  ingredients?: string;
}

export interface BrandStep {
  headline?: string; // undefined on step 4 -> uses active item name
  caption: string;
  ry: number;
}

export interface BrandConfig {
  id: BrandId;
  name: string;
  category: string;
  title: string;
  description: string;
  logoPath: string;
  ink: string;
  cream: string;
  dark: string;
  accent: string;
  defaultGlow: string;
  defaultIndex: number;
  packSheet: string;
  ingSheet: string;
  introVideo: string;
  sheetW: number;
  sheetH: number;
  ingSheetW: number;
  ingSheetH: number;
  hs: number;
  shadowMode: 'pool' | 'bar';
  shape: PackShapeConfig;
  items: BrandItem[];
  bits: [number, number, number, number][];
  back: {
    unit: string;
    panelX: [number, number];
    panelY: [number, number];
    panelTitle: string;
    panelSub: string;
    rows: [string, string][];
    hasIngredientsAndBarcode: boolean;
    footer: string;
    footerY: number;
  };
  nav: {
    links: [string, string, string, string];
    nextAria: string;
  };
  inside: {
    desktopBar: { left: number; top: number; w: number; h: number };
    phoneBar: { left: number; top: number; w: number; h: number };
    iconLabels: [string, string, string, string];
    steps: [BrandStep, BrandStep, BrandStep, BrandStep];
  };
  shop: {
    headline: [string, string];
    caption: string;
    pk: { w: number; h: number; top: number };
    addUnit: string;
  };
  builder: {
    slotSprite: { w: number; h: number };
    thumbSprite: { w: number; h: number };
  };
}

export const MELTO_PROFILE = [
  0.0703, 0.3299, 0.4039, 0.4311, 0.4427, 0.4529, 0.4696, 0.48, 0.4831, 0.4861,
  0.4856, 0.4819, 0.4473, 0.4434, 0.4401, 0.4367, 0.4327, 0.4299, 0.426, 0.4223,
  0.4188, 0.4142, 0.4104, 0.4065, 0.403, 0.3988, 0.3954, 0.3914, 0.3872, 0.3835,
  0.3787, 0.3759, 0.3712, 0.3671, 0.3629, 0.3592, 0.355, 0.351, 0.3483, 0.3436,
  0.3394, 0.336, 0.3318, 0.3276, 0.3232, 0.3202, 0.316, 0.3116, 0.3074, 0.3035,
  0.2993, 0.2951, 0.2914, 0.2872, 0.2824, 0.2782, 0.2738, 0.2694, 0.2654, 0.2601,
  0.2557, 0.2506, 0.2459, 0.2408, 0.236, 0.232, 0.2271, 0.2223, 0.2176, 0.2128,
  0.2081, 0.2021, 0.1972, 0.1919, 0.1856, 0.1791, 0.1733, 0.1671, 0.1601, 0.155,
  0.1483, 0.1408, 0.1336, 0.126, 0.1188, 0.1114, 0.1044, 0.0968, 0.0891, 0.0817,
  0.0733, 0.0647, 0.0559, 0.0469, 0.0362, 0.0014,
];

const STRIDE_SHEET =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261116_132032_30242d8c-5062-4d60-8a3d-238f0a2ff788.png&w=2200&q=85';

const WOOFLE_SHEET =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145413_b1274d7e-45d1-4518-8e49-1b8a462c65e3.png&w=2200&q=85';

export const BRANDS: BrandConfig[] = [
  {
    id: 'melto',
    name: 'MELTO',
    category: 'Ice Cream Cones',
    title: 'Melto: Wrapped Ice Cream Cones',
    description: 'Five frozen flavours in a crisp wrapped cone. Slow churned, fast frozen.',
    logoPath: 'M18 29 11.2 13.5h13.6z M11 12.4a7 6.2 0 0 1 14 0z',
    ink: '#1f1a1e',
    cream: '#fbf3ec',
    dark: '#191a1e',
    accent: '#b9a3d6',
    defaultGlow: '#b9a3d6',
    defaultIndex: 1,
    packSheet:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_144339_d4185a4c-520e-4bf5-844b-e5533b3d51db.png&w=2200&q=85',
    ingSheet:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145656_0aa50993-6942-499b-9767-78122d66b95c.png&w=2200&q=85',
    introVideo:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261130_143626_eb260b42-a9fe-49a1-9d10-03d535db34f8.mp4',
    sheetW: 2688,
    sheetH: 1520,
    ingSheetW: 2688,
    ingSheetH: 1520,
    hs: 1,
    shadowMode: 'pool',
    shape: { prof: 'lathe', profile: MELTO_PROFILE },
    items: [
      { name: 'Mango Sticky Rice', box: [114, 117, 423, 938], color: '#f2c27a', bitIndex: 0 },
      { name: 'Strawberry Cheesecake', box: [621, 117, 423, 938], color: '#eea5b5', bitIndex: 1 },
      { name: 'Ube Coconut', box: [1128, 117, 423, 938], color: '#b9a3d6', bitIndex: 2 },
      { name: 'Dubai Pistachio', box: [1640, 117, 423, 938], color: '#e6d7a6', bitIndex: 3, pale: true },
      { name: 'Black Sesame', box: [2149, 117, 423, 938], color: '#b8b0aa', bitIndex: 4 },
    ],
    bits: [
      [51, 476, 524, 434],
      [628, 481, 438, 443],
      [1119, 497, 448, 436],
      [1614, 488, 479, 448],
      [2152, 480, 491, 424],
    ],
    back: {
      unit: '110 ML',
      panelX: [0.2, 0.8],
      panelY: [0.215, 0.485],
      panelTitle: 'NUTRITION',
      panelSub: 'Per cone (110 ml)',
      rows: [
        ['Energy', '240 kcal'],
        ['Fat', '12 g'],
        ['Carbohydrate', '28 g'],
        ['Sugars', '21 g'],
        ['Protein', '4 g'],
      ],
      hasIngredientsAndBarcode: false,
      footer: 'SLOW CHURNED',
      footerY: 0.535,
    },
    nav: {
      links: ['Flavors', 'Inside', 'Shop', 'Range'],
      nextAria: 'Next flavour',
    },
    inside: {
      desktopBar: { left: 671.9, top: 110.0, w: 316.2, h: 694 },
      phoneBar: { left: 118.5, top: 200.0, w: 153.1, h: 336 },
      iconLabels: [
        'Step 1: real cream',
        'Step 2: slow churned',
        'Step 3: dipped by hand',
        'Step 4: your flavour',
      ],
      steps: [
        { headline: 'REAL CREAM,\nFIRST', caption: "Fresh cream, real fruit.\nNothing you can't say.", ry: 0 },
        { headline: 'SLOW CHURNED,\nFAST FROZEN', caption: 'Real cream.\nReal fruit.', ry: 180 },
        { headline: 'DIPPED\nBY HAND', caption: 'Chocolate-lined cone.\nCrisp to the tip.', ry: 360 },
        { caption: '110 ml of good stuff.\nKept at −18°.', ry: 720 },
      ],
    },
    shop: {
      headline: ['GRAB', 'A CONE'],
      caption: 'Five frozen flavours.\nCrisp cone, every time.\nPick your favourite (or try them all).',
      pk: { w: 116.2, h: 255, top: 104.0 },
      addUnit: 'a cone',
    },
    builder: {
      slotSprite: { w: 88.4, h: 194 },
      thumbSprite: { w: 34.6, h: 76 },
    },
  },
  {
    id: 'stride',
    name: 'STRIDE',
    category: 'Plant Protein Bars',
    title: 'Stride: Plant Protein Bars',
    description: 'Five bold flavours of plant protein bar. Pressed, not baked.',
    logoPath: 'M8.5 24.5 15.2 12.5 19.6 19.4 22.7 14.8 27.5 24.5z',
    ink: '#1c1a1f',
    cream: '#f0e8e0',
    dark: '#191a1e',
    accent: '#8fa8a3',
    defaultGlow: '#94bdb4',
    defaultIndex: 1,
    packSheet: STRIDE_SHEET,
    ingSheet: STRIDE_SHEET,
    introVideo:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261116_131908_b6239896-c077-450c-ad91-575153973fcf.mp4',
    sheetW: 2688,
    sheetH: 1520,
    ingSheetW: 2688,
    ingSheetH: 1520,
    hs: 1,
    shadowMode: 'bar',
    shape: { prof: 'bag', crTop: 0.062, crBot: 0.062, puff: 0.118 },
    items: [
      {
        name: 'Peanut Cocoa',
        box: [98, 145, 403, 849],
        color: '#b79474',
        bitIndex: 1,
        ingredients: 'Peanuts, oats, dates, cocoa, pea protein, sea salt.',
      },
      {
        name: 'Berry Oat',
        box: [620, 145, 402, 849],
        color: '#ab9ac4',
        bitIndex: 0,
        ingredients: 'Oats, blueberries, raspberries, dates, pea protein, almonds.',
      },
      {
        name: 'Salted Caramel',
        box: [1137, 145, 402, 849],
        color: '#d1ad6c',
        bitIndex: 2,
        ingredients: 'Dates, cashews, oats, pea protein, sea salt, vanilla.',
      },
      {
        name: 'Mint Chip',
        box: [1661, 145, 402, 849],
        color: '#94bdb4',
        bitIndex: 3,
        ingredients: 'Oats, dark chocolate, almonds, pea protein, peppermint oil.',
      },
      {
        name: 'Strawberry',
        box: [2184, 145, 403, 849],
        color: '#d396a7',
        bitIndex: 4,
        ingredients: 'Oats, strawberries, dates, cashews, pea protein, lemon.',
      },
    ],
    bits: [
      [650, 1090, 340, 305],
      [110, 1125, 280, 255],
      [1175, 1110, 320, 285],
      [1680, 1085, 380, 305],
      [2280, 1095, 250, 295],
    ],
    back: {
      unit: '50 G',
      panelX: [0.15, 0.85],
      panelY: [0.215, 0.575],
      panelTitle: 'NUTRITION',
      panelSub: 'Serving size 1 bar (50 g)',
      rows: [
        ['Calories', '210'],
        ['Protein', '12 g'],
        ['Total fat', '9 g'],
        ['Carbohydrate', '22 g'],
        ['Fibre', '6 g'],
        ['Sugars', '8 g'],
        ['Salt', '0.2 g'],
      ],
      hasIngredientsAndBarcode: true,
      footer: 'PRESSED, NOT BAKED',
      footerY: 0.885,
    },
    nav: {
      links: ['Flavors', 'Inside', 'Shop', 'Range'],
      nextAria: 'Next flavour',
    },
    inside: {
      desktopBar: { left: 665, top: 110, w: 330, h: 694 },
      phoneBar: { left: 115, top: 200, w: 160, h: 336 },
      iconLabels: [
        'Step 1: real food',
        'Step 2: pressed not baked',
        'Step 3: wrapped same day',
        'Step 4: your flavour',
      ],
      steps: [
        { headline: 'REAL FOOD,\nFIRST', caption: "Oats, nuts, fruit.\nNothing you can't say.", ry: 0 },
        { headline: 'PRESSED,\nNOT BAKED', caption: 'Real ingredients.\nClean energy.', ry: 180 },
        { headline: 'WRAPPED\nSAME DAY', caption: 'Cold-pressed at dawn.\nSealed by noon.', ry: 360 },
        { caption: '12g plant protein.\nNo crash.', ry: 720 },
      ],
    },
    shop: {
      headline: ['GRAB', 'A BAG'],
      caption: 'Five bold flavours. Same\nreal ingredients. Pick your\nfavourite (or try them all).',
      pk: { w: 121, h: 255, top: 104 },
      addUnit: 'a bag',
    },
    builder: {
      slotSprite: { w: 92, h: 194 },
      thumbSprite: { w: 36, h: 76 },
    },
  },
  {
    id: 'sudly',
    name: 'SUDLY',
    category: 'Cold Process Soap',
    title: 'Sudly: Cold Process Soap Packs',
    description: 'Five scents of handmade cold process soap. Cured, not poured.',
    logoPath:
      'M18 8.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z M25.5 21a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6z M11 22.5a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6z',
    ink: '#1e1a20',
    cream: '#f7f1ea',
    dark: '#191a1e',
    accent: '#f0b96b',
    defaultGlow: '#f0b96b',
    defaultIndex: 1,
    packSheet:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145404_2d4d3039-206c-4f51-8835-5f9bc5e5f9a3.png&w=2200&q=85',
    ingSheet:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145725_8d234094-8b9e-4bf3-9de2-c44ecbb9cb73.png&w=2200&q=85',
    introVideo:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261130_143633_91a1266f-432a-40de-a717-9cd4519c9016.mp4',
    sheetW: 2688,
    sheetH: 1520,
    ingSheetW: 2688,
    ingSheetH: 1520,
    hs: 0.86,
    shadowMode: 'pool',
    shape: { prof: 'box', depth: 0.34 },
    items: [
      {
        name: 'Lavender Honey',
        box: [98, 240, 440, 710],
        color: '#b7a6d8',
        bitIndex: 0,
        ingredients: 'Olive oil, coconut oil, shea butter, honey, lavender essential oil.',
      },
      {
        name: 'Oat Milk',
        box: [611, 239, 440, 710],
        color: '#e3d6c4',
        bitIndex: 1,
        pale: true,
        ingredients: 'Olive oil, coconut oil, oat milk, colloidal oats, shea butter.',
      },
      {
        name: 'Rose Clay',
        box: [1124, 240, 440, 710],
        color: '#e4a9a6',
        bitIndex: 2,
        ingredients: 'Olive oil, coconut oil, pink clay, rose petals, geranium oil.',
      },
      {
        name: 'Charcoal Detox',
        box: [1636, 241, 440, 710],
        color: '#8d8a92',
        bitIndex: 3,
        ingredients: 'Olive oil, coconut oil, activated charcoal, tea tree oil.',
      },
      {
        name: 'Citrus Peel',
        box: [2151, 241, 440, 710],
        color: '#f0b96b',
        bitIndex: 4,
        ingredients: 'Olive oil, coconut oil, orange peel, sweet orange oil.',
      },
    ],
    bits: [
      [52, 462, 473, 492],
      [568, 520, 477, 432],
      [1067, 557, 497, 377],
      [1600, 543, 491, 371],
      [2134, 556, 509, 369],
    ],
    back: {
      unit: '100 G',
      panelX: [0.15, 0.85],
      panelY: [0.215, 0.575],
      panelTitle: 'INSIDE',
      panelSub: 'One pack (100 g)',
      rows: [
        ['Olive oil', '38%'],
        ['Coconut oil', '25%'],
        ['Shea butter', '15%'],
        ['Castor oil', '7%'],
        ['Botanicals', '5%'],
        ['Cure time', '6 wks'],
        ['pH', '9.5'],
      ],
      hasIngredientsAndBarcode: true,
      footer: 'CURED, NOT POURED',
      footerY: 0.885,
    },
    nav: {
      links: ['Scents', 'Inside', 'Shop', 'Range'],
      nextAria: 'Next scent',
    },
    inside: {
      desktopBar: { left: 643.8, top: 158.6, w: 372.4, h: 596.8 },
      phoneBar: { left: 104.8, top: 223.5, w: 180.3, h: 289 },
      iconLabels: [
        'Step 1: plant oils',
        'Step 2: cured not poured',
        'Step 3: boxed by hand',
        'Step 4: your scent',
      ],
      steps: [
        { headline: 'PLANT OILS,\nFIRST', caption: "Olive, coconut, shea.\nNothing you can't say.", ry: 0 },
        { headline: 'CURED,\nNOT POURED', caption: 'Slow cured.\nSkin kind.', ry: 180 },
        { headline: 'BOXED\nBY HAND', caption: 'Cut at dawn.\nBoxed by noon.', ry: 360 },
        { caption: '100 g pack.\nLasts for weeks.', ry: 720 },
      ],
    },
    shop: {
      headline: ['GRAB', 'A BOX'],
      caption: 'Five scents. Cured for\nsix weeks. Pick your\nfavourite (or try them all).',
      pk: { w: 136.8, h: 219.3, top: 121.8 },
      addUnit: 'a box',
    },
    builder: {
      slotSprite: { w: 104.1, h: 166.8 },
      thumbSprite: { w: 40.8, h: 65.4 },
    },
  },
  {
    id: 'woofle',
    name: 'WOOFLE',
    category: 'Grain-Free Dog Treats',
    title: 'Woofle: Grain-Free Dog Treats',
    description: 'Five grain-free dog treat recipes, baked in small batches.',
    logoPath:
      'M18 17.5c3.6 0 6.6 3.3 6.6 6.1 0 2.3-2 3-3.6 3-1.3 0-2-.7-3-.7s-1.7.7-3 .7c-1.6 0-3.6-.7-3.6-3 0-2.8 3-6.1 6.6-6.1z M11 12.2a2.3 2.9 0 1 1 0 5.8 2.3 2.9 0 0 1 0-5.8z M25 12.2a2.3 2.9 0 1 1 0 5.8 2.3 2.9 0 0 1 0-5.8z M15.4 7.8a2.3 2.9 0 1 1 0 5.8 2.3 2.9 0 0 1 0-5.8z M20.6 7.8a2.3 2.9 0 1 1 0 5.8 2.3 2.9 0 0 1 0-5.8z',
    ink: '#1d1a22',
    cream: '#f8f2ea',
    dark: '#191a1e',
    accent: '#ee9e5c',
    defaultGlow: '#ee9e5c',
    defaultIndex: 1,
    packSheet: WOOFLE_SHEET,
    ingSheet: WOOFLE_SHEET,
    introVideo:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261130_143639_716cfa91-d23b-466b-abc0-358ce9355913.mp4',
    sheetW: 2688,
    sheetH: 1520,
    ingSheetW: 2688,
    ingSheetH: 1520,
    hs: 0.84,
    shadowMode: 'pool',
    shape: { prof: 'bag', crTop: 0.07, crBot: 0, puff: 0.1 },
    items: [
      {
        name: 'Salmon & Sweet Potato',
        box: [55, 206, 486, 754],
        color: '#f2a98a',
        bitIndex: 0,
        ingredients: 'Salmon, sweet potato, chickpea flour, egg, flaxseed.',
      },
      {
        name: 'Blueberry Oat',
        box: [579, 208, 486, 754],
        color: '#a7b4e3',
        bitIndex: 1,
        ingredients: 'Blueberries, gluten-free oats, chickpea flour, egg, coconut oil.',
      },
      {
        name: 'Peanut Butter Banana',
        box: [1104, 208, 486, 754],
        color: '#e9c98a',
        bitIndex: 2,
        ingredients: 'Peanut butter, banana, chickpea flour, egg, honey.',
      },
      {
        name: 'Pumpkin Spice',
        box: [1623, 209, 486, 754],
        color: '#ee9e5c',
        bitIndex: 3,
        ingredients: 'Pumpkin, chickpea flour, egg, cinnamon, coconut oil.',
      },
      {
        name: 'Beef & Beet',
        box: [2144, 210, 486, 754],
        color: '#c98d9c',
        bitIndex: 4,
        ingredients: 'Beef, beetroot, chickpea flour, egg, parsley.',
      },
    ],
    bits: [
      [80, 1056, 402, 327],
      [603, 1081, 426, 308],
      [1138, 1061, 394, 325],
      [1661, 1063, 403, 323],
      [2176, 1061, 394, 337],
    ],
    back: {
      unit: '150 G',
      panelX: [0.15, 0.85],
      panelY: [0.215, 0.575],
      panelTitle: 'ANALYSIS',
      panelSub: 'Per 100 g of treats',
      rows: [
        ['Protein', '24%'],
        ['Fat', '9%'],
        ['Fibre', '4%'],
        ['Moisture', '12%'],
        ['Ash', '6%'],
        ['Treats / day', '3–5'],
        ['Grain', 'none'],
      ],
      hasIngredientsAndBarcode: true,
      footer: 'BAKED SLOW',
      footerY: 0.885,
    },
    nav: {
      links: ['Recipes', 'Inside', 'Shop', 'Range'],
      nextAria: 'Next recipe',
    },
    inside: {
      desktopBar: { left: 641.0, top: 165.5, w: 377.9, h: 583 },
      phoneBar: { left: 103.5, top: 226.9, w: 183, h: 282.2 },
      iconLabels: [
        'Step 1: real food',
        'Step 2: baked slow',
        'Step 3: packed same day',
        'Step 4: your recipe',
      ],
      steps: [
        { headline: 'REAL FOOD,\nFIRST', caption: "Fish, fruit, veg.\nNothing you can't say.", ry: 0 },
        { headline: 'BAKED SLOW,\nWAGGED FAST', caption: 'Real food.\nNo fillers.', ry: 180 },
        { headline: 'PACKED\nSAME DAY', caption: 'Baked at dawn.\nSealed by noon.', ry: 360 },
        { caption: 'Grain free.\nVet approved recipes.', ry: 720 },
      ],
    },
    shop: {
      headline: ['GRAB', 'A POUCH'],
      caption: 'Five recipes. Baked in\nsmall batches. Pick their\nfavourite (or try them all).',
      pk: { w: 138.9, h: 214.2, top: 124.4 },
      addUnit: 'a pouch',
    },
    builder: {
      slotSprite: { w: 105.6, h: 163 },
      thumbSprite: { w: 41.4, h: 63.8 },
    },
  },
  {
    id: 'dewbi',
    name: 'DEWBI',
    category: 'K-Beauty Sheet Masks',
    title: 'Dewbi: K-Beauty Sheet Masks',
    description: 'Five essence-soaked sheet masks. Soaked, not sprayed.',
    logoPath: 'M18 7.5c4.2 5.4 7.2 9.4 7.2 13a7.2 7.2 0 0 1-14.4 0c0-3.6 3-7.6 7.2-13z',
    ink: '#201a20',
    cream: '#fbf6f2',
    dark: '#191a1e',
    accent: '#eea9bf',
    defaultGlow: '#eea9bf',
    defaultIndex: 1,
    packSheet:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145418_a9bee628-3221-46a8-9fc4-ace4981b3a6a.png&w=2200&q=85',
    ingSheet:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_145751_5cd39bea-d0da-4a7a-a5bc-770bbf693036.png&w=2200&q=85',
    introVideo:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261130_143645_786fd7fa-3033-473b-8b29-6c120c6a28dc.mp4',
    sheetW: 2688,
    sheetH: 1520,
    ingSheetW: 2688,
    ingSheetH: 1520,
    hs: 0.84,
    shadowMode: 'pool',
    shape: { prof: 'bag', crTop: 0.045, crBot: 0.045, puff: 0.05 },
    items: [
      {
        name: 'Rice Glow',
        box: [35, 179, 494, 729],
        color: '#efe3cf',
        bitIndex: 0,
        pale: true,
        ingredients: 'Rice water, niacinamide, glycerin, panthenol, allantoin.',
      },
      {
        name: 'Honey Jelly',
        box: [565, 179, 494, 729],
        color: '#f2cd78',
        bitIndex: 1,
        pale: true,
        ingredients: 'Honey extract, propolis, glycerin, hyaluronic acid, panthenol.',
      },
      {
        name: 'Peach Collagen',
        box: [1090, 181, 494, 729],
        color: '#f4b9a0',
        bitIndex: 2,
        ingredients: 'Peach extract, hydrolysed collagen, glycerin, ceramide NP.',
      },
      {
        name: 'Pearl Bright',
        box: [1618, 180, 494, 729],
        color: '#dfe0ec',
        bitIndex: 3,
        pale: true,
        ingredients: 'Pearl powder, niacinamide, glycerin, licorice root extract.',
      },
      {
        name: 'Rose Peptide',
        box: [2158, 180, 494, 729],
        color: '#eea9bf',
        bitIndex: 4,
        ingredients: 'Rose water, peptide complex, glycerin, hyaluronic acid.',
      },
    ],
    bits: [
      [42, 486, 483, 474],
      [582, 435, 453, 544],
      [1076, 491, 482, 459],
      [1641, 504, 442, 452],
      [2121, 463, 524, 508],
    ],
    back: {
      unit: '25 ML',
      panelX: [0.15, 0.85],
      panelY: [0.215, 0.575],
      panelTitle: 'HOW TO USE',
      panelSub: 'One mask, 15–20 minutes',
      rows: [
        ['1', 'Cleanse skin'],
        ['2', 'Unfold mask'],
        ['3', 'Apply 20 min'],
        ['4', 'Remove gently'],
        ['5', 'Pat in essence'],
        ['Skin type', 'all'],
        ['Use', '2–3 / wk'],
      ],
      hasIngredientsAndBarcode: true,
      footer: 'SOAKED, NOT SPRAYED',
      footerY: 0.885,
    },
    nav: {
      links: ['Masks', 'Inside', 'Shop', 'Range'],
      nextAria: 'Next mask',
    },
    inside: {
      desktopBar: { left: 631.5, top: 165.5, w: 397.1, h: 583 },
      phoneBar: { left: 98.9, top: 226.9, w: 192.2, h: 282.2 },
      iconLabels: [
        'Step 1: clean skin',
        'Step 2: soaked not sprayed',
        'Step 3: sealed same day',
        'Step 4: your mask',
      ],
      steps: [
        { headline: 'CLEAN SKIN,\nFIRST', caption: "Rice, honey, peach.\nNothing you can't say.", ry: 0 },
        { headline: 'SOAKED,\nNOT SPRAYED', caption: '20 minutes.\nGlass skin.', ry: 180 },
        { headline: 'SEALED\nSAME DAY', caption: 'Soaked at dawn.\nSealed by noon.', ry: 360 },
        { caption: '25 ml essence.\nOne soak each.', ry: 720 },
      ],
    },
    shop: {
      headline: ['GRAB', 'A MASK'],
      caption: 'Five masks. One soak\neach. Pick your\nfavourite (or try them all).',
      pk: { w: 145.9, h: 214.2, top: 124.4 },
      addUnit: 'a mask',
    },
    builder: {
      slotSprite: { w: 111, h: 163 },
      thumbSprite: { w: 43.5, h: 63.8 },
    },
  },
];

export const BRAND_MAP: Record<BrandId, BrandConfig> = {
  melto: BRANDS[0],
  stride: BRANDS[1],
  sudly: BRANDS[2],
  woofle: BRANDS[3],
  dewbi: BRANDS[4],
};

export function spriteStyle(
  box: [number, number, number, number],
  sw: number,
  sh: number,
  pad: number,
  imageUrl?: string
): Record<string, string> {
  const x = box[0] - pad;
  const y = box[1] - pad;
  const w = box[2] + 2 * pad;
  const h = box[3] + 2 * pad;
  const style: Record<string, string> = {
    backgroundSize: `${(sw / w) * 100}% ${(sh / h) * 100}%`,
    backgroundPosition: `${(x / (sw - w)) * 100}% ${(y / (sh - h)) * 100}%`,
  };
  if (imageUrl) {
    style.backgroundImage = `url("${imageUrl}")`;
  }
  return style;
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
