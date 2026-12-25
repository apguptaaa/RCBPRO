import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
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

export function isChristmasSeason(date: Date): boolean {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 10);
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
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
    // Promo popup (shown after 10 s)
    PromoPopupComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  readonly christmasSeason = signal(isChristmasSeason(new Date()));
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
      this.scheduleSeasonRefresh();
    }, nextMidnight.getTime() - now.getTime());
  }
}
