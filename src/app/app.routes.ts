import { Routes } from '@angular/router';
import { HomePageComponent } from './features/home/home-page.component';
import { ProductDetailComponent } from './features/product-detail/product-detail.component';
import { CategoryPageComponent } from './features/category-page/category-page.component';
import { CategoryDetailComponent } from './features/category-detail/category-detail.component';
import { FavoritesPageComponent } from './features/favorites/favorites-page.component';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', component: HomePageComponent, title: 'Royal Cake Bakery | Fresh Cakes in Gwalior' },
  { path: 'menu', component: CategoryPageComponent, title: 'Full Menu | Royal Cake Bakery' },
  { path: 'cakes', component: CategoryPageComponent, title: 'Cakes | Royal Cake Bakery' },
  { path: 'cakes/:category', component: CategoryPageComponent, title: 'Shop Cakes | Royal Cake Bakery' },
  { path: 'category/:category', component: CategoryDetailComponent, title: 'Shop | Royal Cake Bakery' },
  {
    path: 'menu/:id',
    loadComponent: () => import('./features/menu-item-detail/menu-item-detail.component').then(module => module.MenuItemDetailComponent),
    title: 'Menu Item | Royal Cake Bakery'
  },
  {
    path: 'best-sellers',
    loadComponent: () => import('./features/best-sellers/best-sellers-page.component').then(module => module.BestSellersPageComponent),
    title: 'Best Sellers | Royal Cake Bakery'
  },
  {
    path: 'occasions',
    loadComponent: () => import('./features/occasions/occasions-page.component').then(module => module.OccasionsPageComponent),
    title: 'Shop by Occasion | Royal Cake Bakery'
  },
  {
    path: 'customize',
    loadComponent: () => import('./features/customize/customize-page.component').then(module => module.CustomizePageComponent),
    title: 'Custom Cakes | Royal Cake Bakery'
  },
  {
    path: 'about',
    loadComponent: () => import('./features/about/about-page.component').then(module => module.AboutPageComponent),
    title: 'About Us | Royal Cake Bakery'
  },
  {
    path: 'reviews',
    loadComponent: () => import('./features/reviews/reviews.component').then(module => module.ReviewsComponent),
    title: 'Customer Reviews | Royal Cake Bakery'
  },
  {
    path: 'spin',
    loadComponent: () => import('./features/spin/spin-page.component').then(module => module.SpinPageComponent),
    title: 'Spin & Win | Royal Cake Bakery'
  },
  {
    path: 'support',
    loadComponent: () => import('./features/support/support-page.component').then(module => module.SupportPageComponent),
    title: 'Help & Support | Royal Cake Bakery'
  },
  { path: 'favorites', component: FavoritesPageComponent, title: 'Your Favourites | Royal Cake Bakery' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login-page.component').then(module => module.LoginPageComponent),
    title: 'Login | Royal Cake Bakery'
  },
  {
    path: 'admin/login',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/admin-dashboard.component').then(module => module.AdminDashboardComponent),
    title: 'Admin Dashboard | Royal Cake Bakery'
  },
  { path: 'products/:id', component: ProductDetailComponent, title: 'Cake Details | Royal Cake Bakery' },
  { path: '**', redirectTo: '' }
];
