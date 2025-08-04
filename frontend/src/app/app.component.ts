import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { ThemeService } from './core/services/theme.service';
import { User, UserRole } from './core/models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div class="app-container" [attr.data-theme]="currentTheme">
      <!-- Navigation Header -->
      <header class="app-header glass-effect">
        <div class="header-content">
          <div class="brand">
            <h1 class="brand-title text-gradient">
              📚 Digital Bookstore
            </h1>
          </div>

          <nav class="main-nav">
            <a routerLink="/home" class="nav-link">Home</a>
            <a routerLink="/books" class="nav-link">Books</a>
            
            <ng-container *ngIf="!isLoggedIn">
              <a routerLink="/auth/login" class="nav-link">Login</a>
              <a routerLink="/auth/register" class="nav-link">Register</a>
            </ng-container>
            
            <ng-container *ngIf="isLoggedIn && currentUser">
              <ng-container *ngIf="currentUser.role === UserRole.CUSTOMER">
                <a routerLink="/customer/cart" class="nav-link">Cart</a>
                <a routerLink="/customer/orders" class="nav-link">Orders</a>
                <a routerLink="/customer/dashboard" class="nav-link">Dashboard</a>
              </ng-container>
              
              <ng-container *ngIf="currentUser.role === UserRole.ADMIN">
                <a routerLink="/admin/dashboard" class="nav-link">Admin</a>
                <a routerLink="/admin/books" class="nav-link">Manage Books</a>
                <a routerLink="/admin/orders" class="nav-link">Orders</a>
              </ng-container>
              
              <div class="user-menu">
                <span class="user-name">{{ currentUser.name }}</span>
                <button (click)="logout()" class="btn-secondary">Logout</button>
              </div>
            </ng-container>
          </nav>

          <div class="header-actions">
            <button (click)="toggleTheme()" class="theme-toggle" [title]="'Switch to ' + (currentTheme === 'dark' ? 'light' : 'dark') + ' theme'">
              {{ currentTheme === 'dark' ? '☀️' : '🌙' }}
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer -->
      <footer class="app-footer">
        <div class="footer-content">
          <p>&copy; 2024 Digital Bookstore. All rights reserved.</p>
          <p>Built with Angular 17 & Spring Boot</p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-header {
      position: sticky;
      top: 0;
      z-index: 100;
      padding: 1rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2rem;
    }

    .brand-title {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 800;
    }

    .main-nav {
      display: flex;
      gap: 1.5rem;
      align-items: center;
    }

    .nav-link {
      color: var(--text-primary);
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      transition: all 0.3s ease;
      font-weight: 500;

      &:hover {
        background: var(--primary-500);
        color: white;
        transform: translateY(-1px);
      }
    }

    .user-menu {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .theme-toggle {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.3s ease;

      &:hover {
        background: var(--bg-tertiary);
        transform: scale(1.1);
      }
    }

    .main-content {
      flex: 1;
      min-height: calc(100vh - 200px);
    }

    .app-footer {
      background: var(--bg-tertiary);
      padding: 2rem 0;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      text-align: center;
      color: var(--text-secondary);
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 1rem;
      }

      .main-nav {
        flex-wrap: wrap;
        justify-content: center;
      }

      .user-menu {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  title = 'Digital Bookstore';
  currentUser: User | null = null;
  isLoggedIn = false;
  currentTheme = 'dark';
  UserRole = UserRole;

  constructor(
    private authService: AuthService,
    private themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit() {
    // Subscribe to auth state
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isLoggedIn = !!user;
    });

    // Subscribe to theme changes
    this.themeService.currentTheme$.subscribe(theme => {
      this.currentTheme = theme;
      document.documentElement.setAttribute('data-theme', theme);
    });
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/home']);
  }
} 