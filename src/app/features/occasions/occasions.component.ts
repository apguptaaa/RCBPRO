import { Component, ElementRef, OnDestroy, OnInit, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Occasion } from '../../core/models/product.model';
import { OCCASIONS } from '../../core/data/catalog.data';
import { LucideArrowRight } from '@lucide/angular';

const OCCASION_CATEGORIES = ['Birthday Cakes', 'Anniversary Cakes', 'Custom Cakes'];

@Component({
  selector: 'app-occasions',
  standalone: true,
  imports: [LucideArrowRight],
  templateUrl: './occasions.component.html'
})
export class OccasionsComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  readonly occasions: Occasion[] = OCCASIONS;
  readonly active = signal(0);
  private readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private timer?: ReturnType<typeof setInterval>;
  private pausedUntil = 0;

  ngOnInit(): void {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    this.timer = setInterval(() => {
      const track = this.track()?.nativeElement;
      // On desktop the cards are a grid, so there is nothing to scroll.
      if (!track || Date.now() < this.pausedUntil || track.scrollWidth <= track.clientWidth) return;
      this.goTo(track, (this.active() + 1) % this.occasions.length);
    }, 3000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  /** Holds auto-slide for a while after the customer touches the carousel. */
  pause(): void {
    this.pausedUntil = Date.now() + 6000;
  }

  goTo(track: HTMLElement, index: number): void {
    const card = track.children[index] as HTMLElement;
    track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2, behavior: 'smooth' });
  }

  /** Highlights the dot for the card nearest the middle. */
  onScroll(track: HTMLElement): void {
    const middle = track.scrollLeft + track.clientWidth / 2;
    const distances = Array.from(track.children as HTMLCollectionOf<HTMLElement>)
      .map(card => Math.abs(card.offsetLeft + card.clientWidth / 2 - middle));
    this.active.set(distances.indexOf(Math.min(...distances)));
  }

  pick(index: number): void {
    void this.router.navigate(['/cakes', OCCASION_CATEGORIES[index]]);
  }
}
