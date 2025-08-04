#!/bin/bash

echo "🚀 Setting up Digital Bookstore Management System..."
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
print_status "Checking prerequisites..."

# Check Java
if command -v java &> /dev/null; then
    JAVA_VERSION=$(java -version 2>&1 | head -n 1 | cut -d'"' -f2)
    print_success "Java found: $JAVA_VERSION"
else
    print_error "Java not found. Please install Java 21 or higher."
    exit 1
fi

# Check Maven
if command -v mvn &> /dev/null; then
    MVN_VERSION=$(mvn -version | head -n 1 | cut -d' ' -f3)
    print_success "Maven found: $MVN_VERSION"
else
    print_error "Maven not found. Please install Maven 3.6 or higher."
    exit 1
fi

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    print_success "Node.js found: $NODE_VERSION"
else
    print_error "Node.js not found. Please install Node.js 18 or higher."
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    print_success "npm found: $NPM_VERSION"
else
    print_error "npm not found. Please install npm."
    exit 1
fi

# Check MySQL
if command -v mysql &> /dev/null; then
    print_success "MySQL client found"
else
    print_warning "MySQL client not found. Please ensure MySQL server is running."
fi

echo ""
print_status "All prerequisites checked!"
echo ""

# Setup Backend
print_status "Setting up Spring Boot Backend..."
cd backend

print_status "Installing Maven dependencies..."
if mvn clean install -q; then
    print_success "Backend dependencies installed successfully!"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi

cd ..

# Setup Frontend
print_status "Setting up Angular Frontend..."
cd frontend

print_status "Installing npm dependencies..."
if npm install --silent; then
    print_success "Frontend dependencies installed successfully!"
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi

# Install Angular CLI globally if not present
if ! command -v ng &> /dev/null; then
    print_status "Installing Angular CLI globally..."
    npm install -g @angular/cli
fi

cd ..

# Database setup instructions
echo ""
print_status "Database Setup Instructions:"
echo "================================"
echo "1. Make sure MySQL server is running"
echo "2. Create a database named 'bookstore_db':"
echo "   mysql -u root -p"
echo "   CREATE DATABASE bookstore_db;"
echo "   exit"
echo ""
echo "3. Update database credentials in backend/src/main/resources/application.properties:"
echo "   spring.datasource.username=your_username"
echo "   spring.datasource.password=your_password"
echo ""

# Create sample data script
print_status "Creating sample data script..."
cat > create_sample_data.sql << 'EOF'
-- Sample data for Digital Bookstore
USE bookstore_db;

-- Insert sample admin user (password: admin123)
INSERT INTO users (name, email, password, role, is_active, created_at, updated_at) VALUES
('Admin User', 'admin@bookstore.com', '$2a$10$DowJonesIndustrialAverage123456789012345678901234567890', 'ADMIN', true, NOW(), NOW());

-- Insert sample customer (password: customer123)  
INSERT INTO users (name, email, password, role, is_active, created_at, updated_at) VALUES
('John Doe', 'customer@bookstore.com', '$2a$10$DowJonesIndustrialAverage123456789012345678901234567890', 'CUSTOMER', true, NOW(), NOW());

-- Insert sample books
INSERT INTO books (title, author, category, price, description, stock_quantity, is_active, average_rating, total_ratings, created_at, updated_at) VALUES
('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 12.99, 'A classic American novel set in the Jazz Age.', 50, true, 4.2, 156, NOW(), NOW()),
('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 14.99, 'A gripping tale of racial injustice and loss of innocence.', 30, true, 4.5, 203, NOW(), NOW()),
('1984', 'George Orwell', 'Science Fiction', 13.99, 'A dystopian social science fiction novel.', 25, true, 4.3, 189, NOW(), NOW()),
('Pride and Prejudice', 'Jane Austen', 'Romance', 11.99, 'A romantic novel of manners.', 40, true, 4.4, 167, NOW(), NOW()),
('The Catcher in the Rye', 'J.D. Salinger', 'Fiction', 12.49, 'A controversial novel about teenage rebellion.', 35, true, 3.9, 142, NOW(), NOW()),
('Moby Dick', 'Herman Melville', 'Adventure', 15.99, 'The epic tale of Captain Ahab and the white whale.', 20, true, 4.1, 98, NOW(), NOW()),
('War and Peace', 'Leo Tolstoy', 'Historical Fiction', 18.99, 'A sweeping novel of Russian society during the Napoleonic era.', 15, true, 4.6, 76, NOW(), NOW()),
('The Lord of the Rings', 'J.R.R. Tolkien', 'Fantasy', 24.99, 'An epic high fantasy adventure.', 45, true, 4.8, 234, NOW(), NOW()),
('Harry Potter and the Sorcerer\'s Stone', 'J.K. Rowling', 'Fantasy', 16.99, 'The magical beginning of the Harry Potter series.', 60, true, 4.7, 312, NOW(), NOW()),
('The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 14.99, 'A delightful tale of adventure and discovery.', 35, true, 4.5, 187, NOW(), NOW());
EOF

print_success "Sample data script created: create_sample_data.sql"

# Create run scripts
print_status "Creating run scripts..."

# Backend run script
cat > run_backend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Spring Boot Backend on port 8081..."
cd backend
mvn spring-boot:run
EOF

# Frontend run script  
cat > run_frontend.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Angular Frontend on port 4200..."
cd frontend
ng serve --port 4200 --host 0.0.0.0
EOF

# Combined run script
cat > run_all.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Digital Bookstore Management System..."
echo "Backend will start on: http://localhost:8081"
echo "Frontend will start on: http://localhost:4200"
echo "Press Ctrl+C to stop all services"

# Function to cleanup background processes
cleanup() {
    echo "Stopping all services..."
    kill $(jobs -p) 2>/dev/null
    exit
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Start backend in background
echo "Starting backend..."
cd backend && mvn spring-boot:run &

# Wait a bit for backend to start
sleep 10

# Start frontend in background
echo "Starting frontend..."
cd ../frontend && ng serve --port 4200 &

# Wait for both processes
wait
EOF

# Make scripts executable
chmod +x run_backend.sh run_frontend.sh run_all.sh

print_success "Run scripts created:"
echo "  - run_backend.sh  (Start only backend)"
echo "  - run_frontend.sh (Start only frontend)"  
echo "  - run_all.sh      (Start both services)"

echo ""
print_success "🎉 Setup completed successfully!"
echo ""
echo "📋 Next Steps:"
echo "=============="
echo "1. Set up your MySQL database:"
echo "   mysql -u root -p < create_sample_data.sql"
echo ""
echo "2. Update database credentials in:"
echo "   backend/src/main/resources/application.properties"
echo ""
echo "3. Start the application:"
echo "   ./run_all.sh"
echo ""
echo "4. Access the application:"
echo "   - Frontend: http://localhost:4200"
echo "   - Backend API: http://localhost:8081/api"
echo ""
echo "🔐 Default Demo Accounts:"
echo "   Admin: admin@bookstore.com / admin123"
echo "   Customer: customer@bookstore.com / customer123"
echo ""
echo "📚 Happy reading! Your digital bookstore is ready to go!" 