import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StoreService } from '../../core/services/store.service';
import { CATEGORY_META } from '../../core/data/catalog.data';

@Component({
  selector: 'app-categories',
  standalone: true,
  templateUrl: './categories.component.html'
})
export class CategoriesComponent {
  private readonly store = inject(StoreService);
  readonly categories = computed(() => this.store.categories());
  private readonly router = inject(Router);

  viewAll(): void {
    void this.router.navigateByUrl('/cakes');
  }

  pick(name: string): void {
    // Categories with rich subcategory pages go to /category/:name
    if (CATEGORY_META[name]) {
      void this.router.navigate(['/category', name]);
    } else {
      void this.router.navigate(['/cakes', name]);
    }
  }
}
