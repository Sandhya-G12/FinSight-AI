# FinSight AI

FinSight AI is a full-stack personal finance management application that helps users track income, expenses, savings, budgets, and financial insights through an interactive dashboard.

## 🚀 Live Demo

[Launch FinSight AI](https://finsight-frontend-b1c8.onrender.com)

## 📸 Dashboard Preview

![FinSight AI Dashboard](screenshots/dashboard.png)

## ✨ Features

- Financial overview dashboard
- Income and expense tracking
- Add and delete transactions
- Category-wise expense analysis
- Savings rate visualization
- Monthly budget management
- Smart financial insights
- Rule-based financial advisor
- Expense and balance prediction
- Monthly financial reports
- CSV report download
- Persistent database storage
- Responsive dark-themed interface

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Java 17
- Spring Boot
- Spring Data JPA
- Hibernate
- REST APIs
- Maven

### Database
- PostgreSQL
- Neon Cloud Database

### Deployment
- Render
- Docker
- GitHub

## 📂 Project Structure

```text
FinSight/
├── finsight-ai/
│   ├── src/
│   ├── Dockerfile
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
│
├── finsight-frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── screenshots/
│   └── dashboard.png
│
└── README.md
```

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | Retrieve all transactions |
| POST | `/api/transactions` | Add a transaction |
| DELETE | `/api/transactions/{id}` | Delete a transaction |
| GET | `/api/analytics` | Retrieve financial analytics |
| GET | `/api/insights` | Retrieve financial insights |

## 💻 How to Run Locally

### Prerequisites

- Java 17
- Node.js and npm
- PostgreSQL
- Git

### 1. Backend Setup

Navigate to the backend folder:

```powershell
cd finsight-ai
```

Configure the database environment variables using your own PostgreSQL credentials:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/finsight_db"
$env:DB_USERNAME="your_username"
$env:DB_PASSWORD="your_password"
```

Run the Spring Boot application:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL: http://localhost:8081

### 2. Frontend Setup

Open another terminal from the main project folder.

```powershell
cd finsight-frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## ☁️ Cloud Deployment

The application is deployed using Render and Neon PostgreSQL.

| Component | Platform |
|-----------|----------|
| Frontend | Render Static Site |
| Backend | Render Docker Web Service |
| Database | Neon PostgreSQL |

- [Live Frontend](https://finsight-frontend-b1c8.onrender.com)
- [Live Backend](https://finsight-backend-m2cs.onrender.com)

## 🎯 Project Objective

To simplify personal finance management and help users understand their spending habits through financial analytics, automated calculations, and intelligent recommendations.

## 🔮 Future Enhancements

- User authentication
- Machine learning-based expense prediction
- Personalized financial recommendations
- Recurring transaction tracking
- PDF and Excel report export

## 📊 Project Status

<escape>🟢 Successfully deployed and functional.</escape>

## 👩‍💻 Author

**Sandhya G**

BTech Computer Science and Engineering

Presidency University

- GitHub: https://github.com/Sandhya-G12
- LinkedIn: https://www.linkedin.com/in/sandhya-g-06a352308/