export interface Book {
  bookId: number;
  title: string;
  author: string;
  isbn?: string;
  category: string;
  price: number;
  description?: string;
  coverImageUrl?: string;
  publicationDate?: Date;
  pageCount?: number;
  language: string;
  publisher?: string;
  stockQuantity: number;
  isActive: boolean;
  averageRating: number;
  totalRatings: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookRequest {
  title: string;
  author: string;
  isbn?: string;
  category: string;
  price: number;
  description?: string;
  coverImageUrl?: string;
  publicationDate?: Date;
  pageCount?: number;
  language?: string;
  publisher?: string;
  stockQuantity?: number;
}

export interface BookSearchParams {
  keyword?: string;
  category?: string;
  author?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
} 