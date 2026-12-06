
# EduManage – Advanced Student Management System

EduManage is a full-stack Student Management System designed to simplify academic and administrative operations through three dedicated portals: Admin, Teacher, and Student.

The application provides role-based authentication, academic management, attendance tracking, assignment submission, examination management, result generation, email notifications, and secure cloud file storage.

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Next.js | Full-stack application framework |
| React | User interface development |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive UI styling |
| MongoDB | Database |
| Mongoose | Database modeling and operations |
| Auth.js (NextAuth) | Authentication and session management |
| bcryptjs | Password hashing |
| Zod | Data validation |
| Brevo | Transactional email integration |
| Cloudinary | Cloud file and image storage |
| Lucide React | UI icons |
| pnpm | Package management |
| Vercel | Deployment platform |

---

## Application Features

### Admin Portal

- Administrative dashboard
- Student management
- Teacher management
- Department management
- Class management
- Subject management
- Teaching assignment management
- Timetable management
- Examination and exam schedule management
- Result generation and publication
- Leave request monitoring
- User account activation and deactivation
- Academic and administrative reports
- CSV export and print functionality

### Teacher Portal

- Teacher dashboard
- Assigned class and subject management
- Student attendance management
- Assignment creation and publication
- Student submission evaluation
- Assignment attachment viewing and downloading
- Study material uploading and management
- Marks entry and management
- Examination schedule viewing
- Timetable viewing
- Student leave approval and rejection
- Class-based announcements

### Student Portal

- Student dashboard
- Personal and academic profile
- Profile image upload and management
- Attendance records
- Assigned subjects and teachers
- Assignment submission
- PDF and image attachment uploading
- Assignment marks and feedback
- Study material viewing and downloading
- Class timetable
- Examination schedule
- Published academic results
- Printable marksheets
- Leave request submission and tracking
- Class announcements and notifications

---

## Authentication and Security

- Role-based authentication for Admin, Teacher, and Student
- Protected routes and server-side authorization
- Secure password hashing using bcrypt
- JWT-based session management
- Account activation and deactivation
- Forgot password and reset password functionality
- Secure, time-limited password reset tokens
- Current password reuse prevention
- Session invalidation after password reset
- Server-side input validation using Zod
- Environment variable-based credential management
- Authenticated Cloudinary file storage
- Time-limited file access URLs

---

## Brevo Email Integration

Brevo is integrated to provide transactional email services.

### Supported Email Features

- Student account welcome emails
- Teacher account welcome emails
- Password reset emails
- Secure password reset links

Email services are handled on the server to protect API credentials.

---

## Cloudinary Integration

Cloudinary is used to upload, store, and manage application files.

### Supported Features

- Student profile image upload
- Profile image replacement and removal
- Teacher study material upload
- Student assignment attachment upload
- Secure file viewing and downloading
- File type and size validation
- File content validation
- Temporary authenticated file access URLs

### Supported File Formats

- PDF
- JPG / JPEG
- PNG
- WEBP

---

## Application Architecture

```text
User Browser
     |
     v
Next.js Frontend
     |
     v
Server Components / Server Actions
     |
     v
Authentication and Authorization
     |
     v
Zod Validation and Business Logic
     |
     +------------------+
     |                  |
     v                  v
MongoDB / Mongoose   External Services
                        |
                        +-- Brevo
                        |
                        +-- Cloudinary
```

The application uses the Next.js App Router to manage both frontend and backend functionality within a single full-stack project.

---

## Project Structure

```text
student-management-system/
|
|-- actions/               # Server Actions
|
|-- app/
|   |-- (auth)/            # Authentication routes
|   |-- admin/             # Admin portal
|   |-- teacher/           # Teacher portal
|   |-- student/           # Student portal
|   |-- dashboard/         # Role-based dashboard redirection
|   |-- forgot-password/   # Forgot password page
|   |-- reset-password/    # Reset password page
|   |-- unauthorized/      # Unauthorized access page
|   |-- globals.css        # Global styles
|   |-- layout.tsx         # Root layout
|   |-- page.tsx           # Landing page
|
|-- components/            # Reusable UI components
|-- config/                # Application configuration
|-- lib/                   # Database and service utilities
|-- models/                # Mongoose database models
|-- scripts/               # Setup and testing scripts
|-- types/                 # TypeScript declarations
|-- validations/           # Zod validation schemas
|
|-- auth.ts                # Auth.js configuration
|-- next.config.ts         # Next.js configuration
|-- package.json           # Dependencies and scripts
|-- pnpm-lock.yaml         # Dependency lock file
|-- README.md              # Project documentation
```

---

## Database Design

The application uses MongoDB with Mongoose to manage academic and administrative data.

### Main Database Models

| Model | Description |
|-------|-------------|
| User | Authentication and user roles |
| Student | Student profile and academic information |
| Teacher | Teacher profile and employment information |
| Department | Academic departments |
| Class | Class and academic year information |
| Subject | Subject information |
| TeachingAssignment | Teacher, class, and subject relationships |
| Timetable | Class schedules |
| Attendance | Student attendance records |
| Assignment | Teacher-created assignments |
| Submission | Student answers, attachments, and evaluation |
| StudyMaterial | Uploaded academic materials |
| Exam | Examination information |
| ExamSchedule | Examination schedules |
| Marks | Student examination marks |
| Result | Academic results |
| LeaveRequest | Student leave requests |
| Announcement | Class-based announcements |
| PasswordResetToken | Secure password reset tokens |

