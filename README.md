# 🛒 MERN E-Commerce Platform

A full-stack e-commerce web application built using the MERN stack (MongoDB, Express.js, React.js and Node.js). The platform provides a customer shopping experience, product management, authentication, shopping cart functionality and a separate admin dashboard.

## 🚀 Project Overview

This project consists of three main components:

- **Customer Frontend:** A responsive shopping platform where customers can browse products, view product details and manage their shopping experience.
- **Backend API:** A Node.js and Express.js REST API connected to MongoDB Atlas.
- **Admin Dashboard:** A separate interface for managing products and other administrative operations.

## ✨ Features

### 🛍️ Customer Storefront
- Responsive user interface
- Product listing and browsing
- Product search and filtering
- Product sorting
- Product detail pages
- Product images and descriptions
- Stock availability
- Shopping cart
- Wishlist
- User authentication
- User profile management
- Order-related functionality

### 🛠️ Admin Dashboard
- Separate admin interface
- Product management
- Add new products
- Edit existing products
- Delete products
- Admin authentication
- Protected administrative operations

### ⚙️ Backend
- RESTful API architecture
- Express.js server
- MongoDB Atlas integration
- Mongoose data models
- JWT-based authentication
- Protected API routes
- Product management endpoints
- User and order routes

## 🧰 Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS, Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT |
| API | REST API |
| Version Control | Git, GitHub |
| Deployment | Render, Vercel (planned) |

## 🏗️ Project Architecture

```text
             CUSTOMER
                |
                v
       Customer Frontend
          React + Vite
                |
                | REST API
                v
         Node.js + Express
                |
                v
           MongoDB Atlas

          ADMIN USER
                |
                v
          Admin Dashboard
                |
                | REST API
                v
         Node.js + Express
                |
                v
           MongoDB Atlas
```

## 📁 Project Structure

```text
mern-ecommerce/
│
├── admin/              # Admin dashboard
│
├── backend/            # Backend application
│
├── frontend/           # Frontend application files
│
├── server/             # Additional server files
│
├── public
