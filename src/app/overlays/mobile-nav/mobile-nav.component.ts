import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StoreService } from '../../core/services/store.service';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { MenuService } from '../../core/services/menu.service';
import { GOOGLE_BUSINESS_PROFILE } from '../../core/data/google-business-profile.data';
import {
  LucideX,
  LucideChevronRight,
  LucidePhone,
  LucideStar,
  LucideHeart,
  LucideMenu,
  LucideCakeSlice,
  LucideGift,
  LucidePencil,
  LucideClipboardList
} from '@lucide/angular';

interface NavLink {
  label: string;
  hint: string;
  path: string;
  icon: string;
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
    LucideCakeSlice,
    LucideGift,
    LucidePencil,
    LucideClipboardList,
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

  readonly google = GOOGLE_BUSINESS_PROFILE;

  readonly exploreLinks: NavLink[] = [
    { label: 'Home',           hint: 'Back to the start',            path: '/',             icon: '🏠' },
    { label: 'Full menu',      hint: 'All cakes, brownies and more', path: '/menu',         icon: '🍰' },
    { label: 'Best sellers',   hint: 'Most loved by customers',      path: '/best-sellers', icon: '⭐' },
    { label: 'Occasions',      hint: 'Birthday, anniversary and more', path: '/occasions',  icon: '🎉' },
    { label: 'Customize cake', hint: 'Design your own cake',         path: '/customize',    icon: '🎨' }
  ];

  readonly helpLinks: NavLink[] = [
    { label: 'Customer reviews', hint: 'What our customers say',       path: '/reviews', icon: '💬' },
    { label: 'Help & support',   hint: 'Orders, delivery and questions', path: '/support', icon: '🙋' },
    { label: 'About us',         hint: 'Our story',                    path: '/about',   icon: '👑' }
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
