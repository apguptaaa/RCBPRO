import { Component, OnDestroy, OnInit, signal } from '@angular/core';

const SLIDE_MS = 4_000;

@Component({
  selector: 'app-new-year-carousel',
  standalone: true,
  template: `
    <section
      class="relative"
      aria-roledescription="carousel"
      aria-label="New Year offers"
      (mouseenter)="paused = true"
      (mouseleave)="paused = false"
      (focusin)="paused = true"
      (focusout)="paused = false">
      <div class="overflow-hidden">
        <div
          class="flex transition-transform duration-700 ease-out"
          [style.transform]="'translateX(-' + active() * 100 + '%)'">
          @for (slide of slides; track slide.image) {
            <div class="w-full shrink-0" [attr.aria-hidden]="active() !== $index">
              <img [src]="slide.image" [alt]="slide.alt" width="2153" height="448" class="h-auto w-full" />
            </div>
          }
        </div>
      </div>

      <button type="button" (click)="move(-1)" aria-label="Previous offer"
        class="absolute left-1 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-lg text-espresso shadow sm:left-4 sm:h-10 sm:w-10 sm:text-2xl">‹</button>
      <button type="button" (click)="move(1)" aria-label="Next offer"
        class="absolute right-1 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-lg text-espresso shadow sm:right-4 sm:h-10 sm:w-10 sm:text-2xl">›</button>

      <div class="flex justify-center gap-2 pt-2">
        @for (slide of slides; track slide.image) {
          <button
            type="button"
            (click)="active.set($index)"
            [attr.aria-label]="'Show offer ' + ($index + 1)"
            [attr.aria-current]="active() === $index"
            [class]="'h-2 rounded-full transition-all ' + (active() === $index ? 'w-6 bg-cocoa' : 'w-2 bg-cocoa/25')"></button>
        }
      </div>
    </section>
  `
})
export class NewYearCarouselComponent implements OnInit, OnDestroy {
  readonly slides = [
    {
      image: '/images/banner1.png',
      alt: 'Happy New Year 2027. Treat your loved ones to our rich and freshly baked cakes.'
    },
    {
      image: '/images/banner2.png',
      alt: 'Make their day extra special with mixed blooms.'
    },
    {
      image: '/images/banner3.png',
      alt: 'Happy New Year 2027. New beginnings, new memories: a little surprise, a lot of love.'
    }
  ];
  readonly active = signal(0);
  paused = false;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    const reducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;
    this.timer = setInterval(() => {
      if (!this.paused) this.move(1);
    }, SLIDE_MS);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  move(step: number): void {
    this.active.update(index => (index + step + this.slides.length) % this.slides.length);
  }
}
