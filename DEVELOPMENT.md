# 💻 Development Guide

This guide helps developers understand, modify, and extend the Digital Bookstore Management System.

## 🏗️ Architecture Overview

### Backend (Spring Boot)
```
backend/
├── src/main/java/com/bookstore/
│   ├── entity/           # JPA entities
│   ├── repository/       # Data access layer
│   ├── service/          # Business logic
│   ├── controller/       # REST API endpoints
│   ├── dto/              # Data transfer objects
│   ├── security/         # JWT & security config
│   └── config/           # Spring configuration
└── src/main/resources/
    └── application.properties
```

### Frontend (Angular 17)
```
frontend/src/app/
├── core/
│   ├── models/           # TypeScript interfaces
│   ├── services/         # API services
│   ├── guards/           # Route guards
│   └── interceptors/     # HTTP interceptors
├── features/
│   ├── auth/             # Authentication components
│   ├── home/             # Home page
│   ├── books/            # Book browsing
│   ├── customer/         # Customer features
│   └── admin/            # Admin features
├── shared/
│   └── components/       # Reusable components
└── styles.scss           # Global styles
```

## 🔧 Development Setup

### Prerequisites
- **Java 21+** for Spring Boot
- **Node.js 18+** for Angular
- **MySQL 8.0+** for database
- **Maven 3.6+** for dependency management
- **Angular CLI 17+** for frontend development

### Quick Start
1. Run the setup script:
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

2. Configure database in `backend/src/main/resources/application.properties`

3. Start development servers:
   ```bash
   ./run_all.sh
   ```

## 🎨 UI/UX Design System

