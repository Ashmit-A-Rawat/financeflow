# 💰 FinanceFlow

A modern, full-stack personal finance management application built with microservices architecture. Track your income, expenses, and financial goals with an intuitive interface.

## 🚀 Quick Start

### Prerequisites
- **Java 17** or higher
- **Node.js 16** or higher  
- **MySQL 8.0**
- **Maven 3.6+**

### 1. Clone & Setup
```bash
git clone https://github.com/Ashmit-A-Rawat/financeflow.git
cd financeflow-project
```

### 2. Database Setup
```sql
CREATE DATABASE financeflow_users;
CREATE DATABASE financeflow_transactions;
```

### 3. Start Backend Services
```bash
# Terminal 1 - User Service (Port 8081)
cd user-service
mvn clean compile
mvn spring-boot:run

# Terminal 2 - Transaction Service (Port 8082)  
cd transaction-service
mvn clean compile
mvn spring-boot:run
```

### 4. Start Frontend
```bash
# Terminal 3 - Frontend (Port 3000)
cd frontend
npm install
npm start
```

**Visit:** http://localhost:3000

## 🏗️ Architecture
```
React Frontend (3000) → User Service (8081) → MySQL (financeflow_users)
                     → Transaction Service (8082) → MySQL (financeflow_transactions)
```

## 🛠️ Tech Stack
**Backend:** Java 17, Spring Boot 3.2, Spring Security, JWT, MySQL  
**Frontend:** React 18, Tailwind CSS, Axios  
**Tools:** Maven, Git

## 📊 Features
- ✅ **User Authentication** (JWT)
- ✅ **Income/Expense Tracking**
- ✅ **Real-time Balance Calculation**
- ✅ **Transaction Categories**
- ✅ **Savings Goals**
- ✅ **Responsive UI**

## 🔐 Default Test User
- **Email:** `ashmitrawat44@gmail.com`
- **Password:** `password123`

## 📁 Project Structure
```
financeflow-project/
├── user-service/         # Spring Boot - Authentication & Users
├── transaction-service/  # Spring Boot - Transaction Management
└── frontend/             # React - User Interface
```

## 🎯 API Endpoints

### Authentication
```http
POST /api/auth/signin    # User login
POST /api/auth/signup    # User registration
```

### Users
```http
GET  /api/users                     # Get current user
PUT  /api/users/{id}/savings-goal   # Update savings goal
```

### Transactions
```http
GET  /api/transactions/user/{userId}              # Get user transactions
POST /api/transactions                            # Create transaction
GET  /api/transactions/user/{userId}/balance      # Get balance
```

## 👨‍💻 Author
**Ashmit Rawat** - [ashmitrawat44@gmail.com](mailto:ashmitrawat44@gmail.com)

---

<div align="center">

### ⭐ **Star this repo if you find it helpful!**

</div>