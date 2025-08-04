import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-orders-container">
      <!-- Header -->
      <div class="orders-header modern-card fade-in">
        <h1 class="page-title text-gradient">Order Management</h1>
        <div class="header-stats">
          <div class="stat-item">
            <span class="stat-number">{{ orders.length }}</span>
            <span class="stat-label">Total Orders</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ getPendingCount() }}</span>
            <span class="stat-label">Pending</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">\${{ getTotalRevenue().toLocaleString() }}</span>
            <span class="stat-label">Revenue</span>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section modern-card">
        <div class="filters">
          <select class="form-control filter-select" [(ngModel)]="selectedStatus" (change)="filterOrders()">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <input type="date" 
                 class="form-control date-filter" 
                 [(ngModel)]="selectedDate" 
                 (change)="filterOrders()"
                 placeholder="Filter by date">

          <input type="text" 
                 class="form-control search-filter" 
                 [(ngModel)]="searchTerm" 
                 (input)="filterOrders()"
                 placeholder="Search orders...">

          <button class="btn-secondary" (click)="clearFilters()">
            Clear Filters
          </button>
        </div>
      </div>

      <!-- Orders Table -->
      <div class="orders-table-container modern-card">
        <div class="table-header">
          <h3>Orders ({{ filteredOrders.length }})</h3>
          <div class="table-actions">
            <button class="btn-secondary" (click)="exportOrders()" disabled>
              📊 Export
            </button>
          </div>
        </div>

        <div class="orders-table">
          <div class="table-row table-header-row">
            <div class="table-cell">Order</div>
            <div class="table-cell">Customer</div>
            <div class="table-cell">Items</div>
            <div class="table-cell">Total</div>
            <div class="table-cell">Status</div>
            <div class="table-cell">Date</div>
            <div class="table-cell">Actions</div>
          </div>

          <div *ngFor="let order of filteredOrders; let i = index" 
               class="table-row fade-in" 
               [style.animation-delay]="(i * 0.03) + 's'">
            <div class="table-cell order-info">
              <div class="order-id">#{{ order.orderId }}</div>
              <div class="payment-status">{{ order.paymentStatus || 'Pending' }}</div>
            </div>
            
            <div class="table-cell customer-info">
              <div class="customer-name">{{ order.user.name || 'N/A' }}</div>
              <div class="customer-email">{{ order.user.email || 'N/A' }}</div>
            </div>
            
            <div class="table-cell items-info">
              <div class="items-count">{{ order.orderItems.length }} items</div>
              <div class="items-preview">
                <span *ngFor="let item of order.orderItems.slice(0, 2); let last = last">
                  {{ item.book.title }}{{ !last ? ', ' : '' }}
                </span>
                <span *ngIf="order.orderItems.length > 2">...</span>
              </div>
            </div>
            
            <div class="table-cell total-amount">
              \${{ order.totalAmount.toFixed(2) }}
            </div>
            
            <div class="table-cell">
              <select class="status-select" 
                      [(ngModel)]="order.status" 
                      (change)="updateOrderStatus(order)"
                      [class]="getStatusClass(order.status)">
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            
            <div class="table-cell order-date">
              {{ order.orderDate | date:'short' }}
            </div>
            
            <div class="table-cell actions">
              <button class="action-btn view-btn" (click)="viewOrderDetails(order)" title="View Details">
                👁️
              </button>
              <button class="action-btn print-btn" (click)="printOrder(order)" title="Print">
                🖨️
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="filteredOrders.length === 0" class="no-orders">
          <div class="no-orders-icon">📦</div>
          <h3>No orders found</h3>
          <p>Try adjusting your filters or check back later for new orders.</p>
        </div>
      </div>

      <!-- Order Details Modal -->
      <div *ngIf="selectedOrder" class="modal-overlay" (click)="closeOrderDetails()">
        <div class="modal-content modern-card order-details-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Order #{{ selectedOrder.orderId }}</h2>
            <button class="close-btn" (click)="closeOrderDetails()">✕</button>
          </div>

          <div class="order-details-content">
            <div class="details-grid">
              <!-- Order Info -->
              <div class="detail-section">
                <h3>Order Information</h3>
                <div class="detail-items">
                  <div class="detail-item">
                    <span class="label">Order ID:</span>
                    <span class="value">#{{ selectedOrder.orderId }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Date:</span>
                    <span class="value">{{ selectedOrder.orderDate | date:'full' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Status:</span>
                    <span class="value status-badge" [class]="getStatusClass(selectedOrder.status)">
                      {{ selectedOrder.status }}
                    </span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Payment:</span>
                    <span class="value">{{ selectedOrder.paymentStatus || 'Pending' }}</span>
                  </div>
                </div>
              </div>

              <!-- Customer Info -->
              <div class="detail-section">
                <h3>Customer Information</h3>
                <div class="detail-items">
                  <div class="detail-item">
                    <span class="label">Name:</span>
                    <span class="value">{{ selectedOrder.user.name || 'N/A' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Email:</span>
                    <span class="value">{{ selectedOrder.user.email || 'N/A' }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Phone:</span>
                    <span class="value">{{ selectedOrder.user.phoneNumber || 'N/A' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Shipping Address -->
            <div class="detail-section">
              <h3>Shipping Address</h3>
              <div class="shipping-address">
                {{ selectedOrder.shippingAddress || 'No shipping address provided' }}
              </div>
            </div>

            <!-- Order Items -->
            <div class="detail-section">
              <h3>Order Items</h3>
              <div class="order-items-list">
                <div *ngFor="let item of selectedOrder.orderItems" class="order-item">
                  <div class="item-info">
                    <div class="item-title">{{ item.book.title }}</div>
                    <div class="item-author">by {{ item.book.author }}</div>
                  </div>
                  <div class="item-quantity">Qty: {{ item.quantity }}</div>
                  <div class="item-price">\${{ item.price.toFixed(2) }}</div>
                  <div class="item-total">\${{ (item.price * item.quantity).toFixed(2) }}</div>
                </div>
              </div>

              <div class="order-summary">
                <div class="summary-row">
                  <span>Subtotal:</span>
                  <span>\${{ getOrderSubtotal(selectedOrder).toFixed(2) }}</span>
                </div>
                <div class="summary-row">
                  <span>Tax:</span>
                  <span>\${{ getOrderTax(selectedOrder).toFixed(2) }}</span>
                </div>
                <div class="summary-row total">
                  <span>Total:</span>
                  <span>\${{ selectedOrder.totalAmount.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-orders-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .orders-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem;
      margin-bottom: 2rem;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 900;
      margin: 0;
    }

    .header-stats {
      display: flex;
      gap: 2rem;
    }

    .stat-item {
      text-align: center;
    }

    .stat-number {
      display: block;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-500);
    }

    .stat-label {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .filters-section {
      padding: 1.5rem;
      margin-bottom: 2rem;
    }

    .filters {
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .filter-select, .date-filter, .search-filter {
      min-width: 150px;
    }

    .search-filter {
      flex: 1;
      max-width: 300px;
    }

    .orders-table-container {
      padding: 2rem;
    }

    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .table-header h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin: 0;
    }

    .table-actions {
      display: flex;
      gap: 1rem;
    }

    .orders-table {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .table-row {
      display: grid;
      grid-template-columns: auto 200px 150px auto auto 120px auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      border-radius: 8px;
    }

    .table-header-row {
      background: var(--bg-secondary);
      font-weight: 600;
      border-bottom: 2px solid var(--gray-300);
    }

    .table-row:not(.table-header-row) {
      background: var(--bg-secondary);
      border: 1px solid var(--gray-200);
      transition: background 0.3s ease;
    }

    .table-row:not(.table-header-row):hover {
      background: var(--bg-tertiary);
    }

    .order-info .order-id {
      font-weight: 600;
      color: var(--text-primary);
    }

    .order-info .payment-status {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .customer-info .customer-name {
      font-weight: 500;
      color: var(--text-primary);
    }

    .customer-info .customer-email {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .items-info .items-count {
      font-weight: 500;
      color: var(--text-primary);
    }

    .items-info .items-preview {
      font-size: 0.8rem;
      color: var(--text-secondary);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .total-amount {
      font-weight: 700;
      color: var(--primary-500);
      font-size: 1.1rem;
    }

    .status-select {
      padding: 0.5rem;
      border-radius: 6px;
      border: 1px solid var(--gray-300);
      background: var(--bg-primary);
      font-size: 0.8rem;
      font-weight: 600;
    }

    .status-select.pending {
      background: rgba(251, 191, 36, 0.1);
      color: var(--warning-500);
      border-color: var(--warning-300);
    }

    .status-select.confirmed,
    .status-select.processing {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
      border-color: #93c5fd;
    }

    .status-select.shipped,
    .status-select.delivered {
      background: rgba(16, 185, 129, 0.1);
      color: var(--success-500);
      border-color: var(--success-300);
    }

    .status-select.cancelled {
      background: rgba(239, 68, 68, 0.1);
      color: var(--error-500);
      border-color: var(--error-300);
    }

    .order-date {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .action-btn {
      background: none;
      border: 1px solid var(--gray-300);
      padding: 0.5rem;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .action-btn:hover {
      background: var(--bg-tertiary);
    }

    .no-orders {
      text-align: center;
      padding: 4rem 2rem;
    }

    .no-orders-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .no-orders h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .no-orders p {
      color: var(--text-secondary);
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .order-details-modal {
      background: var(--bg-primary);
      border-radius: 12px;
      max-width: 800px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2rem 1rem;
      border-bottom: 1px solid var(--gray-200);
    }

    .modal-header h2 {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: var(--text-secondary);
      transition: color 0.3s ease;
    }

    .close-btn:hover {
      color: var(--text-primary);
    }

    .order-details-content {
      padding: 2rem;
    }

    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .detail-section {
      margin-bottom: 2rem;
    }

    .detail-section h3 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .detail-items {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .detail-item {
      display: flex;
      justify-content: space-between;
    }

    .detail-item .label {
      font-weight: 500;
      color: var(--text-secondary);
    }

    .detail-item .value {
      color: var(--text-primary);
    }

    .status-badge {
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .shipping-address {
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 8px;
      border: 1px solid var(--gray-200);
      color: var(--text-primary);
    }

    .order-items-list {
      margin-bottom: 2rem;
    }

    .order-item {
      display: grid;
      grid-template-columns: 1fr auto auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;
      border: 1px solid var(--gray-200);
      margin-bottom: 0.5rem;
    }

    .item-info .item-title {
      font-weight: 600;
      color: var(--text-primary);
    }

    .item-info .item-author {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .item-quantity {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .item-price, .item-total {
      font-weight: 600;
      color: var(--primary-500);
    }

    .order-summary {
      background: var(--bg-secondary);
      padding: 1.5rem;
      border-radius: 8px;
      border: 1px solid var(--gray-200);
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }

    .summary-row.total {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--primary-500);
      border-top: 1px solid var(--gray-300);
      padding-top: 0.5rem;
      margin-top: 0.5rem;
    }

    @media (max-width: 768px) {
      .admin-orders-container {
        padding: 1rem;
      }

      .orders-header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .page-title {
        font-size: 2rem;
      }

      .header-stats {
        justify-content: center;
      }

      .filters {
        flex-direction: column;
        align-items: stretch;
      }

      .table-row {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }

      .table-header-row {
        display: none;
      }

      .details-grid {
        grid-template-columns: 1fr;
      }

      .order-item {
        grid-template-columns: 1fr;
        gap: 0.5rem;
        text-align: center;
      }
    }
  `]
})
export class AdminOrdersComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedOrder: Order | null = null;
  
  selectedStatus = '';
  selectedDate = '';
  searchTerm = '';

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = orders.sort((a, b) => 
          new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
        );
        this.filteredOrders = [...this.orders];
      },
      error: (error) => console.error('Error loading orders:', error)
    });
  }

  filterOrders() {
    let filtered = [...this.orders];

    // Status filter
    if (this.selectedStatus) {
      filtered = filtered.filter(order => order.status === this.selectedStatus);
    }

    // Date filter
    if (this.selectedDate) {
      const filterDate = new Date(this.selectedDate);
      filtered = filtered.filter(order => {
        const orderDate = new Date(order.orderDate);
        return orderDate.toDateString() === filterDate.toDateString();
      });
    }

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.orderId.toString().includes(term) ||
        order.user?.name.toLowerCase().includes(term) ||
        order.user?.email.toLowerCase().includes(term) ||
        order.orderItems.some(item => item.book.title.toLowerCase().includes(term))
      );
    }

    this.filteredOrders = filtered;
  }

  clearFilters() {
    this.selectedStatus = '';
    this.selectedDate = '';
    this.searchTerm = '';
    this.filteredOrders = [...this.orders];
  }

  updateOrderStatus(order: Order) {
    this.orderService.updateOrderStatus(order.orderId, order.status as OrderStatus).subscribe({
      next: () => {
        // Order status updated successfully
      },
      error: (error) => {
        console.error('Error updating order status:', error);
        // Revert the status change
        this.loadOrders();
      }
    });
  }

  viewOrderDetails(order: Order) {
    this.selectedOrder = order;
  }

  closeOrderDetails() {
    this.selectedOrder = null;
  }

  printOrder(order: Order) {
    // Implement print functionality
    window.print();
  }

  exportOrders() {
    // Implement export functionality
    console.log('Export orders functionality not implemented yet');
  }

  getPendingCount(): number {
    return this.orders.filter(order => order.status === 'PENDING').length;
  }

  getTotalRevenue(): number {
    return this.orders
      .filter(order => order.status !== 'CANCELLED')
      .reduce((total, order) => total + order.totalAmount, 0);
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  getOrderSubtotal(order: Order): number {
    return order.orderItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getOrderTax(order: Order): number {
    return order.totalAmount - this.getOrderSubtotal(order);
  }
} 