---

## Getting Started

### Prerequisites

Make sure the following are available:

- Node.js (compatible with the installed Next.js version)
- pnpm
- Git
- MongoDB database
- Brevo account
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/eswari-patcheappin/advanced-student-management-system.git
```

```bash
cd advanced-student-management-system
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Authentication
AUTH_SECRET=your_auth_secret
AUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true

# Application
APP_URL=http://localhost:3000

# Brevo
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=EduManage

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Generate a secure authentication secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Never commit actual environment variables or API credentials to GitHub.

### 4. Create the Initial Admin Account

Temporarily add the following variables to `.env.local`:

```env
ADMIN_NAME=Administrator
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_admin_password
```

Run the admin seed script:

```bash
pnpm exec tsx scripts/seed-admin.ts
```

Remove the temporary admin credentials from `.env.local` after successful account creation.

### 5. Start the Development Server

```bash
pnpm dev
```

Open:

http://localhost:3000

---

## Application Routes

### Public Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Login page |
| `/forgot-password` | Password reset request |
| `/reset-password` | Create new password |

### Admin Routes

| Route | Description |
|-------|-------------|
| `/admin` | Admin dashboard |
| `/admin/students` | Student management |
| `/admin/teachers` | Teacher management |
| `/admin/departments` | Department management |
| `/admin/classes` | Class management |
| `/admin/subjects` | Subject management |
| `/admin/teaching-assignments` | Teaching assignments |
| `/admin/timetable` | Timetable management |
| `/admin/exams` | Examination management |
| `/admin/results` | Result management |
| `/admin/leaves` | Leave monitoring |
| `/admin/users` | User management |
| `/admin/reports` | Reports |

### Teacher Routes

| Route | Description |
|-------|-------------|
| `/teacher` | Teacher dashboard |
| `/teacher/classes` | Assigned classes |
| `/teacher/attendance` | Attendance management |
| `/teacher/assignments` | Assignment management |
| `/teacher/materials` | Study materials |
| `/teacher/marks` | Marks management |
| `/teacher/timetable` | Timetable |
| `/teacher/exams` | Examinations |
| `/teacher/leaves` | Leave management |
| `/teacher/announcements` | Announcements |

### Student Routes

| Route | Description |
|-------|-------------|
| `/student` | Student dashboard |
| `/student/profile` | Student profile |
| `/student/attendance` | Attendance records |
| `/student/subjects` | Subjects |
| `/student/assignments` | Assignments |
| `/student/materials` | Study materials |
| `/student/timetable` | Timetable |
| `/student/exams` | Examinations |
| `/student/results` | Academic results |
| `/student/leaves` | Leave requests |
| `/student/notifications` | Announcements |

---

## Reports

The Admin portal provides the following reports:

- Student reports
- Teacher reports
- Attendance reports
- Academic reports
- Assignment reports
- Leave reports

Reports support filtering, CSV export, and printing.

---

## Application Workflow

1. Admin creates departments, classes, and subjects.
2. Admin creates teacher and student accounts.
3. Admin assigns teachers to classes and subjects.
4. Admin manages timetables and examinations.
5. Teachers record attendance and publish assignments.
6. Teachers upload study materials.
7. Students access materials and submit assignments.
8. Teachers evaluate submissions and enter examination marks.
9. Admin generates and publishes academic results.
10. Students view their results, attendance, and announcements.

---

## Available Commands

| Command | Description |
|---------|-------------|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start development server |
| `pnpm build` | Create production build |
| `pnpm start` | Start production server |
| `pnpm exec tsc --noEmit` | Check TypeScript errors |
| `pnpm exec eslint .` | Check code quality |

---

## Production Build

Create an optimized production build:

```bash
pnpm build
```

Start the production application:

```bash
pnpm start
```

---

## Deployment

The application is designed for deployment on Vercel.

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Update APP_URL and AUTH_URL with the production URL.
5. Deploy the application.
6. Verify authentication, database connectivity, email delivery, and file access.

---

## Screenshots

Application screenshots will be added here.

- Landing Page
- Admin Dashboard
- Teacher Dashboard
- Student Dashboard
- Assignment Management
- Attendance Management
- Examination Management
- Academic Results

---

## Project Objectives

This project was developed to gain practical experience in:

- Full-stack development using Next.js
- TypeScript and React
- Server Components and Client Components
- Server Actions
- MongoDB and Mongoose
- Database relationships and transactions
- Authentication and authorization
- Role-based access control
- Server-side validation
- Third-party API integration
- Transactional email services
- Cloud file storage
- Git and GitHub
- Production builds and deployment

---

## Project Status

- Core application development: Completed
- Brevo integration: Implemented
- Cloudinary integration: Implemented
- Production build: Successful
- GitHub repository: Available
- Vercel deployment: In progress
- Final production testing: Pending

---

## Author

**Naresh**

Developed as a full-stack learning project to understand real-world application architecture, academic management workflows, database operations, authentication, and third-party service integration.

---

## Acknowledgements

- Next.js
- React
- MongoDB
- Mongoose
- Auth.js
- Tailwind CSS
- Brevo
- Cloudinary
- Vercel
