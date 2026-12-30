import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MenuService } from '../../core/services/menu.service';
import { StoreService } from '../../core/services/store.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  templateUrl: './categories.component.html'
})
export class CategoriesComponent {
  private readonly menu = inject(MenuService);
  private readonly store = inject(StoreService);
  private readonly router = inject(Router);
  readonly categories = computed(() => {
    const data = this.menu.data();
    return data.categories.map(category => ({
      ...category,
      image: this.store.adminCategories().find(item => item.name.toLowerCase() === category.name.toLowerCase())?.image
        || data.items.find(item => item.category === category.name)?.imageUrl
        || '/images/menu-placeholder.svg'
    }));
  });
  readonly showAllCategories = signal(false);
  readonly visibleCategories = computed(() => this.showAllCategories()
    ? this.categories()
    : this.categories().slice(0, 6));

  toggleCategories(): void {
    this.showAllCategories.update(showAll => !showAll);
  }

  pick(categoryId: string): void {
    this.menu.activeCategory.set(categoryId);
    const category = this.categories().find(item => item.id === categoryId);
    if (category) {
      void this.router.navigate(['/cakes', category.name]);
    }
  }
}
