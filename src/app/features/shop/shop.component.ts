import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { CakeFilterComponent, CakeFilters, CakeSort, NO_FILTERS, filterAndSort } from './cake-filter.component';
import { Router } from '@angular/router';
import { MenuItem } from '../../core/models/menu.model';
import { MenuService, matchesQuery } from '../../core/services/menu.service';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CurrencyPipe, CakeFilterComponent],
  templateUrl: './shop.component.html'
})
export class ShopComponent {
  private readonly router = inject(Router);
  readonly menu = inject(MenuService);
  readonly categories = computed(() => this.menu.data().categories);
  readonly activeCategory = this.menu.activeCategory;
  readonly preview = input(false);
  readonly showMobileMenu = input(false);
  readonly query = input('');
  /** True on a single category page: no heading or category tabs, just the cakes. */
  readonly categoryOnly = input(false);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly filteredItems = computed(() => {
    this.menu.data();
    const items = this.menu.getItemsByCategory(this.activeCategory());
    const query = this.query();
    return query ? items.filter(item => matchesQuery(item, query)) : items;
  });
  readonly filters = signal<CakeFilters>(NO_FILTERS);
  readonly sort = signal<CakeSort>('recommended');
  readonly hasAddOns = (item: MenuItem) => this.menu.getAddOns(item).length > 0;
  /** The category and search results after the visitor's Sort and Filter choices. */
  readonly matchingItems = computed(() => this.preview()
    ? this.filteredItems()
    : filterAndSort(this.filteredItems(), this.filters(), this.sort(), this.hasAddOns));
  readonly displayedItems = computed(() => this.preview()
    ? this.filteredItems().slice(0, 6)
    : this.matchingItems());
  readonly visibleCategories = computed(() => this.preview()
    ? this.categories().slice(0, 6)
    : this.categories());

  constructor() {
    // Choices made for one category or search don't carry over to the next.
    effect(() => {
      this.activeCategory();
      this.query();
      this.filters.set(NO_FILTERS);
    });
    this.loadMenu();
  }

  loadMenu(): void {
    this.loading.set(true);
    this.loadError.set('');
    void this.menu.load().then(
      () => this.loading.set(false),
      error => {
        this.loading.set(false);
        this.loadError.set(
          error instanceof Error ? `Menu could not be loaded: ${error.message}` : 'Menu could not be loaded.'
        );
        console.error('Could not load menu data:', error);
      }
    );
  }

  lowestPrice(item: MenuItem): number {
    return item.variants.length
      ? Math.min(...item.variants.map(variant => variant.price))
      : 0;
  }

  openItem(item: MenuItem): void {
    void this.router.navigate(['/menu', item.catalogueId]);
  }

  selectCategory(categoryId: string): void {
    this.activeCategory.set(categoryId);
    if (this.showMobileMenu()) {
      document.getElementById('menu-items')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  showFullMenu(): void {
    const category = this.categories().find(item => item.id === this.activeCategory());
    if (category) {
      void this.router.navigate(['/cakes', category.name]);
      return;
    }
    void this.router.navigateByUrl('/menu');
  }
}
