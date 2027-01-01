import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AdminAuthService } from './core/services/admin-auth.service';
import { StoreService } from './core/services/store.service';
import { AnnouncementBarComponent } from './layout/announcement-bar/announcement-bar.component';
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { MobileNavComponent } from './overlays/mobile-nav/mobile-nav.component';
import { CartComponent } from './overlays/cart/cart.component';
import { QuickViewComponent } from './overlays/quick-view/quick-view.component';
import { CustomOrderModalComponent } from './overlays/custom-order-modal/custom-order-modal.component';
import { WhatsAppOrderComponent } from './overlays/whatsapp-order/whatsapp-order.component';
import { ToastComponent } from './shared/toast/toast.component';
import { PromoPopupComponent } from './shared/promo-popup/promo-popup.component';
import { ScrollToTopComponent } from './shared/scroll-to-top/scroll-to-top.component';
import { NewYearComponent } from './shared/new-year/new-year.component';
import { CakeHelperComponent } from './shared/cake-helper.component';
import { PwaPromptComponent } from './shared/pwa-prompt/pwa-prompt.component';

export function isChristmasSeason(date: Date): boolean {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 29);
}

/** Santa sleigh and logo hat: December 1 through December 26. */
export function isSantaSeason(date: Date): boolean {
  return date.getMonth() === 11 && date.getDate() <= 26;
}

/** New Year 2027 greeting: December 26, 2026 through January 30, 2027. */
export function isNewYear2027Season(date: Date): boolean {
  return date >= new Date(2026, 11, 26) && date < new Date(2027, 0, 31);
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    // Layout chrome (persistent across all routes)
    AnnouncementBarComponent,
    HeaderComponent,
    FooterComponent,
    // Overlays (persistent across all routes)
    MobileNavComponent,
    CartComponent,
    QuickViewComponent,
    CustomOrderModalComponent,
    WhatsAppOrderComponent,
    ToastComponent,
    ScrollToTopComponent,
    NewYearComponent,
    CakeHelperComponent,
    PwaPromptComponent,
    // Promo popup (shown after 10 s)
    PromoPopupComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  readonly auth = inject(AdminAuthService);
  readonly store = inject(StoreService);
  private readonly router = inject(Router);
  /** True on /admin, where the shop's floating buttons are hidden. */
  readonly onAdminPage = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.router.url.startsWith('/admin'))
    ),
    { initialValue: this.router.url.startsWith('/admin') }
  );
  readonly christmasSeason = signal(isChristmasSeason(new Date()));
  readonly santaSeason = signal(isSantaSeason(new Date()));
  readonly newYearSeason = signal(isNewYear2027Season(new Date()));
  private seasonRefreshTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.scheduleSeasonRefresh();
  }

  ngOnDestroy(): void {
    clearTimeout(this.seasonRefreshTimer);
  }

  private scheduleSeasonRefresh(): void {
    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);
    this.seasonRefreshTimer = setTimeout(() => {
      this.christmasSeason.set(isChristmasSeason(new Date()));
      this.santaSeason.set(isSantaSeason(new Date()));
      this.newYearSeason.set(isNewYear2027Season(new Date()));
      this.scheduleSeasonRefresh();
    }, nextMidnight.getTime() - now.getTime());
  }
}
