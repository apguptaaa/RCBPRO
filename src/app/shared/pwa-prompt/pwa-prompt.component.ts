import { Component, inject } from '@angular/core';
import { PwaService } from '../../core/services/pwa.service';

@Component({
  selector: 'app-pwa-prompt',
  standalone: true,
  template: `
    @if (pwa.showUpdateBanner()) {
      <aside
        role="status"
        aria-live="polite"
        class="toast fixed inset-x-3 top-3 z-[65] mx-auto flex max-w-md items-center justify-between gap-2.5 rounded-2xl border border-cream/15 bg-espresso px-3.5 py-2.5 text-cream shadow-2xl md:inset-x-auto md:bottom-5 md:left-5 md:top-auto md:mx-0 md:w-[22rem]">
        <span class="text-xs font-semibold leading-4">
          New version ready.
        </span>
        <div class="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            (click)="pwa.applyUpdate()"
            class="rounded-full bg-cream px-3 py-1.5 text-xs font-bold text-espresso transition hover:bg-sand">
            Refresh
          </button>
          <button
            type="button"
            (click)="pwa.dismissUpdate()"
            aria-label="Dismiss update notification"
            class="grid h-6 w-6 place-items-center rounded-full text-cream/70 transition hover:bg-cream/10 hover:text-cream">
            <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </aside>
    } @else if (pwa.showInstallBanner()) {
      <aside
        role="region"
        aria-label="Install Royal Cake Bakery app"
        class="toast fixed inset-x-3 top-3 z-[65] mx-auto flex max-w-md items-center gap-2.5 rounded-2xl border border-caramel/30 bg-[#fffaf3]/95 px-3 py-2.5 shadow-soft backdrop-blur md:inset-x-auto md:bottom-5 md:left-5 md:top-auto md:mx-0 md:w-[22rem]">
        <img
          src="/icons/icon-192x192.png"
          alt=""
          width="36"
          height="36"
          class="h-9 w-9 shrink-0 rounded-xl border border-caramel/20 bg-cream object-contain p-0.5" />
        <div class="min-w-0 flex-1">
          <strong class="block text-xs font-bold leading-4 text-espresso">
            Get the Royal Cake app
          </strong>
          @if (pwa.canPromptInstall()) {
            <span class="block text-[11px] leading-4 text-cocoa/70">
              Quick ordering from your home screen.
            </span>
          } @else {
            <span class="block text-[11px] leading-4 text-cocoa/70">
              Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.
            </span>
          }
        </div>
        @if (pwa.canPromptInstall()) {
          <button
            type="button"
            (click)="pwa.install()"
            class="shrink-0 rounded-full bg-cocoa px-3.5 py-1.5 text-[11px] font-bold text-cream transition hover:bg-espresso">
            Install
          </button>
        }
        <button
          type="button"
          (click)="pwa.dismissInstall()"
          aria-label="Dismiss app install notification"
          class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-cocoa/55 transition hover:bg-sand/70 hover:text-espresso">
          <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </aside>
    }
  `
})
export class PwaPromptComponent {
  readonly pwa = inject(PwaService);
}
