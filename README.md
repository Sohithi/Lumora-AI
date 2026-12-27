# Lumora AI – Student Learning and Performance Analytics Platform

Lumora AI is a full-stack learning and performance analytics platform designed to help students learn, attempt assessments, track their academic progress, and identify topics that need improvement.

The platform provides separate dashboards and role-based functionality for Administrators, Instructors, and Students. It combines course management, AI-assisted question generation, timed assessments, automatic grading, and performance analytics in one application.

## Live Deployment

- **Frontend:** https://lumora-ai-puce-six.vercel.app
- **Backend:** https://lumora-ai-0el0.onrender.com
- **GitHub Repository:** https://github.com/Sohithi/Lumora-AI

The frontend is deployed on Vercel, and the backend is hosted on Render.

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **AI Integration:** Google Gemini API
- **Authentication:** JSON Web Tokens (JWT)
- **Icons:** Lucide React

## Core Features

### 1. Authentication and Role-Based Access

- Separate access for Admin, Instructor, and Student.
- JWT-based authentication.
- Role-based authorization and protected routes.
- Public registration does not allow users to register as Admin.
- Secure access to role-specific dashboards and features.

### 2. Admin Dashboard

- Manage students and instructors.
- Search students and instructors.
- Activate or deactivate user accounts.
- Create, edit, publish, unpublish, and archive courses.
- Review and approve AI-generated questions.
- Manage platform users and course information.

### 3. Instructor Dashboard

- Manage assigned courses and learning materials.
- Create and manage assessments.
- Configure assessment duration, passing marks, and maximum attempts.
- Generate assessment questions using Google Gemini AI.
- Review and approve AI-generated questions before assessment use.
- View assessment analytics and individual student performance.

### 4. Student Dashboard

- Browse and enroll in available courses.
- Access learning materials for enrolled courses.
- Attempt timed assessments.
- Resume an in-progress assessment after refreshing the page.
- View assessment results after instructor release.
- Track learning progress and topic-wise performance.
- Receive recommendations for topics where performance is below 50%.

### 5. Assessment and Analytics

- Configurable multiple-choice question (MCQ) assessments.
- Server-side assessment timer.
- Automatic assessment grading.
- Duplicate submission prevention.
- Enrollment validation before assessment attempts.
- Instructor-controlled result release.
- Student performance analytics.
- Weak-topic identification and recommendations.

## Technology Architecture

```text
                 React Frontend
                       |
                       | REST API
                       |
              Node.js + Express
                       |
              -----------------
              |               |
          MongoDB         Gemini API
              |               |
       Application Data   AI Question
                          Generation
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

Copy `.env.example` to `.env` and configure the required environment variables.

Example backend `.env` configuration:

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

Configure the frontend API URL in the frontend environment file if required:

```env
VITE_API_URL=http://localhost:5000/api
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
| VITE_API_URL | Backend API URL used by the frontend |

**Security:** Never commit `.env` files, API keys, database credentials, or JWT secrets to the public repository.

## User Roles and Responsibilities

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
- [x] Frontend deployment on Vercel.
- [x] Backend deployment on Render.
- [ ] Complete production verification of all student learning material flows.
- [ ] Final demo credentials verification.
- [ ] Demonstration video recording and submission.

## AI Usage Declaration

Google Gemini API is integrated into Lumora AI to assist instructors in generating assessment questions.

AI-generated questions are reviewed and approved by instructors before being made available to students.

AI-generated content is intended to assist instructors and does not replace instructor review, judgment, or responsibility.

## Known Limitations

- Course discovery search and filtering are not currently implemented.
- Instructor analytics currently provide assessment-level performance reporting; downloadable reports are not implemented.
- AI question generation requires a valid Gemini API key configured on the backend.
- Student-side learning material retrieval is currently experiencing an issue in the production environment and requires further verification.
- Learning analytics become more meaningful as students complete additional learning activities and assessments.
- Production features should be verified using the deployed environment before evaluation.

## Future Enhancements

- Implement course discovery search and filtering.
- Improve student-side learning material retrieval and accessibility.
- Add downloadable instructor performance reports.
- Expand learning analytics and personalized recommendations.
- Improve platform reporting and visualization features.

## Repository

**GitHub:** https://github.com/Sohithi/Lumora-AI

