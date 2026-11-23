import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideHeart, LucideShoppingBag, LucideChevronRight } from '@lucide/angular';
import { FormatPricePipe } from '../../core/pipes/format-price.pipe';
import { StoreService } from '../../core/services/store.service';
import { CATEGORY_META } from '../../core/data/catalog.data';

@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [RouterLink, FormatPricePipe, LucideHeart, LucideShoppingBag, LucideChevronRight],
  templateUrl: './category-detail.component.html'
})
export class CategoryDetailComponent {
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(StoreService);

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  readonly categoryName = computed(() =>
    decodeURIComponent(this.routeParams().get('category') ?? '')
  );

  readonly categoryData = computed(() =>
    this.store.categories().find(c => c.name === this.categoryName()) ?? null
  );

  readonly meta = computed(() => CATEGORY_META[this.categoryName()] ?? null);

  /** null = show subcategory picker; string = active subcategory */
  readonly activeSubcategory = signal<string | null>(null);

  /** Incremented on each tab switch so @for re-runs enter animations cleanly */
  readonly gridKey = signal(0);

  /** Mobile dropdown open state */
  readonly dropdownOpen = signal(false);

  /** Label shown in mobile dropdown button */
  readonly dropdownLabel = computed(() => {
    const sub = this.activeSubcategory();
    if (!sub || sub === 'All') return 'All ' + this.categoryName();
    return sub;
  });

  readonly allProducts = computed(() =>
    this.store.products().filter(p =>
      p.category === this.categoryName() || p.subcategory === this.categoryName()
    )
  );

  readonly filteredProducts = computed(() => {
    const sub = this.activeSubcategory();
    if (!sub || sub === 'All') return this.allProducts();
    return this.allProducts().filter(p =>
      p.name.toLowerCase().includes(sub.toLowerCase()) ||
      (p.subcategory ?? '').toLowerCase().includes(sub.toLowerCase())
    );
  });

  selectSub(name: string): void {
    this.activeSubcategory.set(name);
    this.dropdownOpen.set(false);
    this.gridKey.update(k => k + 1);
    setTimeout(() => {
      const el = document.getElementById('cat-products');
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 50);
  }

  onDropdownChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.selectSub(val);
  }

  clearSub(): void {
    this.activeSubcategory.set(null);
    this.gridKey.update(k => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  animDelay(i: number): string {
    return `${Math.min(i * 50, 280)}ms`;
  }
}
