export interface MenuSubcategory {
  id: string;
  name: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  subcategories: MenuSubcategory[];
}

export interface MenuVariant {
  variantId: string;
  name: string;
  price: number;
}

export interface MenuItem {
  catalogueId: string;
  name: string;
  category: string;
  subcategory: string;
  description: string;
  imageUrl: string;
  taxPercent: number;
  gstType: string;
  foodType: string;
  variants: MenuVariant[];
  modifierGroupIds: string[];
  inStock?: boolean;
  /** Tags such as "Recommended, Hot seller". */
  badge?: string;
}

export interface MenuModifierOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuModifierGroup {
  id: string;
  name: string;
  options: MenuModifierOption[];
}

export interface MenuData {
  categories: MenuCategory[];
  items: MenuItem[];
  modifierGroups: MenuModifierGroup[];
}
