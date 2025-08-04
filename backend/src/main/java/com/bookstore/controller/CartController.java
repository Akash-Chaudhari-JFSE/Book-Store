package com.bookstore.controller;

import com.bookstore.entity.CartItem;
import com.bookstore.entity.User;
import com.bookstore.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cart")
@CrossOrigin(origins = "http://localhost:4200")
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<List<CartItem>> getCartItems(@AuthenticationPrincipal User user) {
        List<CartItem> cartItems = cartService.getCartItems(user);
        return ResponseEntity.ok(cartItems);
    }

    @PostMapping("/add")
    public ResponseEntity<CartItem> addToCart(
            @AuthenticationPrincipal User user,
            @RequestParam Long bookId,
            @RequestParam(defaultValue = "1") Integer quantity) {
        try {
            CartItem cartItem = cartService.addToCart(user, bookId, quantity);
            return ResponseEntity.ok(cartItem);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/update")
    public ResponseEntity<CartItem> updateCartItem(
            @AuthenticationPrincipal User user,
            @RequestParam Long bookId,
            @RequestParam Integer quantity) {
        try {
            CartItem cartItem = cartService.updateCartItem(user, bookId, quantity);
            return ResponseEntity.ok(cartItem);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/remove/{bookId}")
    public ResponseEntity<Void> removeFromCart(
            @AuthenticationPrincipal User user,
            @PathVariable Long bookId) {
        cartService.removeFromCart(user, bookId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal User user) {
        cartService.clearCart(user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/total")
    public ResponseEntity<Double> getCartTotal(@AuthenticationPrincipal User user) {
        Double total = cartService.getCartTotal(user);
        return ResponseEntity.ok(total);
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getCartItemCount(@AuthenticationPrincipal User user) {
        Long count = cartService.getCartItemCount(user);
        return ResponseEntity.ok(count);
    }
} 