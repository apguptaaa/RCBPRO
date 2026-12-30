/** A variant typed by the admin, such as "200 g" or "1 kg". */
export interface WeightOption {
  name: string;
  price: number;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  badge: string;
  veg: boolean;
  image: string;
  description: string;
  flavours?: string[];
  unit_type?: 'weight' | 'count';
  /** Empty only for cakes not yet edited: they get the standard sizes. */
  weight_options?: WeightOption[];
  /** false shows the cake as out of stock; it can't be ordered. */
  in_stock?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  variant?: string;
  message?: string;
}

export interface Category {
  name: string;
  image: string;
  parentName?: string;
}

export interface Occasion {
  title: string;
  note: string;
  image: string;
}
