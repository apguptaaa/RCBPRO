import { Injectable, computed, inject, signal } from '@angular/core';
import { MenuCategory, MenuData, MenuItem, MenuModifierGroup } from '../models/menu.model';
import { StoreService } from './store.service';

/** True when every word of the query appears in the item's name or category. */
export function matchesQuery(item: MenuItem, query: string): boolean {
  const text = `${item.name} ${item.category} ${item.subcategory ?? ''}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    // "cakes" should also find "cake"
    .every(word => text.includes(word.length > 3 ? word.replace(/s$/, '') : word));
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  private loading?: Promise<void>;
  private readonly store = inject(StoreService);
  /** Built only from what was added in the admin panel. */
  readonly data = computed<MenuData>(() => {
    const admin = this.store.adminCatalog();
    const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

    const categories: MenuCategory[] = admin.categories.map(name => ({
      id: name,
      name,
      subcategories: admin.subcategories
        .filter(sub => same(sub.parent, name))
        .map(sub => ({ id: sub.name, name: sub.name }))
    }));

    const items: MenuItem[] = admin.products.map(product => {
        const sub = admin.subcategories.find(item => same(item.name, product.category));
        const category = sub?.parent ?? product.category;
        return {
          catalogueId: `db-${product.id}`,
          name: product.name,
          category: categories.find(item => same(item.name, category))?.name ?? category,
          subcategory: sub?.name ?? product.subcategory ?? '',
          description: product.description,
          imageUrl: product.image,
          taxPercent: 0,
          gstType: '',
          foodType: product.veg ? 'Veg' : '',
          variants: product.weight_options?.length
            ? product.weight_options.map((option, index) => ({
                variantId: `db-${product.id}-${index}`,
                name: option.name,
                price: option.price
              }))
            : [{ variantId: `db-${product.id}`, name: 'Regular', price: product.price }],
          modifierGroupIds: this.store.addons().some(addon => !addon.product_id || addon.product_id === product.id)
            ? [`addons-${product.id}`]
            : [],
          inStock: product.in_stock !== false,
          badge: product.badge
        };
    });

    const modifierGroups: MenuModifierGroup[] = admin.products.map(product => ({
      id: `addons-${product.id}`,
      name: 'Add-ons',
      options: this.store.addons()
        .filter(addon => !addon.product_id || addon.product_id === product.id)
        .map(addon => ({ id: addon.id, name: addon.name, price: addon.price }))
    }));

    return { categories, items, modifierGroups };
  });
  readonly activeCategory = signal('All');

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = this.store.refreshCatalog().then(() => {
        if (this.store.catalogError()) {
          this.loading = undefined;
          throw new Error(this.store.catalogError());
        }
      });
    }
    return this.loading;
  }

  getCategories(): MenuCategory[] {
    return this.data().categories;
  }

  getItemsByCategory(categoryId?: string): MenuItem[] {
    if (!categoryId || categoryId === 'All') return this.data().items;
    const category = this.data().categories.find(
      item => item.id === categoryId || item.name === categoryId
    );
    return category
      ? this.data().items.filter(item => item.category === category.name)
      : [];
  }

  getItem(id: string): MenuItem | undefined {
    return this.data().items.find(item => item.catalogueId === id);
  }

  getAddOns(item: MenuItem): MenuModifierGroup[] {
    const groupIds = new Set(item.modifierGroupIds);
    return this.data().modifierGroups.filter(group => groupIds.has(group.id));
  }
}
