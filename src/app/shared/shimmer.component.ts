import { Component } from '@angular/core';

/** Grey card placeholders with a moving shine, shown while data loads. */
@Component({
  selector: 'app-shimmer',
  standalone: true,
  template: `
    <div class="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" role="status" aria-label="Loading">
      @for (card of [1, 2, 3, 4, 5, 6, 7, 8]; track card) {
        <div class="rounded-xl border border-cocoa/10 bg-white p-2.5">
          <div class="shine aspect-square rounded-lg"></div>
          <div class="shine mt-3 h-3 w-3/4 rounded"></div>
          <div class="shine mt-2 h-3 w-1/2 rounded"></div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .shine {
      background: linear-gradient(90deg, #efe6da 25%, #faf6f0 50%, #efe6da 75%);
      background-size: 200% 100%;
      animation: shine 1.3s linear infinite;
    }
    @keyframes shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .shine { animation: none; } }
  `]
})
export class ShimmerComponent {}
