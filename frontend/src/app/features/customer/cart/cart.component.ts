import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { CartItem } from '../../../core/models/order.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="cart-container">
      <!-- Cart Header -->
      <div class="cart-header modern-card fade-in">
        <h1 class="page-title text-gradient">Shopping Cart</h1>
        <p class="page-subtitle" *ngIf="cartItems.length > 0">
          {{ cartItems.length }} {{ cartItems.length === 1 ? 'item' : 'items' }} in your cart
        </p>
        <p class="page-subtitle" *ngIf="cartItems.length === 0">
          Your cart is empty
        </p>
      </div>

      <!-- Empty Cart State -->
      <div *ngIf="cartItems.length === 0" class="empty-cart fade-in">
        <div class="empty-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added any books to your cart yet.</p>
        <a routerLink="/books" class="btn-gradient">Start Shopping</a>
      </div>

      <!-- Cart Items -->
      <div *ngIf="cartItems.length > 0" class="cart-content">
        <div class="cart-items">
          <div *ngFor="let item of cartItems; let i = index" 
               class="cart-item modern-card fade-in"
               [style.animation-delay]="(i * 0.1) + 's'">
            
            <div class="item-image">
              <img [src]="item.book.coverImageUrl || 'assets/default-book-cover.jpg'" 
                   [alt]="item.book.title"
                   class="book-cover">
            </div>

            <div class="item-details">
              <h3 class="item-title">{{ item.book.title }}</h3>
              <p class="item-author">by {{ item.book.author }}</p>
              <p class="item-category">{{ item.book.category }}</p>
              
              <div class="item-rating">
                <span *ngFor="let star of getStarArray(item.book.averageRating)" class="star">⭐</span>
                <span class="rating-text">({{ item.book.totalRatings }})</span>
              </div>
            </div>

            <div class="item-price">
              <div class="price-per-item">\${{ item.book.price }} each</div>
              <div class="total-price">\${{ (item.book.price * item.quantity).toFixed(2) }}</div>
            </div>

            <div class="item-quantity">
              <label class="quantity-label">Quantity:</label>
              <div class="quantity-controls">
                <button class="quantity-btn" (click)="decreaseQuantity(item)" [disabled]="item.quantity <= 1">
                  -
                </button>
                <input type="number" 
                       class="quantity-input" 
                       [(ngModel)]="item.quantity"
                       (change)="updateQuantity(item)"
                       min="1" 
                       max="10">
                <button class="quantity-btn" (click)="increaseQuantity(item)" [disabled]="item.quantity >= 10">
                  +
                </button>
              </div>
            </div>

            <div class="item-actions">
              <button class="btn-remove" (click)="removeItem(item)">
                🗑️ Remove
              </button>
            </div>
          </div>
        </div>

        <!-- Cart Summary -->
        <div class="cart-summary modern-card slide-in-right">
          <h3 class="summary-title">Order Summary</h3>
          
          <div class="summary-details">
            <div class="summary-row">
              <span>Subtotal ({{ getTotalItems() }} items)</span>
              <span>\${{ getSubtotal().toFixed(2) }}</span>
            </div>
            
            <div class="summary-row">
              <span>Shipping</span>
              <span class="shipping-free">Free</span>
            </div>
            
            <div class="summary-row">
              <span>Tax</span>
              <span>\${{ getTax().toFixed(2) }}</span>
            </div>
            
            <hr class="summary-divider">
            
            <div class="summary-row total">
              <span>Total</span>
              <span>\${{ getTotal().toFixed(2) }}</span>
            </div>
          </div>

          <div class="shipping-form">
            <h4>Shipping Address</h4>
            <textarea 
              class="form-control" 
              placeholder="Enter your shipping address..."
              [(ngModel)]="shippingAddress"
              rows="3"
              required></textarea>
          </div>

          <div class="checkout-actions">
            <button class="btn-gradient checkout-btn" 
                    (click)="proceedToCheckout()"
                    [disabled]="!shippingAddress.trim() || isProcessing">
              <span *ngIf="!isProcessing">Proceed to Checkout</span>
              <span *ngIf="isProcessing" class="loading-text">
                <div class="spinner"></div>
                Processing...
              </span>
            </button>
            
            <a routerLink="/books" class="continue-shopping">
              ← Continue Shopping
            </a>
          </div>
        </div>
      </div>

      <!-- Success Message -->
      <div *ngIf="orderSuccess" class="success-message modern-card fade-in">
        <div class="success-icon">✅</div>
        <h3>Order Placed Successfully!</h3>
        <p>Your order has been placed and will be processed soon.</p>
        <div class="success-actions">
          <a routerLink="/customer/orders" class="btn-gradient">View Orders</a>
          <a routerLink="/books" class="btn-secondary">Continue Shopping</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .cart-header {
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

    .empty-cart {
      text-align: center;
      padding: 4rem 2rem;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-cart h2 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .empty-cart p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    .cart-content {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 2rem;
    }

    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .cart-item {
      padding: 1.5rem;
      display: grid;
      grid-template-columns: 120px 1fr auto auto auto;
      gap: 1.5rem;
      align-items: center;
    }

    .item-image {
      width: 100px;
      height: 120px;
      border-radius: 8px;
      overflow: hidden;
    }

    .book-cover {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .item-details {
      min-width: 0;
    }

    .item-title {
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .item-author {
      color: var(--text-secondary);
      margin-bottom: 0.25rem;
    }

    .item-category {
      font-size: 0.9rem;
      color: var(--primary-500);
      font-weight: 500;
      margin-bottom: 0.5rem;
    }

    .item-rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .star {
      font-size: 0.8rem;
    }

    .rating-text {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .item-price {
      text-align: right;
    }

    .price-per-item {
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 0.25rem;
    }

    .total-price {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--primary-500);
    }

    .item-quantity {
      text-align: center;
    }

    .quantity-label {
      display: block;
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .quantity-controls {
      display: flex;
      align-items: center;
      border: 1px solid var(--gray-300);
      border-radius: 6px;
      overflow: hidden;
    }

    .quantity-btn {
      background: var(--bg-secondary);
      border: none;
      padding: 0.5rem;
      cursor: pointer;
      color: var(--text-primary);
      transition: background 0.3s ease;
    }

    .quantity-btn:hover:not(:disabled) {
      background: var(--bg-tertiary);
    }

    .quantity-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .quantity-input {
      width: 60px;
      text-align: center;
      border: none;
      background: var(--bg-secondary);
      color: var(--text-primary);
      padding: 0.5rem;
    }

    .btn-remove {
      background: var(--error-500);
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
      transition: background 0.3s ease;
    }

    .btn-remove:hover {
      background: #dc2626;
    }

    .cart-summary {
      padding: 2rem;
      height: fit-content;
      position: sticky;
      top: 2rem;
    }

    .summary-title {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .summary-row.total {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--primary-500);
    }

    .shipping-free {
      color: var(--success-500);
      font-weight: 600;
    }

    .summary-divider {
      border: none;
      border-top: 1px solid var(--gray-300);
      margin: 1.5rem 0;
    }

    .shipping-form {
      margin: 2rem 0;
    }

    .shipping-form h4 {
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .checkout-btn {
      width: 100%;
      margin-bottom: 1rem;
    }

    .loading-text {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .continue-shopping {
      display: block;
      text-align: center;
      color: var(--primary-500);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s ease;
    }

    .continue-shopping:hover {
      color: var(--primary-400);
    }

    .success-message {
      text-align: center;
      padding: 3rem 2rem;
    }

    .success-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .success-message h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--success-500);
    }

    .success-message p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    .success-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    @media (max-width: 768px) {
      .cart-container {
        padding: 1rem;
      }

      .cart-content {
        grid-template-columns: 1fr;
      }

      .cart-item {
        grid-template-columns: 80px 1fr;
        grid-template-rows: auto auto auto;
        gap: 1rem;
      }

      .item-image {
        width: 80px;
        height: 100px;
      }

      .item-details {
        grid-column: 2;
      }

      .item-price,
      .item-quantity,
      .item-actions {
        grid-column: 1 / -1;
        text-align: center;
      }

      .quantity-controls {
        justify-content: center;
        width: fit-content;
        margin: 0 auto;
      }
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  shippingAddress = '';
  isProcessing = false;
  orderSuccess = false;

  constructor(
    private cartService: CartService,
    private orderService: OrderService
  ) {}

  ngOnInit() {
    this.loadCartItems();
  }

  loadCartItems() {
    this.cartService.getCartItems().subscribe({
      next: (items) => this.cartItems = items,
      error: (error) => console.error('Error loading cart items:', error)
    });
  }

  updateQuantity(item: CartItem) {
    if (item.quantity < 1) item.quantity = 1;
    if (item.quantity > 10) item.quantity = 10;
    
    this.cartService.updateCartItem(item.book.bookId, item.quantity).subscribe({
      next: () => this.loadCartItems(),
      error: (error) => console.error('Error updating quantity:', error)
    });
  }

  increaseQuantity(item: CartItem) {
    if (item.quantity < 10) {
      item.quantity++;
      this.updateQuantity(item);
    }
  }

  decreaseQuantity(item: CartItem) {
    if (item.quantity > 1) {
      item.quantity--;
      this.updateQuantity(item);
    }
  }

  removeItem(item: CartItem) {
    this.cartService.removeFromCart(item.book.bookId).subscribe({
      next: () => this.loadCartItems(),
      error: (error) => console.error('Error removing item:', error)
    });
  }

  proceedToCheckout() {
    if (!this.shippingAddress.trim()) return;

    this.isProcessing = true;
    this.orderService.placeOrder(this.shippingAddress, 'Credit Card').subscribe({
      next: (order) => {
        this.isProcessing = false;
        this.orderSuccess = true;
        this.cartItems = [];
      },
      error: (error) => {
        this.isProcessing = false;
        console.error('Error placing order:', error);
      }
    });
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  getSubtotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.book.price * item.quantity), 0);
  }

  getTax(): number {
    return this.getSubtotal() * 0.08; // 8% tax
  }

  getTotal(): number {
    return this.getSubtotal() + this.getTax();
  }

  getStarArray(rating: number): number[] {
    const roundedRating = Math.round(rating);
    return Array(Math.min(roundedRating, 5)).fill(0);
  }
} 