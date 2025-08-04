import { User } from './user.model';
import { Book } from './book.model';

export interface Review {
  reviewId: number;
  rating: number;
  comment?: string;
  user: User;
  book: Book;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewRequest {
  rating: number;
  comment?: string;
  bookId: number;
} 