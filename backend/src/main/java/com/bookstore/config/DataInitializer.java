package com.bookstore.config;

import com.bookstore.entity.User;
import com.bookstore.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create demo users if they don't exist
        createDemoUsers();
    }

    private void createDemoUsers() {
        // Demo Customer
        if (!userService.existsByEmail("customer@demo.com")) {
            User demoCustomer = new User();
            demoCustomer.setName("Demo Customer");
            demoCustomer.setEmail("customer@demo.com");
            demoCustomer.setPassword(passwordEncoder.encode("demo123"));
            demoCustomer.setRole(User.Role.CUSTOMER);
            demoCustomer.setPhoneNumber("+1234567890");
            demoCustomer.setAddress("123 Demo Street, Demo City, DC 12345");
            demoCustomer.setIsActive(true);
            userService.createUser(demoCustomer.getName(), demoCustomer.getEmail(), demoCustomer.getPassword(), demoCustomer.getRole());
            System.out.println("Demo customer created: customer@demo.com / demo123");
        }

        // Demo Admin
        if (!userService.existsByEmail("admin@demo.com")) {
            User demoAdmin = new User();
            demoAdmin.setName("Demo Admin");
            demoAdmin.setEmail("admin@demo.com");
            demoAdmin.setPassword(passwordEncoder.encode("admin123"));
            demoAdmin.setRole(User.Role.ADMIN);
            demoAdmin.setPhoneNumber("+1234567891");
            demoAdmin.setAddress("456 Admin Avenue, Admin City, AC 54321");
            demoAdmin.setIsActive(true);
            userService.createUser(demoAdmin.getName(), demoAdmin.getEmail(), demoAdmin.getPassword(), demoAdmin.getRole());
            System.out.println("Demo admin created: admin@demo.com / admin123");
        }
    }
} 