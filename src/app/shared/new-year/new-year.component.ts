import { Component, ElementRef, HostListener, OnDestroy, OnInit, effect, signal, viewChild } from '@angular/core';

const SEEN_KEY = 'rcb_new_year_2027_popup_seen';
const AUTO_CLOSE_MS = 8_000; // closes before the 10 s promo popup opens
const COLORS = ['#f2b84b', '#e4567a', '#a86f45', '#697360', '#4fa3c7', '#fff3d6'];

@Component({
  selector: 'app-new-year',
  standalone: true,
  template: `
    @if (celebrating()) {
      <div class="ny-backdrop" (click)="close()">
        <div
          class="ny-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ny-heading"
          (click)="$event.stopPropagation()"
        >
          <button #closeButton type="button" class="ny-close" aria-label="Close New Year greeting" (click)="close()">×</button>
          <img class="ny-cake" src="/images/cake-main.png" alt="Chocolate cake with strawberries" />
          <h2 id="ny-heading">Happy New Year <span>2027</span></h2>
          <p>May your year be as sweet as our cakes.</p>
          <button type="button" class="ny-cta" (click)="close()">Start celebrating</button>
        </div>
      </div>

      <div class="ny-confetti" aria-hidden="true">
        @for (piece of pieces; track $index) {
          <span
            [style.left.%]="piece.left"
            [style.background-color]="piece.color"
            [style.animation-delay.s]="piece.delay"
            [style.animation-duration.s]="piece.duration"
          ></span>
        }
      </div>
    }
  `,
  styles: [`
    .ny-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: rgba(36, 21, 15, .7);
    }
    .ny-card {
      position: relative;
      width: min(100%, 24rem);
      max-height: 100%;
      overflow-y: auto;
      padding: 1.5rem;
      text-align: center;
      color: #fff7eb;
      background: radial-gradient(circle at 50% 25%, #75402a, #24150f 75%);
      border: 2px solid #f2b84b;
      border-radius: 1.5rem;
      animation: ny-flash .7s cubic-bezier(.2, .9, .3, 1.3) both;
    }
    .ny-cake {
      width: min(12rem, 30vh);
      aspect-ratio: 1;
      margin: 0 auto;
      object-fit: cover;
      border-radius: 50%;
      border: 4px solid #ffd98a;
    }
    .ny-card h2 {
      margin: 1rem 0 .25rem;
      font-family: "Playfair Display", serif;
      font-size: 1.7rem;
      line-height: 1.2;
    }
    .ny-card h2 span {
      display: block;
      font-size: 3.5rem;
      color: #ffd98a;
    }
    .ny-card p { margin: 0 0 1rem; font-size: .9rem; }
    .ny-close {
      position: absolute;
      top: .5rem;
      right: .75rem;
      font-size: 1.75rem;
      cursor: pointer;
    }
    .ny-cta {
      padding: .7rem 1.4rem;
      font-weight: 800;
      color: #24150f;
      background: #ffd98a;
      border-radius: 999px;
      cursor: pointer;
    }
    @keyframes ny-flash {
      0%   { opacity: 0; transform: scale(.4); box-shadow: 0 0 0 0 rgba(255, 217, 138, 0); }
      60%  { opacity: 1; box-shadow: 0 0 80px 25px rgba(255, 217, 138, .8); }
      100% { opacity: 1; transform: scale(1); box-shadow: 0 0 35px 5px rgba(255, 217, 138, .35); }
    }

    .ny-confetti {
      position: fixed;
      inset: 0;
      z-index: 100;
      overflow: hidden;
      pointer-events: none;
    }
    .ny-confetti span {
      position: absolute;
      top: -1rem;
      width: .45rem;
      height: .9rem;
      border-radius: 2px;
      animation: ny-fall linear both;
    }
    @keyframes ny-fall {
      to { transform: translate3d(2rem, 105vh, 0) rotate(720deg); }
    }
    @media (prefers-reduced-motion: reduce) {
      .ny-confetti { display: none; }
    }
  `]
})
export class NewYearComponent implements OnInit, OnDestroy {
  readonly celebrating = signal(false);
  readonly pieces = Array.from({ length: 90 }, (_, index) => ({
    left: Math.random() * 100,
    color: COLORS[index % COLORS.length],
    delay: Math.random() * 2.5,
    duration: 2.5 + Math.random() * 2
  }));
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Move keyboard focus into the popup when it opens.
    effect(() => this.closeButton()?.nativeElement.focus());
  }

  ngOnInit(): void {
    if (this.alreadySeen()) return;
    this.celebrating.set(true);
    this.timer = setTimeout(() => this.close(), AUTO_CLOSE_MS);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  @HostListener('document:keydown.escape')
  close(): void {
    clearTimeout(this.timer);
    this.celebrating.set(false);
  }

  /** True after the first visit on this browser; also records that visit. */
  private alreadySeen(): boolean {
    try {
      if (localStorage.getItem(SEEN_KEY)) return true;
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Storage is blocked: show the celebration for this page load.
    }
    return false;
  }
}
