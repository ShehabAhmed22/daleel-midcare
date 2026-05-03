# 🗺️ Daleel MidCare
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-blue)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-green)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%2B%20Prisma-orange)](https://www.prisma.io/)
[![Auth](https://img.shields.io/badge/Auth-JWT-black)]()
[![License](https://img.shields.io/badge/License-ISC-yellow)](LICENSE)

A **modern local services directory platform** built with **React + Vite (frontend)** and **Node.js + Express (backend)** 🗺️⚡

_Built with ❤️ by [Shehab Ahmed](https://github.com/ShehabAhmed22)_

---

## ✨ Features Overview

### 🔐 Authentication & Roles
- 🔑 Secure authentication using **JWT**
- 👥 Role-based access control (RBAC)
- 📱 OTP password reset via SMS
- 🔒 Brute-force protection & rate limiting
- 🧑‍💼 Roles:
  - Admin
  - User
  - Service Provider

---

### 👤 Users Management
- ➕ Create users
- ✏️ Update user details
- ❌ Delete users
- 🔎 Search & filter users
- 🔐 Change password

---

### 🗂️ Categories
- ➕ Create categories
- ✏️ Update categories
- ❌ Delete categories
- 📄 View all categories
- 🌳 Nested categories (parent/child)
- 🔎 Search & filter categories

---

### 🏪 Service Providers
- ➕ Create service providers
- ✏️ Update provider details
- ❌ Delete providers
- 🔎 Search & filter providers
- 📋 Status management (PENDING / ACCEPTED / REJECTED)
- ⏰ Working hours & days support
- 👤 My providers (owner view)

---

### 🏷️ Service Types
- ➕ Create service types
- ✏️ Update service types
- ❌ Delete service types
- 📄 View all service types

---

### 📦 Things (Places & Entities)
- ➕ Create things (hospitals, libraries, etc.)
- ✏️ Update thing details
- ❌ Delete things
- 🔎 Search & filter things
- 🗂️ Linked to categories

---

### 📢 Advertisements
- ➕ Create advertisements
- ✏️ Update advertisements
- ❌ Delete advertisements
- 🔗 Link ads to Things or Service Providers
- ✅ Activate / deactivate ads
- 🔎 Search & filter advertisements

---

### ⭐ Reviews System
- ➕ Add reviews (1–5 stars)
- ✏️ Update reviews
- ❌ Delete reviews
- 📊 Average rating & star breakdown
- 🔎 Filter by thing or service provider

---

## 🛠️ Tech Stack

### Backend
- Node.js + Express 5
- Prisma ORM
- PostgreSQL
- JWT Authentication
- bcrypt
- Helmet + Rate Limiting
- Swagger API Docs
- Africa's Talking (SMS/OTP)

---

### Frontend
- React 19
- Vite
- TanStack Query (React Query)
- Axios
- TailwindCSS
- React Router v7
- Recharts
- i18next (Multi-language)
- Headless UI

---

## 💡 Notes
- Authentication handled with JWT middleware
- Role permissions via custom RBAC middleware
- Prisma ORM for scalable database management
- Clean modular architecture (routes → controllers → services)
- Swagger documentation for all API endpoints

---

## 📡 API Modules
- 👤 Auth
- 👥 Users
- 🗂️ Categories
- 🏪 Service Providers
- 🏷️ Service Types
- 📦 Things
- 📢 Advertisements
- ⭐ Reviews

---

## 🎨 Badges
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-green)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-black)](https://prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue)](https://postgresql.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-teal)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-Analytics-red)](https://recharts.org/)

---

## 🛠 Future Improvements
- 📱 Mobile app
- 🗺️ Map integration for service providers
- 📊 Advanced analytics dashboard
- 🌍 Multi-city & multi-branch support
- 💬 Chat between users and providers

---

## 👨‍💻 Author
**Shehab Ahmed**
