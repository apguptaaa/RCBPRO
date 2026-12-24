import { Component, OnDestroy, afterNextRender, signal } from '@angular/core';
import { LucideStar } from '@lucide/angular';
import { GOOGLE_REVIEWS, type GoogleReview } from '../../core/data/google-reviews.data';
import { GOOGLE_BUSINESS_PROFILE } from '../../core/data/google-business-profile.data';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [LucideStar],
  templateUrl: './reviews.component.html'
})
export class ReviewsComponent implements OnDestroy {
  readonly stars = [1, 2, 3, 4, 5];
  readonly googleProfile = GOOGLE_BUSINESS_PROFILE;
  readonly reviews = GOOGLE_REVIEWS;
  readonly activeReview = signal(0);
  readonly slideDirection = signal<1 | -1>(1);
  readonly reviewTextExpanded = signal(false);
  private timer?: number;

  constructor() {
    afterNextRender(() => this.resume());
  }

  visibleReviews(): readonly GoogleReview[] {
    const active = this.activeReview();
    const total = this.reviews.length;
    return [
      this.reviews[(active - 1 + total) % total],
      this.reviews[active],
      this.reviews[(active + 1) % total]
    ];
  }

  next(): void {
    this.slideDirection.set(1);
    this.reviewTextExpanded.set(false);
    this.activeReview.update(index => (index + 1) % this.reviews.length);
  }

  previous(): void {
    this.slideDirection.set(-1);
    this.reviewTextExpanded.set(false);
    this.activeReview.update(index => (index - 1 + this.reviews.length) % this.reviews.length);
  }

  goTo(index: number): void {
    if (index >= 0 && index < this.reviews.length && index !== this.activeReview()) {
      this.slideDirection.set(index >= this.activeReview() ? 1 : -1);
      this.reviewTextExpanded.set(false);
      this.activeReview.set(index);
    }
  }

  shouldShowMore(quote: string): boolean {
    return quote.length > 140;
  }

  toggleReviewText(): void {
    this.reviewTextExpanded.update(expanded => !expanded);
  }

  pause(): void {
    if (this.timer !== undefined) {
      window.clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  resume(): void {
    this.pause();
    const prefersReducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && this.reviews.length > 1) {
      this.timer = window.setInterval(() => this.next(), 5500);
    }
  }

  onFocusOut(event: FocusEvent): void {
    const container = event.currentTarget;
    const nextTarget = event.relatedTarget;
    if (container instanceof HTMLElement && !(nextTarget instanceof Node && container.contains(nextTarget))) {
      this.resume();
    }
  }

  ngOnDestroy(): void {
    this.pause();
  }
}
