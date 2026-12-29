import { Component } from '@angular/core';

@Component({
  selector: 'app-announcement-bar',
  standalone: true,
  template: `
    <div class="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 bg-[#4a2616] px-3 py-2.5 text-center text-[10px] font-medium tracking-wide text-cream sm:gap-x-3 sm:px-4 sm:text-sm">
      <span>Freshly made to order</span>
      <span class="hidden text-sand/40 sm:inline">•</span>
      <span>100% eggless cakes · Delivery only in Gwalior</span>
    </div>

    <!-- Glossy chocolate drip -->
    <div class="relative -mt-0.5 h-7 overflow-hidden bg-cream" aria-hidden="true">
      <svg class="block h-7 w-full">
        <defs>
          <linearGradient id="choco-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#4a2616" />
            <stop offset="0.2" stop-color="#4a2616" />
            <stop offset="0.55" stop-color="#7a4326" />
            <stop offset="1" stop-color="#3a1b0e" />
          </linearGradient>
          <pattern id="choco-drip" width="120" height="28" patternUnits="userSpaceOnUse">
            <path fill="url(#choco-shade)" d="M0 0H120V6C112 6 113 19 106 19S100 6 90 6 82 11 76 11 70 6 62 6C54 6 58 27 50 27S46 6 38 6 30 16 24 16 18 6 10 6H0Z" />
            <!-- Light reflections that make it look wet -->
            <g fill="none" stroke="#ffe3c4" stroke-linecap="round" stroke-width="1.8" opacity=".75">
              <path d="M47 11V21" />
              <path d="M103 9V14" />
              <path d="M21 9V11" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="28" fill="url(#choco-drip)" />
      </svg>
    </div>
  `
})
export class AnnouncementBarComponent {}
