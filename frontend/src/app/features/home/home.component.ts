import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { Book } from '../../core/models/book.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content fade-in">
          <h1 class="hero-title">
            Welcome to <span class="text-gradient">Digital Bookstore</span>
          </h1>
          <p class="hero-subtitle">
            Discover thousands of books, from bestsellers to hidden gems. 
            Your next great read is just a click away.
          </p>
          <div class="hero-actions">
            <a routerLink="/books" class="btn-gradient">Explore Books</a>
            <a routerLink="/auth/register" class="btn-secondary">Join Now</a>
          </div>
        </div>
        <div class="hero-visual slide-in-right">
          <div class="floating-book">📚</div>
          <div class="floating-star">⭐</div>
          <div class="floating-heart">❤️</div>
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <div class="container">
          <h2 class="section-title text-gradient">Why Choose Our Bookstore?</h2>
          <div class="features-grid">
            <div class="feature-card modern-card slide-in-left">
              <div class="feature-icon">🔍</div>
              <h3>Smart Search</h3>
              <p>Find books by title, author, genre, or keywords with our advanced search system.</p>
            </div>
            <div class="feature-card modern-card fade-in">
              <div class="feature-icon">⚡</div>
              <h3>Fast Delivery</h3>
              <p>Get your books delivered quickly with our efficient order processing system.</p>
            </div>
            <div class="feature-card modern-card slide-in-right">
              <div class="feature-icon">💎</div>
              <h3>Premium Quality</h3>
              <p>Curated collection of high-quality books from trusted publishers worldwide.</p>
            </div>
            <div class="feature-card modern-card slide-in-left">
              <div class="feature-icon">🌟</div>
              <h3>User Reviews</h3>
              <p>Read authentic reviews from our community to make informed decisions.</p>
            </div>
            <div class="feature-card modern-card fade-in">
              <div class="feature-icon">📱</div>
              <h3>Modern Interface</h3>
              <p>Beautiful, responsive design that works perfectly on all your devices.</p>
            </div>
            <div class="feature-card modern-card slide-in-right">
              <div class="feature-icon">🔒</div>
              <h3>Secure Shopping</h3>
              <p>Your personal information and payments are protected with advanced security.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Popular Books Section -->
      <section class="popular-books-section" *ngIf="popularBooks.length > 0">
        <div class="container">
          <h2 class="section-title text-gradient">Popular Books</h2>
          <div class="books-grid">
            <div *ngFor="let book of popularBooks; let i = index" 
                 class="book-card modern-card fade-in"
                 [style.animation-delay]="(i * 0.1) + 's'">
              <div class="book-cover">
                <img [src]="book.coverImageUrl || 'assets/default-book-cover.jpg'" 
                     [alt]="book.title"
                     class="book-image">
              </div>
              <div class="book-info">
                <h3 class="book-title">{{ book.title }}</h3>
                <p class="book-author">by {{ book.author }}</p>
                <div class="book-rating">
                  <span class="rating-stars">
                    <span *ngFor="let star of getStarArray(book.averageRating)" 
                          class="star">⭐</span>
                  </span>
                  <span class="rating-text">({{ book.totalRatings }})</span>
                </div>
                <div class="book-price">\${{ book.price }}</div>
                <a [routerLink]="['/book', book.bookId]" class="btn-gradient book-btn">
                  View Details
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="stats-section">
        <div class="container">
          <div class="stats-grid">
            <div class="stat-item fade-in">
              <div class="stat-number">10,000+</div>
              <div class="stat-label">Books Available</div>
            </div>
            <div class="stat-item fade-in">
              <div class="stat-number">5,000+</div>
              <div class="stat-label">Happy Customers</div>
            </div>
            <div class="stat-item fade-in">
              <div class="stat-number">500+</div>
              <div class="stat-label">Authors</div>
            </div>
            <div class="stat-item fade-in">
              <div class="stat-number">50+</div>
              <div class="stat-label">Categories</div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="cta-section">
        <div class="container">
          <div class="cta-content modern-card">
            <h2 class="cta-title">Ready to Start Reading?</h2>
            <p class="cta-subtitle">
              Join thousands of book lovers and discover your next favorite read today.
            </p>
            <div class="cta-actions">
              <a routerLink="/books" class="btn-gradient">Browse Books</a>
              <a routerLink="/auth/register" class="btn-secondary">Create Account</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      min-height: 100vh;
    }

    .hero-section {
      min-height: 80vh;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4rem 2rem;
      max-width: 1200px;
      margin: 0 auto;
      gap: 4rem;
    }

    .hero-content {
      flex: 1;
      max-width: 600px;
    }

    .hero-title {
      font-size: 3.5rem;
      font-weight: 900;
      line-height: 1.1;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
    }

    .hero-subtitle {
      font-size: 1.25rem;
      color: var(--text-secondary);
      margin-bottom: 2rem;
      line-height: 1.6;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .hero-visual {
      flex: 1;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      min-height: 400px;
    }

    .floating-book, .floating-star, .floating-heart {
      position: absolute;
      font-size: 4rem;
      animation: float 3s ease-in-out infinite;
    }

    .floating-book {
      top: 20%;
      left: 30%;
      animation-delay: 0s;
    }

    .floating-star {
      top: 60%;
      right: 20%;
      animation-delay: 1s;
    }

    .floating-heart {
      bottom: 30%;
      left: 10%;
      animation-delay: 2s;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-20px); }
    }

    .features-section, .popular-books-section, .stats-section, .cta-section {
      padding: 4rem 0;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .section-title {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 3rem;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .feature-card {
      text-align: center;
      padding: 2rem;
    }

    .feature-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .feature-card h3 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .feature-card p {
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .books-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
    }

    .book-card {
      overflow: hidden;
      transition: all 0.3s ease;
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
      margin-bottom: 0.5rem;
    }

    .rating-stars {
      display: flex;
    }

    .star {
      font-size: 0.8rem;
    }

    .rating-text {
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
      text-align: center;
      text-decoration: none;
      display: block;
    }

    .stats-section {
      background: var(--bg-tertiary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
    }

    .stat-item {
      text-align: center;
    }

    .stat-number {
      font-size: 3rem;
      font-weight: 900;
      color: var(--primary-500);
      margin-bottom: 0.5rem;
    }

    .stat-label {
      font-size: 1.1rem;
      color: var(--text-secondary);
    }

    .cta-content {
      text-align: center;
      padding: 3rem 2rem;
    }

    .cta-title {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .cta-subtitle {
      font-size: 1.1rem;
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    .cta-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    @media (max-width: 768px) {
      .hero-section {
        flex-direction: column;
        text-align: center;
        padding: 2rem 1rem;
      }

      .hero-title {
        font-size: 2.5rem;
      }

      .hero-visual {
        min-height: 200px;
      }

      .floating-book, .floating-star, .floating-heart {
        font-size: 2rem;
      }

      .section-title {
        font-size: 2rem;
      }

      .features-grid, .books-grid {
        grid-template-columns: 1fr;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .cta-actions {
        flex-direction: column;
        align-items: center;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  popularBooks: Book[] = [];

  constructor(private bookService: BookService) {}

  ngOnInit() {
    this.loadPopularBooks();
  }

  loadPopularBooks() {
    this.bookService.getHighlyRatedBooks(4.0).subscribe({
      next: (books) => {
        this.popularBooks = books.slice(0, 6); // Show only first 6 books
      },
      error: (error) => {
        console.error('Error loading popular books:', error);
        // Show some sample books if API fails
        this.popularBooks = [];
      }
    });
  }

  getStarArray(rating: number): number[] {
    const roundedRating = Math.round(rating);
    return Array(Math.min(roundedRating, 5)).fill(0);
  }
} 