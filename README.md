
# Lumora AI – Student Learning and Performance Analytics Platform

Lumora AI is a full-stack learning and performance analytics platform that helps students learn, attempt assessments, track their progress, and identify topics that need improvement. It provides separate dashboards and role-based functionality for administrators, instructors, and students.

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **AI Integration:** Google Gemini API
- **Authentication:** JWT
- **Icons:** Lucide React

## Core Features

### Authentication and Role-Based Access
- Separate access for Admin, Instructor, and Student.
- JWT-based authentication.
- Role-based authorization.
- Public registration does not allow users to register as Admin.

### Admin
- Manage students and instructors.
- Search students and instructors.
- Activate or deactivate user accounts.
- Create, edit, publish, unpublish, and archive courses.
- Review and approve AI-generated questions.

### Instructor
- Manage courses and learning materials.
- Create and manage assessments.
- Generate questions using Google Gemini AI.
- Review and approve questions before assessment use.
- View assessment analytics and individual student performance.

### Student
- Browse and enroll in available courses.
- Access learning materials for enrolled courses.
- Attempt timed assessments.
- Resume an in-progress assessment after refreshing the page.
- View assessment results when released by the instructor.
- Track learning progress and topic-wise performance.
- Receive recommendations for topics with performance below 50%.

### Assessment and Analytics
- Configurable MCQ assessments.
- Server-side assessment timer and automatic grading.
- Duplicate submission prevention.
- Enrollment validation before assessment attempts.
- Instructor-controlled result release.
- Student performance analytics and weak-topic recommendations.

## Technology Architecture

```text
React Frontend
      |
      | REST API
      |
Node.js + Express Backend
      |
      | Mongoose
      |
MongoDB Database

Backend
   |
   | Google Gemini API
   |
AI Question Generation
```

## Local Setup

### Prerequisites
- Node.js and npm
- MongoDB database
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Sohithi/Lumora-AI.git
cd Lumora-AI
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and configure the environment variables.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
PORT=5000
```

Start the backend:

```bash
npm start
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Environment Variables

| Variable | Description |
|---|---|
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used for JWT authentication |
| GEMINI_API_KEY | Google Gemini API key |
| CLIENT_URL | Frontend application URL |
| PORT | Backend server port |

**Security:** Never commit `.env` files, API keys, database credentials, or JWT secrets to the public repository.

## User Roles

| Role | Responsibilities |
|---|---|
| Admin | User management, course management, question approval |
| Instructor | Learning materials, assessments, questions, performance analytics |
| Student | Course enrollment, learning, assessments, progress tracking |

## Assignment Completion Checklist

- [x] Three user roles with role-based access.
- [x] Authentication and authorization.
- [x] Course and learning material management.
- [x] AI-assisted question generation and instructor approval.
- [x] MCQ assessment management.
- [x] Timed assessments with refresh persistence.
- [x] Duplicate submission prevention.
- [x] Enrollment validation.
- [x] Automatic assessment grading.
- [x] Instructor-controlled result release.
- [x] Student progress and topic-wise analytics.
- [x] Recommendations for topics below 50%.
- [x] Admin student and instructor search.
- [x] Instructor assessment-level performance reporting.
- [ ] Course discovery search and filtering.
- [ ] Production deployment and live URL verification.
- [ ] Demo credentials and demonstration video.

## AI Usage Declaration

Google Gemini API is used to assist instructors in generating assessment questions. AI-generated questions are reviewed and approved by instructors before being made available to students.

AI-generated content is intended to assist instructors and does not replace their review or judgment.

## Known Limitations

- Course discovery search and filtering are not currently implemented.
- Instructor analytics currently provide assessment-level performance reporting; downloadable reports are not implemented.
- AI question generation requires a valid Gemini API key configured on the backend.
- Learning analytics become more meaningful as students complete additional learning activities and assessments.
- Production deployment and live environment testing are pending.

## Repository

[GitHub – Lumora AI](https://github.com/Sohithi/Lumora-AI)
