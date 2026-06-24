# Harrison Homes Backend

Backend API for the Harrison Homes real estate platform built with Node.js, TypeScript, Express, and PostgreSQL.

## Features

* Property Management
* Project Management
* Blog Management
* Testimonials Management
* Services Management
* Hero Section Management
* FAQ Management
* User Submissions
* User Authentication & Authorization
* File Uploads with Multer
* AWS S3 Integration
* PostgreSQL Database
* Swagger API Documentation

---

## Tech Stack

* Node.js
* TypeScript
* Express.js
* PostgreSQL
* JWT Authentication
* AWS S3
* Multer
* Swagger
* Docker

---

## Project Structure

```text
├── config/
├── controller/
├── middleware/
├── models/
├── routes/
├── utils/
├── index.ts
├── package.json
└── Dockerfile
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/Nkc5/Harrison-Homes.git
cd Harrison-Homes
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000

DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=

JWT_SECRET=

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
AWS_BUCKET_NAME=
```

### Run Development Server

```bash
npm run dev
```

### Build Project

```bash
npm run build
```

### Run Production Build

```bash
npm start
```

---

## API Documentation

Swagger documentation is available at:

```text
http://localhost:5000/api-docs
```

---

## Available API Modules

### Projects

```text
/api/v1
```

Manage real estate projects.

### Properties

```text
/api/v2
```

Manage property listings.

### User Submissions

```text
/api/v3
```

Manage contact forms and inquiries.

### Blogs

```text
/api/v4
```

Manage blog content.

### Testimonials

```text
/api/v5
```

Manage customer testimonials.

### Hero Section

```text
/api/v6
```

Manage homepage hero content.

### Users

```text
/api/v7
```

Authentication and user management.

### Services

```text
/api/v8
```

Manage service content.

### Latest Projects

```text
/api/v9
```

Manage latest project listings.

### FAQs

```text
/api/v10
```

Manage frequently asked questions.

---

## Docker

Build Image

```bash
docker build -t harrison-homes-backend .
```

Run Container

```bash
docker run -p 5000:5000 harrison-homes-backend
```

---

## Error Handling

The application includes centralized error handling middleware for:

* Validation Errors
* Authentication Errors
* Authorization Errors
* Database Errors
* Internal Server Errors

---

## Security

* JWT Authentication
* Password Hashing with bcrypt
* Role-based Authorization
* Environment Variable Configuration

---

## Author

Nitish Kumar

Developer

GitHub: https://github.com/Nkc5
