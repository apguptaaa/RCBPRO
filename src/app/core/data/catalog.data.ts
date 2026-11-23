import { Category, Occasion, Product } from '../models/product.model';

export const CATEGORY_DATA: Category[] = [
  { name: 'Simple Cakes',       image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=500&q=85' },
  { name: 'Theme Cakes',        image: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=500&q=85' },
  { name: 'Designer Cakes',     image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=500&q=85' },
  { name: 'Cartoon Cakes',      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=85' },
  { name: 'Pinata Cake',        image: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=500&q=85' },
  { name: 'Bento Cakes',        image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=500&q=85' },
  { name: 'Cupcakes',           image: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=500&q=85' },
  { name: 'Home Chocolates',    image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=500&q=85' },
];

export interface SubCategory {
  name: string;
  image: string;
  note: string;
}

export interface CategoryMeta {
  subcategories: SubCategory[];
  heroDescription: string;
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  'Bento Cakes': {
    heroDescription: 'Adorable single-serve bento cakes, handcrafted for every mood and moment.',
    subcategories: [
      { name: 'Anniversary',  image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=85', note: 'Sweet gestures for two' },
      { name: 'Couple',       image: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=85', note: 'Celebrate love together' },
      { name: 'Birthday',     image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=85', note: 'Make every birthday special' },
      { name: 'Theme',        image: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=600&q=85', note: 'Custom themed designs' },
      { name: 'Floral',       image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=85', note: 'Delicate petal artistry' },
      { name: 'Minimal',      image: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=600&q=85', note: 'Clean, elegant designs' },
    ],
  },
  'Cupcakes': {
    heroDescription: 'Perfectly portioned eggless cupcakes for birthdays, parties and gifting.',
    subcategories: [
      { name: 'Birthday',     image: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=600&q=85', note: 'Party-ready bites' },
      { name: 'Chocolate',    image: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=600&q=85', note: 'Rich chocolate indulgence' },
      { name: 'Red Velvet',   image: 'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?auto=format&fit=crop&w=600&q=85', note: 'Classic velvet charm' },
      { name: 'Seasonal',     image: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=85', note: 'Fresh seasonal flavours' },
    ],
  },
  'Home Chocolates': {
    heroDescription: 'Handmade chocolates crafted in small batches — perfect for gifting.',
    subcategories: [
      { name: 'Gift Boxes',   image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=600&q=85', note: 'Beautifully boxed & ready' },
      { name: 'Dark',         image: 'https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=600&q=85', note: 'Intense & bittersweet' },
      { name: 'Milk',         image: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=600&q=85', note: 'Smooth & creamy classics' },
      { name: 'Truffles',     image: 'https://images.unsplash.com/photo-1549007953-2f2dc0b24019?auto=format&fit=crop&w=600&q=85', note: 'Melt-in-mouth perfection' },
    ],
  },
  'Simple Cakes': {
    heroDescription: 'Classic eggless cakes, freshly baked for everyday celebrations.',
    subcategories: [
      { name: 'Vanilla',      image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=85', note: 'Light & timeless' },
      { name: 'Chocolate',    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=85', note: 'Rich chocolate layers' },
      { name: 'Fruit',        image: 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=85', note: 'Fresh seasonal fruits' },
      { name: 'Butterscotch', image: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=600&q=85', note: 'Golden caramel crunch' },
    ],
  },
  'Theme Cakes': {
    heroDescription: 'Elaborate themed cakes that turn every party into a story.',
    subcategories: [
      { name: 'Kids',         image: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=600&q=85', note: 'Characters & cartoons' },
      { name: 'Princess',     image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=85', note: 'Fairytale magic' },
      { name: 'Space',        image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=85', note: 'Galactic adventures' },
      { name: 'Jungle',       image: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=600&q=85', note: 'Wild safari fun' },
    ],
  },
  'Designer Cakes': {
    heroDescription: 'Artisan designer cakes with exquisite finishes for every occasion.',
    subcategories: [
      { name: 'Drip Cakes',   image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=85', note: 'Dramatic drip finish' },
      { name: 'Floral',       image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=85', note: 'Elegant petal artistry' },
      { name: 'Wedding',      image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=85', note: 'Timeless bridal cakes' },
      { name: 'Luxury',       image: 'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=600&q=85', note: 'Premium gold finishes' },
    ],
  },
};



export const DEFAULT_FLAVOURS = ['Belgian chocolate', 'Vanilla berry', 'Red velvet', 'Butterscotch', 'Fresh fruit'];

const staticProduct = (
  id: number,
  name: string,
  category: string,
  price: number,
  image: string,
  description: string,
  unit_type: 'weight' | 'count' = 'weight'
): Product => ({
  id,
  name,
  category,
  price,
  oldPrice: price,
  rating: 0,
  reviews: 0,
  badge: 'Sample',
  veg: true,
  image,
  description,
  flavours: [...DEFAULT_FLAVOURS],
  unit_type
});

export const PRODUCTS: Product[] = [
  staticProduct(-1, 'Classic Vanilla Cake', 'Simple Cakes', 799, CATEGORY_DATA[0].image, 'A light, simple celebration cake with smooth vanilla cream.'),
  staticProduct(-2, 'Chocolate Truffle Cake', 'Simple Cakes', 999, CATEGORY_DATA[2].image, 'A rich chocolate cake finished with silky truffle frosting.'),
  staticProduct(-3, 'Fresh Fruit Cream Cake', 'Simple Cakes', 1099, CATEGORY_DATA[0].image, 'A soft cream cake topped with seasonal fruit.'),
  staticProduct(-4, 'Butterscotch Crunch Cake', 'Simple Cakes', 899, CATEGORY_DATA[2].image, 'A classic butterscotch cake with a gentle caramel crunch.'),
  staticProduct(-5, 'Chocolate Berry Cupcakes', 'Simple Cakes', 699, CATEGORY_DATA[0].image, 'A sample box of six chocolate cupcakes with berry frosting.', 'count'),
  staticProduct(-6, 'Dinosaur Adventure Cake', 'Theme Cakes', 1799, CATEGORY_DATA[1].image, 'A playful dinosaur-themed cake for a special celebration.'),
  staticProduct(-7, 'Princess Castle Cake', 'Theme Cakes', 1999, CATEGORY_DATA[1].image, 'A colorful castle-inspired cake for a storybook celebration.'),
  staticProduct(-8, 'Space Explorer Cake', 'Theme Cakes', 1899, CATEGORY_DATA[1].image, 'A space-themed cake decorated with stars and planets.'),
  staticProduct(-9, 'Jungle Safari Cake', 'Theme Cakes', 1799, CATEGORY_DATA[1].image, 'A safari-themed cake with a bright jungle-inspired finish.'),
  staticProduct(-10, 'Rainbow Celebration Cake', 'Theme Cakes', 1699, CATEGORY_DATA[1].image, 'A cheerful rainbow cake for birthdays and celebrations.'),
  staticProduct(-11, 'Belgian Chocolate Drip Cake', 'Designer Cakes', 1499, CATEGORY_DATA[2].image, 'A handcrafted chocolate cake with a polished drip finish.'),
  staticProduct(-12, 'Red Velvet Rose Cake', 'Designer Cakes', 1599, CATEGORY_DATA[2].image, 'A red velvet cake finished with elegant cream details.'),
  staticProduct(-13, 'Elegant Floral Cake', 'Designer Cakes', 1699, CATEGORY_DATA[2].image, 'A refined cake with a delicate floral-inspired design.'),
  staticProduct(-14, 'Golden Celebration Cake', 'Designer Cakes', 1899, CATEGORY_DATA[2].image, 'A celebration cake with a stylish golden finish.'),
  staticProduct(-15, 'Strawberry Designer Cake', 'Designer Cakes', 1599, CATEGORY_DATA[2].image, 'A strawberry cream cake with a handcrafted finish.'),
  staticProduct(-16, 'Cute Animal Cartoon Cake', 'Cartoon Cakes', 1799, CATEGORY_DATA[3].image, 'A cute cartoon-inspired cake for a joyful celebration.'),
  staticProduct(-17, 'Blue Cartoon Birthday Cake', 'Cartoon Cakes', 1699, CATEGORY_DATA[3].image, 'A bright blue cartoon-style cake for a birthday.'),
  staticProduct(-18, 'Pink Character Cake', 'Cartoon Cakes', 1799, CATEGORY_DATA[3].image, 'A colorful character-themed cake with a playful design.'),
  staticProduct(-19, 'Superhero Celebration Cake', 'Cartoon Cakes', 1899, CATEGORY_DATA[3].image, 'A superhero-inspired cake for a little fan.'),
  staticProduct(-20, 'Smiling Character Cake', 'Cartoon Cakes', 1699, CATEGORY_DATA[3].image, 'A cheerful cartoon cake with a fun celebration look.'),
  staticProduct(-21, 'Chocolate Pinata Cake', 'Pinata Cake', 1599, CATEGORY_DATA[4].image, 'A chocolate pinata-style cake made for a fun surprise.'),
  staticProduct(-22, 'Heart Pinata Cake', 'Pinata Cake', 1699, CATEGORY_DATA[4].image, 'A heart-shaped pinata cake for a special occasion.'),
  staticProduct(-23, 'Surprise Candy Pinata Cake', 'Pinata Cake', 1799, CATEGORY_DATA[4].image, 'A pinata cake designed for a sweet surprise inside.'),
  staticProduct(-24, 'Red Velvet Pinata Cake', 'Pinata Cake', 1699, CATEGORY_DATA[4].image, 'A red velvet pinata cake with a rich, festive finish.'),
  staticProduct(-25, 'Celebration Pinata Cake', 'Pinata Cake', 1899, CATEGORY_DATA[4].image, 'A colorful pinata cake for birthdays and celebrations.'),
  // Bento Cakes — unique images per product
  staticProduct(-26, 'Classic Bento Cake',      'Bento Cakes', 599,
    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=85',
    'A single-serve bento-style cake, perfectly portioned and prettily decorated.'),
  staticProduct(-27, 'Chocolate Bento Cake',    'Bento Cakes', 649,
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=85',
    'A rich chocolate bento cake with a smooth ganache finish.'),
  staticProduct(-28, 'Floral Bento Cake',       'Bento Cakes', 699,
    'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=85',
    'A delicate floral-painted bento cake — a tiny edible canvas.'),
  staticProduct(-29, 'Strawberry Bento Cake',   'Bento Cakes', 599,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=85',
    'A fresh strawberry cream bento cake, great for gifting.'),
  staticProduct(-30, 'Matcha Bento Cake',       'Bento Cakes', 649,
    'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=85',
    'A unique matcha-flavoured bento cake with a soft cream finish.'),
  staticProduct(-41, 'Anniversary Bento Cake',  'Bento Cakes', 699,
    'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=600&q=85',
    'A romantic anniversary bento cake — perfect for two.'),
  staticProduct(-42, 'Couple Bento Cake',       'Bento Cakes', 749,
    'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=600&q=85',
    'A cute couple-themed bento cake to celebrate love.'),
  staticProduct(-43, 'Birthday Bento Cake',     'Bento Cakes', 629,
    'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=600&q=85',
    'A cheerful birthday bento cake with colourful sprinkles.'),
  staticProduct(-44, 'Theme Bento Cake',        'Bento Cakes', 679,
    'https://images.unsplash.com/photo-1571115177098-24ec42ed204d?auto=format&fit=crop&w=600&q=85',
    'A custom-theme bento cake made exactly for your celebration.'),
  staticProduct(-45, 'Minimal Bento Cake',      'Bento Cakes', 599,
    'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=600&q=85',
    'A clean, minimalist bento cake with elegant simplicity.'),
  // Cupcakes — unique images
  staticProduct(-31, 'Vanilla Dream Cupcakes',      'Cupcakes', 549,
    'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=600&q=85',
    'A box of six eggless vanilla cupcakes with swirled frosting.', 'count'),
  staticProduct(-32, 'Chocolate Truffle Cupcakes',  'Cupcakes', 599,
    'https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=600&q=85',
    'Six rich chocolate truffle cupcakes with a silky ganache top.', 'count'),
  staticProduct(-33, 'Red Velvet Cupcakes',         'Cupcakes', 649,
    'https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?auto=format&fit=crop&w=600&q=85',
    'Six red velvet cupcakes with cream cheese frosting.', 'count'),
  staticProduct(-34, 'Strawberry Cupcakes',         'Cupcakes', 599,
    'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=85',
    'Six fresh strawberry cupcakes with a fruity cream swirl.', 'count'),
  staticProduct(-35, 'Rainbow Cupcakes',            'Cupcakes', 699,
    'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=85',
    'Six colorful rainbow cupcakes, perfect for celebrations.', 'count'),
  // Home Chocolates — unique images
  staticProduct(-36, 'Assorted Chocolate Box', 'Home Chocolates', 499,
    'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=600&q=85',
    'A handcrafted box of assorted homemade chocolates — perfect for gifting.'),
  staticProduct(-37, 'Dark Chocolate Bark',    'Home Chocolates', 399,
    'https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=600&q=85',
    'Smooth dark chocolate bark with roasted nuts and dried fruit.'),
  staticProduct(-38, 'Milk Chocolate Truffles','Home Chocolates', 549,
    'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=600&q=85',
    'Creamy milk chocolate truffles dusted with cocoa powder.'),
  staticProduct(-39, 'White Chocolate Fudge',  'Home Chocolates', 449,
    'https://images.unsplash.com/photo-1549007953-2f2dc0b24019?auto=format&fit=crop&w=600&q=85',
    'Silky white chocolate fudge squares with a melt-in-the-mouth texture.'),
  staticProduct(-40, 'Stuffed Date Chocolates','Home Chocolates', 599,
    'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=85',
    'Medjool dates dipped in rich homemade chocolate — a healthier indulgence.')
];

export const OCCASIONS: Occasion[] = [
  { title: 'Birthday Cakes',    note: 'Chocolate drips and berry toppings', image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Anniversary Cakes', note: 'A sweet centrepiece for two',        image: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=1000&q=85' },
  { title: 'Custom Cakes',      note: 'Made fresh for your celebration',    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85' },
];
