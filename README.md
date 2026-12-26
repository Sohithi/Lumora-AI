# Lumora AI – Student Learning and Performance Analytics Platform

## Overview
Lumora AI is a full-stack learning platform with role-based access for Admins, Instructors, and Students.

## Technology Stack
- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- AI: Google Gemini API
- Authentication: JWT

## Local Setup

### 1. Clone the repository
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Lumora-AI

### 2. Backend
cd server
npm install
Copy .env.example to .env and configure the required environment variables.
npm start

### 3. Frontend
Open another terminal:
cd client
npm install
npm run dev

## Environment Variables
- MONGO_URI
- JWT_SECRET
- GEMINI_API_KEY
- CLIENT_URL
- PORT

## User Roles
- Admin: Manage users and courses.
- Instructor: Manage materials, assessments, and questions.
- Student: Access enrolled courses, attempt assessments, and track progress.

## Project Status
Deployment and demonstration credentials will be added before submission.

## AI Usage Declaration
Google Gemini API is used for AI-assisted question generation. Generated questions require instructor review and approval before publication.
