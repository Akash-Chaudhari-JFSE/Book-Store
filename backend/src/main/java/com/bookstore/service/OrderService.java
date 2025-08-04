package com.bookstore.service;

import com.bookstore.entity.*;
import com.bookstore.repository.CartItemRepository;
import com.bookstore.repository.OrderItemRepository;
import com.bookstore.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private BookService bookService;

    public Order placeOrder(User user, String shippingAddress, String paymentMethod) {
        List<CartItem> cartItems = cartItemRepository.findByUserOrderByCreatedAtDesc(user);
        
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        // Calculate total amount
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (CartItem cartItem : cartItems) {
            BigDecimal itemTotal = cartItem.getBook().getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            totalAmount = totalAmount.add(itemTotal);
        }

        // Create order
        Order order = new Order(totalAmount, user, shippingAddress);
        if (paymentMethod != null) {
            order.setPaymentMethod(paymentMethod);
        }
        order = orderRepository.save(order);

        // Create order items and update stock
        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : cartItems) {
            // Check stock availability
            if (cartItem.getBook().getStockQuantity() < cartItem.getQuantity()) {
                throw new RuntimeException("Insufficient stock for book: " + cartItem.getBook().getTitle());
            }

            // Create order item
            OrderItem orderItem = new OrderItem(
                cartItem.getQuantity(),
                cartItem.getBook().getPrice(),
                order,
                cartItem.getBook()
            );
            orderItems.add(orderItemRepository.save(orderItem));

            // Decrease stock
            bookService.decreaseStock(cartItem.getBook().getBookId(), cartItem.getQuantity());
        }

        // Clear cart
        cartItemRepository.deleteAllByUser(user);

        // Set order items
        order.setOrderItems(orderItems);
        return orderRepository.save(order);
    }

    public List<Order> getOrdersByUser(User user) {
        return orderRepository.findByUserOrderByOrderDateDesc(user);
    }

    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }

    public Order cancelOrder(Long orderId, User user) {
        Optional<Order> orderOptional = orderRepository.findById(orderId);
        
        if (orderOptional.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order order = orderOptional.get();
        
        if (!order.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized to cancel this order");
        }

        if (order.getStatus() == Order.OrderStatus.DELIVERED || 
            order.getStatus() == Order.OrderStatus.CANCELLED) {
            throw new RuntimeException("Cannot cancel order with status: " + order.getStatus());
        }

        order.setStatus(Order.OrderStatus.CANCELLED);
        
        // Restore stock
        for (OrderItem orderItem : order.getOrderItems()) {
            Book book = orderItem.getBook();
            book.setStockQuantity(book.getStockQuantity() + orderItem.getQuantity());
            bookService.updateStock(book.getBookId(), book.getStockQuantity());
        }

        return orderRepository.save(order);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public List<Order> getOrdersByStatus(Order.OrderStatus status) {
        return orderRepository.findByStatusOrderByOrderDateDesc(status);
    }

    public Order updateOrderStatus(Long orderId, Order.OrderStatus status) {
        Optional<Order> orderOptional = orderRepository.findById(orderId);
        
        if (orderOptional.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order order = orderOptional.get();
        order.setStatus(status);
        
        if (status == Order.OrderStatus.DELIVERED) {
            order.setPaymentStatus(Order.PaymentStatus.COMPLETED);
        }

        return orderRepository.save(order);
    }

    public Double getTotalRevenue() {
        Double revenue = orderRepository.getTotalRevenueByStatus(Order.OrderStatus.DELIVERED);
        return revenue != null ? revenue : 0.0;
    }
} 