import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BookService } from '../../../core/services/book.service';
import { OrderService } from '../../../core/services/order.service';
import { CartService } from '../../../core/services/cart.service';
import { User } from '../../../core/models/user.model';
import { Book } from '../../../core/models/book.model';
import { Order } from '../../../core/models/order.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-container">
      <!-- Welcome Header -->
      <div class="welcome-section modern-card fade-in">
        <div class="welcome-content">
          <h1 class="welcome-title">
            Welcome back, <span class="text-gradient">{{ currentUser?.name }}!</span>
          </h1>
          <p class="welcome-subtitle">
            Ready to discover your next favorite book? Check out our latest recommendations just for you.
          </p>
        </div>
        <div class="welcome-visual">
          <div class="dashboard-emoji">👋</div>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="stats-grid fade-in" style="animation-delay: 0.2s">
        <div class="stat-card modern-card slide-in-left">
          <div class="stat-icon">🛒</div>
          <div class="stat-content">
            <div class="stat-number">{{ cartCount }}</div>
            <div class="stat-label">Items in Cart</div>
          </div>
          <a routerLink="/customer/cart" class="stat-link">View Cart →</a>
        </div>

        <div class="stat-card modern-card fade-in" style="animation-delay: 0.1s">
          <div class="stat-icon">📦</div>
          <div class="stat-content">
            <div class="stat-number">{{ orderCount }}</div>
            <div class="stat-label">Total Orders</div>
          </div>
          <a routerLink="/customer/orders" class="stat-link">View Orders →</a>
        </div>

        <div class="stat-card modern-card slide-in-right">
          <div class="stat-icon">⭐</div>
          <div class="stat-content">
            <div class="stat-number">{{ recentBooks.length }}</div>
            <div class="stat-label">Recommended</div>
          </div>
          <a routerLink="/books" class="stat-link">Browse Books →</a>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions-section">
        <h2 class="section-title text-gradient">Quick Actions</h2>
        <div class="actions-grid">
          <a routerLink="/books" class="action-card modern-card slide-in-left">
            <div class="action-icon">🔍</div>
            <h3>Browse Books</h3>
            <p>Discover thousands of amazing books</p>
          </a>

          <a routerLink="/customer/cart" class="action-card modern-card fade-in" style="animation-delay: 0.1s">
            <div class="action-icon">🛒</div>
            <h3>My Cart</h3>
            <p>Review and checkout your selected books</p>
          </a>

          <a routerLink="/customer/orders" class="action-card modern-card slide-in-right">
            <div class="action-icon">📋</div>
            <h3>Order History</h3>
            <p>Track your orders and purchases</p>
          </a>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="recent-orders-section" *ngIf="recentOrders.length > 0">
        <h2 class="section-title text-gradient">Recent Orders</h2>
        <div class="orders-list">
          <div *ngFor="let order of recentOrders; let i = index" 
               class="order-card modern-card fade-in"
               [style.animation-delay]="(i * 0.1) + 's'">
            <div class="order-header">
              <div class="order-info">
                <h4>Order #{{ order.orderId }}</h4>
                <p class="order-date">{{ order.orderDate | date:'medium' }}</p>
              </div>
              <div class="order-status" [class]="getStatusClass(order.status)">
                {{ order.status }}
              </div>
            </div>
            <div class="order-details">
              <div class="order-total">\${{ order.totalAmount }}</div>
              <div class="order-items">{{ order.orderItems.length }} items</div>
            </div>
            <a [routerLink]="['/customer/orders', order.orderId]" class="btn-secondary order-btn">
              View Details
            </a>
          </div>
        </div>
      </div>

      <!-- Recommended Books -->
      <div class="recommendations-section" *ngIf="recentBooks.length > 0">
        <h2 class="section-title text-gradient">Recommended for You</h2>
        <div class="books-grid">
          <div *ngFor="let book of recentBooks; let i = index" 
               class="book-card modern-card fade-in"
               [style.animation-delay]="(i * 0.1) + 's'">
            <div class="book-cover">
              <img [src]="book.coverImageUrl || 'assets/default-book-cover.jpg'" 
                   [alt]="book.title"
                   class="book-image">
            </div>
            <div class="book-info">
              <h4 class="book-title">{{ book.title }}</h4>
              <p class="book-author">by {{ book.author }}</p>
              <div class="book-rating">
                <span *ngFor="let star of getStarArray(book.averageRating)" class="star">⭐</span>
                <span class="rating-count">({{ book.totalRatings }})</span>
              </div>
              <div class="book-price">\${{ book.price }}</div>
              <button class="btn-gradient book-btn" (click)="addToCart(book.bookId)">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .welcome-section {
      padding: 3rem 2rem;
      margin-bottom: 3rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 2rem;
    }

    .welcome-content {
      flex: 1;
    }

    .welcome-title {
      font-size: 2.5rem;
      font-weight: 900;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .welcome-subtitle {
      font-size: 1.1rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .welcome-visual {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .dashboard-emoji {
      font-size: 4rem;
      animation: wave 2s ease-in-out infinite;
    }

    @keyframes wave {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(20deg); }
      75% { transform: rotate(-20deg); }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      padding: 2rem;
      text-align: center;
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
    }

    .stat-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .stat-number {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--primary-500);
      margin-bottom: 0.5rem;
    }

    .stat-label {
      color: var(--text-secondary);
      font-weight: 500;
      margin-bottom: 1rem;
    }

    .stat-link {
      color: var(--primary-500);
      text-decoration: none;
      font-weight: 600;
      transition: color 0.3s ease;
    }

    .stat-link:hover {
      color: var(--primary-400);
    }

    .section-title {
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 2rem;
      text-align: center;
    }

    .quick-actions-section {
      margin-bottom: 4rem;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 2rem;
    }

    .action-card {
      padding: 2rem;
      text-align: center;
      text-decoration: none;
      color: var(--text-primary);
      transition: all 0.3s ease;
    }

    .action-card:hover {
      transform: translateY(-4px);
      color: var(--text-primary);
    }

    .action-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .action-card h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .action-card p {
      color: var(--text-secondary);
      line-height: 1.5;
    }

    .recent-orders-section, .recommendations-section {
      margin-bottom: 3rem;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .order-card {
      padding: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex: 1;
    }

    .order-info h4 {
      margin: 0 0 0.5rem 0;
      font-weight: 600;
      color: var(--text-primary);
    }

    .order-date {
      margin: 0;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .order-status {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .order-status.pending {
      background: rgba(251, 191, 36, 0.2);
      color: var(--warning-500);
    }

    .order-status.confirmed,
    .order-status.processing {
      background: rgba(59, 130, 246, 0.2);
      color: #3b82f6;
    }

    .order-status.shipped,
    .order-status.delivered {
      background: rgba(16, 185, 129, 0.2);
      color: var(--success-500);
    }

    .order-details {
      text-align: center;
    }

    .order-total {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--primary-500);
    }

    .order-items {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .order-btn {
      white-space: nowrap;
    }

    .books-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 2rem;
    }

    .book-card {
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .book-card:hover {
      transform: translateY(-4px);
    }

    .book-cover {
      height: 200px;
      overflow: hidden;
      border-radius: 12px;
      margin-bottom: 1rem;
    }

    .book-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .book-card:hover .book-image {
      transform: scale(1.05);
    }

    .book-title {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .book-author {
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }

    .book-rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .star {
      font-size: 0.8rem;
    }

    .rating-count {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .book-price {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--primary-500);
      margin-bottom: 1rem;
    }

    .book-btn {
      width: 100%;
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 1rem;
      }

      .welcome-section {
        flex-direction: column;
        text-align: center;
        padding: 2rem;
      }

      .welcome-title {
        font-size: 2rem;
      }

      .stats-grid, .actions-grid, .books-grid {
        grid-template-columns: 1fr;
      }

      .order-card {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .order-header {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  cartCount = 0;
  orderCount = 0;
  recentOrders: Order[] = [];
  recentBooks: Book[] = [];

  constructor(
    private authService: AuthService,
    private bookService: BookService,
    private orderService: OrderService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Load cart count
    this.cartService.getCartItemCount().subscribe({
      next: (count) => this.cartCount = count || 0,
      error: (error) => console.error('Error loading cart count:', error)
    });

    // Load recent orders
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.recentOrders = orders.slice(0, 3); // Show only latest 3
        this.orderCount = orders.length;
      },
      error: (error) => console.error('Error loading orders:', error)
    });

    // Load recommended books
    this.bookService.getHighlyRatedBooks(4.0).subscribe({
      next: (books) => this.recentBooks = books.slice(0, 4),
      error: (error) => console.error('Error loading recommendations:', error)
    });
  }

  addToCart(bookId: number) {
    this.cartService.addToCart(bookId, 1).subscribe({
      next: () => {
        this.cartCount++;
        // Could add a toast notification here
      },
      error: (error) => console.error('Error adding to cart:', error)
    });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  getStarArray(rating: number): number[] {
    const roundedRating = Math.round(rating);
    return Array(Math.min(roundedRating, 5)).fill(0);
  }
} 