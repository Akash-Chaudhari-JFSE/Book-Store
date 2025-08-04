# 📚 Digital Bookstore Management System

A comprehensive digital bookstore management system built with **Spring Boot** (backend) and **Angular 17** (frontend). Features modern gradient-based UI with dark mode support, role-based authentication, and complete e-commerce functionality.

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin/Customer)
- Secure login and registration
- Password encryption

### 📖 Book Catalog Management
- Browse books with pagination
- Advanced search and filtering
- Category and author-based browsing
- Book details with ratings and reviews
- Stock management

### 🛒 Shopping Cart & Orders
- Add/remove items from cart
- Order placement and tracking
- Order history and status updates
- Payment integration ready

### ⭐ Review & Rating System
- Customer reviews and ratings
- Average rating calculation
- Review moderation for admins

### 👥 User Management
- Customer registration and profiles
- Admin user management
- User activity tracking

### 🎨 Modern UI/UX
- Beautiful gradient-based design
- Dark/Light mode toggle
- Responsive design for all devices
- Smooth animations and transitions
- Glass-morphism effects

## 🏗️ Architecture

### Backend (Spring Boot)
- **Port**: 8081
- **API Base URL**: `http://localhost:8081/api`
- **Database**: MySQL
- **Security**: JWT with Spring Security
- **Architecture**: REST API with layered architecture

### Frontend (Angular 17)
- **Port**: 4200
- **Framework**: Angular 17 with standalone components
- **UI**: Custom gradient-based design system
- **State Management**: RxJS with services
- **Routing**: Lazy loading with guards

## 🚀 Getting Started

### Prerequisites
- **Java 21** or higher
- **Node.js 18** or higher
- **MySQL 8.0** or higher
- **Maven 3.6** or higher
- **Angular CLI 17** or higher

### Database Setup

1. Install and start MySQL
2. Create database:
```sql
CREATE DATABASE bookstore_db;
```
3. Update database credentials in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies and run:
```bash
./mvnw clean install
./mvnw spring-boot:run
```

The backend will start on `http://localhost:8081`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:4200`

## 📱 Usage

### 🏠 For Customers
1. **Register/Login**: Create account or login
2. **Browse Books**: Explore the catalog with search and filters
3. **Add to Cart**: Select books and manage cart
4. **Place Orders**: Complete checkout process
5. **Track Orders**: Monitor order status
6. **Write Reviews**: Rate and review purchased books

### 👨‍💼 For Admins
1. **Login**: Use admin credentials
2. **Manage Books**: Add, edit, delete books
3. **Inventory**: Monitor and update stock levels
4. **Orders**: View and update order statuses
5. **Users**: Manage customer accounts
6. **Analytics**: View sales and user statistics

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/admin/register` - Admin registration

### Books
- `GET /api/books` - Get paginated books
- `GET /api/books/{id}` - Get book by ID
- `GET /api/books/search` - Search books
- `POST /api/books` - Create book (Admin)
- `PUT /api/books/{id}` - Update book (Admin)
- `DELETE /api/books/{id}` - Delete book (Admin)

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update` - Update cart item
- `DELETE /api/cart/remove/{bookId}` - Remove from cart

### Orders
- `POST /api/orders/place` - Place order
- `GET /api/orders/my-orders` - Get user orders
- `PUT /api/orders/{id}/cancel` - Cancel order
- `GET /api/orders/all` - Get all orders (Admin)

### Reviews
- `GET /api/reviews/book/{bookId}` - Get book reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/{id}` - Update review
- `DELETE /api/reviews/{id}` - Delete review

## 🎨 UI Features

### 🌓 Theme System
- **Dark Mode**: Default modern dark theme
- **Light Mode**: Clean light theme
- **Toggle**: Easy theme switching
- **Persistence**: Theme preference saved

### 🎭 Design Elements
- **Gradients**: Beautiful color gradients throughout
- **Glass Effects**: Modern glass-morphism components
- **Animations**: Smooth hover and transition effects
- **Responsive**: Mobile-first responsive design
- **Typography**: Inter font family for modern look

### 📱 Responsive Design
- **Mobile**: Optimized for phones (< 768px)
- **Tablet**: Perfect for tablets (768px - 1024px)
- **Desktop**: Full desktop experience (> 1024px)

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Encryption**: BCrypt password hashing
- **CORS Configuration**: Secure cross-origin requests
- **Role-based Access**: Admin/Customer permissions
- **Input Validation**: Server and client-side validation

## 📊 Database Schema

### Main Tables
- **users**: User accounts and profiles
- **books**: Book catalog and details
- **orders**: Order information and tracking
- **order_items**: Individual order line items
- **cart_items**: Shopping cart contents
- **reviews**: Book reviews and ratings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection**: Ensure MySQL is running and credentials are correct
2. **Port Conflicts**: Check if ports 8081 or 4200 are available
3. **CORS Issues**: Verify frontend URL in backend CORS configuration
4. **JWT Errors**: Check token expiration and secret key configuration

### Support
For issues and questions, please create an issue in the repository.

---

Built with ❤️ using Spring Boot and Angular

**Live Demo**: Access the application at `http://localhost:4200` after setup 