import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BookService } from '../../../core/services/book.service';
import { Book } from '../../../core/models/book.model';

@Component({
  selector: 'app-admin-books',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="admin-books-container">
      <!-- Header -->
      <div class="books-header modern-card fade-in">
        <h1 class="page-title text-gradient">Book Management</h1>
        <button class="btn-gradient add-book-btn" (click)="openBookForm()">
          + Add New Book
        </button>
      </div>

      <!-- Book Form Modal -->
      <div *ngIf="showBookForm" class="modal-overlay" (click)="closeBookForm()">
        <div class="modal-content modern-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editingBook ? 'Edit Book' : 'Add New Book' }}</h2>
            <button class="close-btn" (click)="closeBookForm()">✕</button>
          </div>

          <form [formGroup]="bookForm" (ngSubmit)="saveBook()" class="book-form">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Title *</label>
                <input type="text" class="form-control" formControlName="title" placeholder="Enter book title">
                <div class="error-message" *ngIf="bookForm.get('title')?.invalid && bookForm.get('title')?.touched">
                  Title is required
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Author *</label>
                <input type="text" class="form-control" formControlName="author" placeholder="Enter author name">
                <div class="error-message" *ngIf="bookForm.get('author')?.invalid && bookForm.get('author')?.touched">
                  Author is required
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">ISBN</label>
                <input type="text" class="form-control" formControlName="isbn" placeholder="Enter ISBN">
              </div>

              <div class="form-group">
                <label class="form-label">Category *</label>
                <select class="form-control" formControlName="category">
                  <option value="">Select category</option>
                  <option value="Fiction">Fiction</option>
                  <option value="Non-Fiction">Non-Fiction</option>
                  <option value="Science Fiction">Science Fiction</option>
                  <option value="Fantasy">Fantasy</option>
                  <option value="Romance">Romance</option>
                  <option value="Mystery">Mystery</option>
                  <option value="Historical Fiction">Historical Fiction</option>
                  <option value="Adventure">Adventure</option>
                  <option value="Self-Help">Self-Help</option>
                  <option value="Biography">Biography</option>
                </select>
                <div class="error-message" *ngIf="bookForm.get('category')?.invalid && bookForm.get('category')?.touched">
                  Category is required
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Price *</label>
                <input type="number" class="form-control" formControlName="price" placeholder="0.00" step="0.01" min="0">
                <div class="error-message" *ngIf="bookForm.get('price')?.invalid && bookForm.get('price')?.touched">
                  Valid price is required
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Stock Quantity *</label>
                <input type="number" class="form-control" formControlName="stockQuantity" placeholder="0" min="0">
                <div class="error-message" *ngIf="bookForm.get('stockQuantity')?.invalid && bookForm.get('stockQuantity')?.touched">
                  Stock quantity is required
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea class="form-control" formControlName="description" placeholder="Enter book description" rows="4"></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="closeBookForm()">Cancel</button>
              <button type="submit" class="btn-gradient" [disabled]="bookForm.invalid || isSaving">
                <span *ngIf="!isSaving">{{ editingBook ? 'Update' : 'Add' }} Book</span>
                <span *ngIf="isSaving">Saving...</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Books List -->
      <div class="books-section">
        <!-- Search and Filters -->
        <div class="search-filters modern-card">
          <div class="search-bar">
            <input type="text" 
                   class="form-control search-input" 
                   placeholder="Search books..." 
                   [(ngModel)]="searchTerm"
                   (input)="filterBooks()">
          </div>
          <div class="filters">
            <select class="form-control filter-select" [(ngModel)]="selectedCategory" (change)="filterBooks()">
              <option value="">All Categories</option>
              <option *ngFor="let category of categories" [value]="category">{{ category }}</option>
            </select>
            <select class="form-control filter-select" [(ngModel)]="stockFilter" (change)="filterBooks()">
              <option value="">All Stock Levels</option>
              <option value="low">Low Stock (< 10)</option>
              <option value="out">Out of Stock</option>
              <option value="in">In Stock</option>
            </select>
          </div>
        </div>

        <!-- Books Table -->
        <div class="books-table-container modern-card">
          <div class="table-header">
            <h3>Books ({{ filteredBooks.length }})</h3>
          </div>

          <div class="books-table">
            <div class="table-row table-header-row">
              <div class="table-cell">Book</div>
              <div class="table-cell">Category</div>
              <div class="table-cell">Price</div>
              <div class="table-cell">Stock</div>
              <div class="table-cell">Rating</div>
              <div class="table-cell">Actions</div>
            </div>

            <div *ngFor="let book of filteredBooks; let i = index" 
                 class="table-row fade-in" 
                 [style.animation-delay]="(i * 0.05) + 's'">
              <div class="table-cell book-info">
                <div class="book-details">
                  <div class="book-title">{{ book.title }}</div>
                  <div class="book-author">by {{ book.author }}</div>
                  <div class="book-isbn">ISBN: {{ book.isbn || 'N/A' }}</div>
                </div>
              </div>
              <div class="table-cell">
                <span class="category-badge">{{ book.category }}</span>
              </div>
              <div class="table-cell price">\${{ book.price }}</div>
              <div class="table-cell">
                <span class="stock-badge" [class]="getStockClass(book.stockQuantity)">
                  {{ book.stockQuantity }}
                </span>
              </div>
              <div class="table-cell">
                <div class="rating">
                  <span class="rating-value">{{ book.averageRating }}/5</span>
                  <span class="rating-count">({{ book.totalRatings }})</span>
                </div>
              </div>
              <div class="table-cell actions">
                <button class="action-btn edit-btn" (click)="editBook(book)" title="Edit">
                  ✏️
                </button>
                <button class="action-btn stock-btn" (click)="updateStock(book)" title="Update Stock">
                  📦
                </button>
                <button class="action-btn delete-btn" (click)="deleteBook(book)" title="Delete">
                  🗑️
                </button>
              </div>
            </div>
          </div>

          <div *ngIf="filteredBooks.length === 0" class="no-books">
            <div class="no-books-icon">📚</div>
            <h3>No books found</h3>
            <p>Try adjusting your search criteria or add some books to get started.</p>
          </div>
        </div>
      </div>

      <!-- Stock Update Modal -->
      <div *ngIf="showStockModal" class="modal-overlay" (click)="closeStockModal()">
        <div class="modal-content modern-card stock-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Update Stock</h2>
            <button class="close-btn" (click)="closeStockModal()">✕</button>
          </div>
          
          <div class="stock-form">
            <div class="book-info-display">
              <div class="book-title">{{ selectedBook?.title }}</div>
              <div class="current-stock">Current Stock: {{ selectedBook?.stockQuantity }}</div>
            </div>
            
            <div class="form-group">
              <label class="form-label">New Stock Quantity</label>
              <input type="number" 
                     class="form-control" 
                     [(ngModel)]="newStockQuantity" 
                     min="0" 
                     placeholder="Enter new quantity">
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="closeStockModal()">Cancel</button>
              <button class="btn-gradient" (click)="saveStock()" [disabled]="isUpdatingStock">
                <span *ngIf="!isUpdatingStock">Update Stock</span>
                <span *ngIf="isUpdatingStock">Updating...</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-books-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
      min-height: 100vh;
    }

    .books-header {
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

    .add-book-btn {
      padding: 1rem 2rem;
      font-weight: 600;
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

    .modal-content {
      background: var(--bg-primary);
      border-radius: 12px;
      max-width: 600px;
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

    .book-form {
      padding: 2rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .error-message {
      color: var(--error-500);
      font-size: 0.875rem;
      margin-top: 0.5rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
    }

    .search-filters {
      padding: 1.5rem;
      margin-bottom: 2rem;
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
    }

    .search-bar {
      flex: 1;
      min-width: 300px;
    }

    .search-input {
      font-size: 1rem;
    }

    .filters {
      display: flex;
      gap: 1rem;
    }

    .filter-select {
      min-width: 150px;
    }

    .books-table-container {
      padding: 2rem;
    }

    .table-header {
      margin-bottom: 2rem;
    }

    .table-header h3 {
      font-size: 1.3rem;
      font-weight: 700;
      margin: 0;
    }

    .books-table {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .table-row {
      display: grid;
      grid-template-columns: 2fr auto auto auto auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      border-radius: 8px;
      transition: background 0.3s ease;
    }

    .table-header-row {
      background: var(--bg-secondary);
      font-weight: 600;
      border-bottom: 2px solid var(--gray-300);
    }

    .table-row:not(.table-header-row) {
      background: var(--bg-secondary);
      border: 1px solid var(--gray-200);
    }

    .table-row:not(.table-header-row):hover {
      background: var(--bg-tertiary);
    }

    .table-cell {
      overflow: hidden;
    }

    .book-info .book-title {
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.25rem;
    }

    .book-info .book-author {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 0.25rem;
    }

    .book-info .book-isbn {
      color: var(--text-secondary);
      font-size: 0.8rem;
    }

    .category-badge {
      background: var(--primary-100);
      color: var(--primary-700);
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .price {
      font-weight: 700;
      color: var(--primary-500);
      font-size: 1.1rem;
    }

    .stock-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .stock-badge.high {
      background: var(--success-100);
      color: var(--success-700);
    }

    .stock-badge.medium {
      background: var(--warning-100);
      color: var(--warning-700);
    }

    .stock-badge.low {
      background: var(--error-100);
      color: var(--error-700);
    }

    .rating .rating-value {
      font-weight: 600;
      color: var(--text-primary);
    }

    .rating .rating-count {
      font-size: 0.8rem;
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

    .edit-btn:hover {
      border-color: var(--primary-500);
    }

    .stock-btn:hover {
      border-color: var(--warning-500);
    }

    .delete-btn:hover {
      border-color: var(--error-500);
    }

    .no-books {
      text-align: center;
      padding: 4rem 2rem;
    }

    .no-books-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .no-books h3 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .no-books p {
      color: var(--text-secondary);
    }

    .stock-modal {
      max-width: 400px;
    }

    .stock-form {
      padding: 2rem;
    }

    .book-info-display {
      margin-bottom: 2rem;
      padding: 1rem;
      background: var(--bg-secondary);
      border-radius: 8px;
    }

    .book-info-display .book-title {
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }

    .book-info-display .current-stock {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }

    @media (max-width: 768px) {
      .admin-books-container {
        padding: 1rem;
      }

      .books-header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .page-title {
        font-size: 2rem;
      }

      .search-filters {
        flex-direction: column;
        align-items: stretch;
      }

      .filters {
        flex-direction: column;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .table-row {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }

      .table-header-row {
        display: none;
      }

      .table-cell::before {
        content: attr(data-label);
        font-weight: 600;
        color: var(--text-secondary);
        display: block;
        margin-bottom: 0.25rem;
      }

      .actions {
        justify-content: center;
      }
    }
  `]
})
export class AdminBooksComponent implements OnInit {
  books: Book[] = [];
  filteredBooks: Book[] = [];
  categories: string[] = [];
  searchTerm = '';
  selectedCategory = '';
  stockFilter = '';
  
  showBookForm = false;
  bookForm: FormGroup;
  editingBook: Book | null = null;
  isSaving = false;
  
  showStockModal = false;
  selectedBook: Book | null = null;
  newStockQuantity = 0;
  isUpdatingStock = false;

  constructor(
    private bookService: BookService,
    private fb: FormBuilder
  ) {
    this.bookForm = this.fb.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      isbn: [''],
      category: ['', Validators.required],
      price: ['', [Validators.required, Validators.min(0)]],
      stockQuantity: ['', [Validators.required, Validators.min(0)]],
      description: ['']
    });
  }

  ngOnInit() {
    this.loadBooks();
    this.loadCategories();
  }

  loadBooks() {
    this.bookService.getAllBooksList().subscribe({
      next: (books) => {
        this.books = books;
        this.filteredBooks = [...books];
      },
      error: (error) => console.error('Error loading books:', error)
    });
  }

  loadCategories() {
    this.bookService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error) => console.error('Error loading categories:', error)
    });
  }

  filterBooks() {
    let filtered = [...this.books];

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(book => 
        book.title.toLowerCase().includes(term) ||
        book.author.toLowerCase().includes(term) ||
        book.category.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(book => book.category === this.selectedCategory);
    }

    // Stock filter
    if (this.stockFilter) {
      switch (this.stockFilter) {
        case 'low':
          filtered = filtered.filter(book => book.stockQuantity < 10 && book.stockQuantity > 0);
          break;
        case 'out':
          filtered = filtered.filter(book => book.stockQuantity === 0);
          break;
        case 'in':
          filtered = filtered.filter(book => book.stockQuantity > 0);
          break;
      }
    }

    this.filteredBooks = filtered;
  }

  openBookForm() {
    this.editingBook = null;
    this.bookForm.reset();
    this.showBookForm = true;
  }

  editBook(book: Book) {
    this.editingBook = book;
    this.bookForm.patchValue({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      price: book.price,
      stockQuantity: book.stockQuantity,
      description: book.description
    });
    this.showBookForm = true;
  }

  closeBookForm() {
    this.showBookForm = false;
    this.editingBook = null;
    this.bookForm.reset();
  }

  saveBook() {
    if (this.bookForm.valid) {
      this.isSaving = true;
      const bookData = this.bookForm.value;

      if (this.editingBook) {
        // Update existing book
        this.bookService.updateBook(this.editingBook.bookId, bookData).subscribe({
          next: () => {
            this.isSaving = false;
            this.closeBookForm();
            this.loadBooks();
          },
          error: (error) => {
            this.isSaving = false;
            console.error('Error updating book:', error);
          }
        });
      } else {
        // Create new book
        this.bookService.createBook(bookData).subscribe({
          next: () => {
            this.isSaving = false;
            this.closeBookForm();
            this.loadBooks();
          },
          error: (error) => {
            this.isSaving = false;
            console.error('Error creating book:', error);
          }
        });
      }
    }
  }

  updateStock(book: Book) {
    this.selectedBook = book;
    this.newStockQuantity = book.stockQuantity;
    this.showStockModal = true;
  }

  closeStockModal() {
    this.showStockModal = false;
    this.selectedBook = null;
    this.newStockQuantity = 0;
  }

  saveStock() {
    if (this.selectedBook && this.newStockQuantity >= 0) {
      this.isUpdatingStock = true;
      this.bookService.updateStock(this.selectedBook.bookId, this.newStockQuantity).subscribe({
        next: () => {
          this.isUpdatingStock = false;
          this.closeStockModal();
          this.loadBooks();
        },
        error: (error: any) => {
          this.isUpdatingStock = false;
          console.error('Error updating stock:', error);
        }
      });
    }
  }

  deleteBook(book: Book) {
    if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
      this.bookService.deleteBook(book.bookId).subscribe({
        next: () => {
          this.loadBooks();
        },
        error: (error) => {
          console.error('Error deleting book:', error);
        }
      });
    }
  }

  getStockClass(quantity: number): string {
    if (quantity === 0) return 'low';
    if (quantity < 10) return 'medium';
    return 'high';
  }
} 