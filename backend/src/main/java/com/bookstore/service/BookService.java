package com.bookstore.service;

import com.bookstore.dto.BookRequest;
import com.bookstore.entity.Book;
import com.bookstore.repository.BookRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class BookService {

    @Autowired
    private BookRepository bookRepository;

    public List<Book> getAllActiveBooksList() {
        return bookRepository.findByIsActiveTrue();
    }

    public Page<Book> getAllActiveBooks(Pageable pageable) {
        return bookRepository.findByIsActiveTrue(pageable);
    }

    public Optional<Book> findById(Long id) {
        return bookRepository.findById(id);
    }

    public List<Book> findByCategory(String category) {
        return bookRepository.findByCategoryAndIsActiveTrue(category);
    }

    public List<Book> findByAuthor(String author) {
        return bookRepository.findByAuthorContainingIgnoreCaseAndIsActiveTrue(author);
    }

    public List<Book> findByTitle(String title) {
        return bookRepository.findByTitleContainingIgnoreCaseAndIsActiveTrue(title);
    }

    public List<Book> searchByKeyword(String keyword) {
        return bookRepository.searchByKeyword(keyword);
    }

    public List<Book> findByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return bookRepository.findByPriceBetweenAndIsActiveTrue(minPrice, maxPrice);
    }

    public List<String> getAllCategories() {
        return bookRepository.findDistinctCategories();
    }

    public List<String> getAllAuthors() {
        return bookRepository.findDistinctAuthors();
    }

    public List<Book> findLowStockBooks(Integer threshold) {
        return bookRepository.findByStockQuantityLessThanAndIsActiveTrue(threshold);
    }

    public List<Book> findHighlyRatedBooks(Double minRating) {
        return bookRepository.findHighlyRatedBooks(minRating);
    }

    public Book createBook(BookRequest bookRequest) {
        // Check if ISBN already exists
        if (bookRequest.getIsbn() != null && bookRepository.findByIsbn(bookRequest.getIsbn()).isPresent()) {
            throw new RuntimeException("Book with ISBN " + bookRequest.getIsbn() + " already exists");
        }

        Book book = new Book();
        mapRequestToBook(bookRequest, book);
        return bookRepository.save(book);
    }

    public Book updateBook(Long id, BookRequest bookRequest) {
        Optional<Book> bookOptional = bookRepository.findById(id);
        if (bookOptional.isEmpty()) {
            throw new RuntimeException("Book not found with id: " + id);
        }

        Book book = bookOptional.get();
        mapRequestToBook(bookRequest, book);
        return bookRepository.save(book);
    }

    public void deleteBook(Long id) {
        Optional<Book> bookOptional = bookRepository.findById(id);
        if (bookOptional.isPresent()) {
            Book book = bookOptional.get();
            book.setIsActive(false);
            bookRepository.save(book);
        }
    }

    public Book updateStock(Long id, Integer quantity) {
        Optional<Book> bookOptional = bookRepository.findById(id);
        if (bookOptional.isEmpty()) {
            throw new RuntimeException("Book not found with id: " + id);
        }

        Book book = bookOptional.get();
        book.setStockQuantity(quantity);
        return bookRepository.save(book);
    }

    public void decreaseStock(Long bookId, Integer quantity) {
        Optional<Book> bookOptional = bookRepository.findById(bookId);
        if (bookOptional.isPresent()) {
            Book book = bookOptional.get();
            int newStock = book.getStockQuantity() - quantity;
            if (newStock < 0) {
                throw new RuntimeException("Insufficient stock for book: " + book.getTitle());
            }
            book.setStockQuantity(newStock);
            bookRepository.save(book);
        }
    }

    private void mapRequestToBook(BookRequest request, Book book) {
        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setIsbn(request.getIsbn());
        book.setCategory(request.getCategory());
        book.setPrice(request.getPrice());
        book.setDescription(request.getDescription());
        book.setCoverImageUrl(request.getCoverImageUrl());
        book.setPublicationDate(request.getPublicationDate());
        book.setPageCount(request.getPageCount());
        book.setLanguage(request.getLanguage());
        book.setPublisher(request.getPublisher());
        book.setStockQuantity(request.getStockQuantity());
    }
} 