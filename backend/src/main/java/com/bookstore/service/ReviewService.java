package com.bookstore.service;

import com.bookstore.dto.ReviewRequest;
import com.bookstore.entity.Book;
import com.bookstore.entity.Review;
import com.bookstore.entity.User;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookRepository bookRepository;

    public List<Review> getReviewsByBookId(Long bookId) {
        return reviewRepository.findByBookIdOrderByCreatedAtDesc(bookId);
    }

    public List<Review> getReviewsByUser(User user) {
        return reviewRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public Review createReview(User user, ReviewRequest reviewRequest) {
        Optional<Book> bookOptional = bookRepository.findById(reviewRequest.getBookId());
        if (bookOptional.isEmpty()) {
            throw new RuntimeException("Book not found");
        }

        Book book = bookOptional.get();

        // Check if user has already reviewed this book
        if (reviewRepository.existsByUserAndBook(user, book)) {
            throw new RuntimeException("You have already reviewed this book");
        }

        Review review = new Review(reviewRequest.getRating(), reviewRequest.getComment(), user, book);
        Review savedReview = reviewRepository.save(review);

        // Update book's average rating
        updateBookRating(book);

        return savedReview;
    }

    public Review updateReview(User user, Long reviewId, ReviewRequest reviewRequest) {
        Optional<Review> reviewOptional = reviewRepository.findById(reviewId);
        if (reviewOptional.isEmpty()) {
            throw new RuntimeException("Review not found");
        }

        Review review = reviewOptional.get();
        
        if (!review.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized to update this review");
        }

        review.setRating(reviewRequest.getRating());
        review.setComment(reviewRequest.getComment());
        
        Review savedReview = reviewRepository.save(review);

        // Update book's average rating
        updateBookRating(review.getBook());

        return savedReview;
    }

    public void deleteReview(User user, Long reviewId) {
        Optional<Review> reviewOptional = reviewRepository.findById(reviewId);
        if (reviewOptional.isEmpty()) {
            throw new RuntimeException("Review not found");
        }

        Review review = reviewOptional.get();
        
        if (!review.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("Unauthorized to delete this review");
        }

        Book book = review.getBook();
        reviewRepository.delete(review);

        // Update book's average rating
        updateBookRating(book);
    }

    public void adminDeleteReview(Long reviewId) {
        Optional<Review> reviewOptional = reviewRepository.findById(reviewId);
        if (reviewOptional.isPresent()) {
            Review review = reviewOptional.get();
            Book book = review.getBook();
            reviewRepository.delete(review);

            // Update book's average rating
            updateBookRating(book);
        }
    }

    public List<Review> getHighRatedReviews(Integer minRating) {
        return reviewRepository.findByRatingGreaterThanEqualOrderByCreatedAtDesc(minRating);
    }

    private void updateBookRating(Book book) {
        Double averageRating = reviewRepository.getAverageRatingByBook(book);
        Long totalReviews = reviewRepository.getTotalReviewsByBook(book);

        book.setAverageRating(averageRating != null ? averageRating : 0.0);
        book.setTotalRatings(totalReviews != null ? totalReviews.intValue() : 0);

        bookRepository.save(book);
    }
} 