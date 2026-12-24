import { Component } from '@angular/core';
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
    StoreLocationComponent
  ],
  template: `
    <main>
      <app-hero />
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
export class HomePageComponent {}
