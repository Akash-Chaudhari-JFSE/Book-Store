import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CartItem } from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = `${environment.apiUrl}/cart`;
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  constructor(private http: HttpClient) {}

  getCartItems(): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(this.apiUrl).pipe(
      tap(items => this.cartItemsSubject.next(items))
    );
  }

  addToCart(bookId: number, quantity: number = 1): Observable<CartItem> {
    return this.http.post<CartItem>(`${this.apiUrl}/add`, null, {
      params: { bookId: bookId.toString(), quantity: quantity.toString() }
    }).pipe(
      tap(() => this.refreshCart())
    );
  }

  updateCartItem(bookId: number, quantity: number): Observable<CartItem> {
    return this.http.put<CartItem>(`${this.apiUrl}/update`, null, {
      params: { bookId: bookId.toString(), quantity: quantity.toString() }
    }).pipe(
      tap(() => this.refreshCart())
    );
  }

  removeFromCart(bookId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/remove/${bookId}`).pipe(
      tap(() => this.refreshCart())
    );
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/clear`).pipe(
      tap(() => this.cartItemsSubject.next([]))
    );
  }

  getCartTotal(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/total`);
  }

  getCartItemCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/count`);
  }

  private refreshCart(): void {
    this.getCartItems().subscribe();
  }
} 