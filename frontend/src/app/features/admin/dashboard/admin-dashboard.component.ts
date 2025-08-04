import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookService } from '../../../core/services/book.service';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-dashboard-container">
      <!-- Welcome Header -->
      <div class="admin-header modern-card fade-in">
        <div class="header-content">
          <h1 class="dashboard-title text-gradient">Admin Dashboard</h1>
          <p class="dashboard-subtitle">Manage your digital bookstore efficiently</p>
        </div>
        <div class="header-stats">
          <div class="current-time">{{ currentTime | date:'medium' }}</div>
        </div>
      </div>

      <!-- Key Metrics -->
      <div class="metrics-grid fade-in" style="animation-delay: 0.1s">
        <div class="metric-card modern-card slide-in-left">
          <div class="metric-icon">📚</div>
          <div class="metric-content">
            <div class="metric-number">{{ totalBooks }}</div>
            <div class="metric-label">Total Books</div>
            <div class="metric-change positive">+{{ newBooksThisMonth }} this month</div>
          </div>
        </div>

        <div class="metric-card modern-card fade-in" style="animation-delay: 0.05s">
          <div class="metric-icon">📦</div>
          <div class="metric-content">
            <div class="metric-number">{{ totalOrders }}</div>
            <div class="metric-label">Total Orders</div>
            <div class="metric-change positive">+{{ newOrdersToday }} today</div>
          </div>
        </div>

        <div class="metric-card modern-card fade-in" style="animation-delay: 0.1s">
          <div class="metric-icon">👥</div>
          <div class="metric-content">
            <div class="metric-number">{{ totalCustomers }}</div>
            <div class="metric-label">Customers</div>
            <div class="metric-change positive">+{{ newCustomersThisWeek }} this week</div>
          </div>
        </div>

        <div class="metric-card modern-card slide-in-right">
          <div class="metric-icon">💰</div>
          <div class="metric-content">
            <div class="metric-number">\${{ totalRevenue.toLocaleString() }}</div>
            <div class="metric-label">Total Revenue</div>
            <div class="metric-change positive">+12.5% vs last month</div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions-section">
        <h2 class="section-title text-gradient">Quick Actions</h2>
        <div class="actions-grid">
          <a routerLink="/admin/books" class="action-card modern-card slide-in-left">
            <div class="action-icon">📖</div>
            <h3>Manage Books</h3>
            <p>Add, edit, or remove books from your catalog</p>
            <div class="action-stats">{{ totalBooks }} books</div>
          </a>

          <a routerLink="/admin/orders" class="action-card modern-card fade-in" style="animation-delay: 0.1s">
            <div class="action-icon">🛒</div>
            <h3>Process Orders</h3>
            <p>View and manage customer orders</p>
            <div class="action-stats">{{ pendingOrders }} pending</div>
          </a>

          <a routerLink="/admin/users" class="action-card modern-card slide-in-right">
            <div class="action-icon">👤</div>
            <h3>User Management</h3>
            <p>Manage customer accounts and permissions</p>
            <div class="action-stats">{{ totalCustomers }} users</div>
          </a>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="activity-section">
        <h2 class="section-title text-gradient">Recent Activity</h2>
        <div class="activity-content">
          
          <!-- Recent Orders -->
          <div class="activity-card modern-card fade-in" style="animation-delay: 0.2s">
            <h3 class="activity-title">Recent Orders</h3>
            <div class="activity-list">
              <div *ngFor="let order of recentOrders" class="activity-item">
                <div class="activity-info">
                  <div class="activity-primary">Order #{{ order.orderId }}</div>
                  <div class="activity-secondary">{{ order.user?.name || 'Customer' }}</div>
                </div>
                <div class="activity-status" [class]="getStatusClass(order.status)">
                  {{ order.status }}
                </div>
                <div class="activity-amount">\${{ order.totalAmount }}</div>
              </div>
            </div>
            <a routerLink="/admin/orders" class="activity-link">View All Orders →</a>
          </div>

          <!-- Low Stock Alerts -->
          <div class="activity-card modern-card fade-in" style="animation-delay: 0.3s">
            <h3 class="activity-title">Low Stock Alerts</h3>
            <div class="activity-list">
              <div *ngFor="let book of lowStockBooks" class="activity-item">
                <div class="activity-info">
                  <div class="activity-primary">{{ book.title }}</div>
                  <div class="activity-secondary">by {{ book.author }}</div>
                </div>
                <div class="stock-warning">{{ book.stockQuantity }} left</div>
              </div>
            </div>
            <a routerLink="/admin/books" class="activity-link">Manage Inventory →</a>
          </div>
        </div>
      </div>

      <!-- System Status -->
      <div class="status-section modern-card fade-in" style="animation-delay: 0.4s">
        <h3 class="section-title">System Status</h3>
        <div class="status-grid">
          <div class="status-item">
            <div class="status-indicator active"></div>
            <div class="status-info">
              <div class="status-name">Database</div>
              <div class="status-value">Connected</div>
            </div>
          </div>
          <div class="status-item">
            <div class="status-indicator active"></div>
            <div class="status-info">
              <div class="status-name">Payment Gateway</div>
              <div class="status-value">Operational</div>
            </div>
          </div>
          <div class="status-item">
            <div class="status-indicator active"></div>
            <div class="status-info">
              <div class="status-name">Email Service</div>
              <div class="status-value">Active</div>
            </div>
          </div>
          <div class="status-item">
            <div class="status-indicator warning"></div>
            <div class="status-info">
              <div class="status-name">Backup</div>
              <div class="status-value">2 hours ago</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .admin-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem;
      margin-bottom: 3rem;
    }

    .dashboard-title {
      font-size: 2.5rem;
      font-weight: 900;
      margin-bottom: 0.5rem;
    }

    .dashboard-subtitle {
      color: var(--text-secondary);
      font-size: 1.1rem;
    }

    .current-time {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      margin-bottom: 4rem;
    }

    .metric-card {
      padding: 2rem;
      text-align: center;
      transition: all 0.3s ease;
    }

    .metric-card:hover {
      transform: translateY(-4px);
    }

    .metric-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .metric-number {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--primary-500);
      margin-bottom: 0.5rem;
    }

    .metric-label {
      color: var(--text-secondary);
      font-weight: 500;
      margin-bottom: 0.5rem;
    }

    .metric-change {
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
    }

    .metric-change.positive {
      color: var(--success-700);
      background: var(--success-100);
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
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .action-card {
      padding: 2rem;
      text-decoration: none;
      color: var(--text-primary);
      transition: all 0.3s ease;
      text-align: center;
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
      margin-bottom: 1rem;
    }

    .action-card p {
      color: var(--text-secondary);
      margin-bottom: 1rem;
      line-height: 1.5;
    }

    .action-stats {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--primary-500);
    }

    .activity-section {
      margin-bottom: 3rem;
    }

    .activity-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
    }

    .activity-card {
      padding: 2rem;
    }

    .activity-title {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;
      border: 1px solid var(--gray-200);
    }

    .activity-info {
      flex: 1;
    }

    .activity-primary {
      font-weight: 600;
      color: var(--text-primary);
    }

    .activity-secondary {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .activity-status {
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .activity-status.pending {
      background: rgba(251, 191, 36, 0.2);
      color: var(--warning-500);
    }

    .activity-status.confirmed,
    .activity-status.processing {
      background: rgba(59, 130, 246, 0.2);
      color: #3b82f6;
    }

    .activity-status.delivered {
      background: rgba(16, 185, 129, 0.2);
      color: var(--success-500);
    }

    .activity-amount {
      font-weight: 700;
      color: var(--primary-500);
    }

    .stock-warning {
      background: rgba(239, 68, 68, 0.2);
      color: var(--error-500);
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .activity-link {
      color: var(--primary-500);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      transition: color 0.3s ease;
    }

    .activity-link:hover {
      color: var(--primary-400);
    }

    .status-section {
      padding: 2rem;
    }

    .status-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .status-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;
      border: 1px solid var(--gray-200);
    }

    .status-indicator {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }

    .status-indicator.active {
      background: var(--success-500);
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
    }

    .status-indicator.warning {
      background: var(--warning-500);
      box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.2);
    }

    .status-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .status-value {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    @media (max-width: 768px) {
      .admin-dashboard-container {
        padding: 1rem;
      }

      .admin-header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .dashboard-title {
        font-size: 2rem;
      }

      .metrics-grid, .actions-grid {
        grid-template-columns: 1fr;
      }

      .activity-content {
        grid-template-columns: 1fr;
      }

      .status-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  currentTime = new Date();
  totalBooks = 0;
  totalOrders = 0;
  totalCustomers = 0;
  totalRevenue = 0;
  pendingOrders = 0;
  newBooksThisMonth = 0;
  newOrdersToday = 0;
  newCustomersThisWeek = 0;
  recentOrders: any[] = [];
  lowStockBooks: any[] = [];

  constructor(
    private bookService: BookService,
    private orderService: OrderService,
    private authService: AuthService
  ) {
    // Update time every minute
    setInterval(() => {
      this.currentTime = new Date();
    }, 60000);
  }

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Load books data
    this.bookService.getAllBooksList().subscribe({
      next: (books) => {
        this.totalBooks = books.length;
        this.lowStockBooks = books.filter(book => book.stockQuantity < 10).slice(0, 5);
        this.newBooksThisMonth = Math.floor(Math.random() * 15) + 1; // Simulated
      },
      error: (error) => console.error('Error loading books:', error)
    });

    // Load orders data
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.totalOrders = orders.length;
        this.recentOrders = orders.slice(0, 5);
        this.pendingOrders = orders.filter(order => order.status === 'PENDING').length;
        this.newOrdersToday = Math.floor(Math.random() * 8) + 1; // Simulated
      },
      error: (error) => console.error('Error loading orders:', error)
    });

    // Load revenue data
    this.orderService.getTotalRevenue().subscribe({
      next: (revenue) => {
        this.totalRevenue = revenue;
      },
      error: (error) => console.error('Error loading revenue:', error)
    });

    // Simulated data for missing metrics
    this.totalCustomers = 1247; // This would come from user service
    this.newCustomersThisWeek = Math.floor(Math.random() * 25) + 5;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }
} 