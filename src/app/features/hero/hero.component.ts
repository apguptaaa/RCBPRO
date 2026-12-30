import { Component, OnDestroy, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CakeSearchService } from '../../core/services/cake-search.service';
import { GOOGLE_BUSINESS_PROFILE } from '../../core/data/google-business-profile.data';
import { StoreService } from '../../core/services/store.service';
import { ContentService } from '../../core/services/content.service';
import {
  LucideMapPin,
  LucideSearch,
  LucideCheck,
  LucideClock3,
  LucideStar
} from '@lucide/angular';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [
    FormsModule,
    LucideMapPin,
    LucideSearch,
    LucideCheck,
    LucideClock3,
    LucideStar
  ],
  templateUrl: './hero.component.html'
})
export class HeroComponent implements OnDestroy {
  readonly store = inject(StoreService);
  private readonly cakeSearch = inject(CakeSearchService);
  readonly content = inject(ContentService);
  readonly googleProfile = GOOGLE_BUSINESS_PROFILE;
  readonly animatedGoogleReviewCount = signal(0);
  private animationFrame?: number;

  constructor() {
    afterNextRender(() => this.animateGoogleReviewCount());
  }

  ngOnDestroy(): void {
    if (this.animationFrame !== undefined) {
      window.cancelAnimationFrame(this.animationFrame);
    }
  }

  private animateGoogleReviewCount(): void {
    const prefersReducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof window.requestAnimationFrame !== 'function') {
      this.animatedGoogleReviewCount.set(this.googleProfile.reviewCount);
      return;
    }

    const duration = 1200;
    const startTime = performance.now();
    const update = (now: number): void => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      this.animatedGoogleReviewCount.set(Math.floor(this.googleProfile.reviewCount * eased));

      if (progress < 1) {
        this.animationFrame = window.requestAnimationFrame(update);
      } else {
        this.animatedGoogleReviewCount.set(this.googleProfile.reviewCount);
        this.animationFrame = undefined;
      }
    };

    this.animationFrame = window.requestAnimationFrame(update);
  }

  /** Two-way bridge for search input */
  get searchModel(): string {
    return this.store.search();
  }
  set searchModel(value: string) {
    this.store.search.set(value);
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await this.cakeSearch.open(this.searchModel);
  }
}
