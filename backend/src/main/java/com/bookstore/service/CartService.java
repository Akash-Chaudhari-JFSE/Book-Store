package com.bookstore.service;

import com.bookstore.entity.Book;
import com.bookstore.entity.CartItem;
import com.bookstore.entity.User;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.CartItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private BookRepository bookRepository;

    public List<CartItem> getCartItems(User user) {
        return cartItemRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public CartItem addToCart(User user, Long bookId, Integer quantity) {
        Optional<Book> bookOptional = bookRepository.findById(bookId);
        if (bookOptional.isEmpty()) {
            throw new RuntimeException("Book not found");
        }

        Book book = bookOptional.get();
        if (!book.getIsActive()) {
            throw new RuntimeException("Book is not available");
        }

        if (book.getStockQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock");
        }

        Optional<CartItem> existingCartItem = cartItemRepository.findByUserAndBook(user, book);
        
        if (existingCartItem.isPresent()) {
            CartItem cartItem = existingCartItem.get();
            int newQuantity = cartItem.getQuantity() + quantity;
            
            if (book.getStockQuantity() < newQuantity) {
                throw new RuntimeException("Insufficient stock");
            }
            
            cartItem.setQuantity(newQuantity);
            return cartItemRepository.save(cartItem);
        } else {
            CartItem cartItem = new CartItem(quantity, user, book);
            return cartItemRepository.save(cartItem);
        }
    }

    public CartItem updateCartItem(User user, Long bookId, Integer quantity) {
        Optional<Book> bookOptional = bookRepository.findById(bookId);
        if (bookOptional.isEmpty()) {
            throw new RuntimeException("Book not found");
        }

        Book book = bookOptional.get();
        if (book.getStockQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock");
        }

        Optional<CartItem> cartItemOptional = cartItemRepository.findByUserAndBook(user, book);
        if (cartItemOptional.isEmpty()) {
            throw new RuntimeException("Cart item not found");
        }

        CartItem cartItem = cartItemOptional.get();
        cartItem.setQuantity(quantity);
        return cartItemRepository.save(cartItem);
    }

    public void removeFromCart(User user, Long bookId) {
        Optional<Book> bookOptional = bookRepository.findById(bookId);
        if (bookOptional.isPresent()) {
            Book book = bookOptional.get();
            Optional<CartItem> cartItemOptional = cartItemRepository.findByUserAndBook(user, book);
            if (cartItemOptional.isPresent()) {
                cartItemRepository.delete(cartItemOptional.get());
            }
        }
    }

    public void clearCart(User user) {
        cartItemRepository.deleteAllByUser(user);
    }

    public Double getCartTotal(User user) {
        Double total = cartItemRepository.getCartTotalByUser(user);
        return total != null ? total : 0.0;
    }

    public Long getCartItemCount(User user) {
        Long count = cartItemRepository.getCartItemCountByUser(user);
        return count != null ? count : 0L;
    }
} 