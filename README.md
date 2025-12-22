# VAYRON: Job Recruitment Web Application

A full-stack web application designed to digitize and organize the hiring process for Vayron Perfumes. Built with Next.js 16, TypeScript, and SQLite, featuring real Object-Oriented Programming (OOP) inheritance patterns and comprehensive automated testing.

## 📋 Project Overview

VAYRON is a centralized Job Recruitment Web Application that replaces manual recruitment methods (emails, spreadsheets) with a structured web interface. The system supports three user roles: **Job Seeker**, **Recruiter**, and **Admin**, each with specific dashboards and capabilities.

## 🏗️ System Architecture

### Tech Stack
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes (Serverless)
- **Database**: SQLite with Prisma ORM
- **Testing**: Mocha, Chai, Supertest (11 automated test suites)
- **Authentication**: bcryptjs for password hashing

### Object-Oriented Design
The application implements real OOP inheritance with:
- **Abstract Base Class**: `BaseUser` (defines common properties and abstract methods)
- **Concrete Subclasses**: 
  - `RecruiterUser extends BaseUser`
  - `JobSeekerUser extends BaseUser`
  - `AdminUser extends BaseUser`
- **Factory Pattern**: `createUserFromPrisma()` creates appropriate class instances from database data

## 📁 Project Structure

```
VAYRON-APP/
├── app/                    # Next.js Page views and API routes
├── components/             # Reusable UI elements (React)
├── lib/                    # Database connection and utility logic
│   └── domain/
│       └── user.ts         # OOP inheritance structure
├── prisma/                 # Database schema, migrations, and local DB
├── public/                 # Static assets like images and logos
├── test_1_server.cjs       # Automated Test: Server Health
├── test_2_users.cjs        # Automated Test: User Auth
├── test_3_crud.cjs         # Automated Test: Job Management
├── test_4_integration.cjs  # Automated Test: User Workflows
├── test_5_performance.cjs  # Automated Test: Speed Benchmarks
├── test_6_load.cjs         # Automated Test: Concurrent Users
├── test_7_data.cjs         # Automated Test: Data Validation
├── test_8_system.cjs       # Automated Test: System Behavior
├── test_9_maintainability.cjs # Automated Test: Response Structure
├── test_10_security.cjs    # Automated Test: Role Enforcement
├── test_11_regression.cjs  # Automated Test: Admin & Stability
├── .gitignore              # List of files to keep private
├── package.json            # Project manifest and dependencies
└── README.md               # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/haytam770/Vayron-Perfumes-Company-Web-app.git
   cd Vayron-Perfumes-Company-Web-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

The project includes 11 comprehensive automated test suites covering:
- Server health and availability
- User authentication and registration
- CRUD operations for jobs
- End-to-end integration workflows
- Performance benchmarks
- Load testing (concurrent users)
- Data validation
- System behavior
- Code maintainability
- Security and role enforcement
- Regression testing

### Running Tests

```bash
# Run all tests
npx mocha test_*.cjs

# Run specific test suites
npx mocha test_1_server.cjs test_2_users.cjs

# Run with test database
$env:DATABASE_URL="file:./prisma/dev.db.test"; npx mocha test_*.cjs
```

## 👥 User Roles

### Job Seeker
- Browse available job postings
- Submit applications with resume and cover letter
- Track application status in real-time
- Manage profile and saved jobs

### Recruiter
- Create and publish job postings
- Review incoming applications
- Shortlist candidates
- Update application status (SUBMITTED → REVIEWING → INTERVIEW → OFFER/REJECTED)
- Schedule interviews

### Admin
- Manage user accounts
- View system analytics and statistics
- Monitor financial reports (derived calculations)
- Review moderation queues (mock UI)

## 📊 Database Schema

### Key Models
- **User**: Authentication and role data (JOB_SEEKER, RECRUITER, ADMIN)
- **Job**: Job postings with title, description, salary, requirements
- **JobApplication**: Links Job Seekers to Jobs with status tracking
- **RecruiterProfile**: Company information for recruiters
- **JobSeekerProfile**: Resume and experience data

### Application Status Flow
```
SUBMITTED → REVIEWING → INTERVIEW → OFFER / REJECTED / WITHDRAWN
```

## 🔐 Security Features

- **Role-Based Access Control (RBAC)**: API parameter guards verify user permissions
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: Server-side validation on all API endpoints
- **Ownership Verification**: Recruiters can only update applications for their own jobs

## 📚 Project Report Structure

This project follows a 6-chapter academic report structure:

1. **Chapter 1: Problem Statement** - System overview, problem background, main functions, expected benefits
2. **Chapter 2: Requirement Analysis** - System actors, use cases, functional and non-functional requirements, data requirements
3. **Chapter 3: System Design** - System architecture, subsystem decomposition, hardware/software mapping, OOP design
4. **Chapter 4: System Implementation** - Development environment, code structure, database implementation, key implementation decisions
5. **Chapter 5: System Testing** - Testing concepts, activities, automated test suite results, test management
6. **Chapter 6: Deployment and Version Control** - Deployment strategy, GitHub repository structure, version control workflow

## 🛠️ Development

### Key Implementation Decisions

- **OOP Inheritance**: Real class-based inheritance with abstract BaseUser and concrete subclasses
- **Factory Pattern**: `createUserFromPrisma()` creates role-specific instances from database
- **API Parameter Guards**: Security checks directly in API routes (no middleware RBAC)
- **Mock UI**: Admin moderation features use placeholder UI
- **Derived Financials**: Admin financial reports calculated on-the-fly (no dedicated table)

### Coding Standards

- **Separation of Concerns**: API logic separate from UI components
- **DRY Principle**: Reusable components and utilities
- **TypeScript**: Full type safety throughout the application
- **Prisma ORM**: Type-safe database access

## 📝 License

This project is part of an academic software engineering course.

## 👤 Author

**HAYTAM**
- GitHub: [@haytam770](https://github.com/haytam770)

## 🙏 Acknowledgments

Built as a comprehensive software engineering project demonstrating:
- Full-stack web development
- Object-Oriented Programming principles
- Automated testing methodologies
- Database design and management
- Security best practices

---

**Last Updated**: December 2025  
**Version**: Fresh Start - Final Verified Build

