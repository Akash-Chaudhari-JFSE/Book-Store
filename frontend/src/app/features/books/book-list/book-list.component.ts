import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { BookService } from '../../../core/services/book.service';
import { Book } from '../../../core/models/book.model';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, FormsModule],
  template: `
    <div class="book-list-container">
      <!-- Search and Filters Header -->
      <div class="search-section modern-card">
        <div class="search-header">
          <h1 class="page-title text-gradient">Discover Amazing Books</h1>
          <p class="page-subtitle">Find your next great read from our vast collection</p>
        </div>

        <div class="search-controls">
          <div class="search-bar">
            <input 
              type="text" 
              class="form-control search-input"
              placeholder="Search by title, author, or keywords..."
              [formControl]="searchControl">
            <div class="search-icon">🔍</div>
          </div>

          <div class="filters">
            <select class="form-control filter-select" [(ngModel)]="selectedCategory" (change)="onCategoryChange()">
              <option value="">All Categories</option>
              <option *ngFor="let category of categories" [value]="category">{{ category }}</option>
            </select>

            <select class="form-control filter-select" [(ngModel)]="sortBy" (change)="onSortChange()">
              <option value="title">Sort by Title</option>
              <option value="author">Sort by Author</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>

            <button class="btn-secondary filter-btn" (click)="clearFilters()">
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-container">
        <div class="spinner"></div>
        <p>Loading amazing books...</p>
      </div>

      <!-- Books Grid -->
      <div *ngIf="!isLoading" class="books-section">
        <div class="books-header">
          <h2>{{ getResultsTitle() }}</h2>
          <span class="results-count">{{ filteredBooks.length }} books found</span>
        </div>

        <div class="books-grid" *ngIf="filteredBooks.length > 0">
          <div *ngFor="let book of filteredBooks; let i = index" 
               class="book-card modern-card fade-in"
               [style.animation-delay]="(i * 0.05) + 's'">
            
            <div class="book-cover-container">
              <img [src]="book.coverImageUrl || 'assets/default-book-cover.jpg'" 
                   [alt]="book.title"
                   class="book-cover">
              <div class="book-overlay">
                <a [routerLink]="['/book', book.bookId]" class="btn-gradient view-btn">
                  View Details
                </a>
              </div>
            </div>

            <div class="book-info">
              <h3 class="book-title" [title]="book.title">{{ book.title }}</h3>
              <p class="book-author">by {{ book.author }}</p>
              
              <div class="book-meta">
                              <div class="book-rating">
                <span class="stars">
                  <span *ngFor="let star of getStarArray(book.averageRating || 0)" class="star">⭐</span>
                </span>
                <span class="rating-text">({{ book.totalRatings || 0 }})</span>
              </div>
                <span class="book-category">{{ book.category }}</span>
              </div>

              <div class="book-footer">
                <div class="book-price">\${{ book.price || 0 }}</div>
                <div class="stock-status" [class.out-of-stock]="(book.stockQuantity || 0) === 0">
                  {{ (book.stockQuantity || 0) > 0 ? 'In Stock' : 'Out of Stock' }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- No Results -->
        <div *ngIf="filteredBooks.length === 0" class="no-results">
          <div class="no-results-icon">📚</div>
          <h3>No books found</h3>
          <p>Try adjusting your search criteria or browse all categories</p>
          <button class="btn-gradient" (click)="clearFilters()">View All Books</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .book-list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .search-section {
      margin-bottom: 3rem;
      padding: 2rem;
    }

    .search-header {
      text-align: center;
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

    .search-controls {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .search-bar {
      position: relative;
      max-width: 500px;
      margin: 0 auto;
      width: 100%;
    }

    .search-input {
      padding-right: 3rem;
      font-size: 1.1rem;
    }

    .search-icon {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      font-size: 1.2rem;
      color: var(--text-secondary);
    }

    .filters {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .filter-select {
      min-width: 150px;
    }

    .filter-btn {
      white-space: nowrap;
    }

    .loading-container {
      text-align: center;
      padding: 4rem 2rem;
    }

    .loading-container p {
      margin-top: 1rem;
      color: var(--text-secondary);
    }

    .books-section {
      margin-top: 2rem;
    }

    .books-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .books-header h2 {
      font-size: 1.8rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .results-count {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    .books-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
    }

    .book-card {
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .book-card:hover {
      transform: translateY(-8px);
    }

    .book-cover-container {
      position: relative;
      height: 250px;
      overflow: hidden;
      border-radius: 12px;
      margin-bottom: 1rem;
    }

    .book-cover {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .book-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .book-card:hover .book-overlay {
      opacity: 1;
    }

    .book-card:hover .book-cover {
      transform: scale(1.05);
    }

    .view-btn {
      text-decoration: none;
      padding: 0.75rem 1.5rem;
    }

    .book-info {
      padding: 1rem 0;
    }

    .book-title {
      font-size: 1.2rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .book-author {
      color: var(--text-secondary);
      margin-bottom: 1rem;
    }

    .book-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .book-rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .stars {
      display: flex;
    }

    .star {
      font-size: 0.8rem;
    }

    .rating-text {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }

    .book-category {
      background: var(--primary-100);
      color: var(--primary-700);
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    [data-theme="dark"] .book-category {
      background: var(--primary-900);
      color: var(--primary-300);
    }

    .book-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .book-price {
      font-size: 1.3rem;
      font-weight: 700;
      color: var(--primary-500);
    }

    .stock-status {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--success-500);
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
      background: rgba(16, 185, 129, 0.1);
    }

    .stock-status.out-of-stock {
      color: var(--error-500);
      background: rgba(239, 68, 68, 0.1);
    }

    .no-results {
      text-align: center;
      padding: 4rem 2rem;
    }

    .no-results-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .no-results h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .no-results p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    @media (max-width: 768px) {
      .book-list-container {
        padding: 1rem;
      }

      .search-section {
        padding: 1.5rem;
      }

      .page-title {
        font-size: 2rem;
      }

      .filters {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-select, .filter-btn {
        width: 100%;
      }

      .books-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .books-header {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class BookListComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  categories: string[] = [];
  isLoading = true;
  
  searchControl = new FormControl('');
  selectedCategory = '';
  sortBy = 'title';

  constructor(private bookService: BookService) {}

  ngOnInit() {
    this.loadBooks();
    this.loadCategories();
    this.setupSearch();
  }

  loadBooks() {
    this.isLoading = true;
    this.bookService.getAllBooksList().subscribe({
      next: (books) => {
        this.books = books;
        this.filteredBooks = [...books];
        this.applySorting();
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading books:', error);
        this.isLoading = false;
      }
    });
  }

  loadCategories() {
    this.bookService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error: any) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  setupSearch() {
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe((searchTerm: string | null) => {
      this.applyFilters();
    });
  }

  applyFilters() {
    let filtered = [...this.books];

    // Apply search filter
    const searchTerm = this.searchControl.value?.toLowerCase() || '';
    if (searchTerm) {
      filtered = filtered.filter(book => 
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm) ||
        book.category.toLowerCase().includes(searchTerm)
      );
    }

    // Apply category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(book => book.category === this.selectedCategory);
    }

    this.filteredBooks = filtered;
    this.applySorting();
  }

  applySorting() {
    this.filteredBooks.sort((a, b) => {
      switch (this.sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'author':
          return a.author.localeCompare(b.author);
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.averageRating - a.averageRating;
        default:
          return 0;
      }
    });
  }

  onCategoryChange() {
    this.applyFilters();
  }

  onSortChange() {
    this.applySorting();
  }

  clearFilters() {
    this.searchControl.setValue('');
    this.selectedCategory = '';
    this.sortBy = 'title';
    this.applyFilters();
  }

  getResultsTitle(): string {
    if (this.selectedCategory) {
      return `${this.selectedCategory} Books`;
    }
    if (this.searchControl.value) {
      return `Search Results for "${this.searchControl.value}"`;
    }
    return 'All Books';
  }

  getStarArray(rating: number): number[] {
    const roundedRating = Math.round(rating || 0);
    return Array(Math.min(Math.max(roundedRating, 0), 5)).fill(0);
  }
} 