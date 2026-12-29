import { Component, signal } from '@angular/core';
import { SearchSuggestComponent } from '../../shared/search-suggest.component';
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
import { TrustStripComponent } from '../../shared/trust-strip.component';
import { MobileHomeComponent } from './mobile-home.component';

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
    TrustStripComponent,
    MobileHomeComponent,
    SearchSuggestComponent
  ],
  template: `
    <main class="flex flex-col">
      <!-- Phone screens: menu bar, search, banner, categories. Hero is desktop only. -->
      <!-- Search (phone screens only): opens the suggestion screen -->
      <button
        type="button"
        (click)="searchOpen.set(true)"
        class="mx-4 mt-3 flex items-center justify-between rounded-2xl border border-caramel/30 bg-white p-1.5 pl-4 shadow-card md:hidden">
        <span class="text-sm text-cocoa/50">Search cakes...</span>
        <span class="rounded-xl bg-cocoa px-4 py-2.5 text-xs font-bold text-cream">Search</span>
      </button>
      @if (searchOpen()) {
        <app-search-suggest (closed)="searchOpen.set(false)" />
      }

      <!-- 2. Big banner -->
      @if (newYearSeason) {
        <div class="hidden md:block">
          <app-new-year-carousel />
        </div>
      }

      <!-- 3. Hero (desktop only) -->
      <app-hero class="hidden md:block" />

      <!-- 4. Category cards -->
      <app-categories class="hidden md:block" />

      <!-- App-style sections: the top strip and banners are phone only, the rest shows everywhere -->
      <app-mobile-home class="block md:pb-14" />

      <app-trust-strip />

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
  readonly searchOpen = signal(false);
  readonly newYearSeason = isNewYear2027Season(new Date());
}
