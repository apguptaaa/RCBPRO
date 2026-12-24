import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-promo-carousel',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="promo-banner-wrap px-4 py-4 sm:px-6 lg:px-8" aria-label="Special offer">
      <div class="promo-banner mx-auto max-w-7xl">
        <article
          class="promo-slide promo-slide--delivery"
          aria-label="Free delivery on orders of ₹999 or more">
          <div class="promo-slide-copy">
       <span class="promo-eyebrow">A little something extra</span>
       <h2 class="promo-title">Free delivery on orders ₹999+</h2>
       <p class="promo-description">Spend ₹999 or more and enjoy complimentary delivery across Gwalior.</p>
          </div>
          <span class="promo-decoration" aria-hidden="true">🚚</span>
          <a routerLink="/cakes" class="promo-cta">
            Explore cakes <span aria-hidden="true">↗</span>
          </a>
        </article>
      </div>
    </section>
  `
})
export class PromoCarouselComponent {}
