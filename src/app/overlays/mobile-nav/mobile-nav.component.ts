import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StoreService } from '../../core/services/store.service';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { MenuService } from '../../core/services/menu.service';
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
  private readonly menu = inject(MenuService);

  readonly categoriesOpen = signal(true);
  readonly categories = computed(() => {
    const data = this.menu.data();
    return data.categories.map(category => ({
      name: category.name,
      image: data.items.find(item => item.category === category.name)?.imageUrl
        || '/images/menu-placeholder.svg'
    }));
  });

  readonly navLinks: NavLink[] = [
    { label: 'Home',           path: '/' },
    { label: 'Full menu',      path: '/menu' },
    { label: 'Best Sellers',   path: '/best-sellers' },
    { label: 'Occasions',      path: '/occasions' },
    { label: 'Customize cake', path: '/customize' },
    { label: 'Help & support', path: '/support' },
    { label: 'About us',       path: '/about' }
  ];

  constructor() {
    void this.loadMenu();
  }

  close(): void {
    this.store.mobileOpen.set(false);
  }

  private async loadMenu(): Promise<void> {
    try {
      await this.menu.load();
    } catch (error) {
      console.error('Could not load the menu categories:', error);
    }
  }
}
