import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, BookRequest, BookSearchParams } from '../models/book.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiUrl = `${environment.apiUrl}/books`;

  constructor(private http: HttpClient) {}

  getAllBooks(page: number = 0, size: number = 10): Observable<any> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<any>(this.apiUrl, { params });
  }

  getAllBooksList(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/all`);
  }

  getBookById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`);
  }

  searchBooks(searchParams: BookSearchParams): Observable<Book[]> {
    let params = new HttpParams();
    
    if (searchParams.keyword) {
      params = params.set('keyword', searchParams.keyword);
    }
    if (searchParams.category) {
      params = params.set('category', searchParams.category);
    }
    if (searchParams.author) {
      params = params.set('author', searchParams.author);
    }
    if (searchParams.minPrice) {
      params = params.set('minPrice', searchParams.minPrice.toString());
    }
    if (searchParams.maxPrice) {
      params = params.set('maxPrice', searchParams.maxPrice.toString());
    }

    return this.http.get<Book[]>(`${this.apiUrl}/search`, { params });
  }

  getBooksByCategory(category: string): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/category/${category}`);
  }

  getBooksByAuthor(author: string): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/author/${author}`);
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/categories`);
  }

  getAuthors(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/authors`);
  }

  getHighlyRatedBooks(minRating: number = 4.0): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/highly-rated?minRating=${minRating}`);
  }

  // Admin operations
  createBook(book: BookRequest): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book);
  }

  updateBook(id: number, book: BookRequest): Observable<Book> {
    return this.http.put<Book>(`${this.apiUrl}/${id}`, book);
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  updateStock(id: number, quantity: number): Observable<Book> {
    return this.http.put<Book>(`${this.apiUrl}/${id}/stock?quantity=${quantity}`, {});
  }

  getLowStockBooks(threshold: number = 10): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/low-stock?threshold=${threshold}`);
  }
} 