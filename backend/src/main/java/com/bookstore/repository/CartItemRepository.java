package com.bookstore.repository;

import com.bookstore.entity.CartItem;
import com.bookstore.entity.User;
import com.bookstore.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    
    List<CartItem> findByUserOrderByCreatedAtDesc(User user);
    
    Optional<CartItem> findByUserAndBook(User user, Book book);
    
    boolean existsByUserAndBook(User user, Book book);
    
    @Query("SELECT COUNT(c) FROM CartItem c WHERE c.user = :user")
    Long getCartItemCountByUser(@Param("user") User user);
    
    @Query("SELECT SUM(c.quantity * c.book.price) FROM CartItem c WHERE c.user = :user")
    Double getCartTotalByUser(@Param("user") User user);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM CartItem c WHERE c.user = :user")
    void deleteAllByUser(@Param("user") User user);
    
    @Query("SELECT c FROM CartItem c WHERE c.user.userId = :userId ORDER BY c.createdAt DESC")
    List<CartItem> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);
} 