### Color Palette
- **Primary**: Blue gradient (`--primary-500`: #0ea5e9)
- **Secondary**: Purple gradient (`--secondary-500`: #d946ef)
- **Success**: Green (`--success-500`: #10b981)
- **Warning**: Yellow (`--warning-500`: #f59e0b)
- **Error**: Red (`--error-500`: #ef4444)

### CSS Variables
```scss
:root {
  --primary-500: #0ea5e9;
  --secondary-500: #d946ef;
  --bg-primary: var(--gray-50);
  --bg-secondary: white;
  --text-primary: var(--gray-900);
  --gradient-primary: linear-gradient(135deg, var(--primary-500) 0%, var(--secondary-500) 100%);
}
```

### Component Classes
- `.modern-card` - Glass-morphism cards
- `.btn-gradient` - Primary gradient buttons
- `.btn-secondary` - Secondary outline buttons
- `.text-gradient` - Gradient text effect
- `.fade-in`, `.slide-in-left`, `.slide-in-right` - Animation classes

### Dark Mode
Toggle between themes using the `ThemeService`:
```typescript
this.themeService.toggleTheme();
```

## 🔒 Authentication Flow

### JWT Implementation
1. **Login** → Generate JWT token
2. **Store** → Save token in localStorage
3. **Intercept** → Attach token to HTTP requests
4. **Guard** → Protect routes based on auth state

### Role-Based Access
- **CUSTOMER**: Access to shopping features
- **ADMIN**: Access to management features

```typescript
// Route protection
{
  path: 'admin',
  canActivate: [AuthGuard, AdminGuard],
  children: [...]
}
```

## 📊 Database Schema

### Key Entities
```sql
users (userId, name, email, password, role, ...)
books (bookId, title, author, category, price, ...)
orders (orderId, userId, totalAmount, status, ...)
order_items (orderItemId, orderId, bookId, quantity, price)
cart_items (cartItemId, userId, bookId, quantity)
reviews (reviewId, userId, bookId, rating, comment)
```

### Relationships
- User → Orders (One-to-Many)
- User → Cart Items (One-to-Many)
- User → Reviews (One-to-Many)
- Book → Order Items (One-to-Many)
- Book → Cart Items (One-to-Many)
- Book → Reviews (One-to-Many)
- Order → Order Items (One-to-Many)

## 🛠️ Adding New Features

### Backend (Spring Boot)

1. **Create Entity**:
```java
@Entity
@Table(name = "your_table")
public class YourEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    // ... fields, getters, setters
}
```

2. **Create Repository**:
```java
@Repository
public interface YourRepository extends JpaRepository<YourEntity, Long> {
    // Custom query methods
}
```

3. **Create Service**:
```java
@Service
@Transactional
public class YourService {
    @Autowired
    private YourRepository repository;
    // Business logic methods
}
```

4. **Create Controller**:
```java
@RestController
@RequestMapping("/your-endpoint")
public class YourController {
    @Autowired
    private YourService service;
    // REST endpoints
}
```

### Frontend (Angular)

1. **Create Model**:
```typescript
export interface YourModel {
    id: number;
    name: string;
    // ... other fields
}
```

2. **Create Service**:
```typescript
@Injectable({
  providedIn: 'root'
})
export class YourService {
    constructor(private http: HttpClient) {}
    
    getAll(): Observable<YourModel[]> {
        return this.http.get<YourModel[]>(`${this.apiUrl}`);
    }
}
```

3. **Create Component**:
```typescript
@Component({
  selector: 'app-your-component',
  standalone: true,
  imports: [CommonModule],
  template: `<!-- Your template -->`,
  styles: [`/* Your styles */`]
})
export class YourComponent implements OnInit {
    constructor(private yourService: YourService) {}
}
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
mvn test
```

### Frontend Testing
```bash
cd frontend
ng test
```

### API Testing
Use tools like Postman or curl to test API endpoints:
```bash
# Login
curl -X POST http://localhost:8081/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bookstore.com","password":"admin123"}'

# Get books (with token)
curl -X GET http://localhost:8081/api/books \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🚀 Deployment

### Backend Deployment
```bash
cd backend
mvn clean package
java -jar target/digital-bookstore-1.0.0.jar
```

### Frontend Deployment
```bash
cd frontend
ng build --configuration production
# Deploy dist/ folder to web server
```

### Docker Deployment
Create `Dockerfile` for containerized deployment:
```dockerfile
# Backend Dockerfile
FROM openjdk:21-jdk-slim
COPY target/digital-bookstore-1.0.0.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java","-jar","/app.jar"]
```

## 📝 Code Style Guidelines

### Backend (Java)
- Follow Spring Boot conventions
- Use `@Autowired` for dependency injection
- Implement proper exception handling
- Use DTOs for API requests/responses
- Add validation annotations

### Frontend (TypeScript/Angular)
- Use standalone components
- Follow Angular style guide
- Use reactive forms
- Implement proper error handling
- Use TypeScript interfaces for type safety

### CSS/SCSS
- Use CSS custom properties for theming
- Follow BEM naming convention
- Mobile-first responsive design
- Use modern CSS features (Grid, Flexbox)

## 🐛 Common Issues & Solutions

### Backend Issues
1. **Database Connection**: Check MySQL server and credentials
2. **CORS Errors**: Verify `cors.allowed-origins` in application.properties
3. **JWT Errors**: Check token expiration and secret key

### Frontend Issues
1. **Module Errors**: Run `npm install` to install dependencies
2. **Port Conflicts**: Change port in `ng serve --port 4201`
3. **API Connection**: Verify backend URL in environment files

## 📚 Learning Resources

### Spring Boot
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security Reference](https://spring.io/projects/spring-security)
- [JPA/Hibernate Guide](https://hibernate.org/orm/documentation/)

### Angular
- [Angular Documentation](https://angular.io/docs)
- [Angular Material](https://material.angular.io/)
- [RxJS Guide](https://rxjs.dev/guide/overview)

### Database
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [JPA Relationships](https://www.baeldung.com/jpa-hibernate-associations)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Follow coding standards
4. Add tests for new functionality
5. Submit a pull request

## 📞 Support

For development questions or issues:
1. Check this development guide
2. Review the main README.md
3. Check existing issues in the repository
4. Create a new issue with detailed information

---

Happy coding! 🚀 Build amazing features for the Digital Bookstore! 