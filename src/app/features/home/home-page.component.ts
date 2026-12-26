import { Component, inject } from '@angular/core';
import { CakeSearchService } from '../../core/services/cake-search.service';
import { RouterLink } from '@angular/router';
import { HeroComponent } from '../hero/hero.component';
import { PromoCarouselComponent } from '../promo-carousel/promo-carousel.component';
import { MarqueeComponent } from '../marquee/marquee.component';
import { CategoriesComponent } from '../categories/categories.component';
import { ShopComponent } from '../shop/shop.component';
import { CustomOrderBannerComponent } from '../custom-order/custom-order-banner.component';
import { OccasionsComponent } from '../occasions/occasions.component';
import { ReviewsComponent } from '../reviews/reviews.component';
import { NewsletterComponent } from '../newsletter/newsletter.component';
import { StoreLocationComponent } from '../store-location/store-location.component';
import { NewYearCarouselComponent } from '../../shared/new-year/new-year-carousel.component';
import { isNewYear2027Season } from '../../app';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    HeroComponent,
    PromoCarouselComponent,
    MarqueeComponent,
    CategoriesComponent,
    ShopComponent,
    CustomOrderBannerComponent,
    OccasionsComponent,
    ReviewsComponent,
    NewsletterComponent,
    StoreLocationComponent,
    NewYearCarouselComponent,
    RouterLink
  ],
  template: `
    <main class="flex flex-col">
      <!-- Phone screens: menu bar, search, banner, categories. Hero is desktop only. -->
      <!-- 1. Category menu bar -->
      <nav class="border-b border-cocoa/10 bg-white/80 shadow-sm" aria-label="Cake categories">
        <div class="hide-scrollbar overflow-x-auto">
          <ul class="mx-auto flex w-max gap-6 px-4 py-3 text-xs font-bold uppercase text-cocoa">
            @if (newYearSeason) {
              <li><a routerLink="/cakes" class="whitespace-nowrap font-extrabold text-red-700 hover:text-caramel">New Year</a></li>
            }
            @for (link of categoryLinks; track link.label) {
              <li><a [routerLink]="link.path" class="whitespace-nowrap hover:text-caramel">{{ link.label }}</a></li>
            }
          </ul>
        </div>
      </nav>

      <!-- Search (phone screens only) -->
      <form
        role="search"
        class="mx-4 mt-3 flex items-center gap-2 rounded-2xl border border-caramel/30 bg-white p-1.5 pl-4 shadow-card md:hidden"
        (submit)="$event.preventDefault(); search(searchInput.value)">
        <input
          #searchInput
          type="search"
          class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-cocoa/40"
          placeholder="Search cakes..."
          aria-label="Search cakes" />
        <button type="submit" class="rounded-xl bg-cocoa px-4 py-2.5 text-xs font-bold text-cream">Search</button>
      </form>

      <!-- 2. Big banner -->
      @if (newYearSeason) {
        <div class="max-md:mt-3">
          <app-new-year-carousel />
        </div>
      }

      <!-- 3. Hero (desktop only) -->
      <app-hero class="hidden md:block" />

      <!-- 4. Category cards -->
      <app-categories />

      <app-marquee />
      <app-promo-carousel />
      <app-shop [preview]="true" />
      <app-custom-order-banner />
      <app-occasions />
      <app-reviews />
      <app-newsletter />
      <app-store-location />
    </main>
  `
})
export class HomePageComponent {
  private readonly cakeSearch = inject(CakeSearchService);
  readonly newYearSeason = isNewYear2027Season(new Date());
  readonly categoryLinks = [
    { label: 'All cakes', path: ['/cakes'] },
    { label: 'Bento cakes', path: ['/cakes', 'Bento Cake'] },
    { label: 'Designer', path: ['/cakes', 'Designer Cake'] },
    { label: 'Anniversary', path: ['/cakes', 'Anniversary Cake'] },
    { label: 'Theme cakes', path: ['/cakes', 'Theme Cakes'] },
    { label: 'Cupcakes', path: ['/cakes', 'Cupcakes'] },
    { label: 'Occasions', path: ['/occasions'] },
    { label: 'Customize', path: ['/customize'] }
  ];

  search(query: string): void {
    void this.cakeSearch.open(query);
  }
}
