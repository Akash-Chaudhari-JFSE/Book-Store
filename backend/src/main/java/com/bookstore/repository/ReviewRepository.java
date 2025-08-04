package com.bookstore.repository;

import com.bookstore.entity.Review;
import com.bookstore.entity.Book;
import com.bookstore.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    List<Review> findByBookOrderByCreatedAtDesc(Book book);
    
    List<Review> findByUserOrderByCreatedAtDesc(User user);
    
    Optional<Review> findByUserAndBook(User user, Book book);
    
    boolean existsByUserAndBook(User user, Book book);
    
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.book = :book")
    Double getAverageRatingByBook(@Param("book") Book book);
    
    @Query("SELECT COUNT(r) FROM Review r WHERE r.book = :book")
    Long getTotalReviewsByBook(@Param("book") Book book);
    
    @Query("SELECT r FROM Review r WHERE r.book.bookId = :bookId ORDER BY r.createdAt DESC")
    List<Review> findByBookIdOrderByCreatedAtDesc(@Param("bookId") Long bookId);
    
    @Query("SELECT r FROM Review r WHERE r.rating >= :minRating ORDER BY r.createdAt DESC")
    List<Review> findByRatingGreaterThanEqualOrderByCreatedAtDesc(@Param("minRating") Integer minRating);
} 