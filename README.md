# QuickBite Food Ordering System (ITUE301 Set A Exam Submission)

**Project Name:** QuickBite Food Ordering System  
**Course:** ITUE301 - Advanced Web Development Frameworks  
**Tech Stack:** React.js (Frontend) + Express.js (Backend) + MongoDB / Mongoose (Database)

---

## Project Overview & Architecture

QuickBite is a full-stack food ordering application built to address practical exam requirements for Set A:

1. **Frontend (`/frontend`)**:
   - Built with React + Vite + React Router v7 + Axios.
   - **Task 1 Component Architecture**: Reusable `RestaurantCard` component displaying `name`, `cuisine`, `rating`, and dynamic `isOpen` status styling (`Open Now` vs `Closed`).
   - **Task 2 Routing & State**: React Router links without full page reload. Protected route `/order` using `ProtectedRoute` wrapper & `AuthContext`. Form state with `useState` in `OrderPage` displaying live summary preview updates. Lazy-loaded `/admin` route using `React.lazy` + `Suspense`.
   - **Task 4 API Consumption**: `RestaurantsPage` fetches from `GET /api/v1/restaurants` using `useEffect()`, handling 3 states (`loading`, `error`, `data`), with instant client-side search input filtering by name or cuisine.

2. **Backend (`/backend`)**:
   - Built with Node.js + Express.js + Mongoose.
   - **Task 5 Schemas & Validation**: Mongoose models for `Customer` (unique email), `Restaurant` (isOpen default true), and `Order` (ref references, enum status default 'pending', totalAmount min 0). Mongoose error handling.
   - **Task 3 REST API & Middleware**:
     - `POST /api/v1/auth/login`: Authenticates customer and issues JWT Bearer token.
     - `GET /api/v1/restaurants`: Public listing of all restaurants.
     - `POST /api/v1/orders`: Protected route validating request body, saving order, returning `201 Created`.
     - `GET /api/v1/orders`: Protected route returning orders populated with `.populate('customerId', 'name email')` and `.populate('restaurantId', 'name cuisine')`.
     - `PATCH /api/v1/orders/:id/status`: Protected route updating order status.
     - `requestLogger`: Global logger recording `[METHOD] [PATH] [TIMESTAMP]`.
     - `authGuard`: Validates Bearer token in Authorization header, returning 401 for unauthorized access.
     - `errorHandler`: Global structured JSON error handling middleware.

---

## Setup & Run Instructions

### 1. Backend Setup (`/backend`)

1. Open terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   A `.env` file and `.env.example` file are provided in `/backend`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/quickbite
   JWT_SECRET=quickbite_secret_key_2026
   ```
4. Start MongoDB service locally or ensure MongoDB Atlas is accessible.
5. Run the backend server:
   ```bash
   node server.js
   # or
   npm start
   ```
   *Note: On initial start, default seed data (sample customers and restaurants) will automatically populate if the database is empty.*

---

### 2. Frontend Setup (`/frontend`)

1. Open terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the web browser at: `http://localhost:5173`

---

## Verification & API Endpoints Summary

| Method | Endpoint | Protection | Description |
|--------|----------|------------|-------------|
| POST | `/api/v1/auth/login` | Public | Authenticate customer & issue token |
| GET | `/api/v1/restaurants` | Public | Return all restaurants |
| POST | `/api/v1/orders` | Protected (Bearer) | Create new order (Returns 201) |
| GET | `/api/v1/orders` | Protected (Bearer) | Return customer's populated orders |
| PATCH | `/api/v1/orders/:id/status` | Protected (Bearer) | Update order status |

---

## Deliverables for PDF Submission Report

1. **RestaurantsPage Screenshot**: Live data rendered with `RestaurantCard` and active client-side search.
2. **Postman / Thunder Client Screenshot**: `POST /api/v1/orders` returning `201 Created` with populated response.
3. **MongoDB Compass / Atlas Screenshot**: Saved documents in `orders`, `customers`, and `restaurants` collections.
