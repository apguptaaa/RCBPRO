import { Component, inject } from '@angular/core';
import { StoreService } from '../../core/services/store.service';
import { LucideCheck } from '@lucide/angular';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [LucideCheck],
  template: `
    @if (store.toast()) {
      <div role="status" aria-live="polite" class="toast fixed bottom-5 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border border-white/10 bg-espresso px-4 py-3.5 text-cream shadow-[0_18px_50px_rgba(36,21,15,0.28)] sm:bottom-7 sm:px-5">
        <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sage/25 text-[#c5d2b7]">
          <svg lucideCheck [size]="15"></svg>
        </span>
        <span class="min-w-0">
          <span class="block text-[10px] font-bold uppercase tracking-[.16em] text-cream/55">Royal Cake Bakery</span>
          <span class="mt-0.5 block break-words text-sm font-semibold leading-5">{{ store.toast() }}</span>
        </span>
      </div>
    }
  `
})
export class ToastComponent {
  readonly store = inject(StoreService);
}
