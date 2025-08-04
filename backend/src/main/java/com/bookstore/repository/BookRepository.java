package com.bookstore.repository;

import com.bookstore.entity.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    
    List<Book> findByIsActiveTrue();
    
    Page<Book> findByIsActiveTrue(Pageable pageable);
    
    List<Book> findByCategoryAndIsActiveTrue(String category);
    
    List<Book> findByAuthorContainingIgnoreCaseAndIsActiveTrue(String author);
    
    List<Book> findByTitleContainingIgnoreCaseAndIsActiveTrue(String title);
    
    @Query("SELECT b FROM Book b WHERE (b.title LIKE %:keyword% OR b.author LIKE %:keyword% OR b.category LIKE %:keyword%) AND b.isActive = true")
    List<Book> searchByKeyword(@Param("keyword") String keyword);
    
    @Query("SELECT b FROM Book b WHERE b.price BETWEEN :minPrice AND :maxPrice AND b.isActive = true")
    List<Book> findByPriceBetweenAndIsActiveTrue(BigDecimal minPrice, BigDecimal maxPrice);
    
    @Query("SELECT DISTINCT b.category FROM Book b WHERE b.isActive = true ORDER BY b.category")
    List<String> findDistinctCategories();
    
    @Query("SELECT DISTINCT b.author FROM Book b WHERE b.isActive = true ORDER BY b.author")
    List<String> findDistinctAuthors();
    
    List<Book> findByStockQuantityLessThanAndIsActiveTrue(Integer threshold);
    
    @Query("SELECT b FROM Book b WHERE b.averageRating >= :minRating AND b.isActive = true ORDER BY b.averageRating DESC")
    List<Book> findHighlyRatedBooks(Double minRating);
    
    Optional<Book> findByIsbn(String isbn);
} 