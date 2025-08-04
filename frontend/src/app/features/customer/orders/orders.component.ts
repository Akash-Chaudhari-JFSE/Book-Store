import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { Order, OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="orders-container">
      <!-- Orders Header -->
      <div class="orders-header modern-card fade-in">
        <h1 class="page-title text-gradient">My Orders</h1>
        <p class="page-subtitle">Track and manage your book orders</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-container">
        <div class="spinner"></div>
        <p>Loading your orders...</p>
      </div>

      <!-- Orders List -->
      <div *ngIf="!isLoading && orders.length > 0" class="orders-list">
        <div *ngFor="let order of orders; let i = index" 
             class="order-card modern-card fade-in"
             [style.animation-delay]="(i * 0.1) + 's'">
          
          <div class="order-header">
            <div class="order-info">
              <h3>Order #{{ order.orderId }}</h3>
              <p class="order-date">{{ order.orderDate | date:'fullDate' }}</p>
            </div>
            <div class="order-status" [class]="getStatusClass(order.status)">
              {{ order.status }}
            </div>
          </div>

          <div class="order-details">
            <div class="order-items">
              <h4>Items ({{ order.orderItems.length }})</h4>
              <div class="items-list">
                <div *ngFor="let item of order.orderItems" class="order-item">
                  <div class="item-info">
                    <span class="item-title">{{ item.book.title }}</span>
                    <span class="item-author">by {{ item.book.author }}</span>
                  </div>
                  <div class="item-quantity">Qty: {{ item.quantity }}</div>
                  <div class="item-price">\${{ (item.price * item.quantity).toFixed(2) }}</div>
                </div>
              </div>
            </div>

            <div class="order-summary">
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>\${{ getSubtotal(order).toFixed(2) }}</span>
              </div>
              <div class="summary-row">
                <span>Tax:</span>
                <span>\${{ getTax(order).toFixed(2) }}</span>
              </div>
              <div class="summary-row total">
                <span>Total:</span>
                <span>\${{ order.totalAmount.toFixed(2) }}</span>
              </div>
            </div>

            <div class="shipping-info" *ngIf="order.shippingAddress">
              <h4>Shipping Address</h4>
              <p>{{ order.shippingAddress }}</p>
            </div>
          </div>

          <div class="order-actions">
            <button *ngIf="canCancelOrder(order)" 
                    class="btn-secondary cancel-btn"
                    (click)="cancelOrder(order)">
              Cancel Order
            </button>
            <button class="btn-gradient reorder-btn" 
                    (click)="reorder(order)">
              Reorder Items
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!isLoading && orders.length === 0" class="empty-orders fade-in">
        <div class="empty-icon">📦</div>
        <h2>No Orders Yet</h2>
        <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
        <a routerLink="/books" class="btn-gradient">Start Shopping</a>
      </div>
    </div>
  `,
  styles: [`
    .orders-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .orders-header {
      text-align: center;
      padding: 2rem;
      margin-bottom: 2rem;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 900;
      margin-bottom: 0.5rem;
    }

    .page-subtitle {
      color: var(--text-secondary);
      font-size: 1.1rem;
    }

    .loading-container {
      text-align: center;
      padding: 4rem 2rem;
    }

    .loading-container p {
      margin-top: 1rem;
      color: var(--text-secondary);
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .order-card {
      padding: 2rem;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--gray-200);
    }

    .order-info h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .order-date {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .order-status {
      padding: 0.5rem 1rem;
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

    .order-status.cancelled {
      background: rgba(239, 68, 68, 0.2);
      color: var(--error-500);
    }

    .order-details {
      display: grid;
      gap: 2rem;
    }

    .order-items h4 {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .items-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .order-item {
      display: grid;
      grid-template-columns: 1fr auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;
      border: 1px solid var(--gray-200);
    }

    .item-info {
      display: flex;
      flex-direction: column;
    }

    .item-title {
      font-weight: 600;
      color: var(--text-primary);
    }

    .item-author {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .item-quantity {
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .item-price {
      font-weight: 700;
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

    .shipping-info {
      background: var(--bg-secondary);
      padding: 1.5rem;
      border-radius: 8px;
      border: 1px solid var(--gray-200);
    }

    .shipping-info h4 {
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .shipping-info p {
      color: var(--text-secondary);
      line-height: 1.4;
    }

    .order-actions {
      display: flex;
      gap: 1rem;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid var(--gray-200);
    }

    .cancel-btn {
      background: var(--error-100);
      color: var(--error-500);
      border-color: var(--error-300);
    }

    .cancel-btn:hover {
      background: var(--error-200);
    }

    .reorder-btn {
      flex: 1;
    }

    .empty-orders {
      text-align: center;
      padding: 4rem 2rem;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-orders h2 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .empty-orders p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    @media (max-width: 768px) {
      .orders-container {
        padding: 1rem;
      }

      .order-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .order-item {
        grid-template-columns: 1fr;
        gap: 0.5rem;
        text-align: center;
      }

      .order-actions {
        flex-direction: column;
      }
    }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  isLoading = true;

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.isLoading = true;
    this.orderService.getMyOrders().subscribe({
      next: (orders) => {
        this.orders = orders.sort((a, b) => 
          new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
        );
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this.isLoading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  canCancelOrder(order: Order): boolean {
    return order.status === OrderStatus.PENDING || order.status === OrderStatus.CONFIRMED;
  }

  cancelOrder(order: Order) {
    if (confirm('Are you sure you want to cancel this order?')) {
      this.orderService.cancelOrder(order.orderId).subscribe({
        next: () => {
          this.loadOrders(); // Refresh the orders list
        },
        error: (error) => {
          console.error('Error cancelling order:', error);
        }
      });
    }
  }

  reorder(order: Order) {
    // This would typically add all items from the order to the cart
    // For now, just redirect to books page
    window.location.href = '/books';
  }

  getSubtotal(order: Order): number {
    return order.orderItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getTax(order: Order): number {
    return order.totalAmount - this.getSubtotal(order);
  }
} 