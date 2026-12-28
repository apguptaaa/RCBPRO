import { Component } from '@angular/core';
import { LucideClock3, LucideHeart, LucideStar, LucideTruck } from '@lucide/angular';
import { GOOGLE_BUSINESS_PROFILE } from '../core/data/google-business-profile.data';

const CIRCLE = 'grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-caramel/50 bg-white text-caramel shadow-card sm:h-16 sm:w-16';

@Component({
  selector: 'app-trust-strip',
  standalone: true,
  imports: [LucideClock3, LucideHeart, LucideStar, LucideTruck],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8" aria-label="Why order from us">
      <ul class="grid grid-cols-2 gap-4 rounded-3xl border border-caramel/20 bg-[#f3e7d7] p-4 sm:p-6 lg:grid-cols-4">
        <li class="flex items-center gap-3">
          <span class="${CIRCLE}"><svg lucideClock3 [size]="24"></svg></span>
          <p class="text-xs font-bold leading-5 text-espresso sm:text-base">Made fresh<br />to order</p>
        </li>
        <li class="flex items-center gap-3">
          <span class="${CIRCLE}"><svg lucideTruck [size]="24"></svg></span>
          <p class="text-xs font-bold leading-5 text-espresso sm:text-base">Delivery across<br />Gwalior</p>
        </li>
        <li class="flex items-center gap-3">
          <span class="${CIRCLE}"><svg lucideHeart [size]="24"></svg></span>
          <p class="text-xs font-bold leading-5 text-espresso sm:text-base">100% eggless<br />cakes</p>
        </li>
        <li class="flex items-center gap-3">
          <span class="${CIRCLE}"><svg lucideStar [size]="24"></svg></span>
          <p class="text-xs font-bold leading-5 text-espresso sm:text-base">
            {{ google.rating }}/5 on Google<br />{{ google.reviewCount }} reviews
          </p>
        </li>
      </ul>
    </section>
  `
})
export class TrustStripComponent {
  readonly google = GOOGLE_BUSINESS_PROFILE;
}
