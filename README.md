# FoodDel — Full-Stack Food Ordering Platform

FoodDel is a full-stack food ordering application built with **React, Spring Boot, and MySQL**. It includes separate customer and manager interfaces, authenticated ordering, menu management, persistent carts, order history, and role-based order management.

The project was built to explore how a complete web application works across the frontend, REST API, authentication layer, business logic, and relational database.

## Features

### Customer Application

- Browse food items retrieved from the backend
- Browse menu categories
- Add and remove items from a shopping cart
- Change item quantities
- Persist cart contents across browser refreshes using `localStorage`
- Create a customer account
- Log in and log out
- Complete authenticated checkout
- Place Cash on Delivery orders
- View previous orders
- Track current order status

### Manager Application

- Secure manager login
- Add menu items
- Update menu items
- Delete menu items
- Upload food images
- View customer orders
- Update fulfilment status

Supported order states:

```text
PENDING
CONFIRMED
PREPARING
OUT_FOR_DELIVERY
DELIVERED
CANCELLED
```

## Screenshots

### Customer Application

![FoodDel Customer Home](docs/screenshots/customer-home.png)

### Cart & Checkout

![FoodDel Checkout](docs/screenshots/cart-checkout.png)

### Customer Order History

![FoodDel Order History](docs/screenshots/my-orders.png)

### Manager Order Management

![FoodDel Manager Orders](docs/screenshots/manager-orders.png)

## Technology Stack

### Frontend

- React
- JavaScript
- React Router
- HTML5
- CSS3
- Vite

### Backend

- Java
- Spring Boot
- Spring Data JPA
- REST APIs

### Database

- MySQL

### Tools

- Git
- GitHub
- Postman
- Maven
- npm

## System Architecture

```text
┌─────────────────────────┐
│ Customer React App      │
│ localhost:5173          │
└────────────┬────────────┘
             │
             │ HTTP / JSON
             │
             ▼
┌─────────────────────────┐
│ Spring Boot REST API    │
│ localhost:8080          │
└────────────┬────────────┘
             │
             │ Spring Data JPA
             │
             ▼
┌─────────────────────────┐
│ MySQL Database          │
│ fooddb                  │
└─────────────────────────┘
             ▲
             │
             │ HTTP / JSON
             │
┌────────────┴────────────┐
│ Manager React App       │
│ localhost:5174          │
└─────────────────────────┘
```

## Order Flow

When a customer places an order:

```text
Customer presses Place Order
        ↓
React sends POST /api/orders
        ↓
Spring Boot authenticates session token
        ↓
OrderService validates requested items
        ↓
Current menu prices are retrieved from MySQL
        ↓
Backend calculates the trusted total
        ↓
Order and OrderItems are persisted
        ↓
Order confirmation returned as JSON
        ↓
React displays the completed order
        ↓
Manager can view and update its status
```

The backend recalculates order totals using menu prices stored in the database rather than trusting a total submitted by the browser.

## Authentication

FoodDel implements server-side session-based authentication.

Passwords are not stored directly. They are hashed using **PBKDF2** before being persisted.

After successful login:

```text
Credentials
    ↓
Spring Boot
    ↓
Password verification
    ↓
Random session token generated
    ↓
Token stored server-side
    ↓
Token returned to React
    ↓
Authenticated API requests
```

The backend enforces `CUSTOMER` and `MANAGER` roles for protected operations.

## Main API Endpoints

### Authentication

```http
POST /api/auth/signup
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

### Menu

```http
GET    /api/menu
GET    /api/menu/{id}
POST   /api/menu
PUT    /api/menu/{id}
DELETE /api/menu/{id}
```

Menu modification endpoints require manager authorization.

### Orders

```http
POST /api/orders
GET  /api/orders/mine
GET  /api/orders
PUT  /api/orders/{id}/status
```

Order creation and customer history require authentication.

Viewing all orders and modifying order status require manager authorization.

## Running the Project Locally

### Requirements

Install:

- Java 17+
- MySQL 8+
- Node.js 18+
- npm

### Database and Manager Configuration

FoodDel does not store database or manager credentials inside the repository.

Set the following environment variables before starting the backend.

#### PowerShell

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"

$env:MANAGER_NAME="FoodDel Manager"
$env:MANAGER_EMAIL="manager@example.com"
$env:MANAGER_PASSWORD="your_manager_password"
```

The default database URL creates the `fooddb` database automatically if the configured MySQL account has permission.

An alternative URL can be supplied using:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/fooddb?createDatabaseIfNotExist=true&serverTimezone=UTC"
```

### Start the Backend

```powershell
cd backend/backend
.\mvnw.cmd spring-boot:run
```

Backend:

```text
http://localhost:8080
```

### Start the Customer Application

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Customer application:

```text
http://localhost:5173
```

### Start the Manager Application

Open another terminal:

```powershell
cd manager
npm install
npm run dev
```

Manager application:

```text
http://localhost:5174
```

## Project Structure

```text
FoodDel/
│
├── frontend/
│   └── Customer-facing React application
│
├── manager/
│   └── Manager React application
│
├── backend/
│   └── backend/
│       └── Spring Boot REST API
│
├── docs/
│   └── screenshots/
│
├── QUICK_TEST.md
├── README.md
└── .gitignore
```

## Security Decisions

The project includes several security-related decisions:

- PBKDF2 password hashing
- Random server-side authentication tokens
- Expiring sessions
- Backend role authorization
- Protected manager operations
- Backend order-total calculation
- Credentials supplied through environment variables
- Runtime uploads and secrets excluded from Git

## Current Limitations

FoodDel is an educational portfolio project rather than a production food-delivery platform.

Current limitations include:

- Cash on Delivery is the only payment option
- Uploaded images use local file storage
- Authentication uses custom server-side session tokens rather than a production identity platform
- The application is currently designed around a single restaurant/menu

These provide possible areas for future development.

## Future Improvements

Potential improvements include:

- Production deployment
- Cloud image storage
- Automated testing
- Improved responsive design
- Search and advanced menu filtering
- Email/order notifications
- Online payment gateway integration
- Docker-based development environment

## Author

**Nimthaka Perera**

Software Engineering Undergraduate

- GitHub
- LinkedIn