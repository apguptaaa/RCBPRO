export interface HomePromo {
  line: string;
  title: string;
  category: string;
  /** Empty means: use the first item photo of the category. */
  image: string;
}

export const HOME_SECTIONS: Record<string, string> = {
  banner: 'Banner',
  categories: 'Round categories',
  promos: 'Home cards (phone)',
  loved: 'Most Loved Treats',
  gifts: 'Gifts for Everyone',
  bestsellers: 'Shop by Bestsellers'
};

const DEFAULT_PROMOS: HomePromo[] = [
  { line: 'Small & sweet', title: 'Bento Cakes', category: 'Bento Cake', image: '' },
  { line: 'Made for you', title: 'Designer', category: 'Designer Cake', image: '' },
  { line: 'Gift-ready', title: 'Hampers', category: 'Special Hampers', image: '' }
];

export function readPromos(saved: string): HomePromo[] {
  try {
    const value = JSON.parse(saved);
    if (Array.isArray(value)) return value;
  } catch { /* nothing saved yet */ }
  return DEFAULT_PROMOS.map(promo => ({ ...promo }));
}

/** Saved order first, then any section added to the code later. */
export function readLayout(saved: string): string[] {
  const all = Object.keys(HOME_SECTIONS);
  const order = saved.split(',').filter(id => all.includes(id));
  return [...order, ...all.filter(id => !order.includes(id))];
}
