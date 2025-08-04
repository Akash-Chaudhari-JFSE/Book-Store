import { User } from './user.model';
import { Book } from './book.model';

export interface Order {
  orderId: number;
  totalAmount: number;
  status: OrderStatus;
  orderDate: Date;
  shippingAddress: string;
  paymentMethod?: string;
  paymentStatus: PaymentStatus;
  user: User;
  orderItems: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export interface OrderItem {
  orderItemId: number;
  quantity: number;
  price: number;
  order: Order;
  book: Book;
}

export interface CartItem {
  cartItemId: number;
  quantity: number;
  user: User;
  book: Book;
  createdAt: Date;
  updatedAt: Date;
} 