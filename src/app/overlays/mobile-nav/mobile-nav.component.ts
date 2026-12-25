import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StoreService } from '../../core/services/store.service';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import {
  LucideX,
  LucideChevronRight,
  LucidePhone,
  LucideStar,
  LucideHeart,
  LucideMenu
} from '@lucide/angular';

interface NavLink {
  label: string;
  path: string;
}

@Component({
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [
    LucideX,
    LucideChevronRight,
    LucidePhone,
    LucideStar,
    LucideHeart,
    LucideMenu,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './mobile-nav.component.html'
})
export class MobileNavComponent {
  readonly store = inject(StoreService);
  readonly adminAuth = inject(AdminAuthService);

  readonly navLinks: NavLink[] = [
    { label: 'Home',         path: '/' },
    { label: 'Full menu',    path: '/menu' },
    { label: 'Cakes',        path: '/cakes' },
    { label: 'Best Sellers', path: '/best-sellers' },
    { label: 'Occasions',    path: '/occasions' },
    { label: 'Customize',   path: '/customize' }
  ];

  close(): void {
    this.store.mobileOpen.set(false);
  }
}
