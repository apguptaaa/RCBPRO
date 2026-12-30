import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MenuCategory, MenuData, MenuItem, MenuModifierGroup } from '../models/menu.model';
import { StoreService } from './store.service';

const EMPTY_MENU: MenuData = {
  categories: [],
  items: [],
  modifierGroups: [],
};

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
  private readonly http = inject(HttpClient);
  private loading?: Promise<void>;
  private readonly store = inject(StoreService);
  private readonly fileMenu = signal<MenuData>(EMPTY_MENU);
  /** menu.json plus whatever was added in the admin panel. */
  readonly data = computed<MenuData>(() => {
    const menu = this.fileMenu();
    if (!menu.categories.length) return menu;
    const admin = this.store.adminCatalog();
    const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

    const categories = [...menu.categories];
    for (const name of admin.categories) {
      if (categories.some(category => same(category.name, name))) continue;
      categories.push({
        id: name,
        name,
        subcategories: admin.subcategories
          .filter(sub => same(sub.parent, name))
          .map(sub => ({ id: sub.name, name: sub.name }))
      });
    }

    const added: MenuItem[] = admin.products
      .filter(product => !menu.items.some(item => same(item.name, product.name)))
      .map(product => {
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
          variants: [{ variantId: `db-${product.id}`, name: 'Regular', price: product.price }],
          modifierGroupIds: []
        };
      });

    return { ...menu, categories, items: [...menu.items, ...added] };
  });
  readonly activeCategory = signal('All');

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = firstValueFrom(this.http.get<MenuData>('/menu.json'))
        .then(menu => this.fileMenu.set(menu))
        .catch(error => {
          this.loading = undefined;
          throw error;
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
