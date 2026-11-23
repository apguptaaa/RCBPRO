import { Component, computed, inject, signal, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideHeart, LucideShoppingBag, LucideChevronRight, LucideChevronLeft } from '@lucide/angular';
import { FormatPricePipe } from '../../core/pipes/format-price.pipe';
import { StoreService } from '../../core/services/store.service';
import { CATEGORY_META } from '../../core/data/catalog.data';

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [RouterLink, FormatPricePipe, LucideHeart, LucideShoppingBag, LucideChevronRight, LucideChevronLeft],
  templateUrl: './category-page.component.html'
})
export class CategoryPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(StoreService);

  @ViewChild('tabStrip') tabStripRef?: ElementRef<HTMLElement>;

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });

  /** Active tab — driven by route param or signal */
  readonly activeTab = signal<string>('All');

  readonly allCategories = computed(() => this.store.categories());

  readonly filteredProducts = computed(() => {
    const tab = this.activeTab();
    if (tab === 'All') return this.store.products();
    return this.store.products().filter(p =>
      p.category === tab || p.subcategory === tab
    );
  });

  readonly gridKey = signal(0);

  selectTab(name: string): void {
    this.activeTab.set(name);
    this.gridKey.update(k => k + 1);
    setTimeout(() => {
      const el = document.getElementById('cakes-grid');
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 40);
  }

  navigateToCategory(name: string): void {
    if (CATEGORY_META[name]) {
      void this.router.navigate(['/category', name]);
    } else {
      this.selectTab(name);
      setTimeout(() => {
        const el = document.getElementById('cakes-grid');
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 40);
    }
  }

  onMobileSelect(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.selectTab(val);
  }

  /** direction: -1 = left, 1 = right */
  scrollTabs(direction: -1 | 1): void {
    const el = this.tabStripRef?.nativeElement
      ?? document.getElementById('tab-strip');
    if (el) el.scrollBy({ left: direction * 200, behavior: 'smooth' });
  }

  animDelay(i: number): string {
    return `${Math.min(i * 45, 260)}ms`;
  }
}
