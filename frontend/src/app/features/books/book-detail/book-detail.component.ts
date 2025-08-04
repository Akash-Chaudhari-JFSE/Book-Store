import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookService } from '../../../core/services/book.service';
import { CartService } from '../../../core/services/cart.service';
import { Book } from '../../../core/models/book.model';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="book-detail-container" *ngIf="book">
      <div class="book-detail-card modern-card fade-in">
        <button class="back-btn btn-secondary" (click)="goBack()">
          ← Back to Books
        </button>

        <div class="book-detail-content">
          <div class="book-image-section">
            <img [src]="book.coverImageUrl || 'assets/default-book-cover.jpg'" 
                 [alt]="book.title" 
                 class="book-detail-image">
          </div>

          <div class="book-info-section">
            <h1 class="book-title text-gradient">{{ book.title }}</h1>
            <h2 class="book-author">by {{ book.author }}</h2>
            
            <div class="book-meta">
              <span class="book-category">{{ book.category }}</span>
              <div class="book-rating">
                <span *ngFor="let star of getStarArray(book.averageRating)" class="star">⭐</span>
                <span class="rating-text">{{ book.averageRating }}/5 ({{ book.totalRatings }} reviews)</span>
              </div>
            </div>

            <div class="book-price">
              <span class="price-amount">\${{ book.price }}</span>
              <span class="price-label">per book</span>
            </div>

            <div class="book-description">
              <h3>Description</h3>
              <p>{{ book.description || 'No description available for this book.' }}</p>
            </div>

            <div class="book-details">
              <div class="detail-item">
                <span class="detail-label">ISBN:</span>
                <span class="detail-value">{{ book.isbn || 'Not available' }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Stock:</span>
                <span class="detail-value" [class.out-of-stock]="book.stockQuantity === 0">
                  {{ book.stockQuantity > 0 ? book.stockQuantity + ' available' : 'Out of stock' }}
                </span>
              </div>
            </div>

            <div class="book-actions">
              <button class="btn-gradient add-to-cart-btn" 
                      (click)="addToCart()"
                      [disabled]="book.stockQuantity === 0 || isAddingToCart">
                <span *ngIf="!isAddingToCart">Add to Cart</span>
                <span *ngIf="isAddingToCart">Adding...</span>
              </button>
              
              <button class="btn-secondary wishlist-btn" disabled>
                ♡ Add to Wishlist
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Books Section -->
      <div class="related-books-section" *ngIf="relatedBooks.length > 0">
        <h3 class="section-title text-gradient">More {{ book.category }} Books</h3>
        <div class="related-books-grid">
          <div *ngFor="let relatedBook of relatedBooks" class="related-book-card modern-card">
            <img [src]="relatedBook.coverImageUrl || 'assets/default-book-cover.jpg'" 
                 [alt]="relatedBook.title"
                 class="related-book-image">
            <div class="related-book-info">
              <h4 class="related-book-title">{{ relatedBook.title }}</h4>
              <p class="related-book-author">{{ relatedBook.author }}</p>
              <div class="related-book-price">\${{ relatedBook.price }}</div>
              <a [routerLink]="['/book', relatedBook.bookId]" class="btn-secondary related-book-btn">
                View Details
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="!book && !error" class="loading-container">
      <div class="spinner"></div>
      <p>Loading book details...</p>
    </div>

    <!-- Error State -->
    <div *ngIf="error" class="error-container">
      <div class="error-icon">📚</div>
      <h2>Book Not Found</h2>
      <p>{{ error }}</p>
      <a routerLink="/books" class="btn-gradient">Browse All Books</a>
    </div>
  `,
  styles: [`
    .book-detail-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .book-detail-card {
      padding: 2rem;
      margin-bottom: 3rem;
    }

    .back-btn {
      margin-bottom: 2rem;
    }

    .book-detail-content {
      display: grid;
      grid-template-columns: 350px 1fr;
      gap: 3rem;
      align-items: start;
    }

    .book-image-section {
      position: sticky;
      top: 2rem;
    }

    .book-detail-image {
      width: 100%;
      height: 450px;
      object-fit: cover;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .book-info-section {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .book-title {
      font-size: 2.5rem;
      font-weight: 900;
      margin: 0;
      line-height: 1.2;
    }

    .book-author {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin: 0;
    }

    .book-meta {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .book-category {
      background: var(--primary-100);
      color: var(--primary-700);
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.9rem;
      width: fit-content;
    }

    [data-theme="dark"] .book-category {
      background: var(--primary-900);
      color: var(--primary-300);
    }

    .book-rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .star {
      font-size: 1.2rem;
    }

    .rating-text {
      font-weight: 500;
      color: var(--text-secondary);
    }

    .book-price {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
    }

    .price-amount {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--primary-500);
    }

    .price-label {
      font-size: 1rem;
      color: var(--text-secondary);
    }

    .book-description h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .book-description p {
      line-height: 1.6;
      color: var(--text-secondary);
    }

    .book-details {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .detail-item {
      display: flex;
      gap: 1rem;
    }

    .detail-label {
      font-weight: 600;
      min-width: 80px;
      color: var(--text-primary);
    }

    .detail-value {
      color: var(--text-secondary);
    }

    .detail-value.out-of-stock {
      color: var(--error-500);
      font-weight: 600;
    }

    .book-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .add-to-cart-btn {
      flex: 1;
      min-width: 200px;
      padding: 1rem 2rem;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .wishlist-btn {
      padding: 1rem 1.5rem;
      font-size: 1.1rem;
    }

    .related-books-section {
      margin-top: 4rem;
    }

    .section-title {
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 2rem;
      text-align: center;
    }

    .related-books-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .related-book-card {
      padding: 1rem;
      text-align: center;
      transition: transform 0.3s ease;
    }

    .related-book-card:hover {
      transform: translateY(-4px);
    }

    .related-book-image {
      width: 100%;
      height: 180px;
      object-fit: cover;
      border-radius: 8px;
      margin-bottom: 1rem;
    }

    .related-book-title {
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
      color: var(--text-primary);
    }

    .related-book-author {
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }

    .related-book-price {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--primary-500);
      margin-bottom: 1rem;
    }

    .related-book-btn {
      width: 100%;
      padding: 0.5rem;
      font-size: 0.9rem;
    }

    .loading-container, .error-container {
      text-align: center;
      padding: 4rem 2rem;
    }

    .error-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .error-container h2 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .error-container p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    @media (max-width: 768px) {
      .book-detail-container {
        padding: 1rem;
      }

      .book-detail-content {
        grid-template-columns: 1fr;
        gap: 2rem;
      }

      .book-detail-image {
        height: 300px;
      }

      .book-title {
        font-size: 2rem;
      }

      .book-author {
        font-size: 1.2rem;
      }

      .price-amount {
        font-size: 2rem;
      }

      .book-actions {
        flex-direction: column;
      }

      .add-to-cart-btn {
        min-width: auto;
      }

      .related-books-grid {
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      }
    }
  `]
})
export class BookDetailComponent implements OnInit {
  book: Book | null = null;
  relatedBooks: Book[] = [];
  error: string = '';
  isAddingToCart = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookService: BookService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const bookId = +params['id'];
      if (bookId) {
        this.loadBook(bookId);
      }
    });
  }

  loadBook(id: number) {
    this.bookService.getBookById(id).subscribe({
      next: (book) => {
        this.book = book;
        this.loadRelatedBooks(book.category);
      },
      error: (error) => {
        this.error = 'Book not found or unable to load book details.';
        console.error('Error loading book:', error);
      }
    });
  }

  loadRelatedBooks(category: string) {
    this.bookService.getBooksByCategory(category).subscribe({
      next: (books) => {
        this.relatedBooks = books
          .filter(book => book.bookId !== this.book?.bookId)
          .slice(0, 4);
      },
      error: (error) => {
        console.error('Error loading related books:', error);
      }
    });
  }

  addToCart() {
    if (!this.book || this.book.stockQuantity === 0) return;

    this.isAddingToCart = true;
    this.cartService.addToCart(this.book.bookId, 1).subscribe({
      next: () => {
        this.isAddingToCart = false;
        // Could add a toast notification here
      },
      error: (error) => {
        this.isAddingToCart = false;
        console.error('Error adding to cart:', error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/books']);
  }

  getStarArray(rating: number): number[] {
    const roundedRating = Math.round(rating);
    return Array(Math.min(roundedRating, 5)).fill(0);
  }
} 