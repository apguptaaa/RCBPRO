import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ShopComponent } from '../shop/shop.component';
import { MenuService } from '../../core/services/menu.service';

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [RouterLink, ShopComponent],
  templateUrl: './category-page.component.html'
})
export class CategoryPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly menu = inject(MenuService);
  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap
  });
  readonly query = computed(() => this.queryParams().get('q')?.trim() ?? '');

  constructor() {
    effect(() => {
      const categoryName = this.routeParams().get('category');
      const category = this.menu.data().categories.find(
        item => item.name.toLowerCase() === categoryName?.toLowerCase()
          || item.id === categoryName
      );
      this.menu.activeCategory.set(category?.id ?? 'All');
    });
  }
}
