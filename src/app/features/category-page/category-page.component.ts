import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { ShopComponent } from '../shop/shop.component';
import { MenuService } from '../../core/services/menu.service';
import { RelatedCakesComponent } from '../../shared/related-cakes.component';

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [RouterLink, ShopComponent, RelatedCakesComponent],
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
  private readonly title = inject(Title);

  /** Name of the selected category; follows both the URL and the category chips. */
  readonly categoryName = computed(() =>
    this.menu.data().categories.find(item => item.id === this.menu.activeCategory())?.name ?? '');

  /** True when the URL names a category, e.g. /cakes/Bento Cake. */
  readonly categoryOnly = computed(() => !!this.routeParams().get('category') && !!this.categoryName());
  readonly bannerImage = computed(() =>
    this.menu.data().items.find(item => item.category === this.categoryName())?.imageUrl
      ?? '/images/cake-main.png');

  constructor() {
    effect(() => {
      this.title.setTitle(`${this.categoryName() || 'Cakes'} | Royal Cake Bakery`);
    });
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
