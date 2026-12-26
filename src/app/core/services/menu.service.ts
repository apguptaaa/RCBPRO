import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MenuCategory, MenuData, MenuItem, MenuModifierGroup } from '../models/menu.model';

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
  readonly data = signal<MenuData>(EMPTY_MENU);
  readonly activeCategory = signal('All');

  load(): Promise<void> {
    if (!this.loading) {
      this.loading = firstValueFrom(this.http.get<MenuData>('/menu.json'))
        .then(menu => this.data.set(menu))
